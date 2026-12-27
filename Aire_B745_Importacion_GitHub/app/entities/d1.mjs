// Server-only adapter. No DDL or implicit migration on any public request.
import {canonicalJSON,sha256,encodePayload,decodePayload,CHUNK_BYTES,CANONICAL_FORMAT,byteLength,jsonClone} from './canonical.mjs'
import {entityKindOK,entityRef,keyType,idKey,verifyEntity,ENTITY_FORMAT} from './codec.mjs'
import {commandDigest,relationsOf,MAX_PAGE,createReferenceRepository} from './repository.mjs'
import {validWeeks} from '../week-config.mjs'
import {validDay} from '../agenda.mjs'

export function reject(status,message){throw Object.assign(Error(message),{status})}
export function sql(db,text,...args){const s=db.prepare(text);return args.length?s.bind(...args):s}
export const all=async(stmt)=>(await stmt.all()).results
export const getHead=(db,u)=>sql(db,'SELECT gen AS generation,rev FROM aire_heads WHERE uid=?',u).first()
export const ref=r=>entityRef(r.kind,r.key)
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
export async function readRow(db,u,m){
 const {kind,key,parent,rank,digest,payloadDigest}=m,payload=await content(db,u,payloadDigest)
 const row={kind,key,parent:parent||null,rank,digest,payloadDigest,payload}
 await verifyEntity(row)
 if(byteLength(canonicalJSON(payload))!==m.size||dateOf(row)!==m.day)reject(503,'Índice inconsistente')
 return row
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
export async function writeRow(db,u,g,rev,row,remove=false){
 if(!validKey(row.key)||!validKey(row.parent??''))reject(413,'Clave demasiado grande')
 const {writes,size}=remove?{writes:[],size:0}:await payloadStatements(db,u,row.payload,row.payloadDigest)
 const args=[u,g,row.kind,row.key,row.parent??'',row.rank,dateOf(row),row.digest,row.payloadDigest,size,rev]
 writes.push(sql(db,'INSERT INTO aire_versions('+fullColumns+',removed) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)',...args,remove?1:0))
 if(!remove){
  writes.push(sql(db,'INSERT INTO aire_current('+fullColumns+') VALUES(?,?,?,?,?,?,?,?,?,?,?)',...args))
  const refs=relationsOf(row)
  if(refs.some(x=>!validKey(x.key)))reject(413,'Referencia demasiado larga')
  if(refs.length)writes.push(sql(db,`INSERT INTO aire_refs(uid,gen,kind,k,target,dest,role)
   SELECT ?,?,?,?,json_extract(value,'$.kind'),json_extract(value,'$.key'),json_extract(value,'$.role') FROM json_each(?)`,u,g,row.kind,row.key,JSON.stringify(refs)))
 }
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
 const m=await sql(db,`SELECT ${metaColumns},removed FROM aire_versions WHERE uid=? AND gen=(SELECT gen FROM aire_commits WHERE uid=? AND rev=?) AND kind=? AND k=? AND rev<=? ORDER BY rev DESC LIMIT 1`,u,u,rev,kind,key,rev).first()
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
 const load=async m=>{
  if(!m)return
  const k=ref(m)
  if(rows.has(k))return rows.get(k)
  bytes+=m.size
  if(rows.size>=128||bytes>4*1024*1024)reject(413,'Se requiere preparación por lotes')
  const r=await readRow(db,u,m);rows.set(k,r);return r
 }
 const one=async(kind,key)=>load(await getMeta(db,u,h,kind,key))
 const select=async(pred,...args)=>{
  const ms=await all(sql(db,'SELECT '+metaColumns+' FROM aire_current WHERE uid=? AND gen=? AND '+pred+' LIMIT 129',u,g,...args))
  for(const m of ms)await load(m)
 }
 const root=await one('root','$root')
 if(!root)reject(503,'Falta la raíz')
 await select("kind='referencePlan'")
 const basic=async kind=>load(await sql(db,'SELECT '+metaColumns+' FROM aire_current WHERE uid=? AND gen=? AND kind=? ORDER BY parent,rank LIMIT 1',u,g,kind).first())
 const first=await basic('cycle');cycles.add(first.key)
 const firstMeso=await basic('meso');mesos.add(firstMeso.key)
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
   await select('kind=? AND parent=? AND rank=?',r.kind,r.parent??'',r.rank)
   trace(r)
  }
  trace(existing)
 }
 if(c.changes.some(x=>(x.row||x).kind==='session')){
  // The only unfinished session must be last. Include both the current
  // tail and its dependencies, including when a new order is requested.
  const tail=await load(await sql(db,"SELECT "+metaColumns+" FROM aire_current WHERE uid=? AND gen=? AND kind='session' ORDER BY rank DESC LIMIT 1",u,g).first())
  trace(tail)
 }
 for(const r of rows.values())trace(r)
 for(const oid of touched)trace(await one('occurrence',oid))
 for(const pid of plans){
  trace(await one('plan',pid))
  await select("kind IN ('occurrence','session') AND (kind,k) IN (SELECT kind,k FROM aire_refs WHERE uid=? AND gen=? AND target='plan' AND dest=?)",u,g,pid)
 }
 for(const k of cycles){
  const r=await one('cycle',k);if(!r)reject(422,'Microciclo inexistente')
  if(r.payload.meso)mesos.add(idKey(r.payload.meso))
  // Retain a plan that remains in each cycle after moves/deletions.
  const candidates=await all(sql(db,"SELECT "+metaColumns+" FROM aire_current WHERE uid=? AND gen=? AND kind='plan' AND parent=? ORDER BY rank LIMIT 33",u,g,k))
  for(const p of candidates){await load(p);if(!old.has(ref(p)))break}
 }
 for(const k of mesos){const r=await one('meso',k);if(r?.payload.macroId)macros.add(idKey(r.payload.macroId))}
 for(const k of macros)await one('macro',k)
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
  for(const row of old.values()){
   writes.push(sql(db,'DELETE FROM aire_refs WHERE uid=? AND gen=? AND kind=? AND k=?',u,g,row.kind,row.key))
   writes.push(sql(db,'DELETE FROM aire_current WHERE uid=? AND gen=? AND kind=? AND k=?',u,g,row.kind,row.key))
  }
  for(const x of c.changes)writes.push(...await writeRow(db,u,g,rev,x.row||old.get(ref(x)),x.op==='delete'))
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
 return ack
}
