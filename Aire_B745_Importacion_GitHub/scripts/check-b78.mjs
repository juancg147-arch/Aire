import assert from 'node:assert/strict'
import {reviewFixture} from './b78-fixture.mjs'
import {weeklyBalance,balancePatch} from '../app/week-balance.mjs'
import {weekSettings,proposeWeek} from '../app/week.mjs'
import {reviewWeek} from '../app/week-review.mjs'
import {recentPractice} from '../app/week-advice.mjs'
import {restoreDiary} from '../app/persistence.mjs'
const now='2026-12-21',opts={now,minute:0}
const d=reviewFixture(now),w=weekSettings(d,now),original=JSON.stringify([d,w])
const a=weeklyBalance(d,w,opts),o=a.offers[0]
assert.equal(o.kind,'flag');assert.equal(o.c,4)
assert(o.after[4]>a.before[4])
const draft={...w,...balancePatch(w,o)}
assert.deepEqual(proposeWeek(d,draft,opts).goals.map(g=>g.added),o.after)
assert.equal(JSON.stringify([d,w]),original)
assert(!weeklyBalance(d,draft,opts).offers.some(x=>x.after[4]<o.after[4]))
assert.equal(weeklyBalance(d,w,{now:'2026-12-20'}).offers.length,0)
const open=structuredClone(d);open.sessions.at(-1).done=false
assert(!recentPractice(open,now,now).previousClosed)
assert(!weeklyBalance(open,w,opts).offers.length)
for(const patch of [{rating:2},{effort:8},{rating:''},{roundAttempts:[{mark:'discarded'}]},{elapsed:0,timedPlay:0,timedRest:0}]){
 const x=structuredClone(d)
 Object.assign(x.sessions.at(-1).results[1],patch)
 assert(!weeklyBalance(x,w,opts).offers.some(o=>o.c===4&&o.kind==='flag'))
}
const tired=structuredClone(d);tired.sessions.at(-1).after=8
assert(!weeklyBalance(tired,w,opts).offers.some(o=>o.kind==='flag'))
const big=structuredClone(w);big.targets[4]=20;big.budgets[0]=80
const cap=weeklyBalance(tired,big,opts).offers.find(o=>o.c===4)
assert.equal(cap.kind,'cap');assert.equal(cap.value,10)
assert.equal(balancePatch(big,cap).targets[4],10)
const latest=structuredClone(d)
latest.sessions.push({...structuredClone(d.sessions.at(-1)),date:now,after:9})
assert(!reviewWeek(latest,w,opts).tempi.some(t=>t&&t.to>t.from))
assert(!weeklyBalance(latest,w,opts).offers.some(o=>o.kind==='flag'))
assert(restoreDiary(reviewFixture(),{now:true}))
console.log('OK Comparación, prioridades, carga, fatiga, registros parciales o ausentes, borrador aislado y apertura de prueba')
