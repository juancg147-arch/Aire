import assert from 'node:assert/strict'
import {reviewFixture} from './b734-fixture.mjs'
import {compareRoutine,restoreRoutine,previewRestore,undoRestore} from '../app/routine-versions.mjs'
import {openRoutine,routineContent} from '../app/saved-routines.mjs'
import {occurrenceFor,movePlan,addScheduledPlan} from '../app/agenda.mjs'
import {begin} from '../app/engine.mjs'
import {weekEvidence} from '../app/week.mjs'
import {currentDiary,restoreDiary} from '../app/persistence.mjs'
import {importV9,reconstruct} from '../app/entities/codec.mjs'
const now='2026-12-26',ok={approved:true,now}
const fixture=reviewFixture(now)
function init(){
 const d=structuredClone(fixture),p=d.standalone.at(-1),o=occurrenceFor(d,p.id),t=d.templates.at(-1)
 return {d,p,o,t,m:compareRoutine(d,p.id,now)}
}
function reject(d,fn){
 const before=structuredClone(d)
 assert.throws(fn);assert.deepEqual(d,before)
}
{
 const {d,p,t,m}=init(),before=structuredClone(d)
 assert.deepEqual(m.rows.flatMap(x=>x.differences.map(y=>y.token)),['0-min','1-bpm','1-reg'])
 assert(!m.structure)
 for(const keys of [[],['1-bpm','1-bpm'],['1-name'],['0-group'],['1-slotId'],'everything'])reject(d,()=>restoreRoutine(d,m,keys,ok))
 reject(d,()=>restoreRoutine(d,m,'full'))
 const result=previewRestore(m,['1-bpm'])
 assert.equal(result.before,16);assert.equal(result.after,16);assert(!result.matches)
 assert.deepEqual(before,d)
 const r=restoreRoutine(d,m,['1-bpm'],ok)
 assert.equal(p.items[1].bpm,'60');assert.equal(p.items[1].reg,'Centro y agudo')
 assert.equal(p.items[1].revision,2);assert.equal(p.items[1].slotId,m.p.items[1].slotId)
 assert.deepEqual(p.items[0],m.p.items[0])
 assert.equal(openRoutine(d,t,false,now).protectedPlans.length,1)
 assert.deepEqual({...d,standalone:before.standalone},before)
 undoRestore(d,r,now);assert.deepEqual(d,before)
 reject(d,()=>undoRestore(d,r,now))
 console.log('OK Vista previa sin escritura, tempo selectivo, conservación de registro y duración, deshacer exacto.')
}
{
 const {d,p,t,o}=init()
 p.goal='Mantener el sonido';p.task='Por la tarde';p.target=23
 const prior=structuredClone(d),m=compareRoutine(d,p.id,now)
 const week=()=>weekEvidence(d,'2026-12-28',now).days.find(day=>day.date===o.date).used
 const used=week()
 const r=restoreRoutine(d,m,'full',ok)
 assert.equal(week(),used-1);assert(r.matches)
 assert.deepEqual(routineContent(p),routineContent(t))
 assert.deepEqual({...p,items:m.p.items,groups:m.p.groups},m.p)
 assert.equal(openRoutine(d,t,false,now).targets.length,3)
 assert.deepEqual(d.sessions,prior.sessions);assert.deepEqual(d.agenda,prior.agenda)
 assert.deepEqual(d.standalone.slice(0,-1),prior.standalone.slice(0,-1))
 assert.deepEqual(d.cycles,prior.cycles);assert.deepEqual(d.templates,prior.templates)
 assert.equal(begin(null,p,null,o).items[1].bpm,'60')
 const replay=restoreDiary(JSON.parse(JSON.stringify(d)))
 assert(currentDiary(replay))
 const stored=await reconstruct((await importV9(JSON.stringify(replay))).snapshot)
 assert.equal(openRoutine(stored,stored.templates.at(-1),false,now).targets.length,3)
 undoRestore(d,r,now);assert.deepEqual(d,prior)
 console.log('OK Recuperación completa, carga semanal, Estudio, agenda, objetivos y persistencia en dos formatos.')
}
{
 const {d,p,t}=init()
 p.items.reverse();p.groups[0].pause=3;p.groups.push({title:'Sonido',pause:0});p.items[2].group=1
 const a=p.items[0].slotId,b=p.items[2].slotId
 const m=compareRoutine(d,p.id,now)
 assert(m.structure)
 assert.equal(previewRestore(m,['2-min']).after,18)
 const r=restoreRoutine(d,m,'full',ok)
 assert.equal(p.items[2].slotId,a);assert.equal(p.items[0].slotId,b)
 assert.deepEqual(p.groups,t.groups);undoRestore(d,r,now)
 const added={...p.items[1],slotId:'test-slot'};p.items.splice(1,0,added)
 const repeated=compareRoutine(d,p.id,now)
 assert(repeated.structure);assert(!repeated.rows.some(x=>x.i===1||x.i===2))
 reject(d,()=>restoreRoutine(d,repeated,['1-bpm'],ok))
 restoreRoutine(d,repeated,'full',ok)
 assert.deepEqual(routineContent(p),routineContent(t))
 console.log('OK Orden y pausas, conservación de identidades inequívocas y protección de ejercicios repetidos.')
}
{
 const {d,p,t}=init()
 const x=p.items[0]
 x.noteRoute[0].on+=1
 const m=compareRoutine(d,p.id,now)
 assert(m.rows[0].differences.some(f=>f.key==='noteRoute'))
 restoreRoutine(d,m,['0-noteRoute'],ok)
 assert.deepEqual(p.items[0].noteRoute,t.items[0].noteRoute)
 assert.equal(p.items[0].min,6)
 p.items[1].play='120';p.items[1].min=10
 const next=compareRoutine(d,p.id,now)
 reject(d,()=>restoreRoutine(d,next,['1-min'],ok))
 restoreRoutine(d,next,['1-min','1-play'],ok)
 assert.equal(p.items[1].min,6)
 console.log('OK Notas largas por recorrido y control de duración mínima al combinar ajustes.')
}
for(const mode of ['hora','día','plantilla','ejercicio','ciclo','activa','cancelada','ausente','historial','vínculo','duplicada']){
 for(const undo of [false,true]){
  const {d,p,o,t,m}=init()
  const receipt=undo&&restoreRoutine(d,m,'full',ok)
  if(mode==='hora')o.time='08:15'
  if(mode==='plantilla')t.items[0].min++
  if(mode==='ejercicio')p.items[2].min++
  if(mode==='ciclo')movePlan(d,p.id,d.cycles[0].id)
  if(mode==='activa'||mode==='historial'){
   const session=begin(null,p,null,o);session.done=mode==='historial';d.sessions.push(session)
  }
  if(mode==='cancelada')o.state='cancelled'
  if(mode==='ausente')d.agenda.splice(d.agenda.indexOf(o),1)
  if(mode==='vínculo')delete p.routineId
  if(mode==='duplicada')d.templates.push(structuredClone(t))
  const day=mode==='día'?o.date:now
  reject(d,()=>undo?undoRestore(d,receipt,day):restoreRoutine(d,m,'full',{...ok,now:day}))
 }
}
console.log('OK 22 casos de conflicto al confirmar o deshacer sin escrituras parciales.')
{
 const {d,t}=init()
 const {p}=addScheduledPlan(d,structuredClone(t),null,t.title,'2026-12-31')
 p.items[0].min++
 reject(d,()=>compareRoutine(d,p.id,now))
 const cycle=d.cycles[0],other=cycle.plans.at(-1)
 other.items[1].bpm='91'
 const before=structuredClone(d)
 const r=restoreRoutine(d,compareRoutine(d,other.id,now),['1-bpm'],ok)
 assert.equal(other.title,'Técnica de tarde');assert.equal(other.items[1].bpm,'60')
 assert.deepEqual(d.standalone,before.standalone)
 undoRestore(d,r,now);assert.deepEqual(d,before)
 console.log('OK Sesión de microciclo y exclusión de una sesión sin vínculo aunque coincida el nombre.')
}
