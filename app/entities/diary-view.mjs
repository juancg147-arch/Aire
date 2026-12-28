// B6.3b.4.1 · Transitional adapter for the existing v9-shaped UI.
// NOT a migration/production boot path. One working projection of entity rows;
// updates emit a bounded entity command, never POST the monolithic diary.
import {collections,presentId,idKey,localKey,keyType,entityRef,makeEntity,assemble,RANK_STEP} from './codec.mjs'
import {canonicalJSON,jsonClone} from './canonical.mjs'
import {putChange,deleteChange,MAX_CHANGES} from './repository.mjs'
import {recoverClock} from '../clock.mjs'
import {collectAccountBackup} from './backup-client.mjs'
const ref=x=>entityRef(x.kind,x.key)
const bucket=x=>entityRef(x.kind,x.parent)
const same=(a,b)=>canonicalJSON(a)===canonicalJSON(b)
const fail=(code,message)=>{throw Object.assign(Error(message),{code})}
const newId=()=>localKey(crypto.randomUUID())
// Existing Study creates optional fields with undefined (e.g. adaptation).
// Match persisted JSON object semantics, without allowing non-finite numbers,
// sparse arrays, accessors or unsupported values to be silently converted.
function persisted(value){
 const seen=new Set()
 function copy(x){
  if(x===null||typeof x!=='object')return x
  if(seen.has(x))fail('INVALID','Referencia circular')
  seen.add(x)
  let result
  if(Array.isArray(x)){
   if(Object.keys(x).length!==x.length||Reflect.ownKeys(x).length!==x.length+1)fail('INVALID','Lista no continua')
   result=Array.from({length:x.length},(_,i)=>{const d=Object.getOwnPropertyDescriptor(x,String(i));if(!d?.enumerable||!Object.hasOwn(d,'value')||d.value===undefined)fail('INVALID','Elemento de lista no válido');return copy(d.value)})
  }else{
   if(![Object.prototype,null].includes(Object.getPrototypeOf(x)))fail('INVALID','Objeto no válido')
   result=Object.create(null)
   for(const k of Reflect.ownKeys(x)){
    const d=Object.getOwnPropertyDescriptor(x,k)
    if(typeof k!=='string'||!d.enumerable||!Object.hasOwn(d,'value'))fail('INVALID','Campo no persistible')
    if(d.value!==undefined)result[k]=copy(d.value)
   }
  }
  seen.delete(x);return result
 }
 return jsonClone(copy(value))
}
// ¿Sigue igual que la última copia comprobada? Un campo sin valor cuenta como ausente, igual que al guardar.
function unchanged(live,saved){
 if(live===null||typeof live!=='object')return live===saved&&!Object.is(live,-0)
 if(saved===null||typeof saved!=='object'||Array.isArray(live)!==Array.isArray(saved))return false
 if(Array.isArray(live)){
  if(live.length!==saved.length||Object.keys(live).length!==live.length)return false
  for(let i=0;i<live.length;i++)if(!unchanged(live[i],saved[i]))return false
  return true
 }
 let n=0
 for(const k of Object.keys(live)){if(live[k]===undefined)continue;if(!Object.hasOwn(saved,k)||!unchanged(live[k],saved[k]))return false;n++}
 return n===Object.keys(saved).length
}
const anyId=(kind,value)=>{const id=presentId(kind,value);return id===null?null:idKey(id)}
function grouped(rows){
 const map=new Map()
 for(const row of rows){const k=bucket(row);if(!map.has(k))map.set(k,[]);map.get(k).push(row)}
 for(const list of map.values())list.sort((a,b)=>a.rank-b.rank)
 return map
}
function walk(d,visit){
 const fields={},present=[]
 function append(path,items,parent=null){
  if(!Array.isArray(items))fail('INVALID','Colección no válida')
  const kind=collections[path]
  for(const [index,value] of items.entries()){
   const payload=kind==='cycle'?Object.fromEntries(Object.entries(value).filter(([k])=>k!=='plans')):value
   const key=visit({kind,parent,index,value,payload})
   if(kind==='cycle')append('standalone',value.plans,key)
  }
 }
 for(const [k,v] of Object.entries(d)){
  if(k==='libraryPrefs'&&v&&typeof v==='object'&&!Array.isArray(v)){
   // Do not silently drop unsupported fields.
   if(Object.keys(v).sort().join(',')!=='exercisePrefs,methodPrefs')fail('INVALID','Preferencias de biblioteca incompatibles')
   for(const name of ['methodPrefs','exercisePrefs']){const path='libraryPrefs.'+name;present.push(path);append(path,v[name])}
  }else if(Object.hasOwn(collections,k)&&Array.isArray(v)){present.push(k);append(k,v)}
  else fields[k]=v
 }
 return {fields,collections:present.sort()}
}
// Preserve existing ranks when retained rows stay in order. Insert into gaps;
// re-rank only the affected bucket if the user reorders or exhausts a gap.
function ranks(entries,previous){
 const anchors=entries.map(e=>{const old=previous.get(ref(e));return old?.parent===e.parent?old.rank:null})
 let last=-1,valid=true
 for(const a of anchors)if(a!==null){if(a<=last)valid=false;last=a}
 if(!valid)return entries.map((_,i)=>(i+1)*RANK_STEP)
 const out=[];let prior=0
 for(let i=0;i<entries.length;){
  if(anchors[i]!==null){if(anchors[i]<prior||(i>0&&anchors[i]===prior))return entries.map((_,j)=>(j+1)*RANK_STEP);prior=anchors[i];out.push(prior);i++;continue}
  let j=i
  while(j<entries.length&&anchors[j]===null)j++
  const n=j-i,limit=j<entries.length?anchors[j]:null
  const gap=limit===null?RANK_STEP:Math.floor((limit-prior)/(n+1))
  if(gap<1||!Number.isSafeInteger(prior+gap*n))return entries.map((_,idx)=>(idx+1)*RANK_STEP)
  for(;i<j;i++){prior+=gap;out.push(prior)}
 }
 return out
}
export function createDiaryView(initial){
 let snapshot=initial.snapshot,version=initial.version
 const bindings=new WeakMap(),known=new WeakMap()
 let saved=new Map(snapshot.rows.map(r=>[ref(r),r.payload]))
 const first=initial.diary
 const buckets=grouped(snapshot.rows)
 // Exact initial projection order is already validated by reconstruct().
 walk(first,e=>{
  const row=buckets.get(bucket(e))?.[e.index]
  if(!row||!same(row.payload,e.payload))fail('INVALID','Correspondencia inicial incompleta')
  bindings.set(e.value,row.key);return row.key
 })
 function capture(d){
  const rows=[],seen=new Set()
  const root=walk(d,e=>{
   const known=bindings.get(e.value),id=anyId(e.kind,e.payload)
   if(known&&id!==null&&known!==id)fail('IDENTITY','No se puede cambiar una identidad existente')
   const key=id??known??newId()
   if(!known)bindings.set(e.value,key)
   const row={kind:e.kind,key,parent:e.parent,payload:null},last=saved.get(ref(row))
   row.payload=last&&unchanged(e.payload,last)?last:persisted(e.payload)
   if(seen.has(ref(row)))fail('IDENTITY','Identidades repetidas')
   seen.add(ref(row));rows.push(row);return key
  })
  const top=saved.get(ref({kind:'root',key:'$root'}))
  rows.push({kind:'root',key:'$root',parent:null,payload:top&&unchanged(root,top)?top:persisted(root)})
  return rows
 }
 async function delta(captured){
  const before=new Map(snapshot.rows.map(r=>[ref(r),r]))
  const after=new Map(captured.map(r=>[ref(r),r]))
  // If an anonymous object was replaced rather than edited in place, we
  // cannot prove it is the same legacy record. Fail instead of deleting it.
  const lostBuckets=new Set(snapshot.rows.filter(r=>!after.has(ref(r))&&!['id','root'].includes(keyType(r.key))).map(bucket))
  for(const r of captured)if(!before.has(ref(r))&&keyType(r.key)==='local'&&lostBuckets.has(bucket(r)))fail('IDENTITY','Cambio ambiguo de un registro sin identidad; conserva la copia')
  const current=[],changes=[]
  // Captured buckets are in UI order, unlike the stored index.
  const lists=new Map()
  for(const r of captured){const k=bucket(r);if(!lists.has(k))lists.set(k,[]);lists.get(k).push(r)}
  for(const entries of lists.values()){
   const assigned=entries[0].kind==='root'?[0]:ranks(entries,before)
   for(let i=0;i<entries.length;i++){
    const e=entries[i],old=before.get(ref(e)),rank=assigned[i]
    if(old&&old.rank===rank&&old.parent===e.parent&&(old.payload===e.payload||same(old.payload,e.payload))){current.push(old);continue}
    const row=await makeEntity({...e,rank})
    current.push(row);changes.push(putChange(row,old))
   }
  }
  for(const row of snapshot.rows)if(!after.has(ref(row)))changes.push(deleteChange(row))
  if(changes.length>MAX_CHANGES)fail('LIMIT','Cambio demasiado amplio; necesita una operación por lotes')
  const next={...snapshot,rows:current}
  // Structural/domain validation for the transitional projection. No
  // re-hashing of unchanged rows; server checks every emitted command again.
  assemble(next,known)
  return {changes,next}
 }
 function advance(result,nextVersion){snapshot=result.next;version=nextVersion;saved=new Map(snapshot.rows.map(r=>[ref(r),r.payload]))}
 const stamp=()=>({version,snapshot})
 return {diary:first,capture,delta,advance,stamp}
}
const signatures=s=>s.rows.map(r=>[ref(r),r.digest]).sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0)
export function createDiaryRepository(replica,grant,{proposalTransport=null,backupTransport=null,backupRemote=null,auto=false,account=false,restoreTransport=null}={}){
 let view=null,tail=Promise.resolve(),blocked=false,reviewable=false
 const serial=fn=>{const job=tail.then(fn);tail=job.catch(()=>{});return job}
 const ticking=d=>!!d?.sessions.some(s=>!s.done&&s.timer?.at)
 // Un reloj que corre en otro dispositivo se ve aquí en pausa, sin guardar nada: abrir no interrumpe a nadie.
 const show=(s,mine=false)=>{const v=createDiaryView(s);if(auto&&!mine)recoverClock(v.diary);return v}
 async function open(){
  return serial(async()=>{
   if(view)fail('OPEN','La vista ya está abierta')
   const s=await replica.state(grant)
   if(!s.head)await replica.refresh(grant)
   const local=await replica.snapshot(grant)
   view=show(local)
   const qs=await replica.pending(grant)
   reviewable=blocked=!!qs.length&&['conflict','blocked'].includes(qs[0].status)
   let pending=local.pending,recoveredClock=false
   if(!blocked&&view.diary.sessions.some(s=>!s.done&&s.timer?.at)){
    // Persist the pause as a normal local command. Do not count the time
    // between browser shutdown and reopening as instrumental execution.
    recoverClock(view.diary)
    const previous=view.stamp(),result=await view.delta(view.capture(view.diary))
    if(result.changes.length){
     const q=await replica.enqueue(grant,result.changes,{expectedVersion:previous.version})
     view.advance(result,q.localVersion);pending=q.localPending;recoveredClock=true
    }
   }
   return {diary:view.diary,pending,revision:local.head.rev,reviewNeeded:reviewable,recoveredClock}
  })
 }
 function commit(d){
  if(!view||blocked){reviewable=false;return Promise.reject(Object.assign(Error('Revisa los cambios pendientes antes de continuar'),{code:'BLOCKED'}))}
  let captured
  const owner=view
  try{captured=view.capture(d)}catch(e){blocked=true;return Promise.reject(e)}
  return serial(async()=>{
   if(blocked)fail('BLOCKED','Los cambios anteriores necesitan revisión')
   try{
    const previous=view.stamp(),result=await owner.delta(captured)
    // Mientras se guardaba llegó algo de otro dispositivo: se aplica solo lo que cambié, sobre lo nuevo.
    if(owner!==view){
     if(result.changes.length)await replica.enqueue(grant,result.changes,{expectedVersion:previous.version,merge:auto})
     const s=await replica.snapshot(grant);view=show(s,ticking(d))
     return {status:s.pending?'pending':'confirmed',pending:s.pending,changed:result.changes.length,revision:s.head.rev,diary:view.diary}
    }
    if(!result.changes.length){
     const s=await replica.state(grant)
     if(s.version!==previous.version)fail('STALE','La copia local cambió')
     return {status:s.pending?'pending':'confirmed',pending:s.pending,changed:0,revision:s.head.rev}
    }
    const q=await replica.enqueue(grant,result.changes,{expectedVersion:previous.version,merge:auto})
    view.advance(result,q.localVersion)
    return {status:'pending',pending:q.localPending,changed:result.changes.length}
   }catch(e){blocked=true;throw e}
  })
 }
 async function sync({studying=false}={}){
  return serial(async()=>{
   if(!view||blocked)fail('BLOCKED','Exporta o revisa los cambios sin guardar')
   let state=await replica.state(grant)
   if(state.version!==view.stamp().version){blocked=true;fail('STALE','El diario cambió en otra pestaña')}
   let joined=0
   try{
    while(state.pending){
     const result=await replica.flushOne(grant)
     if(studying&&['conflict','blocked'].includes(result.status)){
      await replica.hold(grant);state=await replica.state(grant);view.advance({next:view.stamp().snapshot},state.version)
      return {status:'waiting',pending:state.pending,revision:state.head.rev}
     }
     if(auto&&result.status==='conflict'&&joined<3&&await replica.rebase(grant)){joined++;state=await replica.state(grant);continue}
     if(result.status==='conflict'||result.status==='blocked'){blocked=true;reviewable=true;return {status:result.status,pending:state.pending}}
     state=await replica.state(grant)
    }
   }catch(e){
    if(joined){view=show(await replica.snapshot(grant),ticking(view.diary));e.diary=view.diary;throw e}
    // Sending state may have changed without changing the effective view.
    const s=await replica.snapshot(grant)
    if(!same(signatures(s.snapshot),signatures(view.stamp().snapshot))){blocked=true;throw e}
    view.advance({next:s.snapshot},s.version)
    throw e
   }
   // Another tab may have appended a command during the flush.
   const s=await replica.snapshot(grant)
   if(joined){view=show(s,ticking(view.diary));return {status:s.pending?'pending':'confirmed',pending:s.pending,revision:s.head.rev,diary:view.diary}}
   if(s.pending||!same(signatures(s.snapshot),signatures(view.stamp().snapshot))){blocked=true;fail('STALE','Hay cambios de otra pestaña; conserva la vista actual')}
   view.advance({next:s.snapshot},s.version)
   return {status:'confirmed',pending:0,revision:s.head.rev}
  })
 }
 // Conflict review is restricted to a durable branch. A failed in-memory
 // edit is never implicitly replaced by a remote snapshot.
 async function inspect(){
  return serial(async()=>{
   if(!view||!reviewable)fail('BLOCKED','Solo se pueden revisar cambios guardados en la cola')
   const s=await replica.snapshot(grant)
   if(!same(signatures(s.snapshot),signatures(view.stamp().snapshot))){reviewable=false;fail('STALE','La vista contiene cambios distintos; conserva una copia')}
   const review=await replica.inspectConflict(grant)
   if(s.version!==review.version)fail('STALE','El borrador cambió; vuelve a revisar')
   view.advance({next:s.snapshot},s.version);return review
  })
 }
 async function resolve(review,choices,approved=false){
  return serial(async()=>{
   if(!view||!reviewable||view.stamp().version!==review.version)fail('STALE','Vuelve a revisar la versión guardada')
   const result=await replica.resolveConflict(grant,review,{choices,approved})
   const s=await replica.snapshot(grant)
   view=createDiaryView(s)
   blocked=reviewable=false
   return {...result,status:s.pending?'pending':'confirmed',diary:view.diary,pending:s.pending,revision:s.head.rev}
  })
 }
 async function refresh(){
  return serial(async()=>{
   if(!view||blocked)fail('BLOCKED','Conserva y revisa los cambios pendientes')
   const current=await replica.state(grant)
   if(current.version!==view.stamp().version||current.pending)fail('STALE','Sincroniza o conserva la copia antes de actualizar')
   await replica.refresh(grant)
   const s=await replica.snapshot(grant);view=show(s)
   return {diary:view.diary,pending:s.pending,revision:s.head.rev}
  })
 }
 const windows=options=>serial(()=>replica.windows(grant,options))
 const evidence=()=>replica.recoverDrafts(grant)
 const checkAccess=options=>replica.checkConnection(grant,options)
 const proposalRequest=async fn=>{try{return await fn()}catch(e){if([401,403].includes(e.status)||e.code==='LOCKED'){await replica.revoke(grant);blocked=true}throw e}}
 const proposals=proposalTransport?{
  listProposals:before=>proposalRequest(()=>proposalTransport.list(before)),
  reviewProposal:id=>proposalRequest(()=>proposalTransport.review(id)),
  decideProposal:a=>serial(async()=>{
   if(!view||blocked)fail('BLOCKED','Revisa los cambios pendientes')
   const current=await replica.state(grant)
   if(current.pending||current.version!==view.stamp().version)fail('STALE','Sincroniza o conserva la copia antes de aprobar')
   let decision
   try{decision=await proposalRequest(()=>proposalTransport.decide(a))}
   catch(e){
    if(a.decision==='applied'&&e.code!=='LOCKED'&&![400,401,403,404,409,413,422].includes(e.status))return {status:'unknown',needsRefresh:true}
    throw e
   }
   if(decision.status!=='applied')return decision
   try{
    await replica.refresh(grant)
    const s=await replica.snapshot(grant)
    if(s.pending)fail('STALE','Hay cambios locales nuevos. Sincroniza antes de recargar.')
    view=createDiaryView(s)
    return {...decision,diary:view.diary,revision:s.head.rev}
   }catch(e){
    // Server already confirmed; don't invite applying again. Explicit refresh
    // remains available, and no pending local changes are overwritten.
    if(e.code==='LOCKED'||[401,403].includes(e.status))throw e
    return {...decision,needsRefresh:true}
   }
  })
 }:{} 
 const backups=backupTransport&&backupRemote?{
  exportAccountBackup:onProgress=>serial(async()=>{
   if(!view||blocked)fail('BLOCKED','Revisa los cambios pendientes')
   const state=await replica.state(grant)
   if(state.pending||state.version!==view.stamp().version)fail('STALE','Sincroniza primero; los borradores se exportan por separado')
   const local=await replica.snapshot(grant,{confirmed:true})
   try{return await collectAccountBackup(grant.uid,backupRemote,backupTransport,{local,onProgress})}
   catch(e){if(e.code==='LOCKED'||[401,403].includes(e.status)){await replica.revoke(grant);blocked=true}throw e}
  }),
  accountUid:grant.uid
 }:{}
 // La copia elegida pasa a ser una revisión nueva; la actual se conserva en el historial de la cuenta.
 const restores=restoreTransport?{restore:(source,onProgress)=>serial(async()=>{
  if(!view||blocked)fail('BLOCKED','Revisa los cambios pendientes')
  const state=await replica.state(grant)
  if(state.pending||state.version!==view.stamp().version)fail('STALE','Sincroniza primero los cambios pendientes')
  const {restoreFromDevice}=await import('./migration-steps.mjs')
  await restoreFromDevice({snapshot:source,rev:state.head.rev,send:restoreTransport,onProgress})
  await replica.refresh(grant);const s=await replica.snapshot(grant);view=show(s)
  return {diary:view.diary,revision:s.head.rev}
 })}:{}
 return {auto,account,...restores,open,commit,sync,inspect,resolve,refresh,windows,evidence,checkAccess,...proposals,...backups}
}
