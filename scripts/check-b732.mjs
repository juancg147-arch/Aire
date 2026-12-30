import assert from 'node:assert/strict'
import {routineFixture as reviewFixture} from './b729-fixture.mjs'
import {routineContext,proposeRoutine,orderedRoutine,moveRoutineRow,routineEdit,routineExercise,reviewRoutine,saveRoutineDraft} from '../app/routine-draft.mjs'
import {currentDiary,restoreDiary} from '../app/persistence.mjs'
import {addScheduledPlan} from '../app/agenda.mjs'
import {total} from '../app/blocks.mjs'
import {begin,setup} from '../app/engine.mjs'
import {exerciseId} from '../app/identity.mjs'
import {noteRoute} from '../app/notes.mjs'
const now='2026-12-26',d=reviewFixture(now),initial=structuredClone(d)
const ctx=routineContext(d,now,now),original=structuredClone(ctx)
const base=orderedRoutine(proposeRoutine(ctx)),[sound,flex,art]=base.slots
const edit=(s,fields)=>({...s,...routineEdit({...routineExercise(ctx,s),...fields})})
const duplicate=edit({...flex,key:12},{bpm:'72',articulation:'Ligado',play:'5',rest:'3',attempt:'2',countdownSeconds:5,autoNext:false,min:2})
const long=edit(sound,{noteRoute:[{note:'Do4',id:'n1',on:7,off:3,dynamic:'mp',mark:'Bien',actualOn:4},{note:'Re4',id:'n2',on:9,off:2,dynamic:'mf'}]})
const draft=moveRoutineRow({slots:[long,flex,art,duplicate]},3,0)
const check=(x,budget=30,conf=ctx)=>reviewRoutine(conf,x,budget,'Estudio por bloques')
const proposal=check(draft)
assert.deepEqual(proposal.plan.items.map(b=>b.c),[4,1,4,6])
assert.deepEqual(proposal.plan.items.filter(b=>b.c===4).map(b=>+b.bpm),[72,60])
assert.equal(proposal.totals[4],8);assert.deepEqual(proposal.over,[])
assert.equal(proposal.minutes,17);assert.equal(total(proposal.plan),17)
assert.equal(exerciseId(proposal.plan.items[0]),exerciseId(proposal.plan.items[2]))
assert.equal(proposal.plan.items[1].noteRoute[0].actualOn,undefined)
assert.equal(proposal.plan.items[1].noteRoute[0].mark,undefined)
assert.deepEqual(ctx,original);assert.deepEqual(d,initial)
console.log('OK Repeticiones independientes, orden manual, minutos agregados, recorrido limpio y Biblioteca intacta.')
const over=structuredClone(draft);over.slots[0].min=3
assert.deepEqual(check(over).over,['Flexibilidad'])
assert.throws(()=>check(over,15),/Sobran/)
assert.throws(()=>check({slots:[flex,flex]}),/entradas/)
assert.throws(()=>check({slots:[{...flex,params:{exerciseId:'other'}}]}),/parámetros/)
assert.throws(()=>check({slots:[edit(flex,{play:90,rest:60,attempt:4})]}),/serie completa/)
assert.throws(()=>check({slots:[edit(flex,{bpm:0})]}),/tempo/)
assert.throws(()=>check({slots:[edit(long,{noteRoute:[]})]}),/recorrido/)
assert.throws(()=>check({slots:[{...sound,min:''}]}),/minutos/)
assert.equal(moveRoutineRow(draft,-1,0),draft)
const many={slots:Array.from({length:12},(_,i)=>({...flex,key:100+i,min:1}))}
assert.equal(check(many).plan.items.length,12)
console.log('OK Límites compartidos, cambios no permitidos, valores inválidos y doce entradas de la misma técnica.')
const cfg={...ctx,block:8,pause:3}
for(const [i,s] of draft.slots.entries())for(let j=0;j<draft.slots.length;j++){
 const moved=moveRoutineRow(draft,i,j),v=check(moved,40,cfg)
 assert.equal(total(v.plan),v.minutes)
 assert.equal(v.plan.items[j].min,s.min)
 assert.equal(v.minutes,17+3*(v.groups-1))
 v.plan.groups.forEach((g,k)=>assert(v.plan.items.filter(b=>b.group===k).reduce((n,b)=>n+b.min,0)<=8))
}
console.log('OK Dieciséis movimientos con recálculo de tandas y pausas.')
const saved=saveRoutineDraft(d,ctx,draft,30,'Estudio por bloques',{approved:true,now})
assert.equal(new Set(saved.items.map(b=>b.slotId)).size,4)
const diary=restoreDiary(JSON.parse(JSON.stringify(d)))
const template=diary.templates.find(t=>t.id===saved.id)
const {p,c}=addScheduledPlan(diary,template,null,template.title,now,'')
const active=begin(c,p,undefined,diary.agenda.at(-1));diary.sessions.push(active)
assert(currentDiary(diary))
assert.deepEqual(active.items.map(b=>b.c),[4,1,4,6])
assert.deepEqual(active.items.map(b=>b.slotId),p.items.map(b=>b.slotId))
assert.notEqual(p.items[0].slotId,saved.items[0].slotId)
assert.equal(+active.items[0].bpm,72);assert.equal(+active.items[2].bpm,60)
assert.equal(setup(active.items[0]).count,2);assert.equal(setup(active.items[0]).off,3)
assert.equal(active.items[0].autoNext,false);assert.equal(active.items[0].countdownSeconds,5)
assert.deepEqual(noteRoute(active.items[1]).map(n=>n.note),['Do4','Re4'])
active.items[0].bpm='88'
assert.equal(+active.items[2].bpm,60)
assert.equal(+template.items[0].bpm,72)
assert.equal(+p.items[0].bpm,72)
assert.deepEqual(d.sessions,initial.sessions);assert.deepEqual(d.weeklyPlans,initial.weeklyPlans)
console.log('OK Guardar, restaurar, programar e iniciar Estudio con orden, identidad y parámetros separados.')
