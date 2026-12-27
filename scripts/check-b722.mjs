import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {reviewFixture} from './b722-fixture.mjs'
import {measurements,measurementError} from '../app/result-data.mjs'
import {sessionReview} from '../app/session-review.mjs'
import {recentExercises} from '../app/weekly-revisit.mjs'
import {weeklySummary} from '../app/weekly-summary.mjs'
import {recommendLoad} from '../app/load-trend.mjs'
import {invalid,strongTake} from '../app/engine.mjs'
import {resultError,saveResult} from '../app/quick-result.mjs'
import {projection,filterDefaults,metricEvidence} from '../app/evolution.mjs'
import {qualityGroups,metrics} from '../app/goal-quality.mjs'
import {correctResult} from '../app/identity.mjs'
import {restoreDiary} from '../app/persistence.mjs'
const now='2026-12-26',opts={now,minute:0}
const d=restoreDiary(reviewFixture(now),{now:true}),w=d.weeklyPlans.at(-1)
const s=d.sessions.find(x=>x.title==='Articulación · seguimiento'),b=s.items[0],r=s.results[0]
const load=()=>recommendLoad(d,w,6,opts).to
const rows=()=>projection(d,filterDefaults(),now).rows.filter(x=>x.session===s)
const original=structuredClone(r),plan=structuredClone(s.prescription)
assert.equal(load(),9)
const summary=weeklySummary(d,w,[],opts).rows.find(x=>x.c===6)
assert(summary.options.some(x=>x.title.includes('Descarga · 10 → 9 min')))
const why=sessionReview(d,s).review[0].why
assert.match(why,/Esfuerzo alto/)
assert.equal(recentExercises(d,now).find(x=>x.c===6).why,why)
const group=qualityGroups(rows())[0]
assert.equal(group.bpm,60)
assert.match(group.stats[0].text,/1\/3 limpios/)
assert.match(group.rows[0].display,/máximo en series/)
assert.equal(metricEvidence(rows(),'effort')[0].value,9)
assert.deepEqual(r,original)
Object.assign(r,r.sets[0],{sets:[]})
assert.equal(load(),9)
assert.deepEqual(metrics(rows()),group.stats)
Object.assign(r,original)
console.log('OK B7.22 A1 · ejercicio y series producen 9 min, mismo resumen numérico, origen y repaso coherentes')
const complete={attempt:3,ok:3,bpm:60,effort:3}
const good={...r,sets:[{...complete,ok:1,attempt:1},{...complete,attempt:2,ok:2}]}
assert(strongTake(good))
assert.deepEqual(measurements(good).values,complete)
assert.match(metrics([{r:{...good,...complete}}])[0].text,/^3\/3 limpios/)
assert.equal(measurements({sets:[{effort:'0'}]}).values.effort,0)
assert.equal(measurements({sets:[]}).peak,null)
assert.equal(measurements({sets:[{attempt:3,ok:0}]}).values.ok,0)
assert.equal(measurements({...r,effort:2}).values.effort,2)
assert(!strongTake({...r,...complete}))
for(const sets of [[{attempt:3}],[complete,{effort:4}],[complete,{...complete,bpm:64}]]){
 const test={...r,sets}
 assert(!strongTake(test));assert(measurements(test).warnings.length)
 assert.equal(measurements(test).values.bpm||null,null)
}
for(const patch of [{...complete,sets:r.sets},{...good,attempt:4,ok:4},{...good,sets:[complete,{...complete,bpm:64}]},{...good,sets:[complete,{effort:4}]}]){
 const copy=structuredClone(r)
 Object.assign(r,patch)
 assert(load()<=10)
 Object.assign(r,copy)
}
console.log('OK B7.22 · sin duplicados, cero, discrepancias, datos incompletos, varios tempos y esfuerzo máximo')
for(const x of [{attempt:3.5},{ok:1.5,attempt:3},{ok:4,attempt:3},{attempt:-2},{effort:11},{bpm:0}]){
 for(const draft of [{...r,...x},{...r,sets:[complete,x]}]){
  const error=measurementError(draft)
  assert(error)
  assert.equal(resultError(b,draft),error);assert.equal(invalid(b,draft,true),error)
  assert.throws(()=>correctResult(s,0,draft))
  const active=structuredClone(s);active.done=false
  assert.throws(()=>saveResult(active,0,draft),e=>e.message===error)
  assert.deepEqual(active.results[0],original)
 }
}
assert.deepEqual(s.results[0],original)
correctResult(s,0,good)
assert.equal(load(),11)
assert.deepEqual(s.prescription,plan)
const restored=restoreDiary(structuredClone(d),{now:true}).sessions.find(x=>x.sessionId===s.sessionId)
assert.deepEqual(restored.corrections.at(-1).previousResult,original)
assert.deepEqual(restored.results[0].sets,good.sets)
assert.equal(restored.results[0].attempt,'')
console.log('OK B7.22 A5 · rechazo antes de guardar, corrección, recálculo a 11 min y recuperación del valor anterior')
const code=(await build({entryPoints:['app/ResultSeries.tsx'],bundle:true,jsx:'automatic',platform:'node',format:'cjs',write:false,define:{'process.env.NODE_ENV':'"production"'}})).outputFiles[0].text
const mod={exports:{}}
new Function('module','exports',code)(mod,mod.exports)
const draft=structuredClone(original)
let edits=0
const render=()=>mod.exports.ResultSeries({r:draft,fields:(z,k)=>k,update:()=>edits++})
const walk=x=>Array.isArray(x)?x.flatMap(walk):x?.props?[x,...walk(x.props.children)]:[]
const buttons=()=>walk(render()).filter(x=>x.type==='button')
assert(walk(render()).some(x=>x.props.children==='Esfuerzo alto en una serie'))
buttons().at(-1).props.onClick();assert.equal(draft.sets.length,2)
buttons()[1].props.onClick();assert.deepEqual(draft,original);assert.equal(edits,2)
console.log('OK B7.22 · editor compartido, aviso visible, alta y retirada de series en borrador')
