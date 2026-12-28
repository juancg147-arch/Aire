// AIRE-031 · Migraciones y restauraciones abandonadas: se vacía solo lo que ya no puede terminarse. Datos ficticios.
import assert from 'node:assert/strict'
import {memoryD1} from './medir-piezas.mjs'
import {previewFixture} from './preview-fixture.mjs'
import {today} from '../app/model.js'
import {sha256} from '../app/entities/canonical.mjs'
import {getHead,executeD1,entityAt} from '../app/entities/d1.mjs'
import {exportRevision,verifyBackup,prepareMigration,prepareInitial,prepareRestore,activate} from '../app/entities/migration.mjs'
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

// Revisión de #79: una tanda que llega tarde no resucita un intento, se haya vaciado ya o no.
const state=()=>JSON.stringify(['aire_versions','aire_current','aire_refs','aire_payloads','aire_chunks'].map(t=>[t,count(t)]))
let saves=2
const save=async()=>{
 const h=await getHead(DB,u),r=await entityAt(DB,u,h.rev,'session',initial.rows.find(x=>x.kind==='session').key)
 await executeD1(DB,u,command({uid:u,generation:h.generation,baseRev:h.rev,operationId:'guardar-ficticio-'+String(++saves).padStart(6,'0'),changes:[putChange(await reviseEntity(r,{payload:{...r.payload,takeaway:'guardado '+saves}}),r)]}))
}
const variant=async text=>{const x=structuredClone(log);x.sessions[1].takeaway=text;return (await copy(JSON.stringify(x))).snapshot}
// Prepara y conserva cada paso enviado, para repetirlo más tarde como haría una red lenta.
const attempt=async(snap,{db:D=DB,uid=u,parts=1}={})=>{
 const calls=[],rev=(await getHead(D,uid)).rev
 await assert.rejects(restoreFromDevice({snapshot:snap,rev,send:async(k,b)=>{
  const data=JSON.parse(JSON.stringify(b));calls.push([k,data])
  if(k==='activar'||calls.length>parts+1)throw TypeError('corte')
  return steps.restore[k](D,uid,data)
 }}),/corte/)
 return {generation:calls[0][1].generation,begin:calls[0][1],late:calls.at(-1)[1]}
}
const jobRow=g=>db.prepare('SELECT progress,state FROM aire_generations WHERE uid=? AND gen=?').get(u,g)
const gone={status:409},a=await attempt(await variant('tardía'))
await save()
let still=state();await assert.rejects(putStep(DB,u,a.late),gone);assert.equal(state(),still,'rechazada antes de la limpieza')
assert.deepEqual(await sweepAbandoned(DB,u),{generations:1});still=state()
const record=jobRow(a.generation)
for(const run of [()=>putStep(DB,u,a.late),()=>putStep(DB,u,{...a.late,offset:0}),()=>finishSteps(DB,u,{generation:a.generation}),()=>beginRestore(DB,u,a.begin)])await assert.rejects(run(),gone)
assert.equal(state(),still,'rechazada después');assert.deepEqual(jobRow(a.generation),record);whole()
// La tanda ya había leído la preparación cuando otro guardado y la limpieza se adelantan.
const during=async(run,meanwhile)=>{let once=true;return run({...DB,batch:async xs=>{if(once){once=false;await meanwhile()}return DB.batch(xs)}})}
const c=await attempt(await variant('en vuelo'))
await assert.rejects(during(D=>putStep(D,u,c.late),async()=>{await save();assert.deepEqual(await sweepAbandoned(DB,u),{generations:1});still=state()}),gone)
assert.equal(state(),still);assert(!gens().includes(c.generation));assert.deepEqual(await sweepAbandoned(DB,u),{generations:0})
// Y al revés: la limpieza ya la había elegido cuando llega la tanda.
const e=await attempt(await variant('limpieza en curso'));await save()
await during(D=>sweepAbandoned(D,u),()=>assert.rejects(putStep(DB,u,e.late),gone));assert(!gens().includes(e.generation));whole()
console.log('OK Una tanda tardía se rechaza antes, durante y después de la limpieza, sin escribir nada.')

