import assert from 'node:assert/strict'
import {reviewFixture} from './b79-fixture.mjs'
import {proposeWeek,applyWeek,undoWeek} from '../app/week.mjs'
import {distribution} from '../app/week-spacing.mjs'
import {addDays,addScheduledPlan,setDayLabel} from '../app/agenda.mjs'
import {restoreDiary} from '../app/persistence.mjs'
import {today,item} from '../app/model.js'
const d=reviewFixture(),w=d.weeklyPlans.at(-1),start=w.start
restoreDiary(d,{now:true})
const prev=addDays(start,-1),next=addDays(start,7)
const add=date=>addScheduledPlan(d,{title:'Técnica',items:[{...item(8),group:0,min:5}],groups:[{title:'',pause:0}]},null,'Agudo',date)
add(prev);add(next)
setDayLabel(d,addDays(start,6),'','')
w.budgets[6]=20
const opts={spacing:[8,4,1,6]},before=JSON.stringify(d),a=proposeWeek(d,w,opts)
assert.equal(JSON.stringify(d),before)
for(const c of opts.spacing){
 const chunks=a.slots.map(s=>s.chunks[c])
 assert.equal(chunks[2],0)
 assert(!chunks.some((n,i)=>n&&chunks[i+1]))
}
assert.equal(a.slots[0].chunks[8],0);assert.equal(a.slots[6].chunks[8],0)
const dates=a.slots.filter(s=>s.plan).map(s=>s.date)
assert(dates.length)
assert(distribution(a,[]).every(r=>!r.added))
assert(a.slots.every(s=>s.minutes<=s.available))
assert.throws(()=>applyWeek(d,a,dates))
const receipt=applyWeek(d,a,dates.slice(0,1),{approved:true})
assert.equal(receipt.added.length,1);undoWeek(d,receipt)
const b=proposeWeek(d,w,opts)
add(addDays(start,4))
assert.throws(()=>applyWeek(d,b,dates,{approved:true}),/cambió/)
const z=proposeWeek(d,w,opts)
assert(z.slots.slice(3,6).every(s=>!s.chunks[8]))
assert.throws(()=>proposeWeek(d,w,{spacing:[30]}))
console.log('OK límites entre semanas, recuperación, agenda, cobertura, selección parcial, aprobación, deshacer y rechazo de datos obsoletos')
