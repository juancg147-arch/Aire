// AIRE-035 · El entrenador distingue dato medido, declarado, deducido o ausente. Datos ficticios.
import assert from 'node:assert/strict'
import {reviewFixture} from './b743-fixture.mjs'
import {exerciseFacts,defaultRules} from '../app/trainer.mjs'
import {today} from '../app/model.js'

const d=reviewFixture(),s=d.sessions.find(x=>x.done),b=s.items[0]
const seen=r=>{
 s.results[0]=r;const before=JSON.stringify(d)
 const x=exerciseFacts(d,b,today()).observations.find(o=>o.ref.index===0&&o.date===s.date)
 assert.equal(JSON.stringify(d),before,'solo lee');return x.provenance
}
const measured=seen({done:true,elapsed:300,timedPlay:200,timedRest:100,min:'5',autoMin:true,play:'200',autoPlay:true,rest:'100',autoRestValue:true})
assert.deepEqual([measured.time,measured.play,measured.rest,measured.tempo,measured.rating],['medido','medido','medido','ausente','ausente'])
const typed=seen({done:true,min:'5',play:'200',bpm:'72',rating:'4',effort:'0',sets:[]})
assert.deepEqual([typed.time,typed.play,typed.rest,typed.tempo,typed.rating,typed.effort],['declarado','declarado','ausente','declarado','declarado','declarado'])
const derived=seen({done:true,sets:[{bpm:'80',effort:'3'},{bpm:'80',effort:'4'}]})
assert.deepEqual([derived.time,derived.tempo,derived.effort],['ausente','series','series'])
assert.equal(defaultRules.length,0)
console.log('OK Cada dato conserva su procedencia y lo ausente no se rellena.')
