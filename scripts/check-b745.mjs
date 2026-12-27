import {build} from 'esbuild'
import {createRequire} from 'node:module'
import {readFileSync as read} from 'node:fs'
import assert from 'node:assert/strict'
import {reviewFixture} from './b743-fixture.mjs'
import {catalogueEntries,setCatalogPref} from '../app/catalogue.mjs'
async function load(contents,plugins=[]){
 const b=await build({stdin:{contents,loader:'tsx',resolveDir:process.cwd()},plugins,bundle:true,jsx:'automatic',platform:'node',format:'cjs',write:false,define:{'process.env.NODE_ENV':'"production"'}})
 const m={exports:{}}
 new Function('module','require',b.outputFiles[0].text)(m,createRequire(import.meta.url))
 return m.exports
}
const fixed={name:'date',setup(b){
 b.onLoad({filter:/\/app\/model\.js$/},args=>({contents:read(args.path,'utf8').replace(/export function today\(\)\{[^\n]+/,"export function today(){return '2026-12-27'}"),loader:'js'}))
}}
const render=await load(`
import {renderToStaticMarkup as render} from 'react-dom/server'
import {PlanningCalendar,NextToday} from './app/AgendaViews'
import {nextPending,startToday,resumeClock} from './app/quick-study.mjs'
import {freeze} from './app/engine.mjs'
export {nextPending,startToday,freeze,resumeClock}
const props={startNow:()=>{},resumeNow:()=>{},start:()=>{}}
export const calendar=(d,day='2026-12-27')=>render(<PlanningCalendar day={day} d={d} {...props}/>)
export const next=(d,record)=>render(<NextToday d={d} record={record} {...props}/>)
export function click(d,record,fn){
 function visit(node){
  if(Array.isArray(node))return node.some(visit)
  if(!node?.props)return false
  if(node.type==='button'&&node.props.className==='dark'){node.props.onClick();return true}
  return visit(node.props.children)
 }
 return visit(NextToday({d,record,startNow:fn}))
}
`,[fixed])
const d=reviewFixture(),day='2026-12-27',record=d.sessions.find(s=>s.date===day&&s.done)
const p=d.standalone.find(x=>x.title==='Estudio de hoy · prueba'),before=JSON.stringify(d)
assert.match(render.calendar(d),/Empezar ahora/)
assert.doesNotMatch(render.calendar(d,'2026-12-28'),/Empezar ahora/)
assert.match(render.next(d,record),/Siguiente sesión de hoy.*Estudio de hoy · prueba.*Empezar ahora/s)
assert.equal(render.next(d,{...record,date:'2026-12-26'}),'')
assert.equal(JSON.stringify(d),before)
console.log('OK El calendario y el registro permiten iniciar hoy, sin arrancar al consultar.')
const rows=['08:00','13:00','18:00'].map(time=>({time,state:'scheduled'}))
assert.equal(render.nextPending(rows,day,new Date(2026,11,27,12)),rows[1])
assert.equal(render.nextPending(rows,day,new Date(2026,11,27,19)),rows[0])
console.log('OK Selección por hora compartida con Inicio.')
const now=Date.now()
let s
assert.ok(render.click(d,record,id=>{assert.equal(id,p.id);s=render.startToday(d,id,now)}))
assert.doesNotMatch(render.calendar(d),/Empezar ahora|Reanudar reloj/)
assert.equal(render.next(d,record),'')
render.freeze(s)
assert.match(render.calendar(d),/Reanudar reloj/)
assert.equal(render.resumeClock(d,s.sessionId,Date.now()),s)
assert.equal(d.sessions.filter(a=>!a.done).length,1)
s.done=true
assert.equal(render.next(d,s),'')
console.log('OK Pausa, reanudación, una sola sesión abierta y fin del día.')
