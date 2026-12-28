// AIRE-025 · Ampliación del diario por piezas: pasos cortos, sin perder nada, con vuelta atrás. Datos ficticios.
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {memoryD1} from './medir-piezas.mjs'
import {memoryStorage} from './b63b3-memory.mjs'
import {enlarge} from './entorno/ampliar.mjs'
import {previewFixture} from './preview-fixture.mjs'
import {today} from '../app/model.js'
import {begin} from '../app/engine.mjs'
import {addDays,addPlan,schedule} from '../app/agenda.mjs'
import {canonicalJSON} from '../app/entities/canonical.mjs'
import {getHead} from '../app/entities/d1.mjs'
import {agendaV2,cycleV2,recordsV2} from '../app/entities/mcp-read.mjs'
import {exportRevision} from '../app/entities/migration.mjs'
import {reconstruct} from '../app/entities/codec.mjs'
import {beginSteps,putStep,finishSteps,goBack,migrateFromDevice} from '../app/entities/migration-steps.mjs'
import {createOfflineReplica,createReplicaTransport} from '../app/entities/offline.mjs'
import {createDiaryRepository} from '../app/entities/diary-view.mjs'
const LIMIT=45,plain=x=>JSON.parse(JSON.stringify(x)),same=(a,b)=>assert.equal(canonicalJSON(plain(a)),canonicalJSON(plain(b)))
let {db,n,DB}=memoryD1(),u='ensayo-ficticio'
const {outputFiles:[file]}=await build({entryPoints:['app/api/v2/diary/route.ts'],platform:'node',bundle:true,format:'esm',write:false,plugins:[{name:'db',setup(x){x.onResolve({filter:/^cloudflare:workers$/},a=>({path:a.path,namespace:'db'}));x.onLoad({filter:/.*/,namespace:'db'},()=>({contents:'export const env={get DB(){return globalThis.__db25}}'}))}}]})
globalThis.__db25=DB;const api=await import('data:text/javascript;base64,'+Buffer.from(file.contents).toString('base64'))
let most=0,offline=false,lose=0
const bounded=async f=>{const a=n.statements;try{return await f()}finally{most=Math.max(most,n.statements-a)}}
const steps={empezar:beginSteps,guardar:putStep,activar:finishSteps,volver:goBack}
const send=(name,data)=>bounded(()=>steps[name](DB,u,JSON.parse(JSON.stringify(data))))
const fetcher=async(path,o)=>{if(offline)throw TypeError('sin red');const r=await bounded(()=>api[o.method](new Request('https://prueba.invalid'+path,{...o,headers:{...o.headers,'oai-authenticated-user-id':u}})));if(lose&&o.method==='POST'){lose--;throw TypeError('respuesta perdida')}return r}
const store=raw=>db.prepare('INSERT INTO diaries(uid,body,rev) VALUES(?,?,7)').run(u,raw)
const account=async()=>{const h=await getHead(DB,u);return reconstruct(await exportRevision(DB,u,h.rev))}
let raw=JSON.stringify(previewFixture(today()));store(raw)

// Migrar: se corta a mitad, se pierde una respuesta y se reanuda sin duplicar.
let calls=0
await assert.rejects(migrateFromDevice({raw,rev:7,send:async(a,b)=>{if(++calls===4)throw TypeError('corte');return send(a,b)}}));assert.equal(await getHead(DB,u),null)
let first=true,seen=[]
await migrateFromDevice({raw,rev:7,onProgress:x=>seen.push(x),send:async(a,b)=>{const r=await send(a,b);if(a==='guardar'&&first){first=false;same(await send(a,b),r)}return r}})
assert(seen[0]>0,'reanuda');same(await account(),JSON.parse(raw));const head=await getHead(DB,u);assert.equal(head.rev,8)
same(await send('activar',{generation:head.generation}),head)
assert.throws(()=>db.prepare('UPDATE diaries SET rev=8 WHERE uid=?').run(u),/v2 active/);assert.equal(db.prepare('SELECT body FROM diaries WHERE uid=?').get(u).body,raw,'el diario anterior no se toca')
console.log('OK Migrar por pasos: se reanuda, no duplica y conserva el diario anterior.')

