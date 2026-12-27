import assert from 'node:assert/strict'
import {reviewFixture} from './b717-fixture.mjs'
import {today} from '../app/model.js'
import {restoreDiary} from '../app/persistence.mjs'
import {projection,filterDefaults} from '../app/evolution.mjs'
import {qualityGroups} from '../app/goal-quality.mjs'
import {recommendLoad} from '../app/load-trend.mjs'
import {saveResult} from '../app/quick-result.mjs'
import {startToday} from '../app/quick-study.mjs'
import {frame,freeze} from '../app/engine.mjs'
import {build} from 'esbuild'
import {createRequire} from 'node:module'
const require=createRequire(import.meta.url)
const code=(await build({entryPoints:['app/Study.tsx'],external:['react','react/*'],bundle:true,format:'cjs',platform:'node',jsx:'automatic',write:false})).outputFiles[0].text
const mod={exports:{}}
let cursor=0,cache=[]
const useState=initial=>{
 const k=cursor++
 if(!(k in cache))cache[k]=typeof initial==='function'?initial():initial
 return [cache[k],v=>cache[k]=v]
}
new Function('module','exports','require',code)(mod,mod.exports,k=>k==='react'?{...require(k),useState}:require(k))
const {ResultPanel}=mod.exports
const d=restoreDiary(reviewFixture(),{now:true}),p=d.standalone.find(x=>x.title==='Estudio de hoy · prueba')
const t=Date.now(),s=startToday(d,p.id,t),initial=s.results[0]
assert.throws(()=>saveResult(s,0,initial))
freeze(s,frame(s,t+8000))
const start=JSON.stringify(s)
let saved=null
const walk=x=>Array.isArray(x)?x.flatMap(walk):x?.props?[x,...walk(x.props.children)]:[]
const render=()=>{cursor=0;return walk(ResultPanel({s,index:s.focus,fields:()=>null,close(){},save:v=>saved=v}))}
const click=predicate=>{const el=render().find(x=>x.type==='button'&&predicate(x.props));assert(el);el.props.onClick()}
const rate=n=>click(x=>x['aria-label']?.startsWith(n+' de 5'))
rate(4);rate(4)
assert.equal(cache[0].rating,'')
rate(5)
assert.equal(JSON.stringify(s),start)
const signature=JSON.stringify([initial.q,initial.noteRoute,initial.timedPlay])
click(x=>x.children==='Guardar sin avanzar')
assert.equal(saved,false);assert.equal(initial.rating,5);assert(!initial.done)
assert.equal(signature,JSON.stringify([initial.q,initial.noteRoute,initial.timedPlay]))
s.focus=1;cache=[]
rate(4)
assert.equal(s.results[1].rating,undefined)
click(x=>JSON.stringify(x.children)?.includes('Confirmar tempo'))
click(x=>JSON.stringify(x.children)?.includes('intentos limpios'))
click(x=>JSON.stringify(x.children)?.includes('Completar ejercicio'))
assert.equal(saved,true)
assert.equal(+s.results[1].bpm,60)
assert.equal(s.results[1].ok,3)
const r=s.results[1],before=JSON.stringify(r)
assert.throws(()=>saveResult(s,1,{...r,ok:4}))
assert.throws(()=>saveResult(s,1,{...r,attempt:3.5}))
assert.throws(()=>saveResult(s,1,{...r,rating:6}))
assert.equal(JSON.stringify(r),before)
assert.throws(()=>saveResult(s,0,initial))
const diary=reviewFixture(),session=diary.sessions.at(-1),w=diary.weeklyPlans.at(-1)
session.done=false
const draft={...session.results[0],rating:5,quality:4,control:4,attempt:3,ok:3,effort:4}
saveResult(session,0,draft)
session.done=true
const restored=restoreDiary(diary,{now:true})
const row=projection(restored,filterDefaults(),today()).rows.find(x=>x.b.c===6)
assert.equal(row.r.rating,5)
assert.equal(qualityGroups([row])[0].stats[0].text,'3/3 limpios (100 %)')
assert.equal(recommendLoad(restored,w,6).to,11)
session.done=false;saveResult(session,0,{...draft,effort:8});session.done=true
assert.equal(recommendLoad(diary,w,6).to,9)
console.log('OK borrador, puntuación, guardado sin avance, tempo, intentos, validación, conservación de tiempos y notas, historial y recomendaciones')
