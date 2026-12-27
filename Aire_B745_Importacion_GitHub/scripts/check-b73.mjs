import assert from 'node:assert/strict'
import {reviewFixture} from './b73-fixture.mjs'
import {addDays,weekDays,addScheduledPlan,setDayLabel} from '../app/agenda.mjs'
import {weekOptions,weekSettings,weekExercise,proposeWeek,applyWeek,undoWeek,storeWeek,selectedWeek} from '../app/week.mjs'
import {reviewWeek,carryReview,fitReview} from '../app/week-review.mjs'
import {tempoAdvice,begin} from '../app/engine.mjs'
import {logs} from '../app/practice.mjs'
import {validWeek} from '../app/week-config.mjs'
import {currentDiary,restoreDiary} from '../app/persistence.mjs'
import {importV9,reconstruct} from '../app/entities/codec.mjs'
let n=0
const ok=x=>console.log('OK '+(++n)+' '+x)
const now='2026-12-25',start=weekDays(now)[0],d=reviewFixture(now),w=weekSettings(d,start),prior=JSON.stringify(d)
assert(currentDiary(d));assert(validWeek(w))
for(const tempi of [[],[64],Array(10).fill('64'),Array(10).fill(0),Array(10).fill(1001)])assert(!validWeek({...w,tempi}))
const tempi=Array(10).fill(null);tempi[6]=64
assert(validWeek({...w,tempi}))
ok('Compatibilidad B7.2 y validación de tempos semanales')
const review=reviewWeek(d,w,{now})
assert.equal(review.closed,true);assert.equal(review.work,1200);assert.equal(review.days,2);assert.equal(review.done,2)
assert.equal(review.tempi[6].from,60);assert.equal(review.tempi[6].to,64)
assert.equal(tempoAdvice(weekExercise(w,weekOptions(d),6),logs(d.sessions)).tempo,64)
assert.equal(JSON.stringify(d),prior)
ok('Dos días comparables y mismo criterio de progresión que los microciclos')
const x=structuredClone(d)
x.sessions[1].date=x.sessions[0].date
assert.equal(reviewWeek(x,w,{now}).tempi[6].to,60)
x.sessions[1].date=d.sessions[1].date
x.sessions[1].results[0].sub='Semicorcheas'
assert.equal(reviewWeek(x,w,{now}).tempi[6].to,60)
x.sessions[1].results[0].sub=d.sessions[1].results[0].sub
x.sessions[1].partial=true
assert.equal(reviewWeek(x,w,{now}).tempi[6].to,60)
x.sessions[1].partial=false
x.sessions[1].results[0].rating=2
assert.equal(reviewWeek(x,w,{now}).tempi[6].to,56)
x.sessions[1].results[0].rating=99
assert.equal(reviewWeek(x,w,{now}).tempi[6].to,60)
assert.equal(reviewWeek(d,w,{now:addDays(start,-1)}).tempi[6],null)
ok('Un solo día, variante de subdivisión, registro parcial, valoración baja o inválida y semana abierta')
const f=structuredClone(d);f.sessions[1].after=7
assert.equal(reviewWeek(f,w,{now}).fatigue,1)
assert.equal(reviewWeek(f,w,{now}).tempi[6].to,60)
f.sessions[1].results[0].rating=1
assert.equal(reviewWeek(f,w,{now}).tempi[6].to,56)
ok('Aviso de fatiga bloquea incrementos sugeridos, conserva la revisión a la baja')
const cfg={...structuredClone(w),targets:w.targets.map(()=>10),budgets:[0,0,0,0,12,22,0],times:w.times.map(()=>''),cycle:d.cycles[0].id}
const carry=carryReview(d,cfg)
assert.deepEqual(carry.targets,d.weeklyPlans[0].targets);assert.deepEqual(carry.budgets,cfg.budgets);assert.equal(carry.cycle,cfg.cycle)
const fit=fitReview(d,carry,{now,minute:0})
assert(fit.changed);assert(fit.targets.every((t,c)=>t<=carry.targets[c]))
assert.equal(fit.targets[2],0);assert.equal(fit.targets[8],0)
assert.equal(JSON.stringify(d),prior)
const constrained=proposeWeek(d,{...carry,targets:fit.targets},{now,minute:0})
assert(constrained.slots.every((s,i)=>s.minutes<=cfg.budgets[i]))
assert.equal(constrained.slots[6].plan,null)
ok('Traslado voluntario y ajuste de objetivos sin ocupar descansos, sin cambiar la agenda')
const w2={...w,tempi}
const p=proposeWeek(d,w2,{now,minute:0})
const slots=p.slots.filter(s=>s.chunks[6]>0)
assert(slots.length)
assert(slots.every(s=>s.plan.items.find(b=>b.c===6).bpm==='64'))
assert.equal(weekExercise(w,weekOptions(d),6).bpm,'60')
assert.equal(JSON.stringify(d),prior)
assert.throws(()=>applyWeek(d,p,[slots[0].date],{now,minute:0}),/Confirma/)
const receipt=applyWeek(d,p,[slots[0].date],{approved:true,now,minute:0})
const added=receipt.added[0],session=begin(null,added.p,undefined,added.o)
assert.equal(session.items.find(b=>b.c===6).bpm,'64')
assert.equal(session.items.find(b=>b.c===6).exerciseId,w.exercises[6])
assert.deepEqual(JSON.parse(JSON.stringify(d.sessions)),JSON.parse(prior).sessions)
assert(currentDiary(d))
assert.equal(restoreDiary(JSON.parse(JSON.stringify(d))).weeklyPlans.find(x=>x.start===start).tempi[6],64)
const {snapshot}=await importV9(JSON.stringify(d))
assert.equal((await reconstruct(snapshot)).weeklyPlans.find(x=>x.start===start).tempi[6],64)
undoWeek(d,receipt)
assert.equal(d.weeklyPlans.find(x=>x.start===start).tempi[6],64)
assert.equal(weekExercise(w,weekOptions(d),6).bpm,'60')
ok('Tempo confirmado solo en las sesiones nuevas, datos y copia de respaldo intactos al deshacer')