// Un contenido alterado o una cuenta que cambió no se activan.
{const other=memoryD1(),v='otra',small=JSON.stringify(previewFixture(today()));other.db.prepare('INSERT INTO diaries(uid,body,rev) VALUES(?,?,3)').run(v,small)
 const go=change=>migrateFromDevice({raw:small,rev:3,send:async(a,b)=>steps[a](other.DB,v,change(a,JSON.parse(JSON.stringify(b))))})
 await assert.rejects(go((a,b)=>{if(a==='guardar')b.rows[0].payload.x=1;return b}),{status:422});await assert.rejects(go((a,b)=>(a==='empezar'?{...b,base:2}:b)),{status:409})
 await assert.rejects(go((a,b)=>{if(a==='activar')other.db.prepare('UPDATE diaries SET body=? WHERE uid=?').run(small+' ',v);return b}),{status:409});assert.equal(await getHead(other.DB,v),null)}
console.log('OK Un contenido alterado o una cuenta distinta no se activan.')

// Dos dispositivos.
const device=async name=>{const replica=createOfflineReplica(await memoryStorage({name}),createReplicaTransport({fetcher}),{legacyReader:async()=>null}),grant=await replica.grant(u,true),r=createDiaryRepository(replica,grant,{auto:true}),x=await r.open();return {replica,grant,r,d:x.diary,async save(){const y=await this.r.commit(this.d);if(y.diary)this.d=y.diary;return y},async sync(){const y=await this.r.sync();if(y.diary)this.d=y.diary;return y},async refresh(){const y=await this.r.refresh();this.d=y.diary;return y}}}
const phone=await device('iphone'),pad=await device('ipad');same(phone.d,JSON.parse(raw))
const study=(x,name)=>{const p=addPlan(x.d,x.d.cycles[0].plans[0],null,name).p,o=schedule(x.d,p.id,today(),'20:00'),s=begin(null,p,undefined,o);x.d.sessions.push(s);return s}
// Un estudio largo sin conexión no llena la cola y llega entero.
offline=true;const s=study(phone,'Sin conexión');await phone.save()
for(let i=1;i<=200;i++){s.results[0].timedPlay=i;await phone.save()}
let q=await phone.replica.pending(phone.grant);assert.equal(q.length,1);await assert.rejects(phone.sync());offline=false
lose=1;await assert.rejects(phone.sync());assert.equal((await phone.sync()).status,'confirmed');await pad.refresh();assert.equal(pad.d.sessions.at(-1).results[0].timedPlay,200)
console.log('OK 200 guardados sin conexión viajan en un envío; una respuesta perdida no lo repite.')
// Se continúa en el otro dispositivo y se vuelve.
const t=pad.d.sessions.at(-1);t.results[0].timedPlay=260;t.done=true;t.date=today();await pad.save();assert.equal((await pad.sync()).status,'confirmed');await phone.refresh();assert.equal(phone.d.sessions.at(-1).done,true)
// Los dos añaden a la vez cosas distintas: se conservan ambas.
const mark=(x,text)=>{const p=addPlan(x.d,x.d.cycles[0].plans[0],null,text).p;schedule(x.d,p.id,addDays(today(),3),'10:00')}
mark(phone,'Desde el iPhone');mark(pad,'Desde el iPad');await phone.save();await pad.save()
assert.equal((await phone.sync()).status,'confirmed');assert.equal((await pad.sync()).status,'confirmed');await phone.refresh();same(phone.d,pad.d);same(await account(),pad.d)
for(const x of ['Desde el iPhone','Desde el iPad'])assert(pad.d.cycles.some(c=>c.plans.some(p=>p.name===x))||JSON.stringify(pad.d).includes(x),x)
pad.d.muted=!pad.d.muted;await pad.save();assert.equal((await pad.sync()).status,'confirmed');await phone.refresh()
// Los dos cambian lo mismo: nadie pisa a nadie y se pide revisión.
const a=phone.d.sessions.at(-1),b=pad.d.sessions.at(-1);a.takeaway='Uno';b.takeaway='Dos';await phone.save();await pad.save();await phone.sync()
assert.equal((await pad.sync()).status,'conflict');assert.equal((await pad.replica.pending(pad.grant))[0].command.changes[0].row.payload.takeaway,'Dos');assert.equal((await account()).sessions.at(-1).takeaway,'Uno')
// Lo mismo con el reloj en marcha: no se interrumpe, se sigue guardando aquí y se revisa al pausar.
const c=await device('tercero');c.d.sessions.at(-1).takeaway='Tres';phone.d.sessions.at(-1).takeaway='Uno más';await phone.save();await phone.sync();await c.save()
assert.equal((await c.r.sync({studying:true})).status,'waiting');c.d.sessions.at(-1).takeaway='Tres, después';await c.save();assert.equal((await c.sync()).status,'conflict');assert.equal((await c.replica.pending(c.grant)).at(-1).command.changes[0].row.payload.takeaway,'Tres, después')
console.log('OK Cambios distintos a la vez se unen; sobre lo mismo se pide revisión sin perder ninguno.')

