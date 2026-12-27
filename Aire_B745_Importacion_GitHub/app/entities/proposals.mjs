// Inbox is append-only, account scoped and separate from the diary.
// Only the authenticated review route may call decideProposal.
import {all,sql,getHead,assertHead,reject,executeD1,receipt} from './d1.mjs'
import {canonicalJSON,sha256,byteLength,jsonClone,parseStrictJSON} from './canonical.mjs'
import {idKey} from './codec.mjs'
import {command,reviseEntity,putChange} from './repository.mjs'
import {scopedReader} from './mcp-read.mjs'
import {validDay,validTime} from '../agenda.mjs'
import {metric} from '../engine.mjs'
const token=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{16,80}$/.test(x)
const ident=x=>typeof x==='string'&&x.length>0&&byteLength(x)<=2048
const exact=(x,keys)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k))
const check=(v,m='Propuesta no válida')=>{if(!v)reject(400,m)}
const hash=x=>sha256(canonicalJSON(x))
const equal=(a,b)=>canonicalJSON(a)===canonicalJSON(b)
function patch(x){
 if(x?.tipo==='parametro'){
  check(exact(x,['tipo','plan_id','slot_id','campo','valor'])&&ident(x.plan_id)&&ident(x.slot_id)&&['min','bpm'].includes(x.campo)&&Number.isInteger(x.valor)&&(x.campo==='min'?x.valor>=1&&x.valor<=120:x.valor>=20&&x.valor<=300),'Parámetro no válido')
 }else check(exact(x,['tipo','programacion_id','fecha','hora'])&&x.tipo==='programacion'&&ident(x.programacion_id)&&validDay(x.fecha)&&validTime(x.hora),'Programación no válida')
 return jsonClone(x)
}
async function inspectChanges(db,u,h,patches,at){
 const r=scopedReader(db,u,h),plans=new Map(),occurrences=new Map(),seen=new Set(),review=[]
 async function plan(id){
  if(plans.has(id))return plans.get(id)
  const row=await r.one('plan',idKey(id))
  if(!row)reject(404,'Plan no disponible')
  const s=await sql(db,"SELECT 1 AS found FROM aire_refs WHERE uid=? AND gen=? AND target='plan' AND dest=? AND kind='session' LIMIT 1",u,h.generation,row.key).first()
  if(s)reject(409,'Solo se admiten sesiones sin ejecución')
  const p={row,payload:jsonClone(row.payload),slots:new Set()};plans.set(id,p);return p
 }
 for(const [index,x] of patches.entries()){
  const key=x.tipo==='parametro'?canonicalJSON([x.plan_id,x.slot_id,x.campo]):canonicalJSON(['programacion',x.programacion_id])
  check(!seen.has(key),'Cambio repetido');seen.add(key)
  if(x.tipo==='parametro'){
   const p=await plan(x.plan_id),b=p.payload.items.find(i=>i.slotId===x.slot_id)
   if(!b)reject(404,'Ejercicio no disponible')
   check(x.campo!=='bpm'||metric(b),'El ejercicio no admite tempo')
   const before=b[x.campo]??null
   check(Number(before)!==x.valor||(x.campo==='min'&&b.autoMin===true),'Sin cambio en el parámetro')
   b[x.campo]=x.campo==='bpm'?String(x.valor):typeof before==='string'?String(x.valor):x.valor
   if(x.campo==='min'&&b.autoMin===true)b.autoMin=false
   if(!p.slots.has(x.slot_id)){b.revision=(b.revision||1)+1;p.slots.add(x.slot_id)}
   review.push({index,tipo:x.tipo,plan:p.payload.title,ejercicio:b.name||'',campo:x.campo,antes:before,despues:x.valor})
  }else{
   const row=await r.one('occurrence',idKey(x.programacion_id))
   if(!row)reject(404,'Programación no disponible')
   const o=jsonClone(row.payload),p=await plan(o.pid)
   check(o.state==='scheduled','Solo se admite reprogramar sesiones pendientes')
   check(o.date!==x.fecha||o.time!==x.hora,'Sin cambio de fecha u hora')
   review.push({index,tipo:x.tipo,plan:p.payload.title,antes:{fecha:o.date,hora:o.time},despues:{fecha:x.fecha,hora:x.hora}})
   o.changes.push({at,date:o.date,time:o.time,state:o.state,action:'reprogramada'})
   Object.assign(o,{date:x.fecha,time:x.hora})
   occurrences.set(row.key,{row,payload:o})
  }
 }
 const changes=[]
 for(const p of [...plans.values(),...occurrences.values()]){
  if(!equal(p.payload,p.row.payload))changes.push(putChange(await reviseEntity(p.row,{payload:p.payload}),p.row))
 }
 await assertHead(db,u,h)
 return {review,changes}
}
const rowFor=(db,u,id)=>sql(db,'SELECT * FROM aire_proposals WHERE uid=? AND id=?',u,id).first()
const decisionFor=(db,u,id)=>sql(db,'SELECT * FROM aire_proposal_decisions WHERE uid=? AND id=?',u,id).first()
async function expose(db,u,h,row){
 if(!row)reject(404,'Propuesta no disponible')
 const body=parseStrictJSON(row.body)
 if(await hash(body)!==row.digest)reject(503,'Propuesta inconsistente')
 const d=await decisionFor(db,u,row.id)
 return {id:row.id,revision:row.base_rev,generacion:row.gen,created:row.created,digest:row.digest,body,status:d?.decision??(h.rev===row.base_rev&&h.generation===row.gen?'pending':'stale'),decision:d?{selection:parseStrictJSON(d.selection),revision:d.rev,created:d.created}:null}
}
export async function createProposal(db,u,h,a){
 const texto=typeof a.texto==='string'?a.texto.trim():''
 check(texto.length>0&&texto.length<=3000,'Escribe una propuesta de hasta 3000 caracteres')
 const structured=a.cambios!==undefined
 const patches=structured?(check(Array.isArray(a.cambios)&&a.cambios.length>=1&&a.cambios.length<=12),a.cambios.map(patch)):[]
 if(structured)check(token(a.id_propuesta)&&Number.isSafeInteger(a.revision)&&ident(a.generacion),'Usa una identidad y revisión consultadas')
 const id=structured?a.id_propuesta:'texto-'+await hash([u,h.generation,h.rev,texto])
 const generation=structured?a.generacion:h.generation,base=structured?a.revision:h.rev
 const prior=await rowFor(db,u,id)
 if(prior){
  const v=await expose(db,u,h,prior)
  if(prior.base_rev!==base||prior.gen!==generation||!equal([v.body.texto,v.body.cambios],[texto,patches]))reject(409,'Identidad de propuesta ya utilizada')
  return v
 }
 if(base!==h.rev||generation!==h.generation)reject(409,'Consulta de nuevo la revisión')
 const created=Math.floor(Date.now()/1000)
 const review=structured?(await inspectChanges(db,u,h,patches,new Date(created*1000).toISOString())).review:[]
 const body={texto,cambios:patches,review},digest=await hash(body)
 check(byteLength(canonicalJSON(body))<=32768,'Propuesta demasiado extensa')
 await sql(db,`INSERT INTO aire_proposals(uid,id,gen,base_rev,body,digest,created)
 SELECT ?,?,?,?,?,?,? WHERE EXISTS(SELECT 1 FROM aire_heads WHERE uid=? AND gen=? AND rev=?)
 ON CONFLICT(uid,id) DO NOTHING`,u,id,generation,base,canonicalJSON(body),digest,created,u,generation,base).run()
 const saved=await rowFor(db,u,id)
 if(!saved||saved.digest!==digest)reject(409,'Revisión o propuesta modificada')
 return expose(db,u,await getHead(db,u),saved)
}
export async function listProposals(db,u,h,{before=null}={}){
 let cursor=[]
 if(before){try{cursor=parseStrictJSON(before)}catch{check(false,'Página no válida')}
  check(Array.isArray(cursor)&&cursor.length===2&&Number.isSafeInteger(cursor[0])&&token(cursor[1]),'Página no válida')}
 const rows=await all(sql(db,'SELECT * FROM aire_proposals WHERE uid=?'+(before?' AND (created,id)<(?,?)':'')+' ORDER BY created DESC,id DESC LIMIT 16',u,...cursor))
 const proposals=[]
 for(const row of rows.slice(0,15)){const x=await expose(db,u,h,row);proposals.push({id:x.id,status:x.status,created:x.created,texto:x.body.texto.slice(0,200),cambios:x.body.cambios.length})}
 const note=await sql(db,'SELECT message FROM notes WHERE uid=?',u).first()
 return {revision:h.rev,generacion:h.generation,proposals,next:rows.length>15?canonicalJSON([rows[14].created,rows[14].id]):null,legacyNote:note?.message??null}
}
export async function getProposal(db,u,h,id){check(token(id));return expose(db,u,h,await rowFor(db,u,id))}
export async function decideProposal(db,u,a){
 check(exact(a,['id','digest','decision','selection','approved'])&&token(a.id)&&a.approved===true&&['applied','rejected','reviewed'].includes(a.decision)&&Array.isArray(a.selection),'Requiere confirmación expresa')
 const h=await getHead(db,u),row=await rowFor(db,u,a.id)
 if(!h||!row)reject(404,'Propuesta no disponible')
 const p=await expose(db,u,h,row)
 check(a.digest===p.digest,'Revisa el contenido de la propuesta')
 let selection=[]
 if(a.decision==='applied'){
  check(a.selection.length>=1&&a.selection.length<=p.body.cambios.length,'Selecciona los cambios')
  const indices=new Set()
  for(const z of a.selection){
   const x=p.body.cambios[z?.index]
   check(Number.isInteger(z?.index)&&!!x&&!indices.has(z.index),'Selección no válida')
   indices.add(z.index)
   if(x.tipo==='parametro'){check(exact(z,['index','valor']));selection.push({index:z.index,valor:patch({...x,valor:z.valor}).valor})}
   else{check(exact(z,['index','fecha','hora']));const v=patch({...x,fecha:z.fecha,hora:z.hora});selection.push({index:z.index,fecha:v.fecha,hora:v.hora})}
  }
  selection.sort((a,b)=>a.index-b.index)
 }else check(!a.selection.length&&(a.decision==='rejected'||!p.body.cambios.length))
 const digest=await hash([p.digest,a.decision,selection])
 async function existing(){
  const d=await decisionFor(db,u,a.id)
  if(!d)return null
  if(d.digest!==digest)reject(409,'La propuesta ya tiene otra decisión')
  const ack=d.operation_id?await receipt(db,u,d.operation_id,d.command_digest):null
  if(d.decision==='applied'&&!ack)reject(503,'Decisión pendiente de comprobar')
  return {status:d.decision,revision:d.rev,receipt:ack}
 }
 const prior=await existing();if(prior)return prior
 if(a.decision==='applied'){
  if(p.status!=='pending')reject(409,'La propuesta se basa en una revisión anterior. Solicita otra.')
  const chosen=selection.map(({index,...values})=>({...p.body.cambios[index],...values}))
  const {changes}=await inspectChanges(db,u,h,chosen,new Date(row.created*1000).toISOString())
  const operationId='proposal-'+await hash([u,a.id])
  try{await executeD1(db,u,command({uid:u,generation:h.generation,baseRev:h.rev,operationId,changes}),{id:a.id,proposalDigest:p.digest,selection:canonicalJSON(selection),digest})}
  catch(e){const done=await existing();if(done)return done;throw e}
 }else await sql(db,`INSERT INTO aire_proposal_decisions(uid,id,decision,selection,digest,created)
 VALUES(?,?,?,?,?,unixepoch()) ON CONFLICT(uid,id) DO NOTHING`,u,a.id,a.decision,canonicalJSON(selection),digest).run()
 const done=await existing();if(!done)reject(503,'No se pudo confirmar la decisión')
 return done
}
