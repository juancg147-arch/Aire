import assert from 'node:assert/strict'
import {fixture} from './b4-fixture.mjs'
import {migrate,begin} from '../app/engine.mjs'
import {teacher} from '../app/model.js'
import {setCatalogPref} from '../app/catalogue.mjs'
import {currentDiary,restoreDiary,encodeJournal,readJournal,flushConnected,SyncError} from '../app/persistence.mjs'
import {reconcile,compareText} from '../app/reconcile.mjs'
import {deviceStore,deviceRecord} from '../app/replica.mjs'
const clone=structuredClone,base=JSON.parse(JSON.stringify(fixture())),u='ficticia-A',v='ficticia-B',altered=t=>({...clone(base),preferences:t})
let n=0
async function test(label,fn){await fn();console.log('OK B62.'+String(++n).padStart(2,'0')+' '+label)}
function fake(){
 let state={version:1,accounts:[],grant:null},queue=Promise.resolve(),fail=false
 const transaction=fn=>{
  const task=queue.then(()=>{const data=clone(state),result=fn(data);if(result.write){if(fail)throw Error('quota');state=clone(data)}return clone(result.value)})
  queue=task.catch(()=>{});return task
 }
 return {store:deviceStore(transaction),quota:x=>fail=x}
}
const record=(key,uid=u)=>({storage:key,uid,base,rev:7})
await test('Sin autorización no se abre una copia privada y el cambio de cuenta revoca el acceso',async()=>{
 const {store}=fake();assert.equal(await store.snapshot(),null)
 const g=await store.allow(u,{log:base,rev:7});assert.equal((await store.snapshot()).uid,u)
 await store.observe(v);assert.equal(await store.snapshot(),null)
 await assert.rejects(store.commit(g,deviceRecord(record('a'),base,true)))
 assert.equal((await store.snapshot(u)).grant,null)
})
await test('Dos ramas concurrentes se conservan y ninguna confirmación rebaja la revisión',async()=>{
 const {store}=fake(),g=await store.allow(u,{log:base,rev:7}),a=record('a'),b=record('b')
 await Promise.all([store.commit(g,deviceRecord(a,altered('A'),true)),store.commit(g,deviceRecord(b,altered('B'),true))])
 assert.equal((await store.snapshot()).branches.length,2)
 a.rev=9;await store.commit(g,deviceRecord(a,altered('A'),false))
 await store.commit(g,{uid:u,head:{rev:8,log:altered('obsoleta')}})
 const data=await store.snapshot();assert.equal(data.head.rev,9);assert.equal(data.branches[0].log.preferences,'B')
})
await test('Reanudar no borra una rama que recibió otra edición desde que se leyó',async()=>{
 const {store}=fake(),g=await store.allow(u,{log:base,rev:7}),a=record('a'),b=record('b')
 await store.commit(g,deviceRecord(a,altered('A'),true));b.sourceBranch=(await store.snapshot()).branches[0]
 await store.commit(g,deviceRecord(a,altered('A2'),true));await store.commit(g,deviceRecord(b,altered('B'),true))
 const data=await store.snapshot();assert.equal(data.branches.length,2);assert.equal(data.branches[0].log.preferences,'A2')
})
await test('Cuota agotada revierte todos los cambios de la transacción',async()=>{
 const {store,quota}=fake(),g=await store.allow(u,{log:base,rev:7}),a=record('a')
 await store.commit(g,deviceRecord(a,altered('antes'),true));quota(true);a.rev=8
 await assert.rejects(store.commit(g,deviceRecord(a,altered('después'),false)))
 const data=await store.snapshot();assert.equal(data.head.rev,7);assert.equal(data.branches[0].log.preferences,'antes')
})
await test('Reapertura conserva operación sin acuse, edición posterior y reloj pausado',async()=>{
 const {store}=fake(),g=await store.allow(u,{log:base,rev:7}),a=record('sesion')
 const d=clone(base),c=d.cycles[0],s=begin(c,c.plans[1]);s.timer.at=Date.now()-40000;d.sessions.push(s)
 a.inflight={uid:u,rev:7,operationId:'ficticia-envio-12345',log:clone(d)};d.preferences='después'
 await store.commit(g,deviceRecord(a,d,true));const row=(await store.snapshot()).branches[0]
 const restored=restoreDiary(row.log,{now:true});assert.equal(restored.sessions.at(-1).timer.at,0)
 assert.equal(restored.sessions.at(-1).timer.left,s.timer.left);assert.equal(restored.preferences,'después')
 assert.deepEqual(row.inflight.log,JSON.parse(JSON.stringify(a.inflight.log)));assert.equal(row.inflight.operationId,a.inflight.operationId)
})
await test('Dos fichas de biblioteca y un resultado independiente se combinan sin mutar originales',()=>{
 const l=clone(base),r=clone(base);setCatalogPref(l,'exercise','ej1',{favorite:true});setCatalogPref(r,'exercise','ej2',{note:'sonido'})
 r.sessions[0].takeaway='satisfactorio';const before=JSON.stringify([base,l,r]),result=reconcile(base,l,r)
 assert(result.complete);assert.equal(result.diary.libraryPrefs.exercisePrefs.length,2);assert.equal(result.diary.sessions[0].takeaway,'satisfactorio')
 assert.equal(JSON.stringify([base,l,r]),before);assert(currentDiary(result.diary))
})
await test('Dos cambios de una misma ejecución exigen elegir y conservan la prescripción',()=>{
 const l=clone(base),r=clone(base);l.sessions[0].after=1;r.sessions[0].after=5;l.preferences='preferencia local'
 const x=reconcile(base,l,r);assert(!x.complete);assert.equal(x.conflicts.length,1);assert(!x.whole)
 const y=reconcile(base,l,r,{[x.conflicts[0].key]:'remote'});assert(y.complete);assert.equal(y.diary.sessions[0].after,5)
 assert.equal(y.diary.preferences,'preferencia local');assert.deepEqual(y.diary.sessions[0].prescription,base.sessions[0].prescription)
})
await test('Eliminar frente a editar una ficha conserva ambas alternativas y permite elegir eliminación',()=>{
 const b=clone(base);setCatalogPref(b,'exercise','a',{favorite:true});const l=clone(b),r=clone(b)
 l.libraryPrefs.exercisePrefs=[];setCatalogPref(r,'exercise','a',{note:'texto'})
 const x=reconcile(b,l,r);assert(!x.complete);assert.equal(x.conflicts[0].local,undefined)
 assert.equal(reconcile(b,l,r,{[x.conflicts[0].key]:'local'}).diary.libraryPrefs.exercisePrefs.length,0)
})
await test('Sin base común verificada se exige una decisión sobre el diario completo',()=>{
 const x=reconcile(null,altered('L'),altered('R'));assert(x.whole&&!x.complete)
 assert.equal(reconcile(null,altered('L'),altered('R'),{[x.conflicts[0].key]:'remote'}).diary.preferences,'R')
})
await test('Dos estudios activos independientes no se fusionan',()=>{
 const l=clone(base),r=clone(base),c=base.cycles[0]
 l.sessions.push(begin(c,c.plans[1]));r.sessions.push(begin(c,c.plans[2]))
 const x=reconcile(base,l,r);assert(x.whole&&!x.complete)
})
await test('Cambio de un plan frente a nueva ejecución vinculada requiere revisión',()=>{
 const l=clone(base),r=clone(base),c=base.cycles[0]
 l.sessions.push(begin(c,c.plans[2]));r.cycles[0].plans[2].items[0].min=9
 const x=reconcile(base,l,r);assert(x.whole&&!x.complete)
})
await test('Sesiones distintas conservan intentos y tiempos mediante identidad estable',()=>{
 const l=clone(base),r=clone(base);l.sessions[0].results[0].note='cambio 1';r.sessions[1].results[1].note='cambio 2'
 const x=reconcile(base,l,r);assert(x.complete);assert.deepEqual(x.diary.sessions[0],l.sessions[0]);assert.deepEqual(x.diary.sessions[1],r.sessions[1])
})
await test('Los cambios de orden simultáneos se presentan para elegir',()=>{
 const l=clone(base),r=clone(base);l.cycles.reverse();r.cycles[0].title='otro'
 assert(!reconcile(base,l,r).complete)
})
await test('Los indicadores de comparación distinguen cero, ausente y falso',()=>{
 assert.deepEqual(compareText(0,undefined),[{field:'',mine:'0',theirs:'Ausente'}]);assert.equal(compareText(false,true)[0].mine,'No')
})
await test('Una respuesta perdida seguida de otra revisión usa el envío acreditado como base',async()=>{
 const sent=altered('aplicado'),next=altered('posterior'),remote=clone(sent);remote.sessions[0].after=9
 const s={uid:u,rev:7,base,pending:next,inflight:{uid:u,rev:7,operationId:'ficticia-envio-12345',log:sent}}
 await flushConnected(s,{persist:()=>true,status:()=>{},send:async o=>({uid:u,operationId:o.operationId,rev:8,latestRev:9})})
 assert.equal(s.failure,409);assert(s.conflict);const x=reconcile(s.superseded.log,next,remote)
 assert(x.complete);assert.equal(x.diary.preferences,'posterior');assert.equal(x.diary.sessions[0].after,9)
})
await test('Un dispositivo distinto no puede usar la autorización de otra cuenta',async()=>{
 const {store}=fake(),g=await store.allow(u,{log:base,rev:7})
 await assert.rejects(store.commit(g,deviceRecord(record('otro',v),base,true)))
 const h=await store.allow(v,{log:altered('privado B'),rev:2})
 assert.equal((await store.snapshot()).uid,v);assert.equal(await store.revoke(g),false);assert(await store.revoke(h));assert.equal(await store.snapshot(),null)
})
await test('Dos planes distintos de un mismo microciclo se conservan según su ID',()=>{
 const l=clone(base),r=clone(base);l.cycles[0].plans[0].title='plan A';r.cycles[0].plans[1].title='plan B'
 const x=reconcile(base,l,r)
 assert(x.complete);assert.equal(x.diary.cycles[0].plans[0].title,'plan A');assert.equal(x.diary.cycles[0].plans[1].title,'plan B')
})
await test('Mismo plan editado en dos dispositivos presenta el plan completo',()=>{
 const l=clone(base),r=clone(base);l.cycles[0].plans[0].title='A';r.cycles[0].plans[0].title='B'
 const x=reconcile(base,l,r);assert(!x.complete);assert.equal(x.conflicts[0].local.title,'A');assert.equal(x.conflicts[0].remote.title,'B')
})
await test('Archivar una rama antigua no elimina una edición posterior',async()=>{
 const {store}=fake(),g=await store.allow(u,{log:base,rev:7}),a=record('a')
 await store.commit(g,deviceRecord(a,altered('A'),true));const old=a.deviceToken
 await store.commit(g,deviceRecord(a,altered('B'),true));await assert.rejects(store.archive(u,'a',old))
 assert.equal((await store.snapshot()).branches[0].log.preferences,'B')
 await store.archive(u,'a',a.deviceToken);const saved=await store.snapshot()
 assert.equal(saved.branches.length,0);assert.equal(JSON.parse(saved.archived[0].raw).log.preferences,'B')
})
await test('La misma revisión no puede sustituir una copia confirmada por otra diferente',async()=>{
 const {store}=fake(),g=await store.allow(u,{log:base,rev:7})
 await store.commit(g,{uid:u,head:{log:altered('inconsistente'),rev:7}})
 assert.deepEqual((await store.snapshot()).head.log,base)
})
console.log('RESUMEN: '+n+' pruebas adicionales de réplica y reconciliación con transacciones simuladas.')
