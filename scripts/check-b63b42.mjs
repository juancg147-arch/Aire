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
import {makeEntity,idKey,entityRef} from '../app/entities/codec.mjs'
import {command,putChange,deleteChange,reviseEntity} from '../app/entities/repository.mjs'
import {canonicalJSON} from '../app/entities/canonical.mjs'
import {catalogueEntries,setCatalogPref,cleanCatalogueExercise} from '../app/catalogue.mjs'
import {exerciseId} from '../app/identity.mjs'
import {projection,filterDefaults} from '../app/evolution.mjs'
import {schedule,entriesOn,calendarFlags,createAgendaProjection,planEntries,occurrenceFor,occurrenceStatus,addDays} from '../app/agenda.mjs'
import {begin,running} from '../app/engine.mjs'
import {today} from '../app/model.js'
import {fixture} from './b4-fixture.mjs'
const eq=(a,b)=>assert.equal(canonicalJSON(a),canonicalJSON(b))
const delay=ms=>new Promise(r=>setTimeout(r,ms))
const migrations=readdirSync('drizzle').filter(n=>n.endsWith('.sql')).sort().flatMap(n=>readFileSync('drizzle/'+n,'utf8').split('--> statement-breakpoint').map(x=>x.trim()).filter(Boolean))
const {outputFiles}=await build({entryPoints:['scripts/b63b42-worker.mjs'],bundle:true,format:'esm',target:'es2022',write:false,platform:'browser',external:['cloudflare:workers'],define:{'import.meta.env.DEV':'false',SQL_MIGRATIONS:JSON.stringify(migrations)}})
const mf=new Miniflare({modules:true,script:outputFiles[0].text,d1Databases:['DB'],host:'127.0.0.1',port:0,cf:false,compatibilityDate:'2026-04-01'})
const dir=mkdtempSync(join(tmpdir(),'aire-b63b42-'))
let n=0
async function test(label,fn){await fn();console.log('OK B63B4.2.'+String(++n).padStart(2,'0')+' '+label)}
try{
 const url=await mf.ready
 const seed=await mf.dispatchFetch(new URL('/seed',url));assert(seed.ok,await seed.text())
 const out=join(dir,'ui.mjs')
 await build({entryPoints:['app/page.tsx'],platform:'node',format:'esm',bundle:true,outfile:out,jsx:'automatic',define:{'__AIRE_DEMO__':'false','process.env.NODE_ENV':'"production"'},plugins:[{name:'fixture-hooks',setup(ctx){ctx.onResolve({filter:/^react$/},x=>x.importer.endsWith('/app/page.tsx')?{path:'hooks',namespace:'synthetic'}:null);ctx.onLoad({filter:/.*/,namespace:'synthetic'},()=>({contents:['useState','useRef','useEffect'].map(k=>'export const '+k+'=(...args)=>globalThis.__b63b4Hooks.'+k+'(...args)').join('\n')}))}}]})
 const App=(await import(pathToFileURL(out))).default
 let requests=0,losing=false,failPage=false,account='alpha'
 const remote=createReplicaTransport({endpoint:'/api',fetcher:async(path,opts)=>{
  if(opts.method==='POST')requests++
  if(failPage&&path.includes('replica-page'))throw Error('Corte durante preparación')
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
 const rawStorage=await memoryStorage({name:'b63b42-alpha'})
 let payloadReads=0,payloadScans=0
 const storage={tx:(stores,mode,fn)=>rawStorage.tx(stores,mode,t=>fn({...t,get:async(n,k)=>{if(n==='rows')payloadReads++;return t.get(n,k)},scan:async(n,...args)=>{if(n==='rows')payloadScans++;return t.scan(n,...args)}}))}
 const replica=createOfflineReplica(storage,remote),grant=await replica.grant('alpha',true)
 const k=i=>idKey('activity-'+i)
 const edit=async(row,title)=>putChange(await reviseEntity(row,{payload:{...row.payload,title}}),row)
 const server=async(kind,key)=>{const h=await remote.head();return (await remote.entity(h.rev,kind,key)).row}
 const serverEdit=async(changes)=>{const h=await remote.head();return remote.execute(command({uid:account,generation:h.generation,baseRev:h.rev,operationId:crypto.randomUUID(),changes}))}
 const byAccount=review=>Object.fromEntries(review.entries.map(e=>[entityRef(e.kind,e.key),'account']))
 const chooseMine=review=>({...byAccount(review),[entityRef(review.entries[0].kind,review.entries[0].key)]:'mine'})
 const windowOpts={kind:'activity',from:'2025-01-10',to:'2025-01-10',order:'date',limit:5}
 await test('Ventana local paginada: solo se leen los cinco registros seleccionados',async()=>{
  await replica.refresh(grant);payloadReads=payloadScans=0
  const x=await replica.windows(grant,[windowOpts,{...windowOpts,includePayload:false}])
  assert.equal(x.windows[0].total,24);assert.equal(x.windows[0].rows.length,5)
  assert(x.windows[0].next);assert.equal(x.windows[1].rows.length,5)
  assert(x.windows[1].rows.every(e=>e.meta&&!e.row));assert.equal(payloadReads,5);assert.equal(payloadScans,0)
  assert.equal(x.coverage,'local-complete')
  const seen=new Set(x.windows[0].rows.map(e=>e.row.key))
  let cursor=x.windows[0].next
  while(cursor){
   const y=await replica.windows(grant,[{...windowOpts,cursor}])
   for(const e of y.windows[0].rows){assert(!seen.has(e.row.key));seen.add(e.row.key)}
   cursor=y.windows[0].next
  }
  assert.equal(seen.size,24)
 })
 await test('Índice antiguo se reconstruye sin modificar revisión, cola ni registros',async()=>{
  const before=await replica.state(grant)
  await rawStorage.tx(['meta','lookup'],'readwrite',async t=>{const s=await t.get('meta',['alpha']);delete s.indexReady;await t.put('meta',['alpha'],s);await t.clear('lookup','alpha')})
  payloadScans=0;const r=await replica.windows(grant,[{...windowOpts,includePayload:false}])
  assert.equal(r.windows[0].total,24);assert.equal(payloadScans,1)
  assert.equal((await replica.state(grant)).version,before.version)
  payloadScans=0;await replica.windows(grant,[windowOpts]);assert.equal(payloadScans,0)
 })
 await test('Proyección por enlaces, actividad y estado: una sola revisión coherente',async()=>{
  const local=(await replica.snapshot(grant)).diary,one=local.sessions[0]
  const x=await replica.windows(grant,[{kind:'session',target:{kind:'plan',key:idKey(one.pid)}},{kind:'session',active:true}])
  assert(x.windows[0].rows.some(e=>e.row.payload.sessionId===one.sessionId))
  assert.equal(x.windows[1].total,0);assert(x.windows[0].rows.every(e=>e.status==='confirmed'))
  const prev=createAgendaProjection(local)
  for(let i=-16;i<=16;i++){
   const day=addDays(today(),i)
   assert.deepEqual(prev.entries(day),entriesOn(local,day));assert.deepEqual(prev.flags(day),calendarFlags(local,day))
  }
  eq(prev.unassigned(),planEntries(local).filter(({p})=>!occurrenceFor(local,p.id)&&!local.sessions.some(s=>s.pid===p.id)))
  eq(prev.pending(),local.agenda.filter(o=>occurrenceStatus(local,o)==='overdue'))
 })
 await test('Puesta, traslado y baja pendientes modifican la ventana sin alterar la confirmada; cursor anterior caduca',async()=>{
  const a=await replica.get(grant,'activity',k(0)),b=await replica.get(grant,'activity',k(1)),old=await replica.windows(grant,[windowOpts])
  const moved=await reviseEntity(a,{payload:{...a.payload,date:'2025-01-11'}})
  const added=await makeEntity({kind:'activity',key:idKey('new-activity'),parent:null,rank:999999,payload:{id:'new-activity',date:'2025-01-10',type:'Ensayo',title:'Nueva',future:false}})
  await replica.enqueue(grant,[putChange(moved,a),deleteChange(b),putChange(added,null)])
  await assert.rejects(()=>replica.windows(grant,[{...windowOpts,cursor:old.windows[0].next}]),e=>e.code==='STALE')
  const x=await replica.windows(grant,[{...windowOpts,limit:50},{...windowOpts,limit:50,confirmed:true},{kind:'activity',from:'2025-01-11',to:'2025-01-11',limit:50}])
  assert.equal(x.windows[0].total,23);assert.equal(x.windows[1].total,24)
  assert(x.windows[0].rows.some(e=>e.row.key===added.key&&e.status==='pending'))
  assert(x.windows[2].rows.some(e=>e.row.key===a.key&&e.status==='pending'))
  assert.equal((await replica.flushOne(grant)).status,'confirmed')
  assert.equal((await replica.windows(grant,[{...windowOpts,limit:50,confirmed:true}])).windows[0].total,23)
 })
 await test('Conflicto sobre mismo registro: comparación exacta y sin envío automático',async()=>{
  await replica.enqueue(grant,[await edit(await replica.get(grant,'activity',k(2)),'Mi actividad')])
  await serverEdit([await edit(await server('activity',k(2)),'Cuenta actividad')])
  assert.equal((await replica.flushOne(grant)).status,'conflict')
  const review=await replica.inspectConflict(grant)
  assert.equal(review.entries[0].desired.payload.title,'Mi actividad')
  assert.equal(review.entries[0].server.payload.title,'Cuenta actividad')
  assert(review.entries[0].canKeepLocal)
  assert.equal((await replica.windows(grant,[{...windowOpts,limit:50}])).windows[0].rows.find(e=>e.row.key===k(2)).status,'conflict')
  await assert.rejects(()=>replica.resolveConflict(grant,review,{choices:chooseMine(review)}),e=>e.code==='INVALID')
  await assert.rejects(()=>replica.resolveConflict(grant,review,{choices:{},approved:true}),e=>e.code==='INVALID')
 })
 await test('Corte durante la descarga de resolución: ni cola ni cabecera se retiran',async()=>{
  const review=await replica.inspectConflict(grant),before=await replica.state(grant),old=(await replica.pending(grant))[0]
  failPage=true
  await assert.rejects(()=>replica.resolveConflict(grant,review,{choices:chooseMine(review),approved:true}),/Corte/)
  failPage=false;const after=await replica.state(grant)
  assert.equal(after.head.rev,before.head.rev);assert.equal((await replica.pending(grant))[0].digest,old.digest)
  assert(after.stage?.review)
  const writes=requests
  const result=await replica.resolveConflict(grant,review,{choices:chooseMine(review),approved:true})
  assert.equal(result.status,'pending');assert.equal(requests,writes)
  const q=(await replica.pending(grant))[0];assert.notEqual(q.command.operationId,old.command.operationId)
  assert.equal(q.command.baseRev,review.head.rev)
  assert.equal((await replica.get(grant,'activity',k(2),{confirmed:true})).payload.title,'Cuenta actividad')
  assert.equal((await replica.get(grant,'activity',k(2))).payload.title,'Mi actividad')
  assert((await replica.recoverDrafts(grant)).archived.some(q=>q.digest===old.digest))
  await replica.flushOne(grant);assert.equal((await server('activity',k(2))).payload.title,'Mi actividad')
 })
 await test('Revisión caducada y rama con dos comandos: no se combina; archivo explícito y actualización atómica',async()=>{
  await replica.enqueue(grant,[await edit(await replica.get(grant,'activity',k(3)),'Mía 3')])
  await replica.enqueue(grant,[await edit(await replica.get(grant,'activity',k(4)),'Mía 4')])
  await serverEdit([await edit(await server('activity',k(3)),'Cuenta 3')])
  assert.equal((await replica.flushOne(grant)).status,'conflict')
  let review=await replica.inspectConflict(grant);assert.equal(review.queue.length,2);assert(!review.entries[0].canKeepLocal)
  await assert.rejects(()=>replica.resolveConflict(grant,review,{choices:chooseMine(review),approved:true}),e=>e.code==='INVALID')
  await serverEdit([await edit(await server('activity',k(5)),'Cuenta 5')])
  await assert.rejects(()=>replica.resolveConflict(grant,review,{choices:byAccount(review),approved:true}),e=>e.code==='STALE')
  assert.equal((await replica.pending(grant)).length,2)
  review=await replica.inspectConflict(grant)
  const result=await replica.resolveConflict(grant,review,{choices:byAccount(review),approved:true})
  assert.equal(result.status,'confirmed');assert.equal(result.archived,2)
  assert.equal((await replica.get(grant,'activity',k(3))).payload.title,'Cuenta 3')
  assert.equal((await replica.get(grant,'activity',k(4))).payload.title,'alpha 4')
  assert.equal((await replica.get(grant,'activity',k(5))).payload.title,'Cuenta 5')
  assert((await replica.recoverDrafts(grant)).archived.some(q=>q.command.changes[0].row.payload.title==='Mía 4'))
 })
 await test('Restauración cambia generación: se conserva la rama vieja y se exige copia íntegra',async()=>{
  await replica.enqueue(grant,[await edit(await replica.get(grant,'activity',k(6)),'Pre restauración')])
  const res=await mf.dispatchFetch(new URL('/restore',url),{headers:{'oai-authenticated-user-id':account}});assert(res.ok,await res.text())
  assert.equal((await replica.flushOne(grant)).status,'conflict')
  const review=await replica.inspectConflict(grant);assert(!review.entries[0].canKeepLocal)
  const old=(await replica.state(grant)).head.generation
  await replica.resolveConflict(grant,review,{choices:byAccount(review),approved:true})
  assert.notEqual((await replica.state(grant)).head.generation,old)
  assert.equal((await replica.get(grant,'activity',k(6))).payload.title,'alpha 6')
  assert((await replica.recoverDrafts(grant)).archived.some(q=>q.command.changes[0].row.payload.title==='Pre restauración'))
  const x=await replica.windows(grant,[windowOpts]);assert.equal(x.windows[0].total,24)
 })
 await test('Interfaz real del App: estados de revisión y selección desde Ajustes, sin tocar API anterior',async()=>{
  const repo=createDiaryRepository(replica,grant),app=mount(repo)
  app.render();await waitFor(()=>app.status().includes('Copia confirmada'))
  app.click('Biblioteca')
  const lib=app.props(x=>x.props.d&&x.props.add&&x.props.variant)
  lib.d.ensayos.find(a=>a.id==='activity-7').title='UI local';lib.update()
  await waitFor(()=>app.status().includes('pendientes'))
  await serverEdit([await edit(await server('activity',k(7)),'UI cuenta')])
  await app.find(x=>x.type==='button'&&x.props.className==='status').props.onClick()
  assert(app.status().includes('revisión'))
  await app.click('Comparar y revisar cambios')
  const panel=app.props(x=>x.props.review?.entries&&x.props.choose&&x.props.resolve)
  assert(panel.review.entries[0].canKeepLocal)
  const id=entityRef('activity',k(7));panel.choose(id,'mine')
  const chosen=app.props(x=>x.props.review?.entries&&x.props.choose&&x.props.resolve)
  assert.equal(chosen.choices[id],'mine')
  await chosen.resolve(chosen.choices)
  assert(app.status().includes('pendiente'))
  const home=app.props(x=>x.props.d&&x.props.quick&&x.props.start&&x.props.setDay)
  assert.equal(home.d.ensayos.find(a=>a.id==='activity-7').title,'UI local')
  home.setDay('2025-01-10');await waitFor(()=>{const h=app.props(x=>x.props.d&&x.props.quick&&x.props.start&&x.props.setDay);return h.syncMarks?.[id]==='pending'})
  await app.find(x=>x.type==='button'&&x.props.className==='status').props.onClick()
  assert(app.status().includes('Copia confirmada'))
  assert.equal((await server('activity',k(7))).payload.title,'UI local');assert.equal(legacyCalls,0)
 })
 await test('La ventana de cuenta cambiada no mezcla datos ni permisos',async()=>{
  account='beta';const g=await replica.grant('beta',true)
  await assert.rejects(()=>replica.windows(grant,[windowOpts]),e=>e.code==='LOCKED')
  await replica.refresh(g)
  const result=await replica.windows(g,[windowOpts])
  assert(result.windows[0].rows.every(x=>x.row.payload.title.startsWith('beta')))
 })
 console.log('RESUMEN: '+n+' pruebas específicas · API D1 local y callbacks del App padre; almacenamiento simulado, datos sintéticos.')
}finally{await mf.dispose();rmSync(dir,{recursive:true,force:true})}
