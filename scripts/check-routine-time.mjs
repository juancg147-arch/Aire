import assert from 'node:assert/strict'
import {routineFixture} from './b729-fixture.mjs'
import {routineBalance,routineContext,orderedRoutine,proposeRoutine,reviewRoutine,saveRoutineDraft} from '../app/routine-draft.mjs'
import {currentDiary,restoreDiary} from '../app/persistence.mjs'

const now='2026-12-26',d=routineFixture(now),ctx=routineContext(d,now,now)
const draft=orderedRoutine(proposeRoutine(ctx,15)),before=structuredClone(draft)
for(const n of [180,181,210,1440]){
 const proposal=proposeRoutine(ctx,n)
 assert(reviewRoutine(ctx,proposal,n,'Prueba').minutes<=n)
 const b=routineBalance(ctx,draft,n)
 assert.equal(b.minutes,15)
 assert.equal(b.free,n-15)
 assert.deepEqual(draft,before)
}
for(const bad of [0,-1,'',1.25,1441,NaN,Infinity,'210']){
 assert.throws(()=>proposeRoutine(ctx,bad),/1440/)
 assert.throws(()=>reviewRoutine(ctx,draft,bad,'Prueba'),/1440/)
 assert.equal(routineBalance(ctx,draft,bad),null)
}
assert.equal(routineBalance(ctx,{slots:[]},210).free,210)
assert.equal(routineBalance(ctx,{slots:[{min:''}]},210),null)
const withPauses={block:10,pause:5}
assert.deepEqual(routineBalance(withPauses,{slots:[{min:8},{min:5}]},15),{work:13,groups:2,minutes:18,free:-3})
// Synthetic load test only. Appending many existing rows must not merge their identities.
const enough={slots:[]}
for(let key=0;routineBalance(ctx,enough,210).minutes<=180;key++){
 assert(key<100)
 enough.slots.push({...draft.slots[0],key})
}
const b=routineBalance(ctx,enough,210)
assert(b.free>=0)
assert.throws(()=>reviewRoutine(ctx,enough,180,'Prueba'),/Sobran/)
assert.equal(reviewRoutine(ctx,enough,210,'Prueba').minutes,b.minutes)
const size=d.templates.length
const saved=saveRoutineDraft(d,ctx,enough,210,'Prueba extensa',{approved:true,now})
assert.equal(d.templates.length,size+1)
assert.equal(saved.items.length,enough.slots.length)
assert(currentDiary(restoreDiary(JSON.parse(JSON.stringify(d)))))
console.log('OK Rutina · disponibilidad, exceso, pausas, conservación y guardado de más de 180 min.')
