import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {DatabaseSync} from 'node:sqlite'
import {build} from 'esbuild'
import {teacher} from '../app/model.js'
import {migrate,begin} from '../app/engine.mjs'
import {currentDiary,restoreDiary,readRemote,readJournal,scanDrafts,draftKey,confirmedKey,checkpointKey,persistConnected,putVerified,saveCheckpoint,loadCheckpoint,flushConnected,sendOperation,SyncError,encodeJournal} from '../app/persistence.mjs'
const clone=structuredClone,base=()=>migrate(teacher()),A='synthetic-A',B='synthetic-B'
const logA=base(),logB=base();logA.preferences='A';logB.preferences='B'
const db=new DatabaseSync(':memory:')
db.exec(readFileSync('drizzle/0000_keen_george_stacy.sql','utf8'))
db.prepare('INSERT INTO diaries VALUES(?,?,?)').run(A,JSON.stringify(logA),5)
db.prepare('INSERT INTO diaries VALUES(?,?,?)').run(B,JSON.stringify(logB),5)
db.exec(readFileSync('drizzle/0001_b61_safety.sql','utf8'));db.exec(readFileSync('drizzle/0002_b63_revisions.sql','utf8'));db.exec(readFileSync('drizzle/0003_b63b2_entities.sql','utf8'))
globalThis.__b61DB={prepare(sql){const stmt=db.prepare(sql);return{bind(...params){return{first:async()=>stmt.get(...params),run:async()=>({meta:{changes:Number(stmt.run(...params).changes)}})}}}}}
const {outputFiles}=await build({entryPoints:['app/api/log/route.ts'],platform:'node',bundle:true,format:'esm',write:false,define:{'import.meta.env.DEV':'false'},plugins:[{name:'fixture',setup(ctx){ctx.onResolve({filter:/^cloudflare:workers$/},()=>({path:'db',namespace:'stub'}));ctx.onLoad({filter:/.*/,namespace:'stub'},()=>({contents:'export const env={DB:globalThis.__b61DB}'}))}}]})
const api=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'))
const id=n=>'synthetic-operation-'+n
const header=(uid,write=true)=>({...uid?{'oai-authenticated-user-id':uid}:{},...write?{'x-aire':'1'}:{}})
async function post(uid,expectedUid,rev,operationId,log,write=true){return api.POST(new Request('https://synthetic.invalid/api/log',{method:'POST',headers:header(uid,write),body:JSON.stringify({expectedUid,rev,operationId,log})}))}
async function get(uid,previous=false){const r=await api.GET(new Request('https://synthetic.invalid/api/log'+(previous?'?recovery=1':''),{headers:header(uid)}));return {status:r.status,cache:r.headers.get('Cache-Control'),data:await r.json()}}
const changed=(log,v)=>({...clone(log),preferences:v})
let passed=0
async function test(label,fn){await fn();console.log('OK B61.'+String(++passed).padStart(2,'0')+' '+label)}
class Memory{
 map=new Map();get length(){return this.map.size}key(i){return [...this.map.keys()][i]}getItem(k){return this.map.get(k)??null}setItem(k,v){this.map.set(k,v)}removeItem(k){this.map.delete(k)}
}
const state=(uid,rev,branch,pending=null)=>({uid,rev,storage:draftKey(uid,branch),pending,busy:false,inflight:null,conflict:false})
await test('Migración preserva exactamente los diarios y revisiones anteriores',async()=>{
 for(const [u,log] of [[A,logA],[B,logB]]){const r=await get(u);assert.equal(r.status,200);assert.equal(r.data.rev,5);assert.equal(JSON.stringify(r.data.log),JSON.stringify(log));assert.match(r.cache,/private,no-store/);assert.equal((await get(u,true)).data.log,null)}
})
await test('Cuenta esperada, sesión y marcador obligatorios, cliente anterior bloqueado',async()=>{
 assert.equal((await get(null)).status,401)
 assert.equal((await post(null,A,5,id(1),logA)).status,403)
 assert.equal((await post(A,A,5,id(1),logA,false)).status,403)
 assert.equal((await post(B,A,5,id(1),logA)).status,403)
 assert.equal((await post(A,undefined,5,undefined,logA)).status,403)
 assert.equal((await get(B)).data.log.preferences,'B')
})
await test('CAS concurrente: un único ganador; revisión previa exacta y aislada',async()=>{
 const responses=await Promise.all([post(A,A,5,id(2),changed(logA,'A1')),post(A,A,5,id(3),changed(logA,'A2'))])
 assert.deepEqual(responses.map(r=>r.status).sort(),[200,409])
 const prior=await get(A,true);assert.equal(prior.data.rev,5);assert.deepEqual(prior.data.log,logA)
 assert.equal((await get(B,true)).data.log,null);assert.equal((await get(A)).data.rev,6)
})
await test('Reintento idéntico recupera acuse sin incrementar revisión; otro contenido rechazado',async()=>{
 const cur=(await get(A)).data,op=cur.log.preferences==='A1'?id(2):id(3)
 const first=await post(A,A,5,op,cur.log);assert.equal(first.status,200);assert.deepEqual(await first.json(),{uid:A,operationId:op,rev:6,latestRev:6})
 assert.equal((await post(A,A,5,op,logA)).status,409)
 assert.equal((await get(A)).data.rev,6);assert.deepEqual((await get(A,true)).data.log,logA)
 const second=await post(A,A,6,id(4),changed(logA,'A3'));assert.equal(second.status,200)
 const replay=await post(A,A,5,op,cur.log);assert.equal(replay.status,200);assert.equal((await replay.json()).latestRev,7)
 assert.deepEqual((await get(A,true)).data.log,cur.log)
})
await test('Transacción revierte también copia previa si falla el recibo',async()=>{
 const before=await get(A),prior=await get(A,true)
 assert.throws(()=>db.prepare('UPDATE diaries SET rev=rev+1,body=?,operation_id=?,operation_hash=? WHERE uid=?').run(JSON.stringify(logA),id(4),'duplicate',A))
 assert.deepEqual(await get(A),before);assert.deepEqual(await get(A,true),prior)
})
await test('Validación campos de control, identidades únicas, tiempo extra permitido',async()=>{
 const d=base(),c=d.cycles[0],s=begin(c,c.plans[0]);d.sessions.push(s);assert(currentDiary(d))
 const cases=[x=>x.sessions[0].timer.at='incorrecto',x=>x.sessions[0].done='false',x=>x.sessions[0].results[0].done='false',x=>x.sessions[0].results[0].q={i:0,sec:0,enabled:'false'},x=>{const b={...x.cycles[0].plans[0].items[0],exerciseId:'dup'};x.custom.push(b,clone(b))}]
 for(const mutate of cases){const x=clone(d);mutate(x);assert(!currentDiary(x));assert.equal((await post(B,B,5,id(5),x)).status,400)}
 s.timer.left=-1;assert(currentDiary(d));assert.equal((await get(B)).data.rev,5)
 assert(!currentDiary({...d,preferences:'x'.repeat(1500000)}))
})
await test('No se inicializa desde nulo incierto; se admite cuenta vacía confirmada y copia antigua de muestra',()=>{
 assert.throws(()=>restoreDiary(null));assert(currentDiary(restoreDiary(null,{empty:true})))
 assert.throws(()=>readRemote({uid:A,rev:5,log:null}));assert.throws(()=>readRemote({uid:A,rev:0,log:logA}))
 assert.throws(()=>readRemote({uid:'',rev:0,log:null}));assert.throws(()=>readRemote({uid:A,rev:1.5,log:logA}))
 assert(currentDiary(restoreDiary(teacher())))
})
await test('Una caché nula o inválida permanece como evidencia, no como diario nuevo',()=>{
 const mem=new Memory();mem.setItem('aire-cache-v5-'+A,JSON.stringify({rev:7,dirty:true,log:null}))
 const res=scanDrafts(mem,A,{log:logA});assert(res.ok);assert.equal(res.found.length,1);assert(!res.found[0].ok);assert.equal(mem.length,1)
})
await test('Borradores simultáneos no se sobrescriben ni son borrados al confirmar otro',()=>{
 const mem=new Memory(),a=state(A,7,'one'),b=state(A,7,'two'),aLog=changed(logA,'one'),bLog=changed(logA,'two')
 assert(persistConnected(mem,a,aLog,true));assert(persistConnected(mem,b,bLog,true));assert.equal(scanDrafts(mem,A,{log:logA}).found.length,2)
 a.rev=8;assert(persistConnected(mem,a,aLog,false));assert.equal(mem.getItem(a.storage),null)
 const found=scanDrafts(mem,A,{log:aLog}).found;assert.equal(found.length,1);assert.deepEqual(found[0].log,bLog);assert.equal(JSON.parse(mem.getItem(confirmedKey(A))).rev,8)
})
await test('Punto recuperable verificado y rechazo de memoria que pierde escrituras',()=>{
 const m=new Memory(),k=checkpointKey(A,'irrelevant');assert(saveCheckpoint(m,k,logA,7));assert.deepEqual(loadCheckpoint(m,k),logA)
 const broken={setItem(){},getItem(){return null}};assert(!putVerified(broken,'x','y'));assert(!saveCheckpoint(broken,k,logA,7));assert(!saveCheckpoint(m,k,null,7));assert.deepEqual(loadCheckpoint(m,k),logA)
})
await test('Pérdida de respuesta real simulada + cambio posterior: reintento inmutable, ambos llegan en orden',async()=>{
 const uid='synthetic-flush',first=changed(logA,'first'),next=changed(logA,'next'),mem=new Memory(),s=state(uid,0,'tab',first),statuses=[]
 const persist=(log,dirty)=>persistConnected(mem,s,log,dirty),send=o=>sendOperation(async(_,opts)=>api.POST(new Request('https://synthetic.invalid/api/log',{...opts,headers:{...opts.headers,...header(uid)}})),o)
 await flushConnected(s,{persist,status:v=>statuses.push(v),send:async o=>{await send(o);throw Error('response lost')}})
 assert(s.inflight);assert.equal((await get(uid)).data.rev,1);assert.match(statuses.at(-1),/Pendiente/)
 const original=s.inflight.operationId;s.pending=next;assert(persist(next,true))
 const read=readJournal(mem.getItem(s.storage),uid);assert.equal(read.inflight.operationId,original);assert.deepEqual(read.inflight.log,first);assert.deepEqual(read.log,next)
 await flushConnected(s,{persist,status:v=>statuses.push(v),send})
 assert.equal(s.rev,2);assert.equal(s.pending,null);assert.equal(s.inflight,null);assert.equal(statuses.at(-1),'Al día')
 assert.deepEqual((await get(uid)).data.log,next);assert.deepEqual((await get(uid,true)).data.log,first)
})
await test('Fallo de memoria tras acuse no se presenta como copia local disponible',async()=>{
 const s=state(A,7,'failed-memory',logA),statuses=[]
 await flushConnected(s,{persist:()=>false,status:v=>statuses.push(v),send:async o=>({uid:o.uid,operationId:o.operationId,rev:8,latestRev:8})})
 assert.equal(s.rev,8);assert.equal(s.pending,null);assert.equal(statuses.at(-1),'Cuenta al día · sin copia local')
})
await test('Fallo simultáneo de red y memoria mantiene cambios en memoria activa',async()=>{
 const s=state(A,7,'offline',logA),statuses=[]
 await flushConnected(s,{persist:()=>{throw Error('quota')},status:v=>statuses.push(v),send:async()=>{throw Error('offline')}})
 assert.deepEqual(s.pending,logA);assert(s.inflight);assert(!s.busy);assert.match(statuses.at(-1),/exporta/)
})
await test('Acuse superado por revisión posterior bloquea nuevos envíos',async()=>{
 const s=state(A,7,'conflict',logA),statuses=[]
 await flushConnected(s,{persist:()=>true,status:v=>statuses.push(v),send:async o=>({uid:o.uid,operationId:o.operationId,rev:8,latestRev:9})})
 assert(s.conflict);assert(s.inflight);assert.deepEqual(s.pending,logA);assert.match(statuses.at(-1),/Conflicto/)
})
await test('Cambio de sesión y acuses inválidos no descartan el diario',async()=>{
 const s=state(B,5,'switch',logB),statuses=[]
 await flushConnected(s,{persist:()=>true,status:v=>statuses.push(v),send:async()=>{throw new SyncError(403,'different account')}})
 assert(s.conflict);assert(s.inflight);assert.deepEqual(s.pending,logB)
 await assert.rejects(()=>sendOperation(async()=>Response.json({uid:A,rev:6,latestRev:6,operationId:id(6)}),{uid:B,rev:5,operationId:id(6),log:logB}),/Acuse/)
})
console.log('RESUMEN: '+passed+' pruebas B6.1 superadas; base SQLite en memoria, escrituras exclusivamente sintéticas.')
db.close();delete globalThis.__b61DB
