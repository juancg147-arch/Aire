import {build} from 'esbuild'
import {createRequire} from 'node:module'
import {readFileSync as read} from 'node:fs'
import assert from 'node:assert/strict'
import {reviewFixture} from './b741-fixture.mjs'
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
import {Study} from './app/Study'
import {GoalHistory} from './app/Evolution'
import {CycleWeeks,WeekSeries} from './app/WeekSeries'
import {projection,filterDefaults} from './app/evolution.mjs'
import {seriesSetup,seriesDraft} from './app/week-series.mjs'
export function drilldown(d){
 const f=filterDefaults(),p=projection(d,f,'2026-12-27')
 const data=[]
 const node=GoalHistory({d,p,f,set:()=>{},drill:x=>data.push(x)})
 function walk(x,inside=false){
  if(Array.isArray(x)){for(const child of x)walk(child,inside);return}
  if(!x?.props)return
  if(x.type==='button'&&inside&&!x.props.disabled)x.props.onClick()
  else walk(x.props.children,inside||x.props.className==='split741')
 }
 walk(node)
 return data
}
export function views(d){
 const f=filterDefaults(),range=projection(d,f,'2026-12-27')
 const s=d.sessions.at(-1),p=d.standalone.find(x=>x.id===s.pid),occurrence=d.agenda.find(x=>x.id===s.oid)
 const setup=seriesSetup(d,'2026-12-28')
 const initial=seriesDraft(d,setup,6,undefined,'exercise')
 return [
  render(<Study d={d} c={null} p={p} occurrence={occurrence} desc={()=>''} fields={()=>null}/>),
  render(<GoalHistory d={d} p={range} f={f}/>),
  render(<WeekSeries d={d} setup={setup} initial={initial}/>)
 ]
}`,[fixed])
const d=reviewFixture(),original=structuredClone(d)
const [study,evo,series]=render.views(d)
for(const [v,words] of [[study,['Serie corta','Registro separado del ejercicio de tu meta']],[evo,['Tiempo por ejercicio','4 min','6 min','Meta personal','Serie corta']],[series,['Ejercicio','Revisar objetivos','mantener los minutos']]]){
 for(const t of words)assert(v.includes(t),t)
}
assert.deepEqual(d,original)
console.log('OK React muestra la alternativa en Estudio, el desglose de Evolución y la opción Ejercicio sin modificar el diario.')

const parts=render.drilldown(d)
const variant=parts.find(x=>x.title.includes('Serie corta'))
assert.deepEqual(variant.rows.map(x=>x.display),['4 min'])
assert.equal(variant.rows[0].session,d.sessions.at(-1))
assert(parts.some(p=>p.rows.some(x=>x.display==='6 min'&&x.b.c===6&&x.b.variant==='')))
assert.deepEqual(d,original)
console.log('OK Los botones de tiempo abren solo las fuentes de la variante o del original, con sus duraciones respectivas.')
