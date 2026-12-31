import assert from 'node:assert/strict'
import {reviewFixture} from './b717-fixture.mjs'
import {today} from '../app/model.js'
import {startToday} from '../app/quick-study.mjs'
import {restoreDiary} from '../app/persistence.mjs'
import {frame,freeze,startClock} from '../app/engine.mjs'
import {occurrenceFor,addDays} from '../app/agenda.mjs'
import {build} from 'esbuild'
import {createRequire} from 'node:module'
import React from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
const require=createRequire(import.meta.url)
const code=(await build({stdin:{contents:"export {Home} from './app/Home'; export {Study} from './app/Study'",resolveDir:process.cwd()},external:['react','react/*'],bundle:true,jsx:'automatic',platform:'node',format:'cjs',write:false})).outputFiles[0].text
const mod={exports:{}}
new Function('module','exports','require',code)(mod,mod.exports,require)
const {Home,Study}=mod.exports
const d=restoreDiary(reviewFixture(),{now:true}),p=d.standalone.find(x=>x.title==='Estudio de hoy · prueba'),o=occurrenceFor(d,p.id)
const home=(day=today())=>renderToStaticMarkup(React.createElement(Home,{d,day,startNow:()=>{}}))
const study=()=>renderToStaticMarkup(React.createElement(Study,{d,p,c:null,occurrence:o,fields:()=>null,desc:()=>'',update:()=>{}}))
const n=d.sessions.length
assert.match(home(),/Empezar ahora/)
assert.match(home(),/Qué vas a tocar/)
assert.equal((home().match(/class="num202"/g)||[]).length,p.items.length)
assert.doesNotMatch(home(addDays(today(),1)),/Empezar ahora/)
assert.match(study(),/Antes de tocar/)
assert.equal(d.sessions.length,n)
const plan=JSON.stringify(p),t=Date.now(),s=startToday(d,p.id,t)
assert.equal(s.oid,o.id);assert.equal(s.timer.at,t);assert.equal(s.focus,0)
assert.equal(s.results[0].q.countdownLeft,3)
assert.equal(startToday(d,p.id),s)
assert.equal(d.sessions.length,n+1)
assert.match(home(),/Continuar estudio/)
assert.doesNotMatch(home(),/Empezar ahora/)
assert.match(study(),/Pausar/)
freeze(s,frame(s,t+5000))
assert.match(home(),/En pausa/)
assert.equal(startToday(d,p.id),s)
assert(!s.timer.at)
const saved=restoreDiary(JSON.parse(JSON.stringify(d)),{now:true})
assert.equal(saved.sessions.at(-1).sessionId,s.sessionId)
assert.equal(startClock(s,t+6000),true)
freeze(s,frame(s,t+7000))
s.done=true
assert.throws(()=>startToday(d,p.id))
assert.equal(JSON.stringify(p),plan)
for(const field of ['date','empty']){
 const a=reviewFixture(),plan=a.standalone.find(x=>x.title===p.title)
 if(field==='date')occurrenceFor(a,plan.id).date=addDays(today(),1)
 else plan.items=[]
 assert.throws(()=>startToday(a,plan.id))
 assert.equal(a.sessions.length,n)
}
console.log('OK renderizado de Inicio y Estudio, cuenta atrás, inicio único, pausa, conservación, reanudación, rechazo de fechas distintas, sesiones vacías y cerradas')
