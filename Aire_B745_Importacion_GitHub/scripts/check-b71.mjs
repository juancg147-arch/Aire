import assert from 'node:assert/strict'
import {fixture} from './b4-fixture.mjs'
import {addDays,weekDays,addScheduledPlan,setDayLabel,setOccurrenceState} from '../app/agenda.mjs'
import {item,today} from '../app/model.js'
import {begin} from '../app/engine.mjs'
import {total} from '../app/blocks.mjs'
import {savePersonalExercise} from '../app/catalogue.mjs'
import {currentDiary,restoreDiary} from '../app/persistence.mjs'
import {importV9,reconstruct} from '../app/entities/codec.mjs'
import {weekOptions,weekEvidence,weekSettings,proposeWeek,selectedWeek,applyWeek,undoWeek,storeWeek} from '../app/week.mjs'
let count=0
const ok=label=>console.log('OK '+(++count)+' '+label)
const start=addDays(weekDays(today())[0],7),dates=weekDays(start)
const d=fixture(),w=weekSettings(d,start),prior=JSON.stringify(d)
assert.equal(weekSettings(d,'2027-01-01').start,'2026-12-28')
assert(currentDiary(d))
for(const bad of [{pause:-1},{block:0},{start:dates[1]},{budgets:[10]}, {times:dates.map(()=>'24:01')},{cycle:1},{unexpected:true}]){
 assert(!currentDiary({...d,weeklyPlans:[{...w,...bad}]}))
}
assert(!currentDiary({...d,weeklyPlans:[w,w]}))
ok('Lunes de inicio, cambio de año y rechazo de ajustes inválidos')
const p=proposeWeek(d,w),full=selectedWeek(p,dates),part=selectedWeek(p,dates.slice(0,2))
assert.equal(prior,JSON.stringify(d))
assert.equal(full.work,150);assert.equal(part.slots.length,2)
assert.equal(part.left,full.work-part.work);assert(!full.goals[8].added)
for(let i=0;i<12;i++){
 const cfg={...w,block:5+2*i,pause:i,budgets:dates.map((_,j)=>(i+3*j)*3%56)}
 const a=proposeWeek(d,cfg)
 for(const [j,s] of a.slots.entries())if(s.plan){
  assert(s.minutes<=cfg.budgets[j]);assert.equal(s.minutes,total(s.plan))
  assert.equal(s.minutes-s.work,(s.plan.groups.length-1)*cfg.pause)
  s.plan.groups.forEach((g,k)=>assert(s.plan.items.filter(b=>b.group===k).reduce((a,b)=>a+b.min,0)<=cfg.block))
 }
 assert(a.goals.every(g=>g.added<=g.target))
}
ok('Reparto, pausas, límites y selección parcial sin cambios previos')
assert.throws(()=>applyWeek(d,p,dates))
assert.throws(()=>applyWeek(d,p,[start,start],{approved:true}))
const stale=structuredClone(d);setDayLabel(stale,start,'Descanso')
assert.throws(()=>applyWeek(stale,p,[start],{approved:true}),/cambió/)
assert.equal(prior,JSON.stringify(d))
ok('Aprobación obligatoria, duplicados y cambios en la agenda')
const other=structuredClone(d)
setDayLabel(other,start,'Descanso');setDayLabel(other,dates[1],'Recuperación',12)
const tagged=weekSettings(other,start)
assert.deepEqual(tagged.budgets.slice(0,2),[0,12])
assert.equal(proposeWeek(other,w).slots[0].plan,null)
assert.equal(proposeWeek(other,w,{now:dates[3]}).slots[1].plan,null)
ok('Descanso, recuperación y fechas pasadas')
const x=structuredClone(d)
const {p:plan}=addScheduledPlan(x,{items:[{...item(4,0,10),group:0}],groups:[{title:'',pause:0}]},null,'Ya prevista',start,'10:00')
const existing=x.agenda.at(-1),q=weekSettings(x,start)
assert.equal(proposeWeek(x,q).goals[4].remaining,20)
for(const [time,free] of [['09:55',5],['10:01',0],['10:10',20],['23:59',1],['06:00',0]]){
 q.times[0]=time;assert.equal(proposeWeek(x,q,{now:start,minute:420}).slots[0].available,free)
}
for(const state of ['cancelled','missed']){
 const copy=structuredClone(x);setOccurrenceState(copy,existing.id,state)
 assert.equal(weekEvidence(copy,start).planned[4],0)
}
ok('Ocupación previa, horas solapadas o pasadas, sesiones canceladas y no realizadas')
const s=begin(null,plan,undefined,existing);x.sessions.push(s);s.date=dates[1]
assert(weekEvidence(x,start).days[1].open)
s.done=true;Object.assign(s.results[0],{done:true,timedPlay:90,timedRest:30,elapsed:120})
s.clockStats.blockRest=60
const e=weekEvidence(x,start)
assert.equal(e.done[4],120);assert.equal(e.planned[4],0)
assert.equal(e.days[1].actual,180);assert.equal(e.days[1].playing,90);assert.equal(e.days[1].rest,90)
assert.equal(proposeWeek(x,w).goals[4].remaining,28)
s.results[0]={done:true}
assert.equal(weekEvidence(x,start).days[1].missing,1)
assert.equal(weekEvidence(x,start).done[4],0)
ok('Estudio en otra fecha, ejecución y descanso, sin duplicar ni imputar tiempos ausentes')
const y=structuredClone(d)
const row=savePersonalExercise(y,{...item(1),kind:'long',name:'Largas personales',play:30,rest:30,route:'centro'})
const opts=weekOptions(y)
assert.equal(opts[1][0].id,row.exerciseId)
const a=weekSettings(y,start,opts);a.block=5
const goal=proposeWeek(y,a).goals[1]
assert(goal.minimum>5);assert.equal(goal.added,0)
ok('Biblioteca personal y duración mínima del recorrido completo de notas largas')
const receipt=applyWeek(d,p,dates.slice(0,2),{approved:true})
assert.equal(receipt.added.length,2);assert(currentDiary(d))
assert.throws(()=>applyWeek(d,p,[start],{approved:true}))
assert.deepEqual(weekSettings(d,addDays(start,7),undefined,true),{...w,start:addDays(start,7)})
assert.deepEqual(restoreDiary(JSON.parse(JSON.stringify(d))).weeklyPlans,[w])
const {snapshot}=await importV9(JSON.stringify(d))
assert.deepEqual((await reconstruct(snapshot)).weeklyPlans,[w])
ok('Altas parciales, copia de ajustes y recuperación del diario y sus entidades')
const changed=structuredClone(d)
changed.standalone.at(-1).title='Edición manual'
assert.throws(()=>undoWeek(changed,receipt));assert.equal(changed.agenda.length,d.agenda.length)
undoWeek(d,receipt);assert.deepEqual(d.weeklyPlans,[w]);delete d.weeklyPlans
assert.equal(JSON.stringify(d),prior)
ok('Deshacer conserva cambios manuales y retira únicamente las altas intactas')
const cycle=d.cycles[0];w.cycle=cycle.id;storeWeek(d,w)
const r=applyWeek(d,proposeWeek(d,w),[start],{approved:true})
const session=begin(cycle,cycle.plans.at(-1),undefined,d.agenda.at(-1))
d.sessions.push(session)
assert.equal(session.pid,r.added[0].p.id);assert.equal(session.cid,cycle.id)
assert.throws(()=>undoWeek(d,r))
assert(currentDiary(d))
ok('Microciclo y paso a Estudio con protección de sesiones iniciadas')