// Cortada nada más empezar: sin versiones, solo con su correspondencia.
const mapping=g=>db.prepare('SELECT mapping FROM aire_generations WHERE uid=? AND gen=?').get(u,g).mapping,has=(d,who=u)=>db.prepare('SELECT count(*) n FROM aire_payloads WHERE uid=? AND digest=?').get(who,d).n
const lone=await variant('sin tandas'),empty=await attempt(lone,{parts:0}),map=mapping(empty.generation)
assert.equal(jobRow(empty.generation).progress,0);assert.equal(has(map),1)
assert.deepEqual(await sweepAbandoned(DB,u),{generations:0},'sigue siendo recuperable')
await save();const again=await attempt(lone,{parts:0});assert.equal(mapping(again.generation),map)
assert.notEqual(again.generation,empty.generation);assert.deepEqual(await sweepAbandoned(DB,u),{generations:0});assert.equal(has(map),1,'la usa un intento vigente')
await save();assert.deepEqual(await sweepAbandoned(DB,u),{generations:1});assert.equal(has(map),0,'compartida solo por intentos abandonados')
assert.deepEqual(await sweepAbandoned(DB,u),{generations:0});for(const x of [empty,again])await assert.rejects(putStep(DB,u,{...x.late,offset:0}),gone);whole()
// La cuenta avanza entre la comprobación y la escritura de «empezar»: no queda ni ficha ni correspondencia.
const race=await variant('empezar en vuelo'),rev=(await getHead(DB,u)).rev,made=count('aire_generations')
await assert.rejects(during(D=>restoreFromDevice({snapshot:race,rev,send:(k,b)=>steps.restore[k](D,u,JSON.parse(JSON.stringify(b)))}),async()=>{await save();still=state()}),gone)
assert.equal(count('aire_generations'),made);assert.equal(state(),still)
console.log('OK Una preparación sin tandas se vacía cuando nadie más usa su correspondencia.')

// Contenido compartido con el historial, con otro intento vigente y con otra cuenta que tiene el mismo diario.
const other='otra-ficticia',old=await attempt(await variant('compartida uno'))
await save()
// Al empezar se limpia lo abandonado; aquí esa limpieza falla, para que los dos intentos coincidan.
const failing={...DB,batch:async xs=>{if(xs[0].text.startsWith('DELETE'))throw Error('limpieza fallida');return DB.batch(xs)}}
const live=await attempt(await variant('compartida uno'),{db:failing});assert.equal(mapping(live.generation),mapping(old.generation));assert(gens().includes(old.generation))
db.prepare('INSERT INTO diaries(uid,body,rev) VALUES(?,?,8)').run(other,raw)
await migrateFromDevice({raw,rev:8,send:async(k,b)=>steps.migrate[k](DB,other,JSON.parse(JSON.stringify(b)))})
const theirs=await attempt(await variant('compartida uno'),{uid:other}),of=who=>JSON.stringify(['aire_versions','aire_current','aire_refs','aire_payloads','aire_generations'].map(t=>db.prepare('SELECT count(*) n FROM '+t+' WHERE uid=?').get(who).n)),before=of(other)
const print2=await verifyBackup(await exportRevision(DB,other,9)),mine=(await getHead(DB,u)).rev,active=await verifyBackup(await exportRevision(DB,u,mine))
assert.deepEqual(await sweepAbandoned(DB,u),{generations:1});assert.deepEqual(await sweepAbandoned(DB,u),{generations:0})
assert(gens().includes(live.generation)&&!gens().includes(old.generation));assert.equal(of(other),before);whole()
assert.equal(await verifyBackup(await exportRevision(DB,other,9)),print2);assert.equal(await verifyBackup(await exportRevision(DB,u,mine)),active);assert.equal(await verifyBackup(await exportRevision(DB,u,start.rev)),print)
assert.equal((await sweepAbandoned(DB,other)).generations,0);assert(db.prepare('SELECT 1 FROM aire_versions WHERE uid=? AND gen=?').get(other,theirs.generation))
// El vigente se reanuda entero después de limpiar el que compartía contenido con él.
await restoreFromDevice({snapshot:await variant('compartida uno'),rev:mine,send:sender('restore')});whole()
assert.equal((await getHead(DB,u)).generation,live.generation)
console.log('OK La limpieza no toca lo que comparten el historial, un intento vigente u otra cuenta.')

