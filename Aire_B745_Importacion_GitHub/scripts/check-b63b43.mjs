import assert from 'node:assert/strict'
import {Miniflare} from 'miniflare'
import {build} from 'esbuild'
import {readFileSync,readdirSync} from 'node:fs'
import {today} from '../app/model.js'
import {metric} from '../app/engine.mjs'
import {createProposalTransport} from '../app/entities/proposal-client.mjs'
import {createOfflineReplica,createReplicaTransport} from '../app/entities/offline.mjs'
import {createDiaryRepository} from '../app/entities/diary-view.mjs'
import {memoryStorage} from './b63b3-memory.mjs'
const migrations=readdirSync('drizzle').filter(n=>n.endsWith('.sql')).sort().flatMap(n=>readFileSync('drizzle/'+n,'utf8').split('--> statement-breakpoint').map(x=>x.trim()).filter(Boolean))
const {outputFiles}=await build({entryPoints:['scripts/b63b43-worker.mjs'],bundle:true,format:'esm',target:'es2022',write:false,platform:'browser',external:['cloudflare:workers'],define:{'import.meta.env.DEV':'false',SQL_MIGRATIONS:JSON.stringify(migrations)}})
const mf=new Miniflare({modules:true,script:outputFiles[0].text,d1Databases:['DB'],host:'127.0.0.1',port:0,cf:false,compatibilityDate:'2026-04-01'})
let n=0
const test=async(label,fn)=>{await fn();console.log('OK '+(++n)+' '+label)}
try{
 const url=await mf.ready
 const req=(path,opts={},uid='alpha')=>mf.dispatchFetch(new URL(path,url),{...opts,headers:{...opts.headers,...(uid?{'oai-authenticated-user-id':uid}:{})}})
 const rpc=async(name,args={},uid='alpha')=>{const r=await req('/mcp',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/call',params:{name,arguments:args}})},uid);const x=(await r.json()).result;return x.isError?{error:x.content[0].text}:JSON.parse(x.content[0].text)}
 const get=async(path,uid='alpha')=>{const r=await req(path,{},uid);return {status:r.status,...await r.json()}}
 const post=async(a,uid='alpha',header=true)=>{const r=await req('/api/v2/proposals',{method:'POST',headers:{'content-type':'application/json',...(header?{'x-aire-proposal':'2'}:{})},body:JSON.stringify(a)},uid);return {http:r.status,...await r.json()}}
 const record=async(type,extra={},uid='alpha')=>rpc('consultar_registros',{tipo:type,limite:25,...extra},uid)
 const seed=await req('/seed');assert(seed.ok,await seed.text())
 let plan,slot,occ,initial,history,first,proposal,second
 await test('Autenticación y consultas v2 de agenda, ciclo y registros',async()=>{
  assert((await rpc('consultar_registros',{tipo:'plan'},null)).error)
  const agenda=await rpc('consultar_agenda',{desde:today(),hasta:today(),sin_fecha:true})
  assert(agenda.dias?.[0].sesiones.length>=2,JSON.stringify(agenda))
  const cycle=await rpc('consultar_trompeta',{microciclo:1});assert(cycle.plantillas?.length,JSON.stringify(cycle))
  const plans=await record('plan');assert(plans.registros?.length,JSON.stringify(plans))
  const occurrences=await record('programacion');occ=occurrences.registros.find(x=>x.contenido.state==='scheduled'&&!x.contenido.changes.length&&x.contenido.time==='18:00').contenido
  plan=plans.registros.find(x=>x.contenido.id===occ.pid)?.contenido||cycle.plantillas.find(x=>x.id===occ.pid)
  assert(plan);slot=plan.items.find(b=>metric(b))||plan.items[0];initial=plans
  history=await record('sesion')
 })
 await test('Paginación, filtros, límites y separación de cuentas',async()=>{
  first=await record('actividad',{limite:5});assert(first.siguiente_cursor)
  const next=await record('actividad',{limite:5,cursor:first.siguiente_cursor});assert(next.registros?.length===5);assert(!next.registros.some(x=>first.registros.some(y=>y.identidad===x.identidad)))
  assert((await record('actividad',{limite:5,cursor:first.siguiente_cursor},'beta')).error)
  assert((await record('actividad',{limite:26})).error)
  assert((await rpc('consultar_agenda',{desde:'2025-01-01',hasta:'2025-03-01'})).error)
  const matching=await record('plan',{ejercicio_id:slot.exerciseId});assert(matching.registros.length)
 })
 await test('Texto conserva nota anterior sin cambiar revisión',async()=>{
  const text=await rpc('proponer_estudio',{texto:'Prueba de propuesta'});assert(text.status==='pending',JSON.stringify(text))
  const inbox=await rpc('consultar_propuestas');assert(inbox.legacyNote==='Nota histórica de prueba'&&inbox.proposals.length===1)
  assert.equal((await get('/api/v2/diary')).rev,initial.revision)
  assert((await get('/api/v2/proposals?id='+text.id,'beta')).status===404)
  assert.equal((await post({id:text.id,digest:text.digest,decision:'reviewed',selection:[],approved:true})).status,'reviewed')
 })
 const make=(id,value=9)=>({id_propuesta:id,revision:initial.revision,generacion:initial.generacion,texto:'Ajustar sesión de prueba',cambios:[{tipo:'parametro',plan_id:plan.id,slot_id:slot.slotId,campo:'min',valor:value},{tipo:'programacion',programacion_id:occ.id,fecha:occ.date,hora:'19:30'}]})
 await test('Propuesta estructurada, comparación previa y replay sin escritura',async()=>{
  const a=make('propuesta-prueba-00001',Number(slot.min)===9?10:9)
  proposal=await rpc('proponer_cambios',a);assert(proposal.body?.review.length===2,JSON.stringify(proposal))
  assert.equal((await rpc('proponer_cambios',a)).digest,proposal.digest)
  assert((await rpc('proponer_cambios',{...a,texto:'Distinta'})).error)
  second=await rpc('proponer_cambios',{...a,id_propuesta:'propuesta-prueba-00002'})
  assert.equal((await get('/api/v2/diary')).rev,initial.revision)
  assert.equal((await get('/api/v2/proposals?id='+proposal.id,'beta')).status,404)
  assert((await rpc('aprobar_propuesta',{id:proposal.id})).error)
 })
 await test('Requiere aprobación explícita, no se puede alterar destino ni histórico',async()=>{
  const a={id:proposal.id,digest:proposal.digest,decision:'applied',selection:[{index:0,valor:12}],approved:true}
  assert.equal((await post({...a,approved:false})).http,400)
  assert.equal((await post(a,'alpha',false)).http,403)
  assert.equal((await post({...a,selection:[{index:0,valor:12,plan_id:'otro'}]})).http,400)
  assert.equal((await post(a,'beta')).http,404)
  const executed=history.registros[0].contenido
  assert((await rpc('proponer_cambios',{...make('propuesta-historico-01'),cambios:[{tipo:'parametro',plan_id:executed.pid,slot_id:executed.items[0].slotId,campo:'min',valor:18}]})).error)
 })
 await test('Aplicación selectiva editada, recibo idempotente e historia intacta',async()=>{
  const a={id:proposal.id,digest:proposal.digest,decision:'applied',selection:[{index:0,valor:Number(slot.min)===12?13:12}],approved:true}
  const x=await post(a);assert.equal(x.status,'applied',JSON.stringify(x))
  assert.equal(x.revision,initial.revision+1)
  const replay=await post(a);assert.equal(replay.receipt.operationId,x.receipt.operationId);assert.equal(replay.revision,x.revision)
  assert.equal((await post({...a,selection:[{index:0,valor:14}]})).http,409)
  const r=await record('plan',{microciclo_id:(await rpc('consultar_trompeta',{microciclo:1})).microciclo_id})
  const updated=r.registros.find(x=>x.contenido.id===plan.id).contenido.items.find(x=>x.slotId===slot.slotId)
  assert.equal(Number(updated.min),a.selection[0].valor);assert.equal(updated.revision,slot.revision+1)
  const currentOcc=(await record('programacion')).registros.find(x=>x.contenido.id===occ.id).contenido
  assert.deepEqual(currentOcc,occ)
  assert.deepEqual((await record('sesion')).registros,history.registros)
  assert.equal((await get('/api/v2/diary')).rev,initial.revision+1)
  assert((await record('actividad',{limite:5,cursor:first.siguiente_cursor})).error)
 })
 await test('Propuesta desactualizada bloqueada y rechazo sin alterar diario',async()=>{
  const current=await get('/api/v2/proposals?id='+second.id)
  assert.equal(current.status,'stale')
  const a={id:second.id,digest:second.digest,decision:'applied',selection:[{index:1,fecha:occ.date,hora:'20:00'}],approved:true}
  assert.equal((await post(a)).http,409)
  assert.equal((await post({...a,decision:'rejected',selection:[]})).status,'rejected')
  assert.equal((await get('/api/v2/diary')).rev,initial.revision+1)
 })
 await test('Reprogramación conserva identidad, historial y tiempo elegido',async()=>{
  const now=await record('programacion')
  const p=await rpc('proponer_cambios',{texto:'Mover práctica',id_propuesta:'propuesta-horario-0001',revision:now.revision,generacion:now.generacion,cambios:[{tipo:'programacion',programacion_id:occ.id,fecha:occ.date,hora:'20:00'}]})
  assert.equal(p.status,'pending',JSON.stringify(p))
  const a={id:p.id,digest:p.digest,decision:'applied',selection:[{index:0,fecha:occ.date,hora:'20:15'}],approved:true}
  const result=await post(a);assert.equal(result.status,'applied',JSON.stringify(result))
  const moved=(await record('programacion')).registros.find(x=>x.contenido.id===occ.id).contenido
  assert.equal(moved.time,'20:15');assert.equal(moved.changes.at(-1).time,occ.time)
  assert.equal((await get('/api/v2/diary')).rev,initial.revision+2)
 })
 await test('Transporte cliente verifica cuenta',async()=>{
  const transport=createProposalTransport('alpha',{fetcher:(path,opts)=>req(path,opts)})
  assert((await transport.list()).proposals.length>=4)
  const wrong=createProposalTransport('alpha',{fetcher:(path,opts)=>req(path,opts,'beta')})
  await assert.rejects(wrong.list(),/cuenta/)
 })
 await test('Réplica: cambios locales pendientes bloquean la decisión; aprobación confirmada refresca el diario',async()=>{
  const storage=await memoryStorage({name:'b63b43-alpha'})
  const remote=createReplicaTransport({endpoint:'/api',fetcher:(path,opts)=>req(path,opts)})
  const replica=createOfflineReplica(storage,remote),grant=await replica.grant('alpha',true)
  const transport=createProposalTransport('alpha',{fetcher:(path,opts)=>req(path,opts)})
  const repo=createDiaryRepository(replica,grant,{proposalTransport:transport})
  const opened=await repo.open()
  const v=await record('programacion')
  const p=await rpc('proponer_cambios',{texto:'Prueba de réplica',id_propuesta:'propuesta-replica-0001',revision:v.revision,generacion:v.generacion,cambios:[{tipo:'programacion',programacion_id:occ.id,fecha:occ.date,hora:'21:00'}]})
  assert.equal(p.status,'pending')
  opened.diary.preferences='Preferencia sintética'
  await repo.commit(opened.diary)
  const a={id:p.id,digest:p.digest,decision:'applied',selection:[{index:0,fecha:occ.date,hora:'21:00'}],approved:true}
  await assert.rejects(repo.decideProposal(a),/Sincroniza/)
  assert.equal((await repo.reviewProposal(p.id)).status,'pending')
  await repo.sync()
  const current=await record('programacion')
  const fresh=await rpc('proponer_cambios',{texto:'Revisión nueva',id_propuesta:'propuesta-replica-0002',revision:current.revision,generacion:current.generacion,cambios:[{tipo:'programacion',programacion_id:occ.id,fecha:occ.date,hora:'21:00'}]})
  const result=await repo.decideProposal({...a,id:fresh.id,digest:fresh.digest})
  assert.equal(result.status,'applied');assert.equal(result.diary.agenda.find(x=>x.id===occ.id).time,'21:00')
  assert.equal(result.diary.preferences,'Preferencia sintética')
 })
 await test('Decisiones concurrentes: una sola decisión y una sola revisión como máximo',async()=>{
  const v=await record('programacion'),p=await rpc('proponer_cambios',{texto:'Comprobar concurrencia',id_propuesta:'propuesta-concurrencia-01',revision:v.revision,generacion:v.generacion,cambios:[{tipo:'programacion',programacion_id:occ.id,fecha:occ.date,hora:'22:00'}]})
  const a={id:p.id,digest:p.digest,decision:'applied',selection:[{index:0,fecha:occ.date,hora:'22:00'}],approved:true},b={...a,decision:'rejected',selection:[]}
  const responses=await Promise.all([post(a),post(b)])
  assert.equal(responses.filter(x=>x.http===200).length,1,JSON.stringify(responses))
  const winner=responses.find(x=>x.http===200)
  assert.equal((await get('/api/v2/diary')).rev,v.revision+(winner.status==='applied'?1:0))
  assert.equal((await get('/api/v2/proposals?id='+p.id)).status,winner.status)
 })
 await test('Compatibilidad con diario antiguo, sin herramientas v2 hasta migración',async()=>{
  const legacy=await rpc('consultar_agenda',{desde:today()},'legacy')
  assert(legacy.dias?.[0].sesiones.length)
  assert((await rpc('consultar_registros',{tipo:'plan'},'legacy')).error)
  assert.equal((await get('/api/v2/proposals','legacy')).status,409)
 })
 console.log('TOTAL '+n)
}finally{await mf.dispose()}
