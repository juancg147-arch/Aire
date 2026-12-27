import assert from 'node:assert/strict'
import {reviewFixture} from './b720-fixture.mjs'
import {weeklySummary,checkSummary} from '../app/weekly-summary.mjs'
import {recentExercises} from '../app/weekly-revisit.mjs'
import {proposeWeek,applyWeek,undoWeek,weekOptions} from '../app/week.mjs'
import {restoreDiary} from '../app/persistence.mjs'
import {addDays,addScheduledPlan} from '../app/agenda.mjs'
const now='2026-12-26',opts={now,minute:0}
const d=restoreDiary(reviewFixture(now),{now:true}),w=d.weeklyPlans.at(-1),snapshot=JSON.stringify(d)
const read=(data=d,plan=w,ids=[])=>weeklySummary(data,plan,ids,opts)
const v=read(),[pending,review]=v.revisit
assert(pending.pending&&pending.action)
assert.match(review.status,/Incluido/)
assert.match(review.why,/2 de 3/)
assert.equal(review.action,undefined)
const ids=[pending.action.id],chosen=read(d,w,ids)
const next=checkSummary(d,w,chosen,opts)
assert.deepEqual(next.targets,w.targets)
assert.deepEqual(next.budgets,w.budgets)
assert.deepEqual(next.priorities,w.priorities)
assert.deepEqual(chosen.baseline,chosen.week)
assert.equal(next.exercises[4],pending.id)
assert.throws(()=>read(d,w,[...ids,...ids]))
assert.equal(JSON.stringify(d),snapshot)
const reset=structuredClone(w)
reset.tempi=w.targets.map((_,c)=>c===4?68:null)
assert.equal(read(d,reset,ids).next.tempi[4],null)
const zero=read(d,{...w,budgets:w.budgets.map(()=>0)})
assert(!zero.revisit.some(x=>x.action))
const inactive=read(d,{...w,targets:w.targets.map((v,c)=>c===4?0:v)})
assert.match(inactive.revisit[0].status,/no tiene minutos/)
const x=structuredClone(d),s=x.sessions.at(-1)
s.done=false;assert(!recentExercises(x,now).some(a=>a.pending))
s.done=true;s.date=addDays(now,-7);assert(!recentExercises(x,now).some(a=>a.pending))
s.date=addDays(now,-6);assert(recentExercises(x,now).some(a=>a.pending))
const newer=structuredClone(s)
newer.date=now;newer.results[0].done=true;newer.results[0].rating=5
x.sessions.push(newer)
assert(!recentExercises(x,now).some(a=>a.c===4))
assert.throws(()=>checkSummary(x,w,chosen,opts))
const y=structuredClone(d)
addScheduledPlan(y,{items:[{...s.items[0],group:0}],groups:[{title:'',pause:0}]},null,'Ya programada',w.start)
assert.match(read(y).revisit[0].status,/agenda/)
assert.throws(()=>checkSummary(y,w,chosen,opts))
const preview=proposeWeek(d,next,opts)
const dates=preview.slots.filter(x=>x.chunks[4]).map(x=>x.date)
assert(dates.length)
const count=d.agenda.length
const applied=applyWeek(d,preview,dates.slice(0,1),{...opts,approved:true})
assert.equal(d.agenda.length,count+1)
assert(d.standalone.at(-1).items.some(b=>b.exerciseId===pending.id))
undoWeek(d,applied)
assert.equal(d.agenda.length,count)
assert.equal(JSON.stringify(d.sessions),JSON.stringify(JSON.parse(snapshot).sessions))
console.log('OK ventana de 7 días, sesión pendiente, repaso, nueva ejecución, duplicados, sustitución sin más minutos, cambios externos, aprobación parcial e historial')
