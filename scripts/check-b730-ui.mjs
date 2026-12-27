import {build} from 'esbuild'
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
import {reviewFixture} from './b729-fixture.mjs'
import {readFileSync} from 'node:fs'
import {prepare} from '../app/identity.mjs'
const today=()=>'2026-12-26'
import {startToday,resumeClock} from '../app/quick-study.mjs'
import {freeze,frame} from '../app/engine.mjs'
import {restoreDiary} from '../app/persistence.mjs'
import {occurrenceFor} from '../app/agenda.mjs'
const require=createRequire(import.meta.url)
const contents="export {Home} from './app/Home'; export {Study} from './app/Study';export {ReviewNextWeek} from './app/WeekPlanner'"
const code=(await build({stdin:{contents,resolveDir:process.cwd()},plugins:[{name:'date',setup(ctx){ctx.onLoad({filter:/\/app\/model\.js$/},args=>({contents:readFileSync(args.path,'utf8').replace(/export function today\(\)\{[^\n]+/,"export function today(){return '2026-12-26'}")}))}}],external:['react','react/*'],bundle:true,jsx:'automatic',platform:'node',format:'cjs',write:false})).outputFiles[0].text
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

const {Home}=mod.exports
for(const flag of [false,true]){
 const d=reviewFixture(today(),flag),initial=structuredClone(d)
 let writes=0,calendar=null
 const props={d,day:today(),update(){prepare(d);writes++},setDay:x=>{props.day=x},planDay:x=>{calendar=x},startNow(){}}
 const home=harness(Home,props)
 const locate=()=>home.nodes().find(x=>x.type.name==='HomeAdapt')
 const entry=locate()
 assert(entry)
 const controls={...entry.props}
 const box=harness(entry.type,controls)
 const refresh=()=>Object.assign(controls,locate().props)
 const open=()=>{
  const btn=box.nodes().find(n=>n.props.className==='suggest730')
  assert(btn&&!btn.props.disabled)
  btn.props.onClick()
  return box.child('WeekAdapt')
 }
 const cancel=open()
 cancel.click('Volver sin aplicar')
 assert.equal(writes,0);assert.deepEqual(d,initial)
 const confirm=open()
 confirm.click(flag?'Confirmar cambio de fecha':'Añadir 3 min al calendario')
 assert.equal(writes,1);refresh()
 assert.equal(props.day,today());assert.equal(calendar,null)
 box.click('Ver domingo');refresh()
 assert.equal(props.day,'2026-12-27')
 const main=home.nodes().find(x=>x.type.name==='Appointment'&&x.props.hero)
 assert(main);assert.equal(main.props.entry.state,'scheduled')
 assert(!main.props.startNow)
 box.click('Volver a hoy');refresh()
 globalThis.confirm=()=>false
 box.click('Deshacer');assert.equal(writes,1)
 globalThis.confirm=()=>true
 box.click('Deshacer');refresh()
 assert.equal(writes,2);assert.equal(props.day,today());assert.equal(calendar,null)
 assert.equal(d.agenda.length,initial.agenda.length)
 assert.deepEqual(d.weeklyPlans,initial.weeklyPlans)
 const stale=open()
 d.weeklyPlans.at(-2).budgets[6]=0
 stale.click(flag?'Confirmar cambio de fecha':'Añadir 3 min al calendario')
 assert.equal(writes,2)
 assert(stale.nodes().some(x=>x.props.role==='alert'))
 stale.click('Volver sin aplicar')
 d.sessions[0].done=false
 assert(!locate())
 console.log('OK Inicio, revisar, cancelar, confirmar, ver día, deshacer y bloqueo de cambios obsoletos · '+(flag?'aplazar':'completar'))
}
