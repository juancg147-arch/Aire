import assert from 'node:assert/strict'
import {reviewFixture} from './b728-fixture.mjs'
import {proposeWeek,exchangeWeek,applyWeek,undoWeek,selectedWeek} from '../app/week.mjs'
import {rhythmOptions} from '../app/week-rhythm.mjs'
import {total} from '../app/blocks.mjs'
import {currentDiary,restoreDiary} from '../app/persistence.mjs'
const now='2026-12-26',d=reviewFixture(now),w=d.weeklyPlans.at(-1),snapshot=JSON.stringify(d)
const p=proposeWeek(d,w,{now}),dates=p.slots.filter(s=>s.plan).map(s=>s.date)
const initial=JSON.stringify(p),options=rhythmOptions(p,dates),first=options[0]
assert.equal(options.length,2)
assert.equal(first.priority,true)
assert.deepEqual(first.moves.map(m=>[m.c,m.before,m.after]),[[4,2,1],[8,0,0]])
assert.deepEqual(rhythmOptions(p,[]),[])
const changed=exchangeWeek(p,dates,first.id)
assert.equal(JSON.stringify(p),initial)
assert.equal(JSON.stringify(d),snapshot)
assert.equal(selectedWeek(changed,dates).work,75)
console.log('OK Prioridad de Flexibilidad, dos alternativas, 75 minutos y borrador intacto.')
function protect(f){
 const other=structuredClone(p);f(other)
 assert(!rhythmOptions(other,dates).some(x=>x.id===first.id))
}
protect(x=>x.days79[5].cells[4].planned=10)
protect(x=>x.days79[5].cells[4].unknown=true)
protect(x=>x.days79[2].cells[8].seconds=30)
protect(x=>x.slots[1].events.push({title:'Cita'}))
protect(x=>x.slots[4].label={label:'Recuperación'})
protect(x=>x.slots[4].locked='Descanso')
protect(x=>x.spacing=[4])
protect(x=>x.fatigue.alert=true)
const adjacent=structuredClone(p)
adjacent.days79[0].cells[4].seconds=120
assert.equal(rhythmOptions(adjacent,dates)[0].moves[0].before,3)
const tie=structuredClone(p)
tie.goals[4].priority=false;tie.goals[1].prior.gap=0.25
assert.equal(rhythmOptions(tie,dates)[0].moves[1].c,1)
console.log('OK Agenda previa, estudio, datos inciertos, etiquetas, avisos de fatiga, separación y desempate por historial.')
let tries=0
for(let mask=0;mask<64;mask++){
 const chosen=dates.filter((_,i)=>mask&(1<<i))
 for(const o of rhythmOptions(p,chosen)){
  const q=exchangeWeek(p,chosen,o.id)
  tries++
  const before=selectedWeek(p,chosen),after=selectedWeek(q,chosen)
  assert.deepEqual(before.goals,after.goals)
  assert.equal(before.minutes,after.minutes)
  const items=s=>s.slots.flatMap(x=>x.plan.items.map(({group,...item})=>JSON.stringify(item))).sort()
  assert.deepEqual(items(before),items(after))
  q.slots.forEach((s,i)=>{
   const old=p.slots[i]
   if(!chosen.includes(s.date)||s.label)assert.deepEqual(s,old)
   if(s.plan){
    assert.equal(s.plan.groups.length,old.plan.groups.length)
    assert.equal(total(s.plan),old.minutes)
    assert(s.minutes<=s.available)
   }
  })
 }
}
assert(tries>0)
console.log('OK 64 selecciones y '+tries+' intercambios sin perder parámetros, minutos, tandas ni días excluidos.')
assert.throws(()=>applyWeek(d,changed,dates,{now}))
assert.throws(()=>applyWeek(d,changed,dates.slice(1),{approved:true,now}))
const tamper=structuredClone(changed);tamper.slots[1].plan.items[0].min++
assert.throws(()=>applyWeek(d,tamper,dates,{approved:true,now}))
const stale=structuredClone(d);stale.fatigueLimit=2
assert.throws(()=>applyWeek(stale,changed,dates,{approved:true,now}))
assert.equal(JSON.stringify(d),snapshot)
const receipt=applyWeek(d,changed,dates,{approved:true,now})
assert(currentDiary(d))
const restored=restoreDiary(JSON.parse(JSON.stringify(d)))
for(const {p:plan,o} of receipt.added){
 const saved=restored.standalone.find(x=>x.id===plan.id)
 assert(saved)
 const expected=changed.slots.find(x=>x.date===o.date).plan
 assert.deepEqual(saved.items.map(b=>[b.c,b.min]),expected.items.map(b=>[b.c,b.min]))
}
undoWeek(d,receipt)
assert.equal(d.agenda.length,JSON.parse(snapshot).agenda.length)
console.log('OK Rechazo de selección distinta, alteración y datos obsoletos. Confirmación, persistencia y deshacer.')
