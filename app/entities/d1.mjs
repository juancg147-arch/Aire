// Server-only adapter. No DDL or implicit migration on any public request.
import {canonicalJSON,sha256,encodePayload,decodePayload,CHUNK_BYTES,CANONICAL_FORMAT,byteLength,jsonClone} from './canonical.mjs'
import {entityKindOK,entityRef,keyType,idKey,verifyEntity,ENTITY_FORMAT} from './codec.mjs'
import {commandDigest,relationsOf,MAX_PAGE,createReferenceRepository} from './repository.mjs'
import {validWeeks} from '../week-config.mjs'
import {validDay} from '../agenda.mjs'
import {assertKept,pruneAfter} from './retention.mjs'

export function reject(status,message){throw Object.assign(Error(message),{status})}
export function sql(db,text,...args){const s=db.prepare(text);return args.length?s.bind(...args):s}
export const all=async(stmt)=>(await stmt.all()).results
export const getHead=(db,u)=>sql(db,'SELECT gen AS generation,rev FROM aire_heads WHERE uid=?',u).first()
export const ref=r=>entityRef(r.kind,r.key)
// Revisión vigente de la cuenta de `u` (una expresión SQL), sea cual sea su formato. Nunca retrocede: una preparación
// que parte de otra ya no podrá activarse, y esa condición basta para invalidarla sin guardar ningún aviso.
export function currentRev(u){return `COALESCE((SELECT h.rev FROM aire_heads h WHERE h.uid=${u}),(SELECT d.rev FROM diaries d WHERE d.uid=${u}),0)`}
export const metaColumns='kind,k AS key,parent,rank,day,digest,body AS payloadDigest,size,rev'
export const metadata=r=>({...r,parent:r.parent||null})
const nowOK=n=>Number.isSafeInteger(n)&&n>=0
const validKey=s=>typeof s==='string'&&byteLength(s)<=8192
export async function assertHead(db,u,h){
 const t=await getHead(db,u)
 if(!t||t.generation!==h.generation||t.rev!==h.rev)reject(409,'La revisión cambió. Actualiza la consulta.')
}
export async function content(db,u,digest){
 const m=await sql(db,'SELECT bytes,parts FROM aire_payloads WHERE uid=? AND digest=?',u,digest).first()
 if(!m||m.bytes<1||m.parts!==Math.ceil(m.bytes/CHUNK_BYTES))reject(503,'Contenido incompleto')
 const chunks=[]
 for(let i=0;i<m.parts;i+=4){
  const rs=await all(sql(db,'SELECT seq,data FROM aire_chunks WHERE uid=? AND digest=? AND seq>=? AND seq<? ORDER BY seq',u,digest,i,i+4))
  for(const a of rs)chunks.push({seq:a.seq,data:new Uint8Array(a.data)})
 }
 return decodePayload({format:CANONICAL_FORMAT,digest,byteCount:m.bytes,chunkCount:m.parts,chunkBytes:CHUNK_BYTES,chunks})
}
const READ_BYTES=512*1024
export const readRow=async(db,u,m)=>checkRow(m,await content(db,u,m.payloadDigest))
async function checkRow(m,payload){
 const {kind,key,parent,rank,digest,payloadDigest}=m
 const row={kind,key,parent:parent||null,rank,digest,payloadDigest,payload}
 await verifyEntity(row)
 if(byteLength(canonicalJSON(payload))!==m.size||dateOf(row)!==m.day)reject(503,'Índice inconsistente')
 return row
}
// El plan gratuito de Cloudflare limita las consultas por petición: los registros pequeños se leen juntos.
export async function readRows(db,u,ms){
 const small=ms.filter(m=>m.size<=CHUNK_BYTES),bodies=new Map(),rows=[]
 for(let i=0;i<small.length;){
  const digests=new Set();let size=0
  for(;i<small.length&&digests.size<100&&(!size||size+small[i].size<=READ_BYTES);i++){digests.add(small[i].payloadDigest);size+=small[i].size}
  for(const r of await all(sql(db,`SELECT p.digest,p.bytes,c.data FROM aire_payloads p JOIN aire_chunks c ON c.uid=p.uid AND c.digest=p.digest AND c.seq=0
   WHERE p.uid=? AND p.parts=1 AND p.digest IN (SELECT value FROM json_each(?))`,u,JSON.stringify([...digests]))))bodies.set(r.digest,r)
 }
 for(const m of ms){
  if(m.size>CHUNK_BYTES){rows.push(await readRow(db,u,m));continue}
  const b=bodies.get(m.payloadDigest);if(!b)reject(503,'Contenido incompleto')
  rows.push(await checkRow(m,await decodePayload({format:CANONICAL_FORMAT,digest:b.digest,byteCount:b.bytes,chunkCount:1,chunkBytes:CHUNK_BYTES,chunks:[{seq:0,data:new Uint8Array(b.data)}]})))
 }
 return rows
}
export function dateOf(row){return typeof row.payload.date==='string'&&validDay(row.payload.date)?row.payload.date:null}
export async function payloadStatements(db,u,payload,expected){
 const p=await encodePayload(payload)
 if(expected&&expected!==p.digest)reject(422,'Huella no válida')
 const writes=p.chunks.map(c=>sql(db,'INSERT INTO aire_chunks(uid,digest,seq,data) VALUES(?,?,?,?) ON CONFLICT(uid,digest,seq) DO UPDATE SET data=NULL WHERE data<>excluded.data',u,p.digest,c.seq,c.data.buffer))
 writes.push(sql(db,'INSERT INTO aire_payloads(uid,digest,bytes,parts) VALUES(?,?,?,?) ON CONFLICT(uid,digest) DO UPDATE SET bytes=NULL WHERE bytes<>excluded.bytes OR parts<>excluded.parts',u,p.digest,p.byteCount,p.chunkCount))
 return {writes,digest:p.digest,size:p.byteCount}
}
export const fullColumns='uid,gen,kind,k,parent,rank,day,digest,body,size,rev'
const PAIRS="(SELECT json_extract(value,'$[0]'),json_extract(value,'$[1]') FROM json_each(?))"
const columns=n=>Array.from({length:n},(_,i)=>`json_extract(value,'$[${i}]')`).join(',')
// Una sentencia por tabla, sea cual sea el número de registros. Los bloques binarios van aparte:
// D1 admite 100 valores por sentencia.
export async function writeRows(db,u,g,rev,items){
 const chunks=[],payloads=[],versions=[],current=[],links=[]
 for(const {row,remove=false} of items){
  if(!validKey(row.key)||!validKey(row.parent??''))reject(413,'Clave demasiado grande')
  let size=0
  if(!remove){
   const p=await encodePayload(row.payload)
   if(row.payloadDigest&&row.payloadDigest!==p.digest)reject(422,'Huella no válida')
   size=p.byteCount;payloads.push([p.digest,p.byteCount,p.chunkCount])
   for(const c of p.chunks)chunks.push([u,p.digest,c.seq,c.data.buffer])
  }
  const x=[row.kind,row.key,row.parent??'',row.rank,dateOf(row),row.digest,row.payloadDigest,size]
  versions.push([...x,remove?1:0])
  if(remove)continue
  current.push(x)
  for(const r of relationsOf(row)){if(!validKey(r.key))reject(413,'Referencia demasiado larga');links.push([row.kind,row.key,r.kind,r.key,r.role])}
 }
 const writes=[]
 for(let i=0;i<chunks.length;){
  const page=[];let size=0
  for(;i<chunks.length&&page.length<25&&(!size||size+chunks[i][3].byteLength<=READ_BYTES);i++){page.push(chunks[i]);size+=chunks[i][3].byteLength}
  writes.push(sql(db,'INSERT INTO aire_chunks(uid,digest,seq,data) VALUES'+page.map(()=>'(?,?,?,?)').join(',')+' ON CONFLICT(uid,digest,seq) DO UPDATE SET data=NULL WHERE data<>excluded.data',...page.flat()))
 }
 if(payloads.length)writes.push(sql(db,`INSERT INTO aire_payloads(uid,digest,bytes,parts) SELECT ?,${columns(3)} FROM json_each(?) WHERE true
  ON CONFLICT(uid,digest) DO UPDATE SET bytes=NULL WHERE bytes<>excluded.bytes OR parts<>excluded.parts`,u,JSON.stringify(payloads)))
 writes.push(sql(db,`INSERT INTO aire_versions(uid,gen,rev,kind,k,parent,rank,day,digest,body,size,removed) SELECT ?,?,?,${columns(9)} FROM json_each(?)`,u,g,rev,JSON.stringify(versions)))
 if(current.length)writes.push(sql(db,`INSERT INTO aire_current(uid,gen,rev,kind,k,parent,rank,day,digest,body,size) SELECT ?,?,?,${columns(8)} FROM json_each(?)`,u,g,rev,JSON.stringify(current)))
 if(links.length)writes.push(sql(db,`INSERT INTO aire_refs(uid,gen,kind,k,target,dest,role) SELECT ?,?,${columns(5)} FROM json_each(?)`,u,g,JSON.stringify(links)))
 return writes
}
export async function queryWindow(db,u,h,options={}){
 const {kind,parent=null,from=null,to=null,limit=25,cursor=null,order='rank',target=null,dest=null}=options
 const linked=target!==null
 if(!Number.isInteger(limit)||limit<1||limit>MAX_PAGE||!['date','rank'].includes(order)||!linked&&!entityKindOK(kind)||linked&&(!validKey(target)||!validKey(dest))||parent!==null&&!validKey(parent)||from!==null&&!validDay(from)||to!==null&&!validDay(to)||from&&to&&to<from)reject(400,'Consulta no válida')
 const scope=await sha256(canonicalJSON([u,h.generation,h.rev,kind??null,parent,from,to,order,target,dest]))
 if(cursor&&cursor.scope!==scope)reject(409,'Página desfasada o filtros distintos')
 if(cursor&&(!validKey(cursor.key)||(linked?!validKey(cursor.kind):order==='rank'?!nowOK(cursor.position):typeof cursor.position!=='string')))reject(400,'Cursor no válido')
 const args=[u,h.generation],pred=['uid=?','gen=?']
 let orderBy
 if(linked){
  pred.push('target=?','dest=?');args.push(target,dest)
  if(cursor){pred.push('(kind,k)>(?,?)');args.push(cursor.kind,cursor.key)}
  orderBy='kind,k'
 }else{
  pred.push('kind=?','parent=?');args.push(kind,parent??'')
  if(from!==null){pred.push('day>=?');args.push(from)}
  if(to!==null){pred.push('day<=?');args.push(to)}
  const field=order==='date'?(from!==null||to!==null?'day':"coalesce(day,'')"):'rank'
  if(cursor){pred.push('('+field+',k)>(?,?)');args.push(cursor.position,cursor.key)}
  orderBy=field+',k'
 }
 args.push(limit+1)
 const select=linked?'SELECT DISTINCT kind,k AS key FROM aire_refs':'SELECT '+metaColumns+' FROM aire_current'
 const rs=await all(sql(db,select+' WHERE '+pred.join(' AND ')+' ORDER BY '+orderBy+' LIMIT ?',...args))
 await assertHead(db,u,h)
 const more=rs.length>limit,rows=rs.slice(0,limit).map(x=>linked?x:metadata(x)),last=rows.at(-1)
 return {head:h,rows,next:more?{scope,key:last.key,...(linked?{kind:last.kind}:{position:order==='date'?last.day??'':last.rank})}:null}
}
export async function getMeta(db,u,h,kind,key){
 return sql(db,'SELECT '+metaColumns+' FROM aire_current WHERE uid=? AND gen=? AND kind=? AND k=?',u,h.generation,kind,key).first()
}
export async function entityAt(db,u,rev,kind,key){
 if(!nowOK(rev)||!entityKindOK(kind)||!validKey(key))reject(400,'Referencia inválida')
 const m=await sql(db,`SELECT ${metaColumns},removed FROM aire_versions WHERE uid=? AND gen=? AND kind=? AND k=? AND rev<=? ORDER BY rev DESC LIMIT 1`,u,await assertKept(db,u,rev),kind,key,rev).first()
 if(!m||m.removed)reject(404,'Registro no disponible')
 return readRow(db,u,m)
}
export async function receipt(db,u,op,digest){
 const r=await sql(db,'SELECT c.rev,c.digest,c.gen AS generation,h.rev AS latestRev FROM aire_commits c JOIN aire_heads h ON h.uid=c.uid WHERE c.uid=? AND c.op=?',u,op).first()
 if(!r)return null
 if(r.digest!==digest)reject(409,'Operación con contenido distinto')
 return {...r,uid:u,operationId:op}
}
// Build a closed subset of real linked entities. All required collection
// markers, reference plans and at least one real cycle are retained. The pure
// v9 validator checks both states. Unsupported high-fanout work fails closed.
async function dependencySet(db,u,h,c){
 const g=h.generation,rows=new Map(),old=new Map(),plans=new Set(),cycles=new Set(),macros=new Set(),mesos=new Set()
 let bytes=0
 const seen=new Set()
 const load=async ms=>{
  const fresh=ms.filter(m=>m&&!rows.has(ref(m)))
  for(const m of fresh)bytes+=m.size
  if(rows.size+fresh.length>128||bytes>4*1024*1024)reject(413,'Se requiere preparación por lotes')
  for(const r of await readRows(db,u,fresh))rows.set(ref(r),r)
 }
 const select=async(pred,...args)=>load(await all(sql(db,'SELECT '+metaColumns+' FROM aire_current WHERE uid=? AND gen=? AND '+pred+' LIMIT 129',u,g,...args)))
 const many=async pairs=>{
  const missing=pairs.filter(([kind,key])=>{const k=entityRef(kind,key);if(seen.has(k))return false;seen.add(k);return !rows.has(k)})
  if(missing.length)await select('(kind,k) IN '+PAIRS,JSON.stringify(missing))
  return pairs.map(([kind,key])=>rows.get(entityRef(kind,key))??null)
 }
 const one=async(kind,key)=>(await many([[kind,key]]))[0]
 const valid=c.changes.map(change=>change.row||change).filter(x=>validKey(x.key))
 await many([['root','$root'],...valid.map(x=>[x.kind,x.key])])
 const root=await one('root','$root')
 if(!root)reject(503,'Falta la raíz')
 await select("kind='referencePlan'")
 const basic=async kind=>{const m=await sql(db,'SELECT '+metaColumns+' FROM aire_current WHERE uid=? AND gen=? AND kind=? ORDER BY parent,rank LIMIT 1',u,g,kind).first();await load([m]);return m}
 const first=await basic('cycle');cycles.add(first.key)
 const firstMeso=await basic('meso');mesos.add(firstMeso.key)
 // Quién ocupa ya el lugar de cada registro que llega.
 const places=c.changes.filter(x=>x.op==='put').map(({row:r})=>[r.kind,r.parent??'',r.rank])
 if(places.length)await select(`(kind,parent,rank) IN (SELECT ${columns(3)} FROM json_each(?))`,JSON.stringify(places))
 // Dates, plans, session links and ranks are checked across the whole projection.
 const touched=new Set()
 function trace(r){
  if(!r)return
  if(r.kind==='plan'){plans.add(r.key);if(r.parent)cycles.add(r.parent)}
  if(['session','occurrence'].includes(r.kind)&&r.payload.pid)plans.add(idKey(r.payload.pid))
  if(r.kind==='session'&&r.payload.oid)touched.add(idKey(r.payload.oid))
  if(r.kind==='session'&&r.payload.cid)cycles.add(idKey(r.payload.cid))
 }
 for(const change of c.changes){
  const x=change.row||change
  if(!['session','plan','occurrence','day','activity','custom','routine','group','preset','goal','exercisePref','methodPref','root'].includes(x.kind))reject(422,'Operación de estructura aún no habilitada')
  if(!validKey(x.key))reject(400,'Clave inválida')
  const existing=await one(x.kind,x.key)
  if((existing?.digest??null)!==change.expected)reject(409,'Entidad modificada')
  if(existing)old.set(ref(x),existing)
  if(change.op==='put'){
   const r=change.row
   await verifyEntity(r)
   if(keyType(r.key)==='legacy'&&!existing)reject(422,'No se puede inventar un registro antiguo')
   if(r.kind==='session'&&!existing&&(!r.payload.sessionId||!r.payload.pid))reject(422,'Sesión sin identidad')
   if(r.kind==='session'&&existing&&r.rank!==existing.rank)reject(422,'No se puede reordenar una ejecución ya registrada')
   if(r.kind==='root'){
    // Only preferences and validated weekly settings may change here. A v9 diary
    // without libraryPrefs may declare its two collection markers once,
    // atomically with the first preference. No arbitrary collection edits.
    const paths=['libraryPrefs.exercisePrefs','libraryPrefs.methodPrefs']
    const firstPreference=paths.every(p=>!root.payload.collections.includes(p)&&r.payload.collections.includes(p))&&
      c.changes.some(x=>x.op==='put'&&['methodPref','exercisePref'].includes(x.row.kind)&&x.expected===null)
    const weeks=r.payload.fields?.weeklyPlans
    if(!validWeeks(weeks))reject(422,'Configuración semanal no válida')
    const retained=new Set((weeks||[]).map(w=>w.start))
    if(root.payload.fields.weeklyPlans?.some(w=>!retained.has(w.start)))reject(422,'Faltan semanas guardadas')
    const fixed=p=>{const a=jsonClone(p);for(const k of ['preferences','muted','fatigueLimit','chosen','weeklyPlans'])delete a.fields[k]
      if(firstPreference)a.collections=a.collections.filter(k=>!paths.includes(k))
      return canonicalJSON(a)}
    if(fixed(r.payload)!==fixed(root.payload))reject(422,'Cambio estructural de raíz')
   }
   trace(r)
  }
  trace(existing)
 }
 if(c.changes.some(x=>(x.row||x).kind==='session')){
  // The only unfinished session must be last. Include both the current
  // tail and its dependencies, including when a new order is requested.
  const tail=await sql(db,"SELECT "+metaColumns+" FROM aire_current WHERE uid=? AND gen=? AND kind='session' ORDER BY rank DESC LIMIT 1",u,g).first()
  if(tail){await load([tail]);trace(rows.get(ref(tail)))}
 }
 for(const r of rows.values())trace(r)
 for(const o of await many([...touched].map(k=>['occurrence',k])))trace(o)
 for(const p of await many([...plans].map(k=>['plan',k])))trace(p)
 if(plans.size)await select("kind IN ('occurrence','session') AND (kind,k) IN (SELECT kind,k FROM aire_refs WHERE uid=? AND gen=? AND target='plan' AND dest IN (SELECT value FROM json_each(?)))",u,g,JSON.stringify([...plans]))
 for(const r of await many([...cycles].map(k=>['cycle',k]))){if(!r)reject(422,'Microciclo inexistente');if(r.payload.meso)mesos.add(idKey(r.payload.meso))}
 // Retain a plan that remains in each cycle after moves/deletions.
 const kept=new Set(),candidates=(await all(sql(db,`SELECT kind,key,parent,rank,day,digest,payloadDigest,size,rev FROM (SELECT ${metaColumns},row_number() OVER (PARTITION BY parent ORDER BY rank) AS n FROM aire_current WHERE uid=? AND gen=? AND kind='plan' AND parent IN (SELECT value FROM json_each(?))) WHERE n<=33 ORDER BY parent,n`,u,g,JSON.stringify([...cycles]))))
  .filter(p=>{if(kept.has(p.parent))return false;if(!old.has(ref(p)))kept.add(p.parent);return true})
 await load(candidates)
 for(const r of await many([...mesos].map(k=>['meso',k])))if(r?.payload.macroId)macros.add(idKey(r.payload.macroId))
 await many([...macros].map(k=>['macro',k]))
 for(const kind of ['methodPref','exercisePref']){
  const changes=c.changes.filter(x=>(x.row||x).kind===kind)
  if(!changes.length)continue
  const {n}=await sql(db,'SELECT count(*) n FROM aire_current WHERE uid=? AND gen=? AND kind=?',u,g,kind).first()
  if(n+changes.reduce((sum,x)=>sum+(x.op==='delete'?-1:x.expected===null?1:0),0)>3000)reject(422,'Demasiadas fichas')
 }
 const generation=await sql(db,'SELECT origin FROM aire_generations WHERE uid=? AND gen=?',u,g).first()
 const legacyMap=[]
 for(const r of rows.values())if(keyType(r.key)==='legacy'){
  const [,sourceDigest,path,index]=JSON.parse(r.key)
  legacyMap.push({kind:r.kind,key:r.key,sourceDigest,path,index})
 }
 const snap={format:ENTITY_FORMAT,canonical:CANONICAL_FORMAT,origin:generation.origin,rows:[...rows.values()],legacyMap}
 await assertHead(db,u,h)
 const repo=await createReferenceRepository({uid:u,generation:g,rev:h.rev,snapshot:snap})
 await repo.executeCommand(c)
 return old
}
export async function executeD1(db,u,input,approval=null){
 const c=jsonClone(input)
 if(!u||c.uid!==u)reject(403,'Cuenta incorrecta')
 let digest
 try{digest=await commandDigest(c)}catch(e){reject(e.code==='TOO_LARGE'?413:400,'Comando no válido')}
 const replay=()=>receipt(db,u,c.operationId,digest)
 const prior=await replay();if(prior)return prior
 const h=await getHead(db,u)
 if(!h||c.generation!==h.generation||h.rev!==c.baseRev){const ack=await replay();if(ack)return ack;reject(409,'Actualiza la revisión')}
 const g=h.generation,rev=h.rev+1
 try{
  let old
  try{old=await dependencySet(db,u,h,c)}catch(e){
   if(e.status||String(e.message).includes('D1_'))throw e
   reject(e.code==='CONFLICT'?409:422,'Cambios incompatibles con el diario')
  }
  // Missing/stale head yields NULL in a NOT NULL column. D1 rolls back
  // the batch rather than allowing a no-op CAS followed by detached writes.
  const writes=[sql(db,`INSERT INTO aire_commits(uid,gen,rev,op,digest,reason,created)
    VALUES(?,?,(SELECT rev+1 FROM aire_heads WHERE uid=? AND gen=? AND rev=?),?,?,'edit',unixepoch())`,u,g,u,g,h.rev,c.operationId,digest)]
  if(old.size){
   const keys=JSON.stringify([...old.values()].map(r=>[r.kind,r.key]))
   for(const t of ['aire_refs','aire_current'])writes.push(sql(db,`DELETE FROM ${t} WHERE uid=? AND gen=? AND (kind,k) IN ${PAIRS}`,u,g,keys))
  }
  writes.push(...await writeRows(db,u,g,rev,c.changes.map(x=>({row:x.row||old.get(ref(x)),remove:x.op==='delete'}))))
  writes.push(sql(db,'UPDATE aire_heads SET rev=? WHERE uid=? AND gen=? AND rev=?',rev,u,g,h.rev))
  if(approval)writes.push(sql(db,`INSERT INTO aire_proposal_decisions(uid,id,decision,selection,digest,operation_id,command_digest,rev,created)
    VALUES(?,(SELECT id FROM aire_proposals WHERE uid=? AND id=? AND gen=? AND base_rev=? AND digest=?),'applied',?,?,?,?,?,unixepoch())`,
    u,u,approval.id,g,h.rev,approval.proposalDigest,approval.selection,approval.digest,c.operationId,digest,rev))
  await db.batch(writes)
 }catch(e){
  const ack=await replay();if(ack)return ack
  await assertHead(db,u,h);throw e
 }
 const ack=await replay();if(!ack)reject(503,'No se pudo confirmar la operación')
 await pruneAfter(db,u,ack.rev)
 return ack
}