// Una respuesta perdida de algo ya activado se sigue contestando igual, también tras guardar más.
await save()
assert.equal((await beginRestore(DB,u,live.begin)).state,'sealed');assert.equal((await putStep(DB,u,live.late)).state,'sealed')
assert.deepEqual(await finishSteps(DB,u,{generation:live.generation}),await getHead(DB,u));assert.deepEqual(await sweepAbandoned(DB,u),{generations:0})
console.log('OK Los pasos repetidos de una restauración ya activada conservan su respuesta.')

// Segunda revisión de #79: las preparaciones de mantenimiento tampoco dejan ficha si la cuenta avanza al crearla.
const stored=who=>['aire_generations','aire_versions','aire_payloads','aire_chunks'].map(t=>db.prepare('SELECT count(*) n FROM '+t+' WHERE uid=?').get(who).n)
const who='mantenimiento-ficticio',fresh='inicial-ficticia',backup={rev:7,raw,digest:await sha256(raw)},gm='mantenimiento-ficticio-01'
db.prepare('INSERT INTO diaries(uid,body,rev) VALUES(?,?,7)').run(who,raw)
await assert.rejects(during(D=>prepareMigration(D,who,{generation:gm,backup}),()=>db.prepare('UPDATE diaries SET rev=8 WHERE uid=?').run(who)),gone)
assert.deepEqual(stored(who),[0,0,0,0])
await assert.rejects(during(D=>prepareInitial(D,fresh,{generation:gm,raw}),()=>db.prepare('INSERT INTO diaries(uid,body,rev) VALUES(?,?,1)').run(fresh,raw)),gone)
assert.deepEqual(stored(fresh),[0,0,0,0])
// Con la revisión vigente sigue funcionando, y repetir una preparación ya activada devuelve la misma.
backup.rev=8;const ready=await prepareMigration(DB,who,{generation:gm,backup})
await activate(DB,who,{generation:gm,manifest:ready.manifest,operationId:'activar-mantenimiento-01',sourceRaw:raw});assert.equal((await getHead(DB,who)).rev,9)
const edit=async()=>{const h=await getHead(DB,who),r=await entityAt(DB,who,h.rev,'session',initial.rows.find(x=>x.kind==='session').key);await executeD1(DB,who,command({uid:who,generation:h.generation,baseRev:h.rev,operationId:'guardar-mantenimiento-'+h.rev,changes:[putChange(await reviseEntity(r,{payload:{...r.payload,takeaway:'guardado '+h.rev}}),r)]}))}
await edit();const back={generation:'mantenimiento-ficticio-02',rev:9,base:10,backupManifest:await verifyBackup(await exportRevision(DB,who,10))},held=stored(who)
await assert.rejects(during(D=>prepareRestore(D,who,back),async()=>{await edit();held.splice(0,4,...stored(who))}),gone);assert.deepEqual(stored(who),held)
back.base=11;back.backupManifest=await verifyBackup(await exportRevision(DB,who,11))
const restored=await prepareRestore(DB,who,back),op={generation:back.generation,manifest:restored.manifest,operationId:'activar-mantenimiento-02'}
const receipt=await activate(DB,who,op);await edit();assert.deepEqual(await activate(DB,who,op),{...receipt,latestRev:13});whole()
console.log('OK Las preparaciones de mantenimiento no dejan restos si la cuenta avanza al empezar.')

const kept=gens();head=await getHead(DB,u)
const body=JSON.stringify((await (await import('../app/entities/codec.mjs')).reconstruct(await exportRevision(DB,u,head.rev))))
await goBack(DB,u,{generation:head.generation,rev:head.rev,body})
assert.deepEqual(await sweepAbandoned(DB,u),{generations:0});assert.deepEqual(gens(),kept);whole()
console.log('OK Volver al formato anterior no borra nada de lo que llegó a activarse.')
