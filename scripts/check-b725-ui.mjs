import {build} from 'esbuild'
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
import {reviewFixture} from './b724-fixture.mjs'
import {today} from '../app/model.js'
import {startToday,resumeClock} from '../app/quick-study.mjs'
import {freeze,frame} from '../app/engine.mjs'
import {restoreDiary} from '../app/persistence.mjs'
import {occurrenceFor} from '../app/agenda.mjs'
const require=createRequire(import.meta.url)
const contents="export {Home} from './app/Home'; export {Study} from './app/Study';export {ReviewNextWeek} from './app/WeekPlanner'"
const code=(await build({stdin:{contents,resolveDir:process.cwd()},external:['react','react/*'],bundle:true,jsx:'automatic',platform:'node',format:'cjs',write:false})).outputFiles[0].text
const mod={exports:{}}
let cursor=0,cache=[]
const useState=initial=>{
 const k=cursor++,store=cache
 if(!(k in store))store[k]=typeof initial==='function'?initial():initial
 return [store[k],v=>store[k]=typeof v==='function'?v(store[k]):v]
}
const hooks={...require('react'),useState,useRef:init=>{const k=cursor++;return cache[k]??={current:init}},useMemo:fn=>fn(),useEffect:()=>{}}
new Function('module','exports','require',code)(mod,mod.exports,k=>k==='react'?hooks:require(k))
const walk=x=>Array.isArray(x)?x.flatMap(walk):x?.props?[x,...walk(x.props.children)]:[]
const text=x=>Array.isArray(x)?x.map(text).join(''):x?.props?text(x.props.children):typeof x==='boolean'?'':String(x??'')
const harness=(component,props)=>{
 const states=[]
 const nodes=()=>{cursor=0;cache=states;return walk(component(props))}
 const child=name=>{
  const node=nodes().find(x=>x.type.name===name)
  assert(node,name);return harness(node.type,node.props)
 }
 const click=label=>{
  const el=nodes().find(x=>x.type==='button'&&(text(x)===label||x.props['aria-label']===label))
  assert(el&&!el.props.disabled,label);el.props.onClick()
 }
 return {nodes,child,click}
}
globalThis.window={scrollTo(){}}
globalThis.alert=msg=>{throw Error(msg)}
const {Home,Study,ReviewNextWeek}=mod.exports
const d=reviewFixture(),p=d.standalone.find(x=>x.title==='Estudio de hoy · prueba'),n=d.sessions.length
let started,closed,opened
const start=pid=>{opened=pid}
const home=()=>harness(Home,{d,day:today(),update(){},start,startNow:pid=>started=startToday(d,pid),resumeNow:id=>resumeClock(d,id)}).child('Appointment')
home().click('Empezar ahora')
freeze(started,frame(started,started.timer.at+4100))
home().click('Abrir en pausa');assert.equal(opened,p.id);assert(!started.timer.at)
home().click('Reanudar reloj');assert(started.timer.at);assert.equal(d.sessions.length,n+1)
const mount=()=>harness(Study,{d,p,c:null,occurrence:occurrenceFor(d,p.id),fields:()=>null,update(){},onLeave(){},onFinished:s=>closed=s})
let study=mount()
study.click('Terminar ejercicio')
study.child('ResultPanel').click('Completar e iniciar el siguiente')
assert.equal(started.focus,1);assert(started.timer.at)
study.click('Terminar ejercicio')
const result=study.child('ResultPanel')
assert(!result.nodes().some(x=>text(x)==='Completar e iniciar el siguiente'))
result.click('Confirmar 60 BPM y 3/3 limpios')
assert.equal(started.results[1].ok,undefined)
result.click('60 BPM y 3/3 limpios')
result.click('Confirmar 60 BPM y 3/3 limpios')
result.click('3 de 5 · Completo con fallos')
result.click('Completar ejercicio')
assert.equal(started.results[1].ok,3);assert.equal(+started.results[1].bpm,60)
assert(!started.timer.at&&!started.done)
study.click('Guardar y reanudar más tarde')
home().click('Revisar cierre')
study=mount();study.click('Finalizar y ver registro')
assert.equal(closed,started);assert(closed.done&&!closed.partial)
console.log('OK controles simulados de Inicio y Estudio, borrador, desmarcar, avance, reabrir cierre y confirmar')
const hero=home().nodes()
assert(hero.some(x=>x.type.name==='ReviewNextWeek'&&x.props.session===closed))
const restored=restoreDiary(JSON.parse(JSON.stringify(d)),{now:true})
const saved=restored.sessions.find(x=>x.sessionId===closed.sessionId),snapshot=JSON.stringify(restored)
const quick=harness(ReviewNextWeek,{d:restored,session:saved,update(){}}).child('WeeklyPlanner')
quick.click('Revisar próxima semana')
const editor=quick.child('WeekEditor')
const review=editor.child('WeeklySummary')
const first=review.nodes().find(x=>x.type==='details'&&x.props.open)
assert(first);assert.match(text(first),/Valoración de 3\/5/)
assert.match(text(first),/Flexibilidad/)
assert.equal(JSON.stringify(restored),snapshot)
review.click('Volver sin aplicar')
assert(editor.nodes().some(x=>text(x)==='Ver reparto semanal'))
assert.equal(JSON.stringify(restored),snapshot)
console.log('OK historial restaurado, propuesta desplegada para la sesión correcta y cancelación sin cambios')
