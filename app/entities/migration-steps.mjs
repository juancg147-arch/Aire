// Migración y vuelta atrás por pasos cortos, dirigidas desde el dispositivo.
// El dispositivo separa el diario y comprueba que se reconstruye igual; el servidor solo guarda
// tandas pequeñas y comprueba huellas. Así cada petición cabe en el plan gratuito y se puede reanudar.
// Ninguna ruta de Aire inicia la migración: solo el entorno de pruebas, con datos ficticios.
// Restaurar una copia sí tiene ruta (/api/v2/restore), pero solo existe para un diario ya ampliado.
import {importV9,verifyEntity,validateLegacyMap,ENTITY_FORMAT,entityRef} from './codec.mjs'
import {canonicalJSON,sha256,digestOK,byteLength,CANONICAL_FORMAT} from './canonical.mjs'
import {sql,all,getHead,writeRows,payloadStatements,content,reject,currentRev} from './d1.mjs'
import {activate,fingerprint} from './migration.mjs'
import {sweepAbandoned} from './retention.mjs'
import {currentDiary,DIARY_LIMIT,revisionOK} from '../persistence.mjs'
export const STEP_ROWS=20,STEP_BYTES=192*1024
const token=v=>typeof v==='string'&&/^[a-zA-Z0-9_-]{16,80}$/.test(v)
// `expired`: ya no puede activarse, porque la cuenta avanzó sin ella. Lo que llegó a activarse conserva su respuesta.
const job=(db,u,g)=>sql(db,`SELECT gen,base,origin,manifest,mapping,count,progress,state,mode,
 base<>${currentRev('aire_generations.uid')} AND NOT EXISTS(SELECT 1 FROM aire_commits c WHERE c.uid=aire_generations.uid AND c.gen=aire_generations.gen) AS expired
 FROM aire_generations WHERE uid=? AND gen=?`,u,g).first()
