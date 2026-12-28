// AIRE-026 · Abrir Aire en el formato ampliado, borradores anteriores, cierre brusco y restaurar. Datos ficticios.
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {memoryD1} from './medir-piezas.mjs'
import {memoryStorage} from './b63b3-memory.mjs'
import {previewFixture} from './preview-fixture.mjs'
import {today} from '../app/model.js'
import {begin,freeze} from '../app/engine.mjs'
import {addPlan,schedule} from '../app/agenda.mjs'
import {draftKey,encodeJournal} from '../app/persistence.mjs'
import {canonicalJSON} from '../app/entities/canonical.mjs'
import {getHead} from '../app/entities/d1.mjs'
import {exportRevision} from '../app/entities/migration.mjs'
import {reconstruct} from '../app/entities/codec.mjs'
import {beginSteps,putStep,finishSteps,migrateFromDevice} from '../app/entities/migration-steps.mjs'
import {openEnlarged,OFFLINE} from '../app/entities/enlarged.mjs'
const plain=x=>JSON.parse(JSON.stringify(x)),same=(a,b,m)=>assert.equal(canonicalJSON(plain(a)),canonicalJSON(plain(b)),m)
const {db,n,DB}=memoryD1(),u='continuidad-ficticia';globalThis.__db26=DB
const load=async name=>{const {outputFiles:[f]}=await build({entryPoints:['app/api/v2/'+name+'/route.ts'],platform:'node',bundle:true,format:'esm',write:false,plugins:[{name:'db',setup(x){x.onResolve({filter:/^cloudflare:workers$/},a=>({path:a.path,namespace:'db'}));x.onLoad({filter:/.*/,namespace:'db'},()=>({contents:'export const env={DB:globalThis.__db26}'}))}}]});return import('data:text/javascript;base64,'+Buffer.from(f.contents).toString('base64'))}
const api=Object.fromEntries(await Promise.all(['diary','restore','backup'].map(async x=>[x,await load(x)])))
let most=0,offline=false,drop=null
const fetcher=async(path,o={})=>{if(offline)throw TypeError('sin red');const a=n.statements,name=path.match(/^\/api\/v2\/(\w+)/)[1],r=await api[name][o.method||'GET'](new Request('https://prueba.invalid'+path,{method:o.method,body:o.body,headers:{...o.headers,'oai-authenticated-user-id':u}}));most=Math.max(most,n.statements-a);if(drop?.(path,o)){drop=null;throw TypeError('respuesta perdida')}return r}
const account=async()=>reconstruct(await exportRevision(DB,u,(await getHead(DB,u)).rev))
const shelf=(entries={},limit=Infinity)=>{const m=new Map(Object.entries(entries));return {get length(){return m.size},key:i=>[...m.keys()][i]??null,getItem:k=>m.get(k)??null,setItem:(k,v)=>{let n=k.length+String(v).length;for(const [a,b] of m)if(a!==k)n+=a.length+b.length;if(n>limit)throw Error('QuotaExceededError');m.set(k,String(v))},removeItem:k=>m.delete(k),m}}
const open=async(name,local=shelf(),storage=null,draft=null)=>{storage||=await memoryStorage({name});const x=await openEnlarged({storage,fetcher,device:null,local,draft}),r=x.repository,y=await r.open();return {...x,r,local,storage,d:y.diary,first:y,async save(){const z=await r.commit(this.d);if(z.diary)this.d=z.diary;return z},async sync(o){const z=await r.sync(o);if(z.diary)this.d=z.diary;return z},async refresh(){this.d=(await r.refresh()).diary}}}
const fixture=previewFixture(today()),raw=JSON.stringify(fixture);db.prepare('INSERT INTO diaries(uid,body,rev) VALUES(?,?,7)').run(u,raw)
const study=d=>{const p=addPlan(d,d.cycles[0].plans[0],null,'Estudio ficticio').p,o=schedule(d,p.id,today(),'20:00'),s=begin(null,p,undefined,o);d.sessions.push(s);return s}

// Sin ampliar, Aire no abre nada nuevo.
await assert.rejects(open('antes'),{status:409})
const steps={empezar:beginSteps,guardar:putStep,activar:finishSteps}
await migrateFromDevice({raw,rev:7,send:(a,b)=>steps[a](DB,u,plain(b))})

