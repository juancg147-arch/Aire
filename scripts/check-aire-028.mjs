// AIRE-028 · Revisión de AIRE-026: un dispositivo con cambios sin enviar vuelve después de la limpieza. Datos ficticios.
import assert from 'node:assert/strict'
import {memoryD1} from './medir-piezas.mjs'
import {memoryStorage} from './b63b3-memory.mjs'
import {previewFixture} from './preview-fixture.mjs'
import {today} from '../app/model.js'
import {getHead,executeD1,entityAt} from '../app/entities/d1.mjs'
import {exportRevision} from '../app/entities/migration.mjs'
import {replicaManifest,replicaPage} from '../app/entities/replica-server.mjs'
import {command,putChange,reviseEntity} from '../app/entities/repository.mjs'
import {beginSteps,putStep,finishSteps,migrateFromDevice} from '../app/entities/migration-steps.mjs'
import {prune} from '../app/entities/retention.mjs'
import {createOfflineReplica} from '../app/entities/offline.mjs'

const u='dormido-ficticio',{db,DB}=memoryD1(),raw=JSON.stringify(previewFixture(today()))
db.prepare('INSERT INTO diaries(uid,body,rev) VALUES(?,?,7)').run(u,raw)
const steps={empezar:beginSteps,guardar:putStep,activar:finishSteps}
await migrateFromDevice({raw,rev:7,send:(a,b)=>steps[a](DB,u,JSON.parse(JSON.stringify(b)))})
const start=await getHead(DB,u),DAY=86400,t0=Math.floor(Date.now()/1000/DAY)*DAY-40*DAY
db.prepare('UPDATE aire_commits SET created=?').run(t0-DAY)
let lose=false
const remote={head:async()=>({uid:u,...await getHead(DB,u)}),manifest:(r,b)=>replicaManifest(DB,u,r,b),page:(r,b,c)=>replicaPage(DB,u,r,b,c),
 entity:async(rev,kind,key)=>({uid:u,rev,row:await entityAt(DB,u,rev,kind,key)}),
 execute:async c=>{const ack=await executeD1(DB,u,c);if(lose){lose=false;throw TypeError('respuesta perdida')}return {uid:u,...ack}}}
const attach=async storage=>{const r=createOfflineReplica(storage,remote,{legacyReader:async()=>null});return {r,storage,g:await r.grant(u,true)}}
const open=async name=>{const x=await attach(await memoryStorage({name}));await x.r.refresh(x.g);return x}
const edit=async(x,key,text)=>{const s=await x.r.snapshot(x.g),row=s.snapshot.rows.find(r=>r.kind==='session'&&r.key===key);await x.r.enqueue(x.g,[putChange(await reviseEntity(row,{payload:{...row.payload,takeaway:text}}),row)],{expectedVersion:s.version})}
const sessions=(await exportRevision(DB,u,start.rev)).rows.filter(r=>r.kind==='session').map(r=>r.key)
assert(sessions.length>=4)
const change=async(key,text,at,n)=>{
 const rev=(await getHead(DB,u)).rev,row=await entityAt(DB,u,rev,'session',key)
 const out=await executeD1(DB,u,command({uid:u,generation:start.generation,baseRev:rev,operationId:'guardar-ficticio-'+n,changes:[putChange(await reviseEntity(row,{payload:{...row.payload,takeaway:text}}),row)]}))
 db.prepare('UPDATE aire_commits SET created=? WHERE uid=? AND rev=?').run(at,u,out.rev);return out.rev
}
// Una versión intermedia: la tienen los tres dispositivos y luego la limpieza debe borrarla.
await change(sessions[2],'primera del día',t0-DAY/2,'inicio-000001')
const base=await change(sessions[2],'versión intermedia',t0-DAY/2+60,'inicio-000002')
const stored=()=>db.prepare("SELECT count(*) n FROM aire_versions WHERE uid=? AND k=? AND rev=?").get(u,sessions[2],base).n

const lost=await open('sin-respuesta'),apart=await open('otra-ficha'),clash=await open('misma-ficha')
for(const x of [lost,apart,clash])assert.equal((await x.r.state(x.g)).head.rev,base)
await edit(lost,sessions[0],'enviado, sin respuesta');lose=true;await assert.rejects(lost.r.flushOne(lost.g))
await edit(apart,sessions[1],'pendiente en otra ficha')
await edit(clash,sessions[2],'pendiente en la misma ficha')

// Ya no es el cierre del día: la revisión de la que parten los tres deja de conservarse.
db.prepare('UPDATE aire_commits SET created=? WHERE uid=? AND rev=?').run(t0-DAY/2+90,u,(await getHead(DB,u)).rev)
await change(sessions[2],'cierre del día',t0-DAY/2+120,'inicio-000003')
assert.equal(stored(),1,'la versión existe antes de limpiar')
let rev=(await getHead(DB,u)).rev
for(let i=0;i<600;i++){
 const key=sessions[i%2?2:3],row=await entityAt(DB,u,rev,'session',key)
 rev=(await executeD1(DB,u,command({uid:u,generation:start.generation,baseRev:rev,operationId:'guardar-ficticio-'+String(i).padStart(6,'0'),changes:[putChange(await reviseEntity(row,{payload:{...row.payload,takeaway:'envío '+i}}),row)]}))).rev
 db.prepare('UPDATE aire_commits SET created=? WHERE uid=? AND rev=?').run(t0+Math.floor(i/20)*DAY,u,rev)
}
await prune(DB,u,{complete:true});assert.equal(stored(),0,'la versión se borra de verdad')
await assert.rejects(entityAt(DB,u,base,'session',sessions[2]),{status:404})
// Cada dispositivo se cierra y vuelve a abrir con lo que tenía guardado.
for(const [x,name] of [[lost,'sin-respuesta'],[apart,'otra-ficha'],[clash,'misma-ficha']])Object.assign(x,await attach(await memoryStorage({name})))
await assert.rejects(entityAt(DB,u,start.rev+2,'session',sessions[0]),{status:404})
const value=async key=>(await entityAt(DB,u,(await getHead(DB,u)).rev,'session',key)).payload.takeaway

const before=(await getHead(DB,u)).rev
assert.equal((await lost.r.flushOne(lost.g)).status,'confirmed');assert.equal((await getHead(DB,u)).rev,before,'repetir no avanza la cuenta');await lost.r.refresh(lost.g)
assert.equal((await lost.r.state(lost.g)).pending,0);assert.equal(await value(sessions[0]),'enviado, sin respuesta')
console.log('OK Un envío sin respuesta se confirma semanas después sin duplicarse.')

assert.equal((await apart.r.flushOne(apart.g)).status,'conflict');assert.equal(await apart.r.rebase(apart.g),true)
assert.equal((await apart.r.flushOne(apart.g)).status,'confirmed')
assert.equal(await value(sessions[1]),'pendiente en otra ficha');assert.equal(await value(sessions[2]),'envío 599')
console.log('OK Lo pendiente en otra ficha se une sin pisar lo más reciente.')

assert.equal((await clash.r.flushOne(clash.g)).status,'conflict');assert.equal(await clash.r.rebase(clash.g),false)
const review=await clash.r.inspectConflict(clash.g),[entry]=review.entries
assert.equal(entry.server.payload.takeaway,'envío 599');assert.equal(entry.desired.payload.takeaway,'pendiente en la misma ficha')
assert.equal(await value(sessions[2]),'envío 599');assert.equal((await clash.r.state(clash.g)).pending,1)
console.log('OK Si tocan la misma ficha, pide revisión y conserva las dos versiones.')
