// B6.1. Data recovery + per-loading-context journals. No network or browser globals
// other than an explicitly passed storage object and supplied transport.
import {validBackup} from './practice.mjs'
import {migrate} from './engine.mjs'
import {recoverClock} from './clock.mjs'
export const DIARY_LIMIT=1500000
export const revisionOK=x=>Number.isSafeInteger(x)&&x>=0
export const bytes=x=>new TextEncoder().encode(typeof x==='string'?x:JSON.stringify(x)).length
export function currentDiary(x){try{return !!x&&x.version===9&&validBackup(x)&&bytes(x)<=DIARY_LIMIT}catch{return false}}
export const equalLog=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
export const operationIdOK=s=>typeof s==='string'&&/^[a-zA-Z0-9_-]{16,80}$/.test(s)
export function newOperationId(){const c=globalThis.crypto;if(c?.randomUUID)return c.randomUUID();return Array.from(c.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('')}
export function restoreDiary(raw,{empty=false,now=false}={}){
 if(raw==null&&!empty)throw Error('No hay diario válido. No se creará uno de partida.')
 if(raw!=null&&(!validBackup(raw)||bytes(raw)>DIARY_LIMIT))throw Error('Copia incompatible o inválida.')
 const migrated=migrate(raw)
 if(!currentDiary(migrated))throw Error('La copia migrada no supera la validación.')
 return now?recoverClock(migrated):migrated
}
export function readRemote(x){
 if(!x||typeof x.uid!=='string'||!x.uid||!revisionOK(x.rev)||(x.rev===0)!==(x.log===null))throw Error('Respuesta de cuenta no válida.')
 return {...x,baseVerified:x.rev>0&&currentDiary(x.log),diary:restoreDiary(x.log,{empty:x.rev===0,now:true})}
}
const scope=uid=>encodeURIComponent(uid)
export const draftPrefix=uid=>'aire-b6-draft:'+scope(uid)+':'
export const draftKey=(uid,branch)=>draftPrefix(uid)+branch
export const confirmedKey=uid=>'aire-b6-confirmed:'+scope(uid)
export const checkpointKey=(uid,localKey)=>'aire-b6-checkpoint:'+(uid?'account:'+scope(uid):'local:'+scope(localKey))
export function putVerified(storage,key,raw){
 try{storage.setItem(key,raw);return storage.getItem(key)===raw}catch{return false}
}
export const asText=x=>typeof x==='string'?x:JSON.stringify(x)
export function encodeJournal(save,log,dirty){
 const result={format:1,uid:save.uid,rev:save.rev,dirty,log,...(dirty&&save.restoreIntent===true?{restoreIntent:true}:{})}
 if(dirty&&save.inflight){
  const {uid,rev,operationId,log:sent}=save.inflight
  result.inflight={uid,rev,operationId,...(!equalLog(sent,log)?{log:sent}:{})}
 }
 return JSON.stringify(result)
}
export function readJournal(raw,uid,{legacy=false}={}){
 let x
 try{x=JSON.parse(raw)}catch{return {ok:false,reason:'Copia sin JSON válido.'}}
 if(!x||!revisionOK(x.rev)||typeof x.dirty!=='boolean'||(!legacy&&(x.format!==1||x.uid!==uid)))return {ok:false,reason:'Identidad o revisión no válida.'}
 if(!x.dirty)return {ok:true,dirty:false}
 if(!x.log||!validBackup(x.log))return {ok:false,reason:'Borrador incompleto o inválido.'}
 if(bytes(x.log)>DIARY_LIMIT)return {ok:false,oversize:true,log:x.log,reason:'Borrador completo superior al límite actual. Descárgalo sin modificar.'}
 if(x.restoreIntent!=null&&typeof x.restoreIntent!=='boolean')return {ok:false,reason:'Indicación de restauración no válida.'}
 let inflight=null
 if(x.inflight!=null){
  const o=x.inflight,sent=Object.hasOwn(o,'log')?o.log:x.log
  if(o.uid!==uid||o.rev!==x.rev||!operationIdOK(o.operationId)||!currentDiary(sent))return {ok:false,reason:'Envío pendiente no válido.'}
  inflight={uid,rev:o.rev,operationId:o.operationId,log:sent}
 }
 return {ok:true,dirty:true,uid,rev:x.rev,log:x.log,inflight,restoreIntent:x.restoreIntent===true}
}
// Each page load creates its own branch. Never repurpose or overwrite a
// different branch. Old local-cache entries are read only as recovery evidence.
export function scanDrafts(storage,uid,remote,currentKey=''){
 const found=[]
 try{
  const keys=[];for(let i=0;i<storage.length;i++)keys.push(storage.key(i))
  const archivePrefix='aire-b62-archive:'+scope(uid)+':'
  const archived=keys.filter(k=>k?.startsWith(archivePrefix)&&k.endsWith(':source')).map(k=>[storage.getItem(k),storage.getItem(k.slice(0,-7))])
  const legacyKey='aire-cache-v5-'+uid
  for(const key of keys.filter(k=>k===legacyKey||k?.startsWith(draftPrefix(uid)))){
   if(key===currentKey)continue
   const raw=storage.getItem(key)
   if(raw==null||archived.some(([source,copy])=>source===key&&copy===raw))continue
   const parsed=readJournal(raw,uid,{legacy:key===legacyKey})
   if(parsed.ok&&(!parsed.dirty||remote&&equalLog(parsed.log,remote.log)&&(!parsed.inflight||equalLog(parsed.inflight.log,remote.log))))continue
   found.push({key,raw,...parsed,legacy:key===legacyKey})
  }
  return {ok:true,found}
 }catch{return {ok:false,found}}
}
// Al cerrar o recargar, el último cambio llega a localStorage pero puede no llegar al
// dispositivo. Si nadie más ha cambiado nada no hay conflicto: se incorpora como la rama que
// era y sigue la recuperación normal. En cualquier otro caso, null: lo decide la persona.
export function unfinishedBranch(found,branches,remote){
 const z=found.length===1?found[0]:null
 if(!z?.ok||!z.dirty||z.legacy||z.restoreIntent||branches.length>1)return null
 const mine=branches[0],same=(rev,raw,base,baseVerified)=>({key:z.key,token:newOperationId(),rev,raw,base:structuredClone(base),baseVerified,updated:Date.now()})
 // localStorage se escribe antes que el dispositivo: con la misma clave, es lo más reciente.
 if(mine&&(!mine.ok||mine.key!==z.key||mine.rev!==z.rev||mine.restoreIntent))return null
 if(mine)return same(z.rev,z.raw,mine.base,mine.baseVerified===true)
 if(remote.baseVerified!==true||!currentDiary(remote.log))return null
 if(remote.rev===z.rev)return same(z.rev,z.raw,remote.log,true)
 // El último envío sí llegó, pero la aplicación se cerró antes de saberlo: lo pendiente continúa desde ahí.
 if(z.inflight&&remote.rev===z.rev+1&&equalLog(z.inflight.log,remote.log))return same(remote.rev,JSON.stringify({format:1,uid:z.uid,rev:remote.rev,dirty:true,log:z.log}),remote.log,true)
 return null
}
export function persistConnected(storage,save,log,dirty){
 try{
  const raw=encodeJournal(save,log,dirty)
  if(dirty)return putVerified(storage,save.storage,raw)
  // This is a cache, not a pending journal. A stale tab must not discard
  // another tab's branch. Keep the highest confirmed revision where observed.
  const key=confirmedKey(save.uid),old=storage.getItem(key)
  let previous;try{previous=JSON.parse(old||'null')}catch{}
  if(previous?.uid===save.uid&&revisionOK(previous.rev)&&previous.rev>save.rev){
   storage.removeItem(save.storage);return true
  }
  if(!putVerified(storage,key,raw))return false
  storage.removeItem(save.storage)
  return true
 }catch{return false}
}
export function saveCheckpoint(storage,key,log,rev){
 // Save and read back the bytes before modifying the working diary.
 if(!currentDiary(log))return false
 const raw=JSON.stringify({format:1,rev,log})
 if(!putVerified(storage,key,raw))return false
 return true
}
export function loadCheckpoint(storage,key){
 try{const x=JSON.parse(storage.getItem(key)||'null');return x?.format===1&&currentDiary(x.log)?x.log:null}catch{return null}
}
export class SyncError extends Error{
 constructor(status,message){super(message);this.status=status}
}
// Bound the entire request, including reading its JSON body. On timeout a
// write is ambiguous, not cancelled logically: its immutable ID stays pending.
export async function withDeadline(task,milliseconds=15000){
 const controller=new AbortController();let timer
 const timeout=new Promise((_,reject)=>{timer=setTimeout(()=>{controller.abort();reject(new SyncError(0,'La conexión no respondió a tiempo.'))},milliseconds)})
 try{return await Promise.race([Promise.resolve().then(()=>task(controller.signal)),timeout])}finally{clearTimeout(timer)}
}
export async function sendOperation(fetcher,o,milliseconds=15000){
 return withDeadline(async signal=>{
  const r=await fetcher('/api/log',{method:'POST',headers:{'Content-Type':'application/json','x-aire':'1'},body:JSON.stringify({expectedUid:o.uid,rev:o.rev,operationId:o.operationId,log:o.log}),signal})
  const result=await r.json().catch(()=>null)
  if(!r.ok||r.redirected)throw new SyncError(r.status,result?.message||'No se pudo confirmar la cuenta.')
  if(!result||result.uid!==o.uid||result.operationId!==o.operationId||result.rev!==o.rev+1||!revisionOK(result.latestRev)||result.latestRev<result.rev)throw new SyncError(0,'Acuse no válido.')
  return result
 },milliseconds)
}
export async function flushConnected(save,{persist,send,status,makeId=newOperationId}){
 if(save.locked||save.busy||save.conflict||!save.pending)return
 // A capacity limit is not a version conflict. Keep the full draft and
 // allow the next valid edit to resume, even after an in-flight acknowledgement.
 if(bytes(save.pending)>DIARY_LIMIT){status('Diario supera el límite · exporta ahora');return}
 if(!save.uid||!revisionOK(save.rev)||!currentDiary(save.pending)){
  save.conflict=true;status('Diario inválido · exporta ahora');return
 }
 save.busy=true
 try{if(!save.inflight)save.inflight={uid:save.uid,rev:save.rev,operationId:makeId(),log:structuredClone(save.pending)}}catch{save.busy=false;status('No se pudo preparar el envío · exporta ahora');return}
 const operation=save.inflight
 if(operation.uid!==save.uid||operation.rev!==save.rev||!operationIdOK(operation.operationId)||!currentDiary(operation.log)){
  save.busy=false;save.conflict=true;status('Revisar envío pendiente · exporta ahora');return
 }
 // Sending without durable local persistence may still protect the data remotely;
 // never claim offline availability until storage really succeeds.
 const safePersist=(log,dirty)=>{try{return persist(log,dirty)}catch{return false}}
 let durable=safePersist(save.pending,true);if(!durable)status('Sin espacio local · guardando en cuenta')
 try{
  if(save.beforeSend)await save.beforeSend(operation)
  if(save.locked)throw new SyncError(403,'Cuenta distinta')
  const ack=await send(operation)
  if(ack.uid!==operation.uid||ack.operationId!==operation.operationId||ack.rev!==operation.rev+1||!revisionOK(ack.latestRev)||ack.latestRev<ack.rev)throw new SyncError(0,'Acuse no válido.')
  if(ack.latestRev!==ack.rev){
   save.superseded=operation;save.failure=409
   durable=safePersist(save.pending,true)
   save.conflict=true;status(durable?'Conflicto de versiones · conserva tu borrador':'Conflicto de versiones · sin copia local · exporta ahora');return
  }
  const latest=save.pending,same=equalLog(latest,operation.log)
  save.rev=ack.rev;save.base=structuredClone(operation.log);save.baseVerified=true;save.restoreIntent=false;save.failure=null;save.inflight=null;if(same)save.pending=null
  const ok=safePersist(latest,!!save.pending)
  status(save.pending?(ok?'Guardando…':'Sin espacio local · guardando en cuenta'):(ok?'Al día':'Cuenta al día · sin copia local'))
 }catch(e){
  save.failure=e?.status||0
  durable=safePersist(save.pending,true)
  if(e?.status===409||e?.status===403||e?.status===401||e?.status===400||e?.status===413||e?.status===422)save.conflict=true
  const problem=e?.status===409?'Conflicto de versiones':e?.status===401||e?.status===403?'Cuenta no confirmada · no se envió':e?.status===422?'Diario de la cuenta requiere revisión':e?.status===400||e?.status===413?'Diario inválido o demasiado grande':''
  status(problem?(problem+(durable?' · conserva tu borrador':' · sin copia local · exporta ahora')):durable?'Pendiente · guardado en dispositivo':'Sin espacio local · exporta ahora')
 }finally{save.busy=false}
 if(save.pending&&!save.inflight&&!save.conflict)await flushConnected(save,{persist,send,status,makeId})
}

// Prevent the known stale-tab overwrite in local mode. This is a conservative
// guard, not a transactional lock across browser processes; B6.2 owns that.
export function writeLocalJournal(storage,save,log,dirty){
 try{
  if(storage.getItem(save.storage)!==save.localRaw)return {ok:false,conflict:true}
  const raw=encodeJournal(save,log,dirty)
  if(!putVerified(storage,save.storage,raw))return {ok:false,conflict:false}
  save.localRaw=raw
  return {ok:true,conflict:false}
 }catch{return {ok:false,conflict:false}}
}

// El reloj en marcha se guarda en el dispositivo cada 10 s, y en la cuenta como mucho una vez por minuto.
export const CLOCK_SEND=60000
export function sendDelay(save,clock,now=Date.now()){
 const wait=clock?Math.max(400,CLOCK_SEND-(now-(save.sentAt||0))):400
 // Un latido del reloj no retrasa un envío que ya estaba previsto antes.
 return clock&&save.due>now&&save.due<=now+wait?null:wait
}
export function planSend(save,clock,now=Date.now()){const wait=sendDelay(save,clock,now);if(wait!==null)save.due=now+wait;return wait}
export const sending=(save,now=Date.now())=>{save.due=0;save.sentAt=now}
// ¿Se puede mostrar lo guardado desde otro dispositivo sin perder nada de este?
export const canAdopt=(save,{open=false,typing=false,running=false}={})=>[0,5].includes(save.tab)&&!open&&!typing&&!running&&!save.pending&&!save.inflight&&!save.busy&&!save.action&&!save.conflict&&!save.localConflict&&!save.locked&&!save.offline&&!save.editorOpen&&!save.hasReview&&!save.restoreIntent
