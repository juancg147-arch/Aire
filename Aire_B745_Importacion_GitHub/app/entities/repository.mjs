// B6.3b.1 · in-memory reference repository, not a hosted API.
// Only confirmed, fully validated candidate state becomes visible.
// Full-domain validation is deliberate in this reference implementation:
// the production adapter must replace it with bounded dependency checks,
// proven equivalent by the regression suite, before activating v2.
import {canonicalJSON,jsonClone,sha256,digestOK, byteLength} from './canonical.mjs'
import {assemble,reconstruct,verifyEntity,makeEntity,entityRef,keyType,idKey,duplicateExecutionPlans,copySnapshot,entityKindOK} from './codec.mjs'
import {exerciseId} from '../identity.mjs'
import {validDay} from '../agenda.mjs'
export const REPOSITORY_PROTOCOL='aire-repository-1'
export const MAX_CHANGES=32
export const MAX_PAGE=50
export const MAX_INLINE_BYTES=1024*1024
const record=x=>!!x&&typeof x==='object'&&!Array.isArray(x)
const exact=(o,keys)=>record(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k))
const ref=r=>entityRef(r.kind,r.key)
const text=x=>typeof x==='string'&&x.length>0
const seq=x=>Number.isSafeInteger(x)&&x>=0
const token=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{16,80}$/.test(x)
const cmp=(a,b)=>a<b?-1:a>b?1:0
const fail=(code,msg)=>{const e=Error(msg);e.code=code;throw e}
const compareRows=(a,b)=>cmp(a.kind,b.kind)||cmp(a.parent??'',b.parent??'')||a.rank-b.rank||cmp(a.key,b.key)
const rowCopy=r=>jsonClone(r)
export const putChange=(row,previous=null)=>({op:'put',expected:previous?.digest??null,row:rowCopy(row)})
export const deleteChange=row=>({op:'delete',expected:row.digest,kind:row.kind,key:row.key})
export async function reviseEntity(row,patch={}){
 const fields=['parent','rank','payload']
 if(!record(patch)||Object.keys(patch).some(k=>!fields.includes(k)))throw Error('No se puede cambiar la identidad de una entidad')
 return makeEntity({kind:row.kind,key:row.key,parent:row.parent,rank:row.rank,payload:row.payload,...patch})
}
function rowMap(rows){
 const map=new Map()
 for(const r of rows){const k=ref(r);if(map.has(k))throw Error('Identidad repetida');map.set(k,r)}
 return map
}
// Diff only between entity sets descended from the SAME imported origin/map.
// A fresh import of an edited monolithic diary is not a reliable identity match.
export async function diffSnapshots(priorInput,nextInput){
 const before=copySnapshot(priorInput),after=copySnapshot(nextInput)
 await reconstruct(before);await reconstruct(after)
 if(before.origin!==after.origin||canonicalJSON(before.legacyMap)!==canonicalJSON(after.legacyMap))throw Error('No hay correspondencia de origen verificada')
 const prior=rowMap(before.rows),next=rowMap(after.rows),changes=[]
 for(const k of new Set([...prior.keys(),...next.keys()])){
  const a=prior.get(k),b=next.get(k)
  if(a?.digest===b?.digest)continue
  changes.push(b?putChange(b,a):deleteChange(a))
 }
 return changes.sort((a,b)=>cmp(ref(a.row||a),ref(b.row||b)))
}
export function command({uid,generation,baseRev,operationId,changes}){
 const c={protocol:REPOSITORY_PROTOCOL,uid,generation,baseRev,operationId,changes:jsonClone(changes)}
 validateCommand(c)
 return c
}
function validateCommand(c){
 if(!exact(c,['protocol','uid','generation','baseRev','operationId','changes'])||c.protocol!==REPOSITORY_PROTOCOL||!text(c.uid)||!text(c.generation)||!seq(c.baseRev)||!seq(c.baseRev+1)||!token(c.operationId)||!Array.isArray(c.changes)||c.changes.length<1||c.changes.length>MAX_CHANGES)fail('INVALID','Comando no válido o demasiado grande')
 const seen=new Set()
 for(const x of c.changes){
  if(x?.op==='put'){
   if(!exact(x,['op','expected','row'])||x.expected!==null&&!digestOK(x.expected)||!record(x.row))fail('INVALID','Cambio no válido')
  }else if(x?.op==='delete'){
   if(!exact(x,['op','expected','kind','key'])||!digestOK(x.expected)||typeof x.kind!=='string'||typeof x.key!=='string')fail('INVALID','Eliminación no válida')
  }else fail('INVALID','Acción no válida')
  const k=ref(x.row||x)
  if(seen.has(k))fail('INVALID','La misma entidad aparece dos veces en el comando')
  seen.add(k)
 }
}
export async function commandDigest(c){const raw=canonicalJSON(c);validateCommand(c);if(byteLength(raw)>MAX_INLINE_BYTES)fail('TOO_LARGE','Comando inline demasiado grande · requiere preparación por fragmentos');return sha256(raw)}
function dateOf(r){return typeof r.payload.date==='string'&&validDay(r.payload.date)?r.payload.date:null}
export function relationsOf(r){
 const p=r.payload,refs=[]
 const add=(kind,key,role)=>{if(text(key))refs.push({kind,key,role})}
 if(r.kind==='plan'&&r.parent!==null)add('cycle',r.parent,'parent')
 if(r.kind==='cycle'&&text(p.meso))add('meso',idKey(p.meso),'parent')
 if(r.kind==='meso'&&text(p.macroId))add('macro',idKey(p.macroId),'parent')
 if(['session','occurrence'].includes(r.kind)&&text(p.pid))add('plan',idKey(p.pid),'plan')
 if(r.kind==='session'){
  if(text(p.cid))add('cycle',idKey(p.cid),'plannedCycle')
  if(text(p.oid))add('occurrence',idKey(p.oid),'occurrence')
 }
 if(['plan','session','routine','group','referencePlan'].includes(r.kind)){
  for(const b of [...(p.items||[]),...(p.prescription||[]),...(p.adaptation||[])])add('exercise',idKey(exerciseId(b)),'exercise')
 }
 if(r.kind==='custom'&&text(p.parentExerciseId))add('exercise',idKey(p.parentExerciseId),'variantOf')
 if(r.kind==='custom')add('exercise',idKey(p.exerciseId),'identity')
 if(r.kind==='exercisePref')add('exercise',idKey(p.id),'preference')
 if(r.kind==='methodPref')add('method',idKey(p.id),'preference')
 return [...new Map(refs.map(x=>[canonicalJSON(x),x])).values()]
}
function filtersOK(f){
 if(!exact(f,['kind','parent','from','to','order'])||!entityKindOK(f.kind)||f.parent!==null&&typeof f.parent!=='string'||f.from!==null&&!validDay(f.from)||f.to!==null&&!validDay(f.to)||f.from!==null&&f.to!==null&&f.from>f.to||!['rank','date'].includes(f.order))fail('INVALID','Filtro de consulta no válido')
 return f
}
const filterDefaults=({kind,parent=null,from=null,to=null,order='rank'})=>filtersOK({kind,parent,from,to,order})
const cursorShape=['uid','generation','rev','filters','last']
export async function createReferenceRepository({uid,generation,rev,snapshot}){
 if(!text(uid)||!text(generation)||!seq(rev))fail('INVALID','Cabecera inicial no válida')
 // Never retain caller aliases; validate source first, then own isolated copy.
 let state=copySnapshot(snapshot)
 await reconstruct(state)
 let byKey=rowMap(state.rows),currentRev=rev,receipts=new Map(),sequence=Promise.resolve()
 const head=()=>({uid,generation,rev:currentRev})
 const exportSnapshot=()=>({...state,legacyMap:jsonClone(state.legacyMap),rows:[...byKey.values()].sort(compareRows).map(rowCopy)})
 function readEntity(kind,key){const row=byKey.get(entityRef(kind,key));return row?rowCopy(row):null}
 function readWindow(options){
  const {limit=25,cursor=null,...rest}=options
  if(!Number.isSafeInteger(limit)||limit<1||limit>MAX_PAGE)fail('INVALID','Límite de página no válido')
  const filters=filterDefaults(rest)
  if(cursor!==null){
   if(!exact(cursor,cursorShape)||cursor.uid!==uid||cursor.generation!==generation)fail('INVALID','Cursor de otra cuenta o generación')
   if(cursor.rev!==currentRev)fail('STALE_CURSOR','La revisión cambió. Actualiza la consulta.')
   if(canonicalJSON(cursor.filters)!==canonicalJSON(filters)||!text(cursor.last))fail('INVALID','Cursor incompatible con consulta')
  }
  const {kind,parent,from,to,order}=filters
  const rs=[...byKey.values()].filter(r=>r.kind===kind&&r.parent===parent&&(from===null&&to===null||dateOf(r)!==null&&(from===null||dateOf(r)>=from)&&(to===null||dateOf(r)<=to)))
  rs.sort((a,b)=>order==='date'?cmp(dateOf(a)??'',dateOf(b)??'')||cmp(a.key,b.key):a.rank-b.rank||cmp(a.key,b.key))
  let start=0
  if(cursor){const n=rs.findIndex(r=>r.key===cursor.last);if(n<0)fail('INVALID','Posición de cursor no existe');start=n+1}
  // A page is metadata only; payload must be loaded separately, possibly chunked.
  const page=rs.slice(start,start+limit)
  const rows=page.map(({kind,key,parent,rank,payloadDigest,digest,payload})=>({kind,key,parent,rank,payloadDigest,digest,date:dateOf({payload}),byteCount:byteLength(canonicalJSON(payload))}))
  return {head:head(),rows,next:start+page.length<rs.length?{...head(),filters:jsonClone(filters),last:page.at(-1).key}:null}
 }
 function listRelations(kind,key,{limit=25,after=null}={}){
  if(!text(kind)||!text(key)||!Number.isSafeInteger(limit)||limit<1||limit>MAX_PAGE)fail('INVALID','Consulta de relaciones no válida')
  const matches=[...byKey.values()].filter(r=>relationsOf(r).some(x=>x.kind===kind&&x.key===key)).sort(compareRows)
  let start=0
  if(after!==null){
   if(!exact(after,['uid','generation','rev','kind','key','last'])||after.uid!==uid||after.generation!==generation||after.kind!==kind||after.key!==key)fail('INVALID','Cursor de relaciones incompatible')
   if(after.rev!==currentRev)fail('STALE_CURSOR','La revisión cambió')
   const n=matches.findIndex(r=>ref(r)===after.last);if(n<0)fail('INVALID','Posición de cursor no existe');start=n+1
  }
  const page=matches.slice(start,start+limit),rows=page.map(r=>({kind:r.kind,key:r.key,digest:r.digest,date:dateOf(r)}))
  return {head:head(),rows,next:start+page.length<matches.length?{...head(),kind,key,last:ref(page.at(-1))}:null}
 }
 function preserveExecution(old,next){
  if(old.kind!=='session')return
  const a=old.payload,b=next.payload
  const same=(x,y)=>x===undefined||y===undefined?x===y:canonicalJSON(x)===canonicalJSON(y)
  for(const field of ['pid','cid','oid','sessionId','scheduledDate','scheduledTime','prescription','originalGroups']){
   if(!same(a[field],b[field]))fail('INVALID','No se puede cambiar el origen o la prescripción de una ejecución')
  }
  if(a.done){
   for(const field of ['done','items','groups','adaptation','adaptedGroups','lineage','baseline','clockStats']){
    if(!same(a[field],b[field]))fail('INVALID','No se puede reescribir una ejecución finalizada')
   }
   const prior=a.corrections||[],current=b.corrections||[]
   if(!Array.isArray(current)||current.length<prior.length||prior.some((c,i)=>!same(c,current[i])))fail('INVALID','No se puede alterar una corrección registrada')
   const additions=current.slice(prior.length),audit=new Map()
   for(const c of additions){
    if(!c||!Number.isInteger(c.index)||!a.results[c.index]||audit.has(c.index)||!same(c.previousResult,a.results[c.index])||same(a.results[c.index],b.results?.[c.index])||typeof c.at!=='string'||!Number.isFinite(Date.parse(c.at)))fail('INVALID','La corrección debe conservar el resultado anterior y corresponder a un cambio')
    audit.set(c.index,c)
   }
   for(let j=0;j<a.results.length;j++)if(!same(a.results[j],b.results?.[j])&&!audit.has(j))fail('INVALID','La corrección debe conservar el resultado anterior')

  }
 }
 async function apply(c){
  validateCommand(c)
  if(c.uid!==uid||c.generation!==generation)fail('SCOPE','Cuenta o generación incorrecta')
  const digest=await commandDigest(c),prior=receipts.get(c.operationId)
  if(prior){
   if(prior.digest!==digest)fail('REPLAY','Identificador reutilizado con otros datos')
   return {...prior,latestRev:currentRev}
  }
  if(c.baseRev!==currentRev)fail('CONFLICT','La revisión cambió')
  const next=new Map(byKey)
  for(const change of c.changes){
   const r=change.row||change,k=ref(r),old=next.get(k)
   if((old?.digest??null)!==change.expected)fail('CONFLICT','Versión de entidad distinta')
   if(change.op==='put'){
    await verifyEntity(change.row)
    // Legacy identity can only be introduced by the migration, not revived
    // under a fresh arbitrary key. A mapped key can be restored explicitly.
    if(keyType(r.key)==='legacy'&&!state.legacyMap.some(m=>ref(m)===k))fail('INVALID','Identidad legacy no acreditada')
    if(old?.digest===r.digest)fail('INVALID','No hay cambio en la entidad')
    if(old)preserveExecution(old,r)
    next.set(k,rowCopy(r))
   }else{
    if(!old||['root','session'].includes(old.kind))fail('INVALID','No se puede eliminar esta entidad mediante un comando ordinario')
    next.delete(k)
   }
  }
  const candidate={...state,rows:[...next.values()]}
  // Domain-wide checks retained from v9; verified hashes of unchanged rows
  // are not recomputed. Old source ambiguities are preserved but new ones rejected.
  const nextDiary=assemble(candidate),beforeDiary=assemble(state)
  const oldAmbiguities=duplicateExecutionPlans(beforeDiary)
  if([...duplicateExecutionPlans(nextDiary)].some(pid=>!oldAmbiguities.has(pid)))fail('INVALID','Dos ejecuciones nuevas para una instancia de plan')
  // An existing ambiguity must not permit adding a third linked session either.
  for(const pid of oldAmbiguities){
   const oldCount=beforeDiary.sessions.filter(s=>s.sessionId&&s.pid===pid).length
   if(nextDiary.sessions.filter(s=>s.sessionId&&s.pid===pid).length>oldCount)fail('INVALID','Se amplió una ambigüedad de ejecución')
  }
  // Existing sessions remain identifiable; no implicit rewriting of a payload
  // or positions not explicitly named in the command. UI deletion/restore
  // permissions remain future domain commands, not exposed by this reference.
  state=candidate;byKey=next;currentRev++
  const receipt={uid,generation,operationId:c.operationId,digest,rev:currentRev}
  receipts.set(c.operationId,receipt);return {...receipt,latestRev:currentRev}
 }
 function executeCommand(input){
  // Own the exact command synchronously before entering the async queue:
  // a caller cannot mutate in-flight payload or scope after submitting it.
  let c;try{c=jsonClone(input)}catch(e){return Promise.reject(e)}
  const job=sequence.then(()=>apply(c));sequence=job.catch(()=>{})
  return job
 }
 return {head,readEntity,readWindow,listRelations,exportSnapshot,executeCommand}
}
