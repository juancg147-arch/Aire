import assert from 'node:assert/strict'
import {Miniflare} from 'miniflare'
import {build} from 'esbuild'
import {readFileSync,readdirSync} from 'node:fs'
import {createOfflineReplica,createReplicaTransport} from '../app/entities/offline.mjs'
import {createDiaryRepository} from '../app/entities/diary-view.mjs'
import {createProposalTransport} from '../app/entities/proposal-client.mjs'
import {bootReplica} from '../app/entities/replica-boot.mjs'
import {begin} from '../app/engine.mjs'
import {findPlan} from '../app/agenda.mjs'
import {prepare} from '../app/identity.mjs'
import {memoryStorage} from './b63b3-memory.mjs'
const migrations=readdirSync('drizzle').filter(n=>n.endsWith('.sql')).sort().flatMap(n=>readFileSync('drizzle/'+n,'utf8').split('--> statement-breakpoint').map(x=>x.trim()).filter(Boolean))
const {outputFiles}=await build({entryPoints:['scripts/b63b43-worker.mjs'],bundle:true,format:'esm',target:'es2022',write:false,platform:'browser',external:['cloudflare:workers'],define:{'import.meta.env.DEV':'false',SQL_MIGRATIONS:JSON.stringify(migrations)}})
const mf=new Miniflare({modules:true,script:outputFiles[0].text,d1Databases:['DB'],host:'127.0.0.1',port:0,cf:false,compatibilityDate:'2026-04-01'})
let n=0
const test=async(label,fn)=>{await fn();console.log('OK '+(++n)+' '+label)}
try{
 const url=await mf.ready
 let account='alpha',offline=false,intercept=null
 const raw=(path,opts={},uid=account)=>mf.dispatchFetch(new URL(path,url),{...opts,headers:{...opts.headers,...(uid?{'oai-authenticated-user-id':uid}:{})}})
 const fetcher=(path,opts)=>{if(offline)throw new TypeError('Corte de red simulado');const go=()=>raw(path,opts);return intercept?intercept(path,opts,go):go()}
 const remote=createReplicaTransport({endpoint:'/api/v2/diary',fetcher})
 const storage=await memoryStorage({name:'b63b44'})
 let replica=createOfflineReplica(storage,remote),boot,repo,opened
 const transport=()=>createProposalTransport(account,{fetcher})
 const open=async allow=>{boot=await bootReplica(replica,remote,{allowDevice:allow});if(boot.grant){repo=createDiaryRepository(replica,boot.grant,{proposalTransport:transport()});opened=await repo.open();return opened}return boot}
 const rpc=async(name,args)=>{const r=await raw('/mcp',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/call',params:{name,arguments:args}})});const v=(await r.json()).result;assert(!v.isError,v.content[0].text);return JSON.parse(v.content[0].text)}
 const propose=async(id,hour)=>{
  const data=await rpc('consultar_registros',{tipo:'programacion',limite:25})
  const occ=data.registros.find(x=>x.contenido.state==='scheduled'&&x.contenido.id===globalThis.occId)?.contenido||data.registros.find(x=>x.contenido.state==='scheduled'&&x.contenido.time==='18:00')?.contenido
  assert(occ);globalThis.occId=occ.id
  const p=await rpc('proponer_cambios',{id_propuesta:id,revision:data.revision,generacion:data.generacion,texto:'Ajuste ficticio',cambios:[{tipo:'programacion',programacion_id:occ.id,fecha:occ.date,hora:hour}]})
  return {id:p.id,digest:p.digest,decision:'applied',selection:[{index:0,fecha:occ.date,hora:hour}],approved:true}
 }
 const seed=await raw('/seed');assert(seed.ok,await seed.text())
 await test('No se concede el acceso sin permiso; sin red no se inventa un diario',async()=>{
  assert.equal((await open(false)).needsConsent,true);assert.equal(await replica.reopen(),null)
  offline=true;await assert.rejects(open(false));offline=false
 })
 await test('Descarga interrumpida conserva etapa, pero impide abrir copia incompleta sin red',async()=>{
  let pages=0
  intercept=(path,opts,go)=>{if(path.includes('replica-page')&&++pages>1)throw new TypeError('Corte en segunda página');return go()}
  await assert.rejects(open(true),/Corte/)
  const g=await replica.reopen();assert(g)
  const s=await replica.state(g);assert.equal(s.head,null);assert(s.stage.processed>0)
  offline=true;await assert.rejects(open(false),/copia completa/)
  offline=false;intercept=null;replica=createOfflineReplica(storage,remote)
  const x=await open(false);assert(x.diary.sessions.length>0);assert.equal(x.revision,1)
 })
 await test('Edición sin conexión, reconstrucción tras nueva instancia y envío sin duplicados',async()=>{
  const g=boot.grant
  offline=true;opened.diary.preferences='Borrador duradero sintético'
  await repo.commit(opened.diary)
  // Reopen using the same previous storage, no fetch success possible.
  replica=createOfflineReplica(storage,remote)
  const reopened=await open(false);assert(boot.offline);assert.equal(reopened.pending,1);assert.equal(reopened.diary.preferences,'Borrador duradero sintético')
  await assert.rejects(repo.sync());assert.equal((await replica.state(boot.grant)).pending,1)
  offline=false
  const synced=await repo.sync();assert.equal(synced.revision,2);assert.equal(synced.pending,0)
  assert.equal((await repo.sync()).revision,2)
 })
 await test('Aprobación confirmada pero descarga cortada: resultado explícito y recuperación en nueva apertura',async()=>{
  const a=await propose('b44-recuperacion-0001','19:00')
  intercept=(path,opts,go)=>path.includes('replica-manifest')?Promise.reject(new TypeError('Corte al actualizar réplica')):go()
  const x=await repo.decideProposal(a);assert.equal(x.status,'applied');assert.equal(x.needsRefresh,true)
  const local=await replica.snapshot(boot.grant)
  assert.equal(local.head.rev,2);assert.equal(local.diary.agenda.find(o=>o.id===globalThis.occId).time,'18:00')
  intercept=null;replica=createOfflineReplica(storage,remote);const reopened=await open(false)
  assert.equal(reopened.revision,3);assert.equal(reopened.diary.agenda.find(o=>o.id===globalThis.occId).time,'19:00')
  assert.equal((await repo.reviewProposal(a.id)).status,'applied')
 })
 await test('Respuesta de aprobación perdida: resultado desconocido, comprobar y recuperar sin repetir cambio',async()=>{
  const a=await propose('b44-perdida-resp-0001','20:00')
  intercept=async(path,opts,go)=>{if(path.includes('/proposals')&&opts.method==='POST'){const r=await go();assert(r.ok);throw new TypeError('Respuesta perdida')}return go()}
  const x=await repo.decideProposal(a);assert.equal(x.status,'unknown');assert.equal(x.needsRefresh,true)
  assert.equal((await replica.state(boot.grant)).head.rev,3)
  intercept=null;const refreshed=await repo.refresh();assert.equal(refreshed.revision,4)
  assert.equal(refreshed.diary.agenda.find(o=>o.id===globalThis.occId).time,'20:00')
  const review=await repo.reviewProposal(a.id);assert.equal(review.status,'applied')
  const repeat=await repo.decideProposal(a);assert.equal(repeat.revision,4);assert.equal((await remote.head()).rev,4)
 })
 await test('Cambio de cuenta bloquea la copia anterior, siguiente cuenta requiere permiso independiente',async()=>{
  const old=boot.grant;account='beta'
  await assert.rejects(open(false),e=>e.code==='ACCOUNT_CHANGED')
  await assert.rejects(replica.state(old),e=>e.code==='LOCKED');assert.equal(await replica.reopen(),null)
  assert.equal((await open(false)).needsConsent,true)
  const beta=await open(true);assert.equal(boot.grant.uid,'beta');assert.equal(beta.revision,1);assert.notEqual(beta.diary.preferences,'Borrador duradero sintético')
  // Old account's actual data remains preserved, not mixed with beta.
  account='alpha';await assert.rejects(open(false),e=>e.code==='ACCOUNT_CHANGED')
  const alpha=await open(true);assert.equal(alpha.diary.preferences,'Borrador duradero sintético');assert.equal(alpha.revision,4)
 })
 await test('Caducidad de sesión en bandeja revoca permiso de acceso offline',async()=>{
  const g=boot.grant;account=null
  await assert.rejects(repo.listProposals(),e=>e.status===401)
  assert.equal(await replica.reopen(),null);await assert.rejects(replica.snapshot(g),e=>e.code==='LOCKED')
  offline=true;await assert.rejects(open(false));offline=false;account='alpha'
  assert.equal((await open(false)).needsConsent,true);const x=await open(true);assert.equal(x.revision,4)
 })
 await test('Respuesta HTTP de acceso denegado o conflicto no equivale a desconexión',async()=>{
  for(const status of [401,403,409]){
   intercept=async(path,opts,go)=>path.includes('action=head')?Response.json({}, {status}):go()
   await assert.rejects(open(false),e=>e.status===status)
   assert.equal(await replica.reopen(),null)
   intercept=null;await open(true)
  }
 })
 await test('Una pestaña que vuelve al primer plano detecta el cambio de cuenta',async()=>{
  const g=boot.grant
  const access=await repo.checkAccess({online:false});assert.equal(access.offline,true)
  assert.equal((await repo.checkAccess()).changed,false)
  account='beta';await assert.rejects(repo.checkAccess(),e=>e.code==='LOCKED')
  assert.equal(await replica.reopen(),null);await assert.rejects(replica.state(g),e=>e.code==='LOCKED')
 })
 await test('Estudio iniciado sin red: tras reabrir, se conserva el registro y se persiste el reloj en pausa',async()=>{
  await open(true)
  const d=opened.diary,o=d.agenda.find(x=>x.time==='18:00'&&!d.sessions.some(s=>s.oid===x.id)),entry=findPlan(d,o.pid)
  const s=begin(entry.c,entry.p,undefined,o)
  s.timer.at=Date.now()-60000
  s.results[0].timedPlay=12;s.results[0].elapsed=12
  d.sessions.push(s);prepare(d);const id=s.sessionId
  offline=true;await repo.commit(d)
  replica=createOfflineReplica(storage,remote)
  const reopened=await open(false),restored=reopened.diary.sessions.find(x=>x.sessionId===id)
  assert(reopened.recoveredClock);assert.equal(restored.timer.at,0);assert.equal(restored.results[0].timedPlay,12);assert.equal(restored.results[0].elapsed,12)
  const persisted=await replica.snapshot(boot.grant);assert.equal(persisted.diary.sessions.find(x=>x.sessionId===id).timer.at,0);assert(persisted.pending>=2)
  offline=false;const synced=await repo.sync();assert.equal(synced.pending,0)
  assert.equal((await replica.snapshot(boot.grant,{confirmed:true})).diary.sessions.find(x=>x.sessionId===id).results[0].timedPlay,12)
 })
 console.log('TOTAL '+n)
}finally{await mf.dispose()}
