import assert from 'node:assert/strict'
import {reviewFixture} from './b713-fixture.mjs'
import {reviewWeek} from '../app/week-review.mjs'
import {goalProposal} from '../app/personal-goal.mjs'
import {recommendLoad} from '../app/load-trend.mjs'
import {weekDays} from '../app/agenda.mjs'
const now='2026-12-26',d=reviewFixture(now),w=d.weeklyPlans.at(-1),opts={now,minute:0}
const evaluate=(data,plan=w)=>recommendLoad(data,plan,6,opts)
const proposal=data=>goalProposal(data,w,data.goals[0],opts)
const snapshot=JSON.stringify(d)
const r=proposal(d)
assert.equal(r.label,'Consolidación')
assert.equal(r.to,10)
assert.match(r.reason,/2\/3 limpios/)
assert.deepEqual(r.quality.weeks.map(x=>x.ready),[true,true])
assert.equal(JSON.stringify(d),snapshot)
const change=(edit)=>{
 const x=structuredClone(d)
 Object.assign(x.sessions.at(-1).results[0],{ok:3,rating:5,control:4})
 edit(x,x.sessions.at(-1).results[0])
 return x
}
const strong=change(()=>{})
assert.equal(evaluate(strong).to,11)
assert.equal(proposal(strong).to,11)
for(const patch of [{effort:8},{quality:2},{control:1},{roundAttempts:[{mark:'discarded'}]}]){
 const x=change((d,r)=>Object.assign(r,patch))
 assert.equal(proposal(x).to,9)
 assert.equal(evaluate(x).kind,'Descarga')
}
for(const patch of [{effort:6},{ok:2},{rating:null},{rating:0},{attempt:0,ok:4},{bpm:''},{done:false},{control:3},{quality:9}]){
 const x=change((d,r)=>Object.assign(r,patch))
 assert.equal(evaluate(x).kind,'Mantener',JSON.stringify(patch))
}
for(const edit of [s=>s.items[0].exerciseId='otro',s=>s.results[0].reg='otro',s=>s.results[0].bpm=72,s=>s.results[0].sub='otro',s=>s.date='2026-12-18']){
 const x=change(d=>edit(d.sessions.find(s=>s.title==='Articulación · muestra 1')))
 assert.equal(evaluate(x).kind,'Mantener')
}
const current=strong.weeklyPlans.find(x=>x.start===weekDays(now)[0])
const check=(data,plan=current)=>reviewWeek(data,plan,opts)
assert.equal(check(strong).tempi[6].to,64)
assert.equal(check(d).tempi[6].to,60)
assert.equal(check(d).technical[6],null)
const raised=structuredClone(current);raised.targets[6]=11
assert.equal(check(strong,raised).tempi[6].to,60)
assert.equal(check(strong,raised).technical[6],null)
const changed=change(d=>d.sessions.find(s=>s.title==='Articulación · muestra 1').results[0].quality=0)
assert.equal(check(changed).tempi[6].to,60)
assert.equal(check(changed).technical[6],null)
console.log('OK ejercicio, tempo, registro, días distintos, precisión, alertas, datos ausentes, subida, consolidación y descarga sin escritura')
