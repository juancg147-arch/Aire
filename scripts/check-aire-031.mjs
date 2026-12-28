// AIRE-031 · Migraciones y restauraciones abandonadas: se vacía solo lo que ya no puede terminarse. Datos ficticios.
import assert from 'node:assert/strict'
import {memoryD1} from './medir-piezas.mjs'
import {previewFixture} from './preview-fixture.mjs'
import {today} from '../app/model.js'
import {getHead,executeD1,entityAt} from '../app/entities/d1.mjs'
import {exportRevision,verifyBackup} from '../app/entities/migration.mjs'
import {command,putChange,reviseEntity} from '../app/entities/repository.mjs'
import {beginSteps,beginRestore,putStep,finishSteps,goBack,migrateFromDevice,restoreFromDevice} from '../app/entities/migration-steps.mjs'
import {sweepAbandoned} from '../app/entities/retention.mjs'

const u='abandono-ficticio',{db,DB}=memoryD1(),log=previewFixture(today())
const count=(t,w='1')=>db.prepare('SELECT count(*) n FROM '+t+' WHERE '+w).get().n
const gens=()=>db.prepare('SELECT DISTINCT gen FROM aire_versions ORDER BY gen').all().map(r=>r.gen)
const whole=()=>{
 assert.equal(count('aire_versions','body NOT IN (SELECT digest FROM aire_payloads)'),0,'falta contenido')
 assert.equal(count('aire_payloads','digest NOT IN (SELECT digest FROM aire_chunks)'),0,'contenido incompleto')
}
const steps={migrate:{empezar:beginSteps,guardar:putStep,activar:finishSteps},restore:{empezar:beginRestore,guardar:putStep,activar:finishSteps}}
// Envía y corta tras la primera tanda; devuelve el identificador del intento.
const sender=(kind,cut,seen={})=>async(a,b)=>{
 if(cut&&a!=='empezar'&&seen.sent)throw TypeError('corte')
 const data=JSON.parse(JSON.stringify(b)),out=await steps[kind][a](DB,u,data);seen.generation=data.generation
 if(a==='guardar')seen.sent=true;return out
}
const interrupted=async run=>{const seen={};await assert.rejects(run(seen),/corte/);return seen.generation}

let raw=JSON.stringify(log)
db.prepare('INSERT INTO diaries(uid,body,rev) VALUES(?,?,7)').run(u,raw)
const first=await interrupted(seen=>migrateFromDevice({raw,rev:7,send:sender('migrate',true,seen)}))
assert.deepEqual(await sweepAbandoned(DB,u),{generations:0});assert.deepEqual(gens(),[first])
console.log('OK Una ampliación cortada, con el diario sin cambios, se conserva.')

log.sessions[0].takeaway='cambio posterior';raw=JSON.stringify(log)
db.prepare('UPDATE diaries SET body=?,rev=8 WHERE uid=?').run(raw,u)
await migrateFromDevice({raw,rev:8,send:sender('migrate')});whole()
assert(!gens().includes(first));assert.equal(count('aire_current',"gen='"+first+"'"),0)
await assert.rejects(finishSteps(DB,u,{generation:first}),e=>[409,422].includes(e.status))
console.log('OK Cuando ya no puede terminarse, se vacía y la ampliación nueva queda completa.')

const start=await getHead(DB,u),initial=await exportRevision(DB,u,start.rev),print=await verifyBackup(initial)
const changed=structuredClone(log);changed.sessions[1].takeaway='copia que se quiere restaurar'
const copy=(await import('../app/entities/codec.mjs')).importV9
const {snapshot}=await copy(JSON.stringify(changed))
const pending=await interrupted(seen=>restoreFromDevice({snapshot,rev:start.rev,send:sender('restore',true,seen)}))
assert.deepEqual(await sweepAbandoned(DB,u),{generations:0})
const at=db.prepare('SELECT progress,count FROM aire_generations WHERE gen=?').get(pending);assert(at.progress>0&&at.progress<at.count)
await restoreFromDevice({snapshot,rev:start.rev,send:sender('restore')});whole()
assert.equal((await getHead(DB,u)).generation,pending)
console.log('OK Una restauración cortada se reanuda mientras nadie haya guardado.')

let head=await getHead(DB,u)
const stale=await interrupted(seen=>restoreFromDevice({snapshot:initial,rev:head.rev,send:sender('restore',true,seen)}))
const row=await entityAt(DB,u,head.rev,'session',initial.rows.find(r=>r.kind==='session').key)
await executeD1(DB,u,command({uid:u,generation:head.generation,baseRev:head.rev,operationId:'guardar-ficticio-000001',changes:[putChange(await reviseEntity(row,{payload:{...row.payload,takeaway:'guardado después'}}),row)]}))
const latest=(await getHead(DB,u)).rev,now=await verifyBackup(await exportRevision(DB,u,latest))
assert.deepEqual(await sweepAbandoned(DB,u),{generations:1});assert(!gens().includes(stale));whole()
assert.equal(await verifyBackup(await exportRevision(DB,u,start.rev)),print,'el historial activado no cambia')
assert.equal(await verifyBackup(await exportRevision(DB,u,latest)),now)
assert.equal(count('aire_generations',"gen='"+stale+"'"),1,'queda constancia del intento')
console.log('OK Tras un guardado, la restauración abandonada se vacía sin tocar el historial.')

// Varios intentos abandonados a la vez (revisión de #73): cada pasada vacía uno y acaban todos.
head=await getHead(DB,u)
const many=[]
for(let i=0;i<4;i++){
 const other=structuredClone(log);other.sessions[1].takeaway='copia distinta '+i
 const {snapshot:s}=await copy(JSON.stringify(other))
 many.push(await interrupted(seen=>restoreFromDevice({snapshot:s,rev:head.rev,send:sender('restore',true,seen)})))
}
assert.equal(new Set(many).size,4);assert(many.every(g=>gens().includes(g)),'con la misma revisión de partida se conservan')
const rec=await entityAt(DB,u,head.rev,'session',initial.rows.find(r=>r.kind==='session').key)
await executeD1(DB,u,command({uid:u,generation:head.generation,baseRev:head.rev,operationId:'guardar-ficticio-000002',changes:[putChange(await reviseEntity(rec,{payload:{...rec.payload,takeaway:'otro guardado'}}),rec)]}))
let passes=0;while((await sweepAbandoned(DB,u)).generations)passes++
assert.equal(passes,4);assert(!many.some(g=>gens().includes(g)));whole()
assert.equal(await verifyBackup(await exportRevision(DB,u,start.rev)),print)
console.log('OK Cuatro intentos abandonados se vacían uno por pasada, sin tocar el historial.')

const kept=gens();head=await getHead(DB,u)
const body=JSON.stringify((await (await import('../app/entities/codec.mjs')).reconstruct(await exportRevision(DB,u,head.rev))))
await goBack(DB,u,{generation:head.generation,rev:head.rev,body})
assert.deepEqual(await sweepAbandoned(DB,u),{generations:0});assert.deepEqual(gens(),kept);whole()
console.log('OK Volver al formato anterior no borra nada de lo que llegó a activarse.')