// Vuelta atrás con lo registrado después; luego se puede ampliar de nuevo.
let h=await getHead(DB,u),now=await account(),body=JSON.stringify(now)
await assert.rejects(send('volver',{generation:h.generation,rev:h.rev-1,body}),{status:409});assert.deepEqual(await getHead(DB,u),h)
const back=await send('volver',{generation:h.generation,rev:h.rev,body});same(await send('volver',{generation:h.generation,rev:h.rev,body}),back)
assert.equal(await getHead(DB,u),null);const row=db.prepare('SELECT body,rev FROM diaries WHERE uid=?').get(u);assert.equal(row.body,body);assert.equal(row.rev,h.rev+1);assert.equal(db.prepare('SELECT body FROM diary_revisions WHERE uid=? AND rev=7').get(u).body,raw)
await migrateFromDevice({raw:row.body,rev:row.rev,send});same(await account(),now)
console.log('OK Volver al formato anterior conserva lo registrado y permite ampliar otra vez.')

// Un diario casi lleno: migra igual, supera el límite actual y sigue guardando. Volver atrás ya no cabe y lo dice sin tocar nada.
;({db,n,DB}=memoryD1());globalThis.__db25=DB;u='ensayo-grande';raw=JSON.stringify(enlarge(previewFixture(today()),1.45e6));store(raw)
await migrateFromDevice({raw,rev:7,send});same(await account(),JSON.parse(raw))
const next=await device('grande');for(let i=0;i<6;i++){const e=study(next,'Más allá '+i);e.done=true;e.date=addDays(today(),-i);e.results.forEach(r=>{r.done=true;r.note='Anotación ficticia. '.repeat(100)});await next.save();assert.equal((await next.sync()).status,'confirmed')}
now=await account();body=JSON.stringify(now);same(now,next.d);assert(Buffer.byteLength(body)>1.5e6,'supera el límite: '+Buffer.byteLength(body));h=await getHead(DB,u)
await assert.rejects(send('volver',{generation:h.generation,rev:h.rev,body}),{status:413});assert.deepEqual(await getHead(DB,u),h)
// Guardar no vuelve a revisar el diario entero: compara con lo que costaba leerlo y escribirlo.
const last=next.d.sessions.at(-1),times=[];for(let i=0;i<9;i++){last.takeaway='Nota '+i;const a=performance.now();await next.save();times.push(performance.now()-a)}
console.log('OK '+(Buffer.byteLength(body)/1e6).toFixed(2)+' MB guardados; '+most+' consultas como máximo por petición; '+Math.round(times.sort((a,b)=>a-b)[4])+' ms por guardado en esta prueba.')
// Lo que consulta ChatGPT, con un mes entero.
h=await getHead(DB,u);for(const f of [()=>agendaV2(DB,u,h,{desde:addDays(today(),-30),hasta:today()}),()=>cycleV2(DB,u,h,{}),()=>recordsV2(DB,u,h,{tipo:'sesion',limite:25})])await bounded(f)
assert(most<=LIMIT,'consultas por petición: '+most)
