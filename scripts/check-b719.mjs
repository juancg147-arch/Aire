import assert from 'node:assert/strict'
import {reviewFixture} from './b717-fixture.mjs'
import {sessionReview} from '../app/session-review.mjs'
import {restoreDiary} from '../app/persistence.mjs'
import {startToday} from '../app/quick-study.mjs'
import {frame,freeze} from '../app/engine.mjs'
import {build} from 'esbuild'
import {createRequire} from 'node:module'
import React from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
const require=createRequire(import.meta.url)
const code=(await build({entryPoints:['app/SessionReview.tsx'],external:['react','react/*'],bundle:true,jsx:'automatic',platform:'node',format:'cjs',write:false})).outputFiles[0].text
const mod={exports:{}}
new Function('module','exports','require',code)(mod,mod.exports,require)
const {SessionReview}=mod.exports
const d=restoreDiary(reviewFixture(),{now:true}),s=d.sessions.at(-1)
const render=x=>renderToStaticMarkup(React.createElement(SessionReview,{d,s:x,record:x.done?()=>{}:undefined}))
const snapshot=JSON.stringify(d)
const html=render(s)
for(const v of ['04:00','02:00','06:00','2 de 3 intentos limpios','Ver registro del ejercicio','Para repasar','Plan original'])assert(html.includes(v),v)
assert.equal(snapshot,JSON.stringify(d))
const p=d.standalone.find(x=>x.title==='Estudio de hoy · prueba'),t=Date.now(),a=startToday(d,p.id,t)
freeze(a,frame(a,t+4000))
Object.assign(a,{before:0,after:6})
Object.assign(a.results[0],{done:true,effort:8})
const x=sessionReview(d,a)
assert.equal(x.completed,1);assert.deepEqual(x.pending,[1]);assert.equal(x.plan.done,1)
assert.match(render(a),/Esfuerzo alto/);assert.match(render(a),/Antes 0\/10/)
assert.doesNotMatch(render(a),/Ver registro del ejercicio/)
a.items[0].exerciseId='replacement'
assert.equal(sessionReview(d,a).plan.done,0)
assert.equal(sessionReview(d,a).plan.substituted,1)
a.items[1].planIndex=-1
assert.equal(sessionReview(d,a).plan.added,1)
assert.equal(sessionReview(d,a).plan.omitted,1)
a.results[0]={done:true,sets:[]};a.results[1]={sets:[]}
assert.equal(sessionReview(d,a).review.length,0)
assert.deepEqual(sessionReview(d,a).missing,[0])
assert.match(render(a),/Ejecución<\/small><b>—/)
delete a.prescription
assert.doesNotMatch(render(a),/Plan original/)
console.log('OK resumen e historial, tiempos, fatiga cero, intentos, avisos, pendientes, sin valoración, cambios de plan y registros antiguos')