// Un dispositivo con la versión anterior dejó un estudio sin enviar: se incorpora una vez, aunque se repita.
const draft=log=>encodeJournal({uid:u,rev:7,inflight:null},log,true),mine=plain(fixture),s0=study(mine);s0.takeaway='Antes de ampliar'
const key=draftKey(u,'viejo'),old=shelf({[key]:draft(mine)}),oldDisk=await memoryStorage({name:'viejo'})
drop=(p,o)=>o.method==='POST'
const phone=await open('viejo',old,oldDisk);assert.equal(phone.r.previous.length,0);assert.equal(phone.d.sessions.at(-1).takeaway,'Antes de ampliar');await assert.rejects(phone.sync());assert.equal((await phone.sync()).status,'confirmed')
assert.equal((await account()).sessions.length,fixture.sessions.length+1);assert([...old.m.keys()].some(k=>k.startsWith('aire-b62-archive:')&&old.getItem(k)===draft(mine)),'queda archivado')
const again=await open('viejo',shelf({[key]:draft(mine)}));assert.equal(again.first.pending,0,'no se duplica');assert.equal(again.r.previous.length,0)
// Lo que no continúa exactamente ese diario se ofrece para descargar, sin tocar la cuenta.
const other=plain(fixture);other.preferences='Otra rama';for(const bad of [{[key]:encodeJournal({uid:u,rev:5,inflight:null},other,true)},{[key]:draft(mine),[draftKey(u,'dos')]:draft(other)}]){const x=await open('rama',shelf(bad));assert(x.r.previous.length>0);assert.equal(x.first.pending,0);assert.equal(x.r.previous[0].log.sessions.length>0,true);await x.r.archivePrevious(x.r.previous[0])}
// Un diario casi lleno no cabe dos veces en el navegador: el borrador se mueve, no se copia, y no vuelve a aparecer.
{const raw=draft(mine),tight=shelf({[key]:raw},raw.length+200),disk=await memoryStorage({name:'justo'}),x=await open('justo',tight,disk);assert.equal(x.r.previous.length,0);assert.equal(tight.getItem(key),null);assert([...tight.m.values()].includes(raw))}
// Y si ni siquiera cabía una vez, pasa desde la pantalla abierta. Lo que no se puede incorporar no se da por guardado.
{const none=shelf({},100),x=await open('memoria',none,null,{key,raw:draft(mine)});assert.equal(x.r.previous.length,0);assert.equal(x.first.pending,0)
 const later=plain(mine);later.sessions.at(-1).takeaway='Otra cosa';await assert.rejects(open('memoria-2',none,null,{key,raw:draft(later)}),{code:'UNSAVED'});assert.equal((await open('guardado',shelf({[key]:draft(later)}),null,{key,raw:draft(later)})).r.previous.length,1)}
console.log('OK Lo que quedó sin enviar en la versión anterior se incorpora una sola vez; lo dudoso se ofrece aparte.')

// Sin red: abre con lo guardado solo si ese dispositivo tenía permiso.
offline=true;await assert.rejects(open('viejo',shelf(),oldDisk),{code:'OFFLINE'});const alone=await open('viejo',shelf({[OFFLINE]:u}),oldDisk);assert.equal(alone.d.sessions.length,phone.d.sessions.length)
offline=false;console.log('OK Sin red abre el diario guardado, solo con permiso en ese dispositivo.')

// Abrir en otro dispositivo no detiene el reloj que está corriendo.
const run=(x,seconds)=>{const s=x.d.sessions.at(-1);s.timer.at=Date.now()-seconds*1000;freeze(s);return s}
await phone.refresh();phone.d.sessions.at(-1).timer.at=Date.now();await phone.save();await phone.sync();const live=(await getHead(DB,u)).rev
const pad=await open('ipad');assert.equal(pad.first.pending,0);assert.equal(pad.d.sessions.at(-1).timer.at,0,'aquí se ve en pausa');assert.equal((await getHead(DB,u)).rev,live);assert((await account()).sessions.at(-1).timer.at>0)
// Cierre brusco: 40 s sin enviar en el iPhone; el estudio sigue en el iPad. Vale el iPad y lo otro queda archivado.
run(phone,40);await phone.save();run(pad,300);pad.d.sessions.at(-1).takeaway='En el iPad';await pad.save();assert.equal((await pad.sync()).status,'confirmed')
const back=await open('viejo',phone.local,oldDisk);assert.equal(back.first.pending,1);assert.equal((await back.sync()).status,'confirmed');assert.equal(back.d.sessions.at(-1).takeaway,'En el iPad');same((await account()).sessions.at(-1),pad.d.sessions.at(-1))
assert((await back.r.evidence()).archived.some(q=>q.status==='rebased'),'lo que faltaba se conserva')
// Si había algo anotado, o más de dos minutos, se pide revisión.
for(const change of [s=>{s.results[0].note='Anotado sin enviar'},null]){
 await pad.refresh();const x=await open('caso-'+!!change);run(x,change?20:400);change?.(x.d.sessions.at(-1));await x.save();run(pad,60);await pad.save();await pad.sync();assert.equal((await x.sync()).status,'conflict')}
console.log('OK Un cierre brusco se resuelve solo si únicamente faltaba reloj; con algo anotado se revisa.')

// Restaurar: un diario de Aire y una copia completa, aunque se pierda una respuesta. El otro dispositivo lo recibe.
await pad.refresh();pad.d.sessions.at(-1).done=true;pad.d.sessions.at(-1).date=today();await pad.save();await pad.sync()
const full=JSON.stringify(await pad.r.exportAccountBackup()),kept=plain(pad.d),before=(await getHead(DB,u)).rev
await assert.rejects(pad.r.readCopy('{"version":9}'));await assert.rejects(pad.r.readCopy(full.replace('En el iPad','Alterada')))
const copy=await pad.r.readCopy(raw);assert.equal(copy.sessions,fixture.sessions.length)
drop=(p,o)=>o.body?.includes('activar');await assert.rejects(copy.apply());await pad.r.refresh();same((await account()).sessions,fixture.sessions);same(await reconstruct(await exportRevision(DB,u,before)),kept,'la anterior sigue en la cuenta')
const whole=await (await open('nuevo')).r.readCopy(full);await whole.apply();same(await account(),kept)
await back.refresh();same(back.d.sessions,kept.sessions);back.d.preferences='Después de restaurar';await back.save();assert.equal((await back.sync()).status,'confirmed')
back.d.preferences='Pendiente';await back.save();await assert.rejects((await back.r.readCopy(raw)).apply(),{code:'STALE'})
assert(most<=45,'consultas: '+most)
console.log('OK Restaurar un diario o una copia completa conserva lo anterior y llega a los demás. '+most+' consultas como máximo.')
