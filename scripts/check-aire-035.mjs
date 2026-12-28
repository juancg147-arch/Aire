// AIRE-035 · El entrenador distingue dato medido, declarado, deducido o ausente. Datos ficticios.
import assert from 'node:assert/strict'
import {reviewFixture} from './b743-fixture.mjs'
import {exerciseFacts,defaultRules} from '../app/trainer.mjs'
import {today} from '../app/model.js'

const d=reviewFixture(),s=d.sessions.find(x=>x.done),b=s.items[0]
const seen=(r,keep=false)=>{
 s.results[0]=r;const before=JSON.stringify(d)
 const x=exerciseFacts(d,b,today()).observations.find(o=>o.ref.index===0&&o.date===s.date)
 assert.equal(JSON.stringify(d),before,'solo lee');return keep?x:x.provenance
}
const measured=seen({done:true,elapsed:300,timedPlay:200,timedRest:100,min:'5',autoMin:true,play:'200',autoPlay:true,rest:'100',autoRestValue:true})
assert.deepEqual([measured.time,measured.play,measured.rest,measured.tempo.single,measured.rating],['medido','medido','medido','ausente','ausente'])
const typed=seen({done:true,min:'5',play:'200',bpm:'72',rating:'4',effort:'0',sets:[]})
assert.deepEqual([typed.time,typed.play,typed.rest,typed.tempo.single,typed.rating,typed.effort],['declarado','declarado','ausente','declarado','declarado','declarado'])
const derived=seen({done:true,sets:[{bpm:'80',effort:'3'},{bpm:'80',effort:'4'}]})
assert.deepEqual([derived.time,derived.tempo.single,derived.effort],['ausente','series','series'])
assert.equal(defaultRules.length,0)
console.log('OK Cada dato conserva su procedencia y lo ausente no se rellena.')

// Revisión de #84: varios tempos no son un tempo ausente, y el satisfactorio tiene su propia fuente.
const tempo=r=>{const x=seen({done:true,...r},true);assert.deepEqual(x.provenance.tempo.worked.map(w=>w.bpm),x.tempo.worked);return x.provenance.tempo}
assert.deepEqual(tempo({sets:[{bpm:'96'},{bpm:'112'}]}),{single:'no-comparable',good:'ausente',worked:[{bpm:96,declared:false,steps:[1]},{bpm:112,declared:false,steps:[2]}]})
assert.deepEqual(tempo({goodBpm:'96'}),{single:'ausente',good:'declarado',worked:[]})
assert.deepEqual(tempo({bpm:'96',sets:[{bpm:'96',outcome:'yes'},{bpm:'112',outcome:'no'}]}),{single:'no-comparable',good:'series',worked:[{bpm:96,declared:true,steps:[1]},{bpm:112,declared:false,steps:[2]}]})
assert.equal(tempo({bpm:'96',rating:'4'}).good,'deducido');assert.equal(tempo({}).single,'ausente')
console.log('OK Cada tempo trabajado indica dónde se anotó; el satisfactorio y el único se explican aparte.')

// Los tiempos coinciden con `times`: un cero del reloj es un dato y un hueco sigue ausente.
const time=r=>{const {provenance:p,times:t}=seen({done:true,...r},true);assert.equal(p.time!=='ausente',t.measured);for(const k of ['play','off','rest','other'])if(p[k]==='ausente')assert.equal(t[k],0,k);return [p.time,p.play,p.off,p.rest,p.other]}
const all=['medido','medido','ausente','medido','medido']
assert.deepEqual(time({elapsed:300,timedPlay:300,timedRest:0,timedOther:0}),all);assert.deepEqual(time({elapsed:300,timedPlay:0,timedRest:300,timedOther:0}),all)
assert.deepEqual(time({elapsed:0,timedPlay:0,timedRest:0,timedOther:0}),Array(5).fill('ausente'),'los ceros iniciales no son un dato')
assert.equal(time({min:'0'})[0],'declarado');assert.equal(time({play:'200',timedRest:50})[0],'mixto');assert.equal(time({min:'1',elapsed:300,timedPlay:300,timedRest:0,timedOther:0})[0],'medido','el total procede de lo que suma más')
const item=s.items[0];s.items[0]={...b,practice:'sing'};b.practice='sing'
assert.deepEqual(time({elapsed:60,timedPlay:60,timedRest:0,timedOther:0}),['medido','ausente','medido','medido','medido'],'sin instrumento no cuenta como tocar');s.items[0]=item
console.log('OK La procedencia de los tiempos coincide con los tiempos, también en cero y sin instrumento.')
