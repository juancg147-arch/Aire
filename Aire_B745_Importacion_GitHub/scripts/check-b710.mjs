import assert from 'node:assert/strict'
import {reviewFixture} from './b710-fixture.mjs'
import {recommendLoad,cycleLoad} from '../app/load-trend.mjs'
import {restoreDiary} from '../app/persistence.mjs'
const d=reviewFixture(),w=d.weeklyPlans.at(-1),snapshot=JSON.stringify(d)
restoreDiary(structuredClone(d),{now:true})
const r=recommendLoad(d,w,6)
assert.equal(r.kind,'Progresión');assert.equal(r.to,11);assert.equal(r.weeks.length,4)
assert.equal(r.after-r.before,1)
assert.equal(JSON.stringify(d),snapshot)
const x=structuredClone(d)
x.cycles[0].durationWeeks=2
const a=cycleLoad(x,x.cycles[0]),b=cycleLoad(x,x.cycles[1])
assert.equal(a.sessions,4);assert.equal(b.sessions,2);assert.equal(a.recordedPerWeek,6);assert.equal(b.recordedPerWeek,10)
assert.equal(a.play,480)
const last=x.sessions.find(s=>s.title.startsWith('Articulación · muestra'))
last.after=9
assert.equal(recommendLoad(x,w,6).kind,'Descarga')
assert.equal(recommendLoad(x,w,6).to,9)
last.after=2;last.partial=true
assert.equal(recommendLoad(x,w,6).kind,'Mantener')
last.partial=false;last.done=false
assert.equal(recommendLoad(x,w,6).kind,'Mantener')
assert.equal(recommendLoad(d,{...w,budgets:w.budgets.map(()=>0)},6).kind,'Mantener')
assert.equal(recommendLoad(d,{...w,targets:w.targets.map((t,i)=>i===6?11:t)},6).kind,'Mantener')
assert.throws(()=>recommendLoad(d,w,6,{step:0}))
console.log('OK cuatro semanas, progresión, descarga, mantenimiento, sesiones abiertas y parciales, disponibilidad, ciclos de duración distinta y restauración')
