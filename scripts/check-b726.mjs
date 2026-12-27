import assert from 'node:assert/strict'
import {reviewFixture} from './b724-fixture.mjs'
import {weekDays,addScheduledPlan} from '../app/agenda.mjs'
import {item} from '../app/model.js'
import {begin} from '../app/engine.mjs'
import {weekEvidence,weekSettings,proposeWeek} from '../app/week.mjs'
import {weekOverview,repeatBudget} from '../app/week-overview.mjs'
const d=reviewFixture(),start=d.weeklyPlans.at(-1).start,dates=weekDays(start)
const w=weekSettings(d,start),e=weekEvidence(d,start)
const original=JSON.stringify([d,w,e])
assert.equal(weekOverview(w,e).free,135)
assert.equal(weekOverview(w,e).pending,70)
assert.deepEqual(repeatBudget(w,e.days,0),{indices:[1,3,4,5],budgets:[30,30,10,30,30,30,0]})
for(const guard of [{label:{target:10}},{locked:'En curso'},{locked:'Día pasado'},{events:[{}]},{existing:1},{actual:30},{missing:1},{hasSession:true}]){
 const days=structuredClone(e.days)
 Object.assign(days[1],guard)
 assert(!repeatBudget(w,days,0).indices.includes(1))
}
for(const v of [0,-5,2.1,1441,'']){
 const alt=structuredClone(w);alt.budgets[0]=v
 assert.equal(repeatBudget(alt,e.days,0).indices.length,0)
 assert(!repeatBudget(alt,e.days,1).indices.includes(0))
 if(v!==0)assert.equal(weekOverview(alt,e),null)
}
assert.equal(JSON.stringify([d,w,e]),original)
console.log('OK Repetir minutos protege jornadas especiales, estudio, citas, ceros y entradas inválidas.')
const {p}=addScheduledPlan(d,{items:[{...item(4,0,10),group:0}],groups:[{title:'',pause:0}]},null,'Ya prevista',start,'10:00')
for(const [time,free] of [['',20],['09:55',5],['10:01',0],['10:10',20],['23:59',1],['06:00',0]]){
 w.times[0]=time
 const view=weekOverview(w,weekEvidence(d,start,start),start,420)
 const preview=proposeWeek(d,w,{now:start,minute:420})
 assert.equal(view.pending,60)
 assert.equal(view.room[0],free)
 assert.deepEqual(view.room,preview.slots.map(s=>s.available))
 assert.equal(view.free,105+free)
}
console.log('OK El hueco coincide con el reparto en seis casos de horario y ocupación.')
const s=begin(null,p,undefined,d.agenda.at(-1));d.sessions.push(s);s.date=dates[1]
assert.equal(weekOverview(w,weekEvidence(d,start)).room[1],0)
s.done=true;Object.assign(s.results[0],{done:true,timedPlay:90,timedRest:30,elapsed:120})
s.clockStats.blockRest=60
const logged=weekOverview(w,weekEvidence(d,start))
assert.equal(logged.room[1],22);assert.equal(logged.pending,68)
console.log('OK Ejecución y pausas se descuentan en su apartado, sin duplicar la planificación.')
