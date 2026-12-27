import assert from 'node:assert/strict'
import {reviewFixture} from './b741-fixture.mjs'
import {weekOptions,weekExercise,proposeWeek,exchangeWeek,selectedWeek,applyWeek,undoWeek} from '../app/week.mjs'
import {personalOption} from '../app/personal-rhythm.mjs'
import {setCatalogPref} from '../app/catalogue.mjs'
import {currentDiary,restoreDiary} from '../app/persistence.mjs'
import {importV9,reconstruct} from '../app/entities/codec.mjs'
import {begin} from '../app/engine.mjs'
import {total} from '../app/blocks.mjs'
const now='2026-12-27',ok={approved:true,now}
const d=reviewFixture(),w=d.weeklyPlans.at(-1),snapshot=structuredClone(d)
const p=proposeWeek(d,w,{now}),dates=p.slots.filter(s=>s.plan).map(s=>s.date)
const initial=structuredClone(p),offer=personalOption(p,dates)
assert.deepEqual(offer.moves.map(x=>[x.c,x.from,x.to,x.minutes,x.adjacent]),[[6,0,1,5,[now]]])
assert.deepEqual(offer.days.map(x=>[x.before,x.after]),[[15,10],[5,10]])
assert(offer.moves[0].reasons.includes('Objetivo personal'))
const q=exchangeWeek(p,dates,'personal')
assert.deepEqual(p,initial);assert.deepEqual(d,snapshot)
assert.equal(personalOption(q,dates),null)
assert.equal(selectedWeek(q,dates).work,55)
assert.equal(q.slots[1].plan.items.find(x=>x.c===6).exerciseId,w.exercises[6])
console.log('OK El domingo previo cuenta. Articulación pasa al martes y se mantienen los 55 min semanales.')
function protect(f){
 const x=structuredClone(p);f(x)
 assert(!personalOption(x,dates)?.moves.some(m=>m.c===6&&m.to===1))
}
protect(x=>x.slots[1].locked='Descanso')
protect(x=>x.slots[1].label={label:'Recuperación'})
protect(x=>x.slots[1].events.push({title:'Ensayo'}))
protect(x=>x.slots[1].existing=1)
protect(x=>x.slots[1].hasSession=true)
protect(x=>x.days79[2].cells[6].unknown=true)
protect(x=>x.days79[3].cells[6].planned=10)
protect(x=>x.slots[1].available=9)
protect(x=>x.spacing=[6])
protect(x=>x.fatigue={alert:true})
protect(x=>{x.personal[6].goal=false;x.goals[6].priority=false})
assert.equal(personalOption(p,[]),null)
assert.equal(personalOption(p,[dates[0]]),null)
console.log('OK Bloqueos, recuperación, citas, sesiones existentes, datos inciertos, minutos, separación, prioridades y fatiga.')
const high=structuredClone(d)
setCatalogPref(high,'exercise',w.exercises[6],{physicalDemand:3})
const ph=proposeWeek(high,w,{now}),both=personalOption(ph,dates)
assert.equal(both.moves.length,2)
assert.equal(both.moves[0].c,4);assert.deepEqual(both.moves[0].alongside,[6])
assert(both.moves[0].reasons.some(x=>x.includes('fatiga')))
const alt=structuredClone(w);alt.tempi=w.targets.map((_,c)=>c===6?62:null)
assert.equal(proposeWeek(high,alt,{now}).personal[6].high,false)
const light=structuredClone(d)
light.goals=[];light.weeklyPlans.at(-1).priorities.fill(false)
light.sessions.find(s=>s.date===now&&s.items[0].c===6).results[0].rating=2
const low=proposeWeek(light,light.weeklyPlans.at(-1),{now})
assert.equal(low.goals[6].reason.last.rating,2)
const alternative=personalOption(low,dates).moves[0]
assert.equal(alternative.to,4)
assert.match(alternative.reasons[0],/valoración/)
light.sessions.find(s=>s.date===now&&s.items[0].c===6).results[0].rating=5
assert.equal(personalOption(proposeWeek(light,light.weeklyPlans.at(-1),{now}),dates),null)
console.log('OK Se separa la técnica con aviso de otra de esfuerzo alto. Los cambios de parámetros invalidan esa valoración.')
let count=0
for(const plan of [p,ph])for(let mask=0;mask<64;mask++){
 const selected=dates.filter((_,i)=>mask&(1<<i))
 if(!personalOption(plan,selected))continue
 count++
 const draft=exchangeWeek(plan,selected,'personal')
 const a=selectedWeek(plan,selected),b=selectedWeek(draft,selected)
 assert.deepEqual(a.goals,b.goals);assert.equal(a.minutes,b.minutes)
 const items=v=>v.slots.flatMap(s=>s.plan.items.map(({group,...item})=>JSON.stringify(item))).sort()
 assert.deepEqual(items(a),items(b))
 assert(Math.max(...b.slots.map(x=>x.minutes))<=Math.max(...a.slots.map(x=>x.minutes)))
 for(const [i,s] of draft.slots.entries()){
  const old=plan.slots[i]
  if(!selected.includes(s.date)||s.label)assert.deepEqual(s,old)
  if(s.plan){
   assert.equal(s.minutes,total(s.plan));assert.equal(s.count,s.plan.items.length)
   assert.equal(s.plan.groups.length,old.plan.groups.length)
   assert(s.minutes<=s.available);assert.equal(s.time,old.time)
  }
 }
}
assert(count>0)
console.log('OK 128 selecciones de fechas y '+count+' propuestas verificadas. No se pierde ningún ejercicio, parámetro o pausa.')
assert.throws(()=>applyWeek(d,q,dates,{now}))
assert.throws(()=>applyWeek(d,q,dates.slice(1),ok))
assert.throws(()=>applyWeek(high,q,dates,ok))
const bad=structuredClone(q);bad.slots[1].chunks[6]+=1
assert.throws(()=>applyWeek(d,bad,dates,ok))
assert.deepEqual(d,snapshot)
const receipt=applyWeek(d,q,dates,ok)
const replay=await reconstruct((await importV9(JSON.stringify(restoreDiary(d)))).snapshot)
assert(currentDiary(replay))
const slot=receipt.added.find(x=>x.o.date===dates[1]),plan=replay.standalone.find(x=>x.id===slot.p.id)
const b=begin(null,plan,undefined,slot.o).items.find(x=>x.c===6)
assert.equal(b.exerciseId,w.exercises[6]);assert.equal(+b.bpm,60);assert.equal(+b.attempt,3)
assert.deepEqual(replay.sessions,JSON.parse(JSON.stringify(snapshot.sessions)))
undoWeek(d,receipt)
assert.deepEqual(d.agenda,snapshot.agenda)
console.log('OK Rechazo de selección distinta, alteración y datos obsoletos. Agenda, restauración, Estudio y deshacer.')
