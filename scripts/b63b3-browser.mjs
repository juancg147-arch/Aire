import {openReplicaStorage as indexedStorage} from '../app/entities/offline-idb.mjs'
const openReplicaStorage=globalThis.__testStorage||indexedStorage
import {createOfflineReplica,createReplicaTransport} from '../app/entities/offline.mjs'
import {idKey} from '../app/entities/codec.mjs'
import {command,putChange,deleteChange,reviseEntity} from '../app/entities/repository.mjs'
import {canonicalJSON} from '../app/entities/canonical.mjs'
const results=[]
const assert=(ok,label='Aserción fallida')=>{if(!ok)throw Error(label)}
const eq=(a,b)=>assert(canonicalJSON(a)===canonicalJSON(b),'Valores distintos')
const rejects=async(fn,code)=>{try{await fn()}catch(e){if(code)assert(e.code===code||e.status===code,'Error inesperado: '+e.message);return}throw Error('Debía fallar')}
async function test(label,fn){await fn();results.push(label);globalThis.__results=results.slice()}
let who='alpha', intercept=null
const localFetch=globalThis.__testFetch||globalThis.fetch
const fetcher=async(url,opts)=>{
 const headers={...opts.headers,...(who?{'oai-authenticated-user-id':who}:{})}
 const go=()=>localFetch(url,{...opts,headers})
 return intercept?intercept(url,opts,go):go()
}
const remote=createReplicaTransport({endpoint:'/api',fetcher})
const data=await openReplicaStorage({name:'aire-b63b3-test-main'})
let r=createOfflineReplica(data,remote),g=null
const k=idKey('activity-0'),k2=idKey('activity-1'),k3=idKey('activity-2')
const edit=async(row,title)=>putChange(await reviseEntity(row,{payload:{...row.payload,title}}),row)
const serverEdit=async(changes)=>{
 const h=await remote.head()
 return remote.execute(command({uid:who,generation:h.generation,baseRev:h.rev,operationId:crypto.randomUUID(),changes}))
}
const restore=async()=>{const res=await localFetch('/restore',{headers:{'oai-authenticated-user-id':who}});assert(res.ok,await res.text())}
try{
 await test('Permiso explícito, cuenta verificada y acceso bloqueado sin permiso',async()=>{
  assert(await r.grant('alpha',false)===null);await rejects(()=>r.state(null),'LOCKED')
  await rejects(()=>r.grant('beta',true),'LOCKED')
  g=await r.grant('alpha',true);eq(await r.reopen(),g)
 })
 await test('Primera descarga paginada, corte, reapertura del almacén y reanudación',async()=>{
  const partial=await r.refresh(g,{maxPages:1});assert(!partial.complete&&partial.processed>0)
  await rejects(()=>r.get(g,'activity',k),'EMPTY')
  const stage=(await r.state(g)).stage
  intercept=(url,opts,go)=>url.includes('replica-page')?Promise.reject(Error('offline')):go()
  await rejects(()=>r.refresh(g));assert((await r.state(g)).stage.processed===stage.processed)
  intercept=null
  const another=await openReplicaStorage({name:'aire-b63b3-test-main'})
  r=createOfflineReplica(another,remote);eq(await r.reopen(),g)
  const done=await r.refresh(g);assert(done.complete&&done.head.rev===1)
  assert((await r.list(g,'activity')).length===31)
  assert((await r.get(g,'root','$root')).payload.fields.preferences.length===300000)
 })
 await test('Cursor queda ligado a revisión, cuenta y generación; lectura antigua intacta',async()=>{
  const a=await remote.manifest(1,null),p=await remote.page(1,null,null);assert(p.next&&p.rows.length===20)
  await serverEdit([await edit(await r.get(g,'activity',k),'remoto 1')])
  const p2=await remote.page(1,null,p.next);assert(p2.rev===1)
  await rejects(()=>remote.page(2,null,p.next),409)
  who='beta';await rejects(()=>remote.page(1,null,p.next),409)
  who='alpha';const old=await remote.entity(1,'activity',k);assert(old.row.payload.title==='alpha 0')
  assert(a.count>20)
 })
 await test('Delta de revisión fija aplica bajas y cambios sin sustituir el resto',async()=>{
  await serverEdit([deleteChange(await r.get(g,'activity',k3))])
  const before=await r.state(g)
  const m=await remote.manifest(3,1),p=await remote.page(3,1,null)
  assert(m.count===2&&p.rows.some(x=>x.removed)&&p.rows.some(x=>!x.removed))
  assert((await r.get(g,'activity',k)).payload.title==='alpha 0'&&before.head.rev===1)
  await r.refresh(g);assert((await r.get(g,'activity',k)).payload.title==='remoto 1')
  assert(await r.get(g,'activity',k3)===null&&(await r.state(g)).head.rev===3)
 })
 await test('Borrador de sesión sin red, guardado durable y CAS entre pestañas',async()=>{
  const w=await r.writeWork(g,'active-session',{elapsed:32,step:2},0);assert(w.version===1)
  const peer=createOfflineReplica(data,remote);await rejects(()=>peer.writeWork(g,'active-session',{elapsed:0},0),'STALE')
  eq((await peer.readWork(g,'active-session')).value,{elapsed:32,step:2})
  assert((await peer.writeWork(g,'active-session',{elapsed:34},1)).version===2)
 })
 await test('Dos cambios offline encadenados y lectura confirmada separada',async()=>{
  const a=await r.get(g,'activity',k),q1=await r.enqueue(g,[await edit(a,'local 1')])
  const b=await r.get(g,'activity',k),q2=await r.enqueue(g,[await edit(b,'local 2')])
  assert(q2.command.baseRev===q1.command.baseRev+1&&q2.command.changes[0].expected===b.digest)
  assert((await r.get(g,'activity',k)).payload.title==='local 2')
  assert((await r.get(g,'activity',k,{confirmed:true})).payload.title==='remoto 1')
  await rejects(()=>r.refresh(g),'PENDING')
  await rejects(async()=>r.enqueue(g,[await edit(a,'obsoleto')]),'CONFLICT')
 })
 await test('Servidor confirma pero se pierde respuesta; reintento exacto sin duplicado',async()=>{
  let sent
  intercept=async(url,opts,go)=>{if(opts.method==='POST'){sent=opts.body;const res=await go();assert(res.ok);throw Error('respuesta perdida')}return go()}
  await rejects(()=>r.flushOne(g));const q=(await r.pending(g))[0];assert(q.status==='sending');eq(JSON.parse(sent),q.command)
  assert((await remote.head()).rev===4)
  intercept=async(url,opts,go)=>{if(opts.method==='POST')assert(opts.body===sent);return go()}
  const ack=await r.flushOne(g);assert(ack.status==='confirmed'&&ack.receipt.rev===4)
  assert((await remote.head()).rev===4&&(await r.pending(g)).length===1)
  intercept=null
 })
 await test('Dos pestañas sincronizan la misma operación; solo una revisión nueva',async()=>{
  const p=createOfflineReplica(data,remote)
  const result=await Promise.all([r.flushOne(g),p.flushOne(g)])
  assert(result.every(x=>['empty','confirmed'].includes(x.status)))
  assert((await remote.head()).rev===5&&(await r.pending(g)).length===0)
  assert((await r.get(g,'activity',k)).payload.title==='local 2')
 })
 await test('Recibo adulterado no elimina la cola; recibo real recupera la operación',async()=>{
  await r.enqueue(g,[await edit(await r.get(g,'activity',k),'recibo')])
  intercept=async(url,opts,go)=>{const a=await go();if(opts.method==='POST'){const j=await a.json();return Response.json({...j,digest:'0'.repeat(64)})}return a}
  await rejects(()=>r.flushOne(g),'INVALID');assert((await r.pending(g))[0].status==='sending')
  intercept=null;assert((await r.flushOne(g)).status==='confirmed')
 })
 await test('Cambios independientes de dos dispositivos se combinan sin permisos adicionales',async()=>{
  await r.enqueue(g,[await edit(await r.get(g,'activity',k),'local independiente')])
  await serverEdit([await edit(await r.get(g,'activity',k2),'remoto independiente')])
  assert((await r.flushOne(g)).status==='conflict')
  const old=(await r.pending(g))[0].command.operationId
  assert((await r.tryRebase(g)).status==='rebased')
  assert((await r.pending(g))[0].command.operationId!==old)
  assert((await r.flushOne(g)).status==='confirmed')
  assert((await r.get(g,'activity',k2)).payload.title==='remoto independiente')
  assert((await r.get(g,'activity',k)).payload.title==='local independiente')
 })
 await test('Edición concurrente del mismo registro conserva ambos valores para revisión',async()=>{
  await r.enqueue(g,[await edit(await r.get(g,'activity',k),'mi versión')])
  await serverEdit([await edit(await r.get(g,'activity',k,{confirmed:true}),'otra versión')])
  assert((await r.flushOne(g)).status==='conflict');assert((await r.tryRebase(g)).status==='review')
  const review=await r.inspectConflict(g)
  assert(review.entries[0].desired.payload.title==='mi versión'&&review.entries[0].server.payload.title==='otra versión')
  await rejects(()=>r.archivePending(g,review.version,{}),'INVALID')
  await r.archivePending(g,review.version,{approved:true});await r.refresh(g)
  assert((await r.get(g,'activity',k)).payload.title==='otra versión')
  assert((await r.recoverDrafts(g)).archived.some(q=>q.command.changes[0].row.payload.title==='mi versión'))
 })
 await test('Restauración remota cambia generación; borrador antiguo no se aplica automáticamente',async()=>{
  await r.enqueue(g,[await edit(await r.get(g,'activity',k),'antes de restaurar')])
  await restore()
  assert((await r.flushOne(g)).status==='conflict')
  assert((await r.tryRebase(g)).status==='review')
  const review=await r.inspectConflict(g);assert(review.head.generation!==(await r.state(g)).head.generation)
  await r.archivePending(g,review.version,{approved:true})
  const partial=await r.refresh(g,{maxPages:1});assert(!partial.complete)
  assert((await r.get(g,'activity',k)).payload.title==='otra versión')
  await r.refresh(g);assert((await r.get(g,'activity',k)).payload.title==='alpha 0')
  assert(await r.get(g,'activity',k3))
 })
 await test('Página alterada no avanza el punto de reanudación ni cambia la copia confirmada',async()=>{
  await serverEdit([await edit(await r.get(g,'activity',k),'cambio válido')])
  intercept=async(url,opts,go)=>{const a=await go();if(url.includes('replica-page')){const j=await a.json();j.rows[0].row.payload.title='alterado';return Response.json(j)}return a}
  const before=(await r.state(g)).head.rev
  await rejects(()=>r.refresh(g));const s=await r.state(g);assert(s.head.rev===before&&s.stage.processed===0)
  intercept=null;await r.refresh(g);assert((await r.get(g,'activity',k)).payload.title==='cambio válido')
 })
 await test('Cambio de cuenta bloquea la anterior y conserva su cola y borrador',async()=>{
  await r.enqueue(g,[await edit(await r.get(g,'activity',k),'recuperable')])
  who='beta';const b=await r.grant('beta',true)
  await rejects(()=>r.recoverDrafts(g),'LOCKED')
  assert((await r.state(b)).head===null)
  await r.refresh(b);assert((await r.get(b,'activity',k)).payload.title==='beta 0')
  assert((await r.recoverDrafts(b)).work.length===0)
  who='alpha';g=await r.grant('alpha',true)
  assert((await r.pending(g)).length===1&&(await r.readWork(g,'active-session')).value.elapsed===34)
 })
 await test('Sesión remota caducada durante sincronización bloquea acceso sin perder pendientes',async()=>{
  who=null;await rejects(()=>r.flushOne(g),401);assert(await r.reopen()===null)
  await rejects(()=>r.recoverDrafts(g),'LOCKED')
  who='alpha';g=await r.grant('alpha',true)
  assert((await r.pending(g))[0].status==='sending')
  assert((await r.flushOne(g)).status==='confirmed')
 })
 await test('Fallo local durante escritura revierte cambios y no declara el borrador guardado',async()=>{
  const wrapped={tx:(stores,mode,fn)=>data.tx(stores,mode,t=>fn({...t,put:async(n,k,v)=>{await t.put(n,k,v);if(n==='work')throw Error('cuota simulada')}}))}
  const broken=createOfflineReplica(wrapped,remote)
  await rejects(()=>broken.writeWork(g,'active-session',{elapsed:999},2))
  assert((await r.readWork(g,'active-session')).value.elapsed===34)
 })
 await test('Revocación durante una petición impide confirmar en la copia local',async()=>{
  await serverEdit([await edit(await r.get(g,'activity',k),'siguiente')])
  intercept=async(url,opts,go)=>{const a=await go();if(url.includes('replica-page'))await r.revoke(g);return a}
  await rejects(()=>r.refresh(g),'LOCKED')
  intercept=null;g=await r.grant('alpha',true);await r.refresh(g)
  assert((await r.get(g,'activity',k)).payload.title==='siguiente')
 })
 await test('Recuperación de evidencia anterior sin conversión ni escritura, con cuenta verificada',async()=>{
  const legacy={uid:'alpha',head:{rev:5,log:{raw:'anterior'}},branches:[{raw:'borrador íntegro',baseVerified:false,token:'legacy-token'}],archived:[]}
  const bridge=createOfflineReplica(data,remote,{legacyReader:async uid=>{assert(uid==='alpha');return structuredClone(legacy)}})
  const result=await bridge.recoverLegacy(g);eq(result.evidence,legacy)
  who='beta';await rejects(()=>bridge.recoverLegacy(g),'LOCKED');who='alpha'
  g=await r.grant('alpha',true)
 })
 globalThis.__done={ok:true,results}
}catch(e){globalThis.__done={ok:false,results,error:e.stack}}
