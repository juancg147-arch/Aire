// Targeted integration, synthetic D1 + simulated transactional store + real
// App parent callbacks rendered as React elements. No DOM/browser or live data.
import assert from 'node:assert/strict'
import {Miniflare} from 'miniflare'
import {build} from 'esbuild'
import {readFileSync,readdirSync,mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {memoryStorage} from './b63b3-memory.mjs'
import {createOfflineReplica,createReplicaTransport} from '../app/entities/offline.mjs'
import {createDiaryRepository,createDiaryView} from '../app/entities/diary-view.mjs'
import {importV9,reconstruct,idKey} from '../app/entities/codec.mjs'
import {command,putChange,reviseEntity} from '../app/entities/repository.mjs'
import {canonicalJSON} from '../app/entities/canonical.mjs'
import {catalogueEntries,setCatalogPref,cleanCatalogueExercise} from '../app/catalogue.mjs'
import {exerciseId} from '../app/identity.mjs'
import {projection,filterDefaults} from '../app/evolution.mjs'
import {schedule,entriesOn} from '../app/agenda.mjs'
import {begin,running} from '../app/engine.mjs'
import {today} from '../app/model.js'
import {fixture} from './b4-fixture.mjs'
const eq=(a,b)=>assert.equal(canonicalJSON(a),canonicalJSON(b))
const delay=ms=>new Promise(r=>setTimeout(r,ms))
const migrations=readdirSync('drizzle').filter(n=>n.endsWith('.sql')).sort().flatMap(n=>readFileSync('drizzle/'+n,'utf8').split('--> statement-breakpoint').map(x=>x.trim()).filter(Boolean))
const {outputFiles}=await build({entryPoints:['scripts/b63b4-worker.mjs'],bundle:true,format:'esm',target:'es2022',write:false,platform:'browser',external:['cloudflare:workers'],define:{'import.meta.env.DEV':'false',SQL_MIGRATIONS:JSON.stringify(migrations)}})
const mf=new Miniflare({modules:true,script:outputFiles[0].text,d1Databases:['DB'],host:'127.0.0.1',port:0,cf:false,compatibilityDate:'2026-04-01'})
const dir=mkdtempSync(join(tmpdir(),'aire-b63b4-'))
let n=0
async function test(label,fn){await fn();console.log('OK B63B4.1.'+String(++n).padStart(2,'0')+' '+label)}
try{
 const url=await mf.ready
 const seed=await mf.dispatchFetch(new URL('/seed',url));assert(seed.ok,await seed.text())
 const out=join(dir,'ui.mjs')
 await build({entryPoints:['app/page.tsx'],platform:'node',format:'esm',bundle:true,outfile:out,jsx:'automatic',define:{'__AIRE_DEMO__':'false','process.env.NODE_ENV':'"production"'},plugins:[{name:'fixture-hooks',setup(ctx){ctx.onResolve({filter:/^react$/},x=>x.importer.endsWith('/app/page.tsx')?{path:'hooks',namespace:'synthetic'}:null);ctx.onLoad({filter:/.*/,namespace:'synthetic'},()=>({contents:['useState','useRef','useEffect'].map(k=>'export const '+k+'=(...args)=>globalThis.__b63b4Hooks.'+k+'(...args)').join('\n')}))}}]})
 const App=(await import(pathToFileURL(out))).default
 let requests=0,losing=false,account='alpha'
 const remote=createReplicaTransport({endpoint:'/api',fetcher:async(path,opts)=>{
  if(opts.method==='POST')requests++
  const response=await mf.dispatchFetch(new URL(path,url),{...opts,headers:{...opts.headers,'oai-authenticated-user-id':account}})
  if(losing&&opts.method==='POST'){assert(response.ok);throw Error('Respuesta perdida')}
  return response
 }})
 // Any call to the old persistence path is a test failure.
 let legacyCalls=0
 globalThis.fetch=async()=>{legacyCalls++;throw Error('Llamada a ruta anterior')}
 globalThis.localStorage={getItem(){legacyCalls++;throw Error('localStorage')},setItem(){legacyCalls++;throw Error('localStorage')}}
 globalThis.location={protocol:'https:',reload(){}}
 globalThis.window={scrollY:0,scrollTo(){},addEventListener(){},removeEventListener(){}}
 globalThis.document={hidden:false,addEventListener(){},removeEventListener(){},getElementById(){return null}}
 globalThis.requestAnimationFrame=fn=>fn()
 globalThis.alert=x=>{throw Error('Alerta inesperada: '+x)}
 globalThis.confirm=()=>true
 function mount(repo){
  const slots=[],effects=[];let index=0,tree
  const hooks={useState(init){const i=index++;if(!(i in slots))slots[i]=typeof init==='function'?init():init;return [slots[i],v=>{slots[i]=typeof v==='function'?v(slots[i]):v}]},useRef(init){const i=index++;if(!(i in slots))slots[i]={current:init};return slots[i]},useEffect(cb,deps){const i=index++,p=slots[i];if(!p||!deps||deps.some((v,j)=>v!==p[j])){slots[i]=deps||[];effects.push(cb)}}}
  function render(){index=0;globalThis.__b63b4Hooks=hooks;tree=App({entityRepository:repo});while(effects.length)effects.shift()();return tree}
  function* walk(node){if(Array.isArray(node))for(const x of node)yield* walk(x);else if(node&&typeof node==='object'&&node.props){yield node;yield* walk(node.props.children)}}
  const text=x=>Array.isArray(x)?x.map(text).join(''):typeof x==='string'||typeof x==='number'?String(x):x?.props?text(x.props.children):''
  const find=f=>[...walk(render())].find(f)
  const props=f=>{const x=find(f);assert(x,'Componente no encontrado');return x.props}
  return {render,find,props,click(label){const p=props(x=>x.type==='button'&&text(x).trim()===label);assert(!p.disabled);return p.onClick()},status(){const x=find(n=>n.type==='button'&&n.props.className==='status');return x?text(x):text(tree)},text:()=>text(render())}
 }
 async function waitFor(fn){for(let i=0;i<200;i++){if(fn())return;await delay(10)}throw Error('Tiempo agotado')}
 const storage=await memoryStorage({name:'b63b4-alpha'})
 const replica=createOfflineReplica(storage,remote),grant=await replica.grant('alpha',true),repo=createDiaryRepository(replica,grant)
 const app=mount({...repo,commit:d=>repo.commit(d).catch(e=>{console.error('Error de integración:',e.code,e.message);throw e})})
 const saved=()=>waitFor(()=>app.status().includes('pendientes')||app.status().includes('Copia confirmada')||app.status().includes('exporta ahora')).then(()=>assert(!app.status().includes('exporta ahora'),app.status()))
 const home=()=>app.props(x=>x.props.d&&x.props.openPlan&&x.props.start&&x.props.setDay&&x.props.quick)
 const plan=()=>app.props(x=>x.props.d&&x.props.p&&x.props.select&&x.props.choose)
 const library=()=>app.props(x=>x.props.d&&x.props.variant&&x.props.evolution&&x.props.add)
 const study=()=>app.props(x=>x.props.d&&x.props.p&&x.props.onFinished)
 let d,exercise,pid,sessionId
 await test('Inicio recibe la proyección exacta de entidades, no el diario v1',async()=>{
  app.render();await waitFor(()=>app.status().includes('Copia confirmada'))
  d=home().d;eq(d,(await replica.snapshot(grant)).diary)
  assert.equal(legacyCalls,0);assert.equal(requests,0)
 })
 await test('Biblioteca → Plan: el ejercicio y su identidad llegan por los callbacks de la aplicación',async()=>{
  app.click('Biblioteca');const lib=library()
  exercise=cleanCatalogueExercise(catalogueEntries(lib.d).find(e=>e.b.kind==='long').b)
  lib.add(exercise)
  const editor=app.props(x=>x.props.original&&x.props.save&&x.props.addingTo)
  editor.save({...exercise,min:6})
  await saved()
  const p=plan();pid=p.p.id;d=p.d
  assert.equal(exerciseId(p.p.items[0]),exerciseId(exercise))
  assert.equal(p.p.items[0].min,6)
  const queue=await replica.pending(grant);assert.equal(queue.length,1)
  assert.deepEqual(queue[0].command.changes.map(x=>x.row.kind),['plan'])
  assert.equal(requests,0)
 })
 await test('Plan → Inicio: calendario y sesión se ven en la misma copia local',async()=>{
  const p=plan(),o=schedule(p.d,pid,today(),'09:00');assert(o)
  p.update();await saved();app.click('Inicio')
  assert(entriesOn(home().d,today()).some(e=>e.pid===pid||e.p?.id===pid||e.plan?.id===pid))
  assert.equal((await replica.pending(grant)).at(-1).command.changes[0].row.kind,'occurrence')
 })
 await test('Inicio → Estudio: ejercicio programado, ID y configuración conservados',async()=>{
  home().start(pid);await saved()
  const s=study();assert.equal(s.p.id,pid);assert.equal(exerciseId(s.p.items[0]),exerciseId(exercise));assert.equal(s.p.items[0].min,6)
  assert.equal(s.occurrence.pid,pid)
 })
 await test('Estudio → Evolución: ejecución independiente de la configuración original',async()=>{
  const props=study(),s=begin(props.c,props.p,undefined,props.occurrence)
  // Same domain transition as the Study component; exercise the real parent
  // callbacks, not a browser click in the timer/notation child.
  props.d.sessions.push(s);sessionId=s.sessionId
  props.update();await saved()
  const restored=running((await replica.snapshot(grant)).diary)
  assert.equal(restored.sessionId,sessionId);assert.equal(restored.timer.left,s.timer.left)
  s.done=true;s.partial=false;s.ended=today()
  Object.assign(s.results[0],{done:true,timedPlay:12,timedRest:4,timedOther:0,elapsed:16,rating:4})
  delete props.d.chosen
  props.update();props.onFinished(s);await saved()
  assert(app.text().includes('Sesiones registradas'))
  const v=(await replica.snapshot(grant)).diary.sessions.find(x=>x.sessionId===sessionId)
  assert.equal(v.results[0].timedPlay,12);assert.equal(v.prescription[0].min,6)
  assert.equal(v.oid,s.oid)
 })
 await test('Corrección bibliográfica se refleja en Evolución sin reescribir sesión anterior',async()=>{
  app.click('Biblioteca');const lib=library()
  const old=canonicalJSON(JSON.parse(JSON.stringify(lib.d.sessions.find(s=>s.sessionId===sessionId))))
  setCatalogPref(lib.d,'exercise',exerciseId(exercise),{name:'Identidad de prueba corregida'})
  lib.update();await saved()
  assert.equal(canonicalJSON(JSON.parse(JSON.stringify(lib.d.sessions.find(s=>s.sessionId===sessionId)))),old)
  const projected=projection(lib.d,{...filterDefaults(),period:'all',exercise:exerciseId(exercise)},today())
  assert(projected.rows.some(r=>r.session.sessionId===sessionId&&r.label.name==='Identidad de prueba corregida'))
  const changes=(await replica.pending(grant)).at(-1).command.changes
  assert(changes.some(x=>x.row.kind==='exercisePref')&&changes.every(x=>['exercisePref','root'].includes(x.row.kind)))
  setCatalogPref(lib.d,'exercise',exerciseId(exercise),{favorite:true});lib.update();await saved()
  assert.deepEqual((await replica.pending(grant)).at(-1).command.changes.map(x=>x.row.kind),['exercisePref'])
 })
 await test('Sincronización real por comandos en D1 y paridad exacta al abrir un segundo dispositivo',async()=>{
  const pending=(await replica.pending(grant)).length;assert(pending>=5)
  await app.find(x=>x.type==='button'&&x.props.className==='status').props.onClick()
  assert(app.status().includes('Copia confirmada'),app.status());assert.equal(requests,pending)
  const second=createOfflineReplica(await memoryStorage({name:'b63b4-second'}),remote),g2=await second.grant('alpha',true)
  await second.refresh(g2)
  eq((await second.snapshot(g2)).diary,(await replica.snapshot(grant)).diary)
  assert.equal(legacyCalls,0)
 })
 await test('Una edición pequeña cambia una única entidad; no reenumera registros antiguos',async()=>{
  const local=await replica.snapshot(grant),v=createDiaryView(local)
  const original=local.snapshot.rows.find(r=>r.kind==='activity'&&r.key.startsWith('["legacy"'))
  const anonymous=v.diary.ensayos.find(a=>!a.id);anonymous.title='Conservar identidad'
  const result=await v.delta(v.capture(v.diary))
  assert.equal(result.changes.length,1);assert.equal(result.changes[0].row.key,original.key)
 })
 await test('Sustituir un objeto legacy ambiguo requiere revisión y conserva la fila anterior',async()=>{
  const local=await replica.snapshot(grant),v=createDiaryView(local)
  const i=v.diary.ensayos.findIndex(x=>!x.id);v.diary.ensayos[i]={...v.diary.ensayos[i],title:'Ambiguo'}
  await assert.rejects(()=>v.delta(v.capture(v.diary)),e=>e.code==='IDENTITY')
 })
 await test('Cambios de otra pestaña bloquean una proyección desfasada sin sobrescribirla',async()=>{
  const a=createDiaryRepository(replica,grant),b=createDiaryRepository(replica,grant),x=await a.open(),y=await b.open()
  x.diary.preferences='Cambios de A';await a.commit(x.diary)
  y.diary.preferences='Cambios de B'
  await assert.rejects(()=>b.commit(y.diary),e=>e.code==='STALE')
  assert.equal((await replica.snapshot(grant)).diary.preferences,'Cambios de A')
  assert.equal(y.diary.preferences,'Cambios de B')
  // Only original authorized repository can drain the ordered outbox.
  await a.sync()
 })
 await test('Sin respuesta del servidor: se conserva el comando y la vista puede reintentar',async()=>{
  const a=createDiaryRepository(replica,grant),x=await a.open();x.diary.preferences='Respuesta perdida'
  await a.commit(x.diary);losing=true
  await assert.rejects(()=>a.sync(),/Respuesta perdida/)
  assert.equal((await replica.pending(grant))[0].status,'sending')
  const before=(await remote.head()).rev;losing=false;assert.equal((await a.sync()).status,'confirmed')
  assert.equal((await remote.head()).rev,before)
 })
 await test('Sin cambios no se crean operaciones y el límite de lotes falla sin alterar datos',async()=>{
  const a=createDiaryRepository(replica,grant),x=await a.open()
  assert.equal((await a.commit(x.diary)).changed,0)
  assert.equal((await replica.pending(grant)).length,0)
  for(let i=0;i<33;i++)x.diary.ensayos.push({id:'extra-'+i,date:'2025-01-10',type:'Ensayo',title:'Lote',future:false})
  await assert.rejects(()=>a.commit(x.diary),e=>e.code==='LIMIT')
  assert.equal((await replica.pending(grant)).length,0)
 })
 await test('El alta de preferencias no abre la puerta a cambios estructurales arbitrarios de raíz',async()=>{
  const h=await remote.head(),root=(await remote.entity(h.rev,'root','$root')).row
  const modified=await reviseEntity(root,{payload:{...root.payload,fields:{...root.payload.fields,arbitraryStructure:'no permitido'}}})
  const c=command({uid:account,generation:h.generation,baseRev:h.rev,operationId:crypto.randomUUID(),changes:[putChange(modified,root)]})
  await assert.rejects(()=>remote.execute(c),e=>e.status===422)
  assert.equal((await remote.head()).rev,h.rev)
 })
 console.log('RESUMEN: '+n+' pruebas específicas · UI padre + entidades + API D1 local; almacén simulado y datos sintéticos.')
}finally{await mf.dispose();rmSync(dir,{recursive:true,force:true})}