const usable=j=>j.expired?reject(409,'La cuenta cambió. Empieza de nuevo.'):j
const progress=j=>({generation:j.gen,progress:j.progress,count:j.count,state:j.state})
export const beginSteps=(db,u,data)=>begin(db,u,data,'migration')
// Restaurar una copia dentro del formato nuevo: mismos pasos, sobre la revisión actual, que se conserva.
export const beginRestore=(db,u,data)=>begin(db,u,data,'restore')
async function begin(db,u,{generation:g,base,origin,manifest,count,legacyMap},mode){
 if(!token(g)||!revisionOK(base)||base<1||!digestOK(origin)||!digestOK(manifest)||!Number.isSafeInteger(count)||count<1||count>100000)reject(400,'Preparación no válida')
 try{validateLegacyMap(legacyMap,origin)}catch{reject(400,'Correspondencia no válida')}
 const head=await getHead(db,u),source=mode==='restore'?head:head?null:await sql(db,'SELECT rev FROM diaries WHERE uid=?',u).first()
 if(source?.rev!==base&&head?.generation!==g)reject(409,'La cuenta cambió')
 // Antes de ocupar más sitio, se libera lo de un intento que ya no puede terminarse. Si falla, se reintenta luego.
 try{await sweepAbandoned(db,u)}catch{}
 const mapping=await payloadStatements(db,u,legacyMap)
 let j=await job(db,u,g)
 if(!j){
  // Si la cuenta avanza justo ahora, la revisión de partida queda vacía, no se admite y no se escribe nada.
  try{await db.batch([...mapping.writes,sql(db,`INSERT INTO aire_generations(uid,gen,base,source_rev,origin,manifest,mapping,count,progress,state,mode,created)
   VALUES(?1,?2,CASE WHEN ${currentRev('?1')}=?3 THEN ?3 END,?4,?5,?6,?7,?8,0,'preparing',?9,unixepoch()) ON CONFLICT(uid,gen) DO NOTHING`,u,g,base,mode==='restore'?null:base,origin,manifest,mapping.digest,count,mode)])
  }catch(e){const now=mode==='restore'?await getHead(db,u):await sql(db,'SELECT rev FROM diaries WHERE uid=?',u).first();if(now?.rev!==base)reject(409,'La cuenta cambió');throw e}
  j=await job(db,u,g)
 }
 if(j.mode!==mode||j.base!==base||j.origin!==origin||j.manifest!==manifest||j.count!==count||j.mapping!==mapping.digest)reject(409,'La preparación corresponde a otro contenido')
 return progress(usable(j))
}
export async function putStep(db,u,{generation:g,offset,rows}){
 if(!token(g)||!Number.isSafeInteger(offset)||offset<0||!Array.isArray(rows)||!rows.length||rows.length>STEP_ROWS)reject(400,'Tanda no válida')
 const j=await job(db,u,g);if(!j)reject(404,'Preparación no encontrada')
 usable(j)
 // Una respuesta perdida no duplica nada: se informa de hasta dónde se llegó.
 if(j.state!=='preparing'||j.progress!==offset)return progress(j)
 if(offset+rows.length>j.count)reject(400,'Tanda no válida')
 try{for(const r of rows)await verifyEntity(r)}catch{reject(422,'Registro no válido')}
 try{
  await db.batch([sql(db,`UPDATE aire_generations SET progress=CASE WHEN progress=? AND state='preparing' AND base=${currentRev('aire_generations.uid')} THEN ? ELSE NULL END WHERE uid=? AND gen=?`,offset,offset+rows.length,u,g),
   ...await writeRows(db,u,g,j.base+1,rows.map(row=>({row})))])
 }catch(e){const now=await job(db,u,g);usable(now);if(now.progress!==offset)return progress(now);throw e}
 return progress(await job(db,u,g))
}
// Comprueba el conjunto por sus huellas y lo activa en una sola operación.
export async function finishSteps(db,u,{generation:g}){
 if(!token(g))reject(400,'Preparación no válida')
 let j=await job(db,u,g);if(!j)reject(404,'Preparación no encontrada')
 usable(j)
 if(j.progress!==j.count)reject(409,'La preparación no está completa')
 if(j.state==='preparing'){
  const rows=await all(sql(db,'SELECT kind,k AS key,digest FROM aire_current WHERE uid=? AND gen=?',u,g))
  if(rows.length!==j.count||await fingerprint({format:ENTITY_FORMAT,canonical:CANONICAL_FORMAT,origin:j.origin,legacyMap:await content(db,u,j.mapping),rows})!==j.manifest)reject(422,'La copia no coincide')
  await sql(db,"UPDATE aire_generations SET state='sealed' WHERE uid=? AND gen=? AND state='preparing' AND progress=count",u,g).run()
 }
 const head=await getHead(db,u),again=j.mode==='restore';if(head?.generation===g)return head
 if(again?head?.rev!==j.base:head)reject(409,'La cuenta cambió')
 const source=again?null:await sql(db,'SELECT body FROM diaries WHERE uid=?',u).first()
 await activate(db,u,{generation:g,manifest:j.manifest,operationId:'activar-'+g.slice(-60),sourceRaw:source?.body})
 return getHead(db,u)
}
// Vuelve al diario único con todo lo registrado después. Lo anterior y las piezas se conservan.
export async function goBack(db,u,{generation:g,rev,body}){
 if(!token(g)||!revisionOK(rev)||rev<1||typeof body!=='string')reject(400,'Vuelta atrás no válida')
 if(byteLength(body)>DIARY_LIMIT)reject(413,'El diario ya no cabe en el formato anterior')
 let log=null;try{log=JSON.parse(body)}catch{}
 if(!log||!currentDiary(log))reject(400,'Diario no válido')
 const next=rev+1,hash=await sha256(rev+':'+body),done=async()=>{const r=await sql(db,'SELECT rev,operation_hash AS hash FROM diaries WHERE uid=?',u).first();return r?.rev===next&&r.hash===hash&&!await getHead(db,u)?{rev:next}:null}
 try{
  await db.batch([
   // Si la cuenta cambió, el valor vacío no se admite y se anula todo.
   sql(db,'UPDATE aire_heads SET rev=CASE WHEN gen=? AND rev=? THEN rev ELSE NULL END WHERE uid=?',g,rev,u),
   sql(db,'DELETE FROM aire_heads WHERE uid=?',u),
   sql(db,`INSERT INTO diary_revisions(uid,rev,body,captured_at,reason,body_hash,protected) SELECT uid,rev,body,unixepoch(),'migration',operation_hash,1 FROM diaries WHERE uid=? ON CONFLICT(uid,rev) DO NOTHING`,u),
   sql(db,'UPDATE diaries SET body=?,rev=CASE WHEN rev<? THEN ? ELSE NULL END,operation_id=NULL,operation_hash=? WHERE uid=?',body,next,next,hash,u)
  ])
 }catch(e){const ok=await done();if(ok)return ok;const h=await getHead(db,u);if(h?.generation!==g||h.rev!==rev)reject(409,'La cuenta cambió');throw e}
 return await done()||reject(409,'La cuenta cambió')
}
// En el dispositivo: separa, comprueba y envía. `send(paso,datos)` devuelve la respuesta del servidor.
export async function migrateFromDevice({raw,rev,send,onProgress}){
 const {snapshot}=await importV9(raw)
 return sendSteps({snapshot,rev,send,onProgress,generation:'piezas-'+rev+'-'+snapshot.origin.slice(0,24)})
}
export async function restoreFromDevice({snapshot,rev,send,onProgress}){
 return sendSteps({snapshot,rev,send,onProgress,generation:'copia-'+rev+'-'+(await fingerprint(snapshot)).slice(0,24)})
}
async function sendSteps({snapshot:s,rev,send,generation,onProgress=()=>{}}){
 const manifest=await fingerprint(s),rows=s.rows.slice().sort((a,b)=>entityRef(a.kind,a.key)<entityRef(b.kind,b.key)?-1:1)
 let at=await send('empezar',{generation,base:rev,origin:s.origin,manifest,count:rows.length,legacyMap:s.legacyMap})
 onProgress(at.progress,rows.length)
 while(at.progress<rows.length){
  const page=[];let size=0
  for(const row of rows.slice(at.progress,at.progress+STEP_ROWS)){const n=byteLength(canonicalJSON(row));if(size&&size+n>STEP_BYTES)break;page.push(row);size+=n}
  const next=await send('guardar',{generation,offset:at.progress,rows:page})
  if(next.progress<=at.progress)throw Error('La preparación no avanza')
  at=next;onProgress(at.progress,rows.length)
 }
 return send('activar',{generation})
}
