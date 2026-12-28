// Abre Aire sobre un diario ya ampliado. Solo se carga si la cuenta lo está: no inicia ninguna migración.
import {openReplicaStorage} from './offline-idb.mjs'
import {createOfflineReplica,createReplicaTransport} from './offline.mjs'
import {createDiaryRepository,createDiaryView} from './diary-view.mjs'
import {createProposalTransport} from './proposal-client.mjs'
import {createBackupTransport} from './backup-client.mjs'
import {bootReplica} from './replica-boot.mjs'
import {importV9,reconstruct,makeEntity,presentId,collections,entityRef} from './codec.mjs'
import {putChange} from './repository.mjs'
import {equalLog,scanDrafts,readJournal,newOperationId,restoreDiary} from '../persistence.mjs'
import {deviceStore,openDevice,prepareShell} from '../replica.mjs'
import {recoverClock} from '../clock.mjs'
import {prepare} from '../identity.mjs'
import {verifyPortableBackup} from './backup-format.mjs'
import {canonicalJSON,parseStrictJSON} from './canonical.mjs'
const fail=(code,message)=>{throw Object.assign(Error(message),{code})}
const ref=r=>entityRef(r.kind,r.key),same=(a,b)=>canonicalJSON(a)===canonicalJSON(b)
export async function openEnlarged({name,fetcher=(...x)=>fetch(...x),device=undefined,storage=undefined,local=globalThis.localStorage,draft=null}={}){
 storage||=await openReplicaStorage(name?{name}:{})
 const remote=createReplicaTransport({fetcher}),replica=createOfflineReplica(storage,remote)
 try{
  if(device===undefined)device=await openDevice().then(deviceStore,()=>null)
  const old=await device?.snapshot().catch(()=>null)
  // El permiso para abrir sin conexión se mantiene al cambiar de formato.
  if(old?.grant)try{local.setItem(OFFLINE,old.grant.uid)}catch{}
  const x=await bootReplica(replica,remote,{allowDevice:true}),uid=x.grant.uid
  if(x.offline&&local.getItem(OFFLINE)!==uid)fail('OFFLINE','Sin conexión. Vuelve a intentarlo cuando tengas red.')
  const previous=await carryPrevious({replica,grant:x.grant,uid,rev:x.remoteRevision??x.revision,offline:x.offline,fetcher,device,local,draft})
  const restoreTransport=async(paso,datos)=>{
   const r=await fetcher('/api/v2/restore',{method:'POST',credentials:'same-origin',cache:'no-store',headers:{'x-aire':'2','content-type':'application/json'},body:JSON.stringify({paso,datos})})
   const data=await r.json().catch(()=>null)
   if(r.redirected||!r.ok)throw Object.assign(Error(data?.message||'No se pudo restaurar la copia.'),{status:r.redirected?401:r.status})
   if(data?.uid!==uid)throw Object.assign(Error('La cuenta cambió'),{code:'LOCKED'})
   return data
  }
  const repository=createDiaryRepository(replica,x.grant,{auto:true,account:true,restoreTransport,proposalTransport:createProposalTransport(uid,{fetcher}),backupTransport:createBackupTransport(uid,{fetcher}),backupRemote:remote})
  // Lee y comprueba la copia antes de proponer nada: la de la cuenta completa o un diario de Aire.
  const readCopy=async raw=>{
   const data=parseStrictJSON(raw);let snapshot
   if(data?.snapshot){await verifyPortableBackup(data,uid);snapshot=data.snapshot}
   else{const log=restoreDiary(data,{now:true});prepare(log);snapshot=(await importV9(JSON.stringify(log))).snapshot}
   const diary=await reconstruct(snapshot)
   return {sessions:diary.sessions.length,activities:diary.ensayos.length,apply:onProgress=>repository.restore(snapshot,onProgress)}
  }
  const offlineAccess={get on(){return local.getItem(OFFLINE)===uid},prepare:prepareShell,
   async set(on){
    if(on){await prepareShell();local.setItem(OFFLINE,uid);return}
    local.removeItem(OFFLINE);const old=await device?.snapshot();if(old?.grant)await device.revoke(old.grant)
   }}
  return {replica,grant:x.grant,close:storage.close,repository:{...repository,readCopy,offlineAccess,previous,archivePrevious:z=>archive(device,local,uid,z)}}
 }catch(e){storage.close?.();throw e}
}
export const OFFLINE='aire-sin-conexion'
// Lo que quedó sin enviar en el formato anterior. Se incorpora solo si continúa exactamente el diario que se amplió;
// si no, se devuelve para descargarlo. Nunca se borra: lo incorporado queda en el archivo de borradores.
// `draft`: lo que tiene en memoria la pantalla anterior. Si no se incorpora y no está guardado, se rechaza el cambio.
export async function carryPrevious(o){
 const found=await previousDrafts(o),live=found.find(z=>z.live)
 if(live&&o.local.getItem(live.key)!==live.raw)fail('UNSAVED','Hay cambios que no caben en este navegador')
 return found
}
async function previousDrafts({replica,grant,uid,rev,offline,fetcher,device,local,draft}){
 const live=draft&&{...draft,...readJournal(draft.raw,uid),live:true}
 if(live&&!live.ok)fail('UNSAVED','No se pudieron leer los cambios pendientes')
 const stored=await device?.snapshot(uid).catch(()=>null)??null
 const list=source=>{
  const differs=z=>!z.ok||!source||!equalLog(z.log,source.log)||z.inflight&&!equalLog(z.inflight.log,source.log)
  const branches=[...(live?[live]:[]),...(stored?.branches||[]).filter(z=>z.key!==live?.key)].filter(differs)
  return [...branches,...scanDrafts(local,uid,source).found.filter(z=>z.key!==live?.key&&!branches.some(b=>b.key===z.key&&b.raw===z.raw))]
 }
 if(!list(null).length)return []
 if(offline)return list(null)
 const ask=async q=>{const r=await fetcher('/api/v2/diary?'+new URLSearchParams(q),{credentials:'same-origin',cache:'no-store'});if(!r.ok||r.redirected)throw Object.assign(Error('No se pudo comprobar el diario anterior.'),{status:r.status});return r.json()}
 let source
 try{
  const last=(await ask({action:'history',rev})).legacy?.[0]?.rev
  if(last){const {raw}=await ask({action:'legacy',rev:last});source={rev:last,raw,log:JSON.parse(raw)}}
 }catch(e){if([401,403].includes(e.status))throw e;return list(null)}
 const found=list(source??null),z=found[0]
 if(!found.length)return []
 // El último envío pudo llegar sin que este dispositivo lo supiera.
 const follows=source&&z.ok&&!z.legacy&&!z.restoreIntent&&(z.rev===source.rev||z.inflight&&source.rev===z.rev+1&&equalLog(z.inflight.log,source.log))
 if(found.length>1||!follows)return found
 try{await carry(replica,grant,source.raw,z.log)}catch(e){if(e.code==='LOCKED'||[401,403].includes(e.status))throw e;return found}
 // Con la misma clave puede haber una copia en el dispositivo y otra en el navegador: si quedara una, volvería a incorporarse.
 for(const b of stored?.branches||[])if(b.key===z.key)try{await device.archive(uid,b.key,b.token)}catch{}
 try{if(local.getItem(z.key)!==null)await archive(null,local,uid,{key:z.key,raw:local.getItem(z.key)})}catch{}
 return []
}
async function archive(device,local,uid,z){
 if(z.replica)return device.archive(uid,z.key,z.token)
 const key='aire-b62-archive:'+encodeURIComponent(uid)+':'+newOperationId()
 // Se mueve en lugar de copiarse: un diario grande no cabe dos veces.
 const was=local.getItem(z.key);local.removeItem(z.key)
 try{local.setItem(key,z.raw)}catch(e){if(was!==null)local.setItem(z.key,was);throw e}
}
async function carry(replica,grant,raw,log){
 const {snapshot}=await importV9(raw),view=createDiaryView({snapshot,version:0,diary:await reconstruct(snapshot)})
 const {changes}=await view.delta(view.capture(graft(view.diary,recoverClock(structuredClone(log)))))
 const now=await replica.snapshot(grant),rows=new Map(now.snapshot.rows.map(r=>[ref(r),r])),out=[]
 for(const x of changes){
  const id=ref(x.row||x),actual=rows.get(id)
  if(x.op==='put'?actual?.payloadDigest===x.row.payloadDigest&&actual.parent===x.row.parent:!actual)continue
  if((actual?.digest??null)!==x.expected)fail('CONFLICT','La cuenta tiene otra versión')
  if(x.op==='delete'){rows.delete(id);out.push(x);continue}
  let row=x.row
  const others=[...rows.values()].filter(r=>r.kind===row.kind&&r.parent===row.parent&&ref(r)!==id)
  if(others.some(r=>r.rank===row.rank))row=await makeEntity({...row,rank:Math.max(...others.map(r=>r.rank))+1024})
  rows.set(id,row);out.push(putChange(row,actual??null))
 }
 if(!out.length)return
 await reconstruct({...now.snapshot,rows:[...rows.values()]})
 await replica.enqueue(grant,out,{expectedVersion:now.version})
}
// Los registros antiguos sin identificador solo se reconocen si no han cambiado.
function graft(live,log){
 const list=(kind,a,b)=>Array.isArray(a)&&Array.isArray(b)?b.map((x,i)=>presentId(kind,x)===null&&a[i]&&same(a[i],x)?a[i]:x):b
 const out={...log}
 for(const [k,v] of Object.entries(log)){
  if(k==='cycles')out[k]=v.map(c=>{const old=live.cycles.find(o=>o.id===c.id);return old?{...c,plans:list('plan',old.plans,c.plans)}:c})
  else if(k==='libraryPrefs'&&v)out[k]=Object.fromEntries(Object.entries(v).map(([n,xs])=>[n,list(collections['libraryPrefs.'+n],live.libraryPrefs?.[n],xs)]))
  else if(Object.hasOwn(collections,k))out[k]=list(collections[k],live[k],v)
 }
 return out
}
