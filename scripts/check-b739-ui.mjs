import {build} from 'esbuild'
import {createRequire} from 'node:module'
import {readFileSync as read} from 'node:fs'
import assert from 'node:assert/strict'
import {reviewFixture} from './b739-fixture.mjs'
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
import {Library} from './app/Library'
import {WeekEditor} from './app/WeekPlanner'
import {WeekSeries} from './app/WeekSeries'
import {seriesSetup,seriesDraft} from './app/week-series.mjs'
export function views(d,id){
 const day="2026-12-28",setup=seriesSetup(d,day)
 const initial=seriesDraft(d,setup,6,undefined,'bpm')
 return [
  render(<Library d={d} state={{tab:1,exercise:id}}/>),
  render(<Library d={d} state={{tab:1,technicalDemand:'1',physicalDemand:'2'}}/>),
  render(<WeekEditor d={d} day={day}/>),
  render(<WeekSeries d={d} setup={setup} initial={initial}/>)
 ]
}`,[fixed])
const d=reviewFixture(),w=d.weeklyPlans.at(-1),id=w.exercises[6]
const original=structuredClone(d)
const [detail,filtered,week,series]=render.views(d,id)
for(const v of [detail,week,series]){
 assert(v.includes('Comparar variantes'))
 assert(v.includes('Pulso lento')&&v.includes('Serie corta'))
 assert(v.includes('Dificultad media')&&v.includes('Esfuerzo medio'))
}
assert(filtered.includes('Pulso lento')&&!filtered.includes('Serie corta'))
assert(detail.includes('Tempo previsto')&&detail.includes('54 BPM'))
assert(series.includes('no se recalculan'))
assert.deepEqual(d,original)
console.log('OK React muestra la misma comparación en la ficha, la semana y la serie. Los dos filtros funcionan juntos.')
const hooks={name:'hook',setup(b){
 b.onResolve({filter:/^react$/},x=>x.importer.endsWith('/Demand.tsx')?{path:'hooks',namespace:'mock'}:null)
 b.onLoad({filter:/.*/,namespace:'mock'},()=>({contents:'export const useState=(v)=>globalThis.b739(v)'}))
}}
const ui=await load("export * from './app/Demand'",[hooks])
function* walk(n){
 if(Array.isArray(n))for(const x of n)yield* walk(x)
 else if(n?.props){yield n;yield* walk(n.props.children)}
}
function harness(component,props){
 let i=0,cache=[]
 globalThis.b739=v=>{const k=i++;if(!(k in cache))cache[k]=v;return [cache[k],x=>cache[k]=x]}
 const nodes=()=>{i=0;return [...walk(component(props))]}
 const click=name=>nodes().find(x=>x.type==='button'&&x.props.children===name).props.onClick()
 const change=(j,value)=>nodes().filter(x=>x.type==='select')[j].props.onChange({target:{value}})
 return {nodes,click,change}
}
const entries=catalogueEntries(d),e=entries.find(x=>x.id===id)
const edit=harness(ui.DemandEditor,{e,commit:(...args)=>{setCatalogPref(d,...args);return true}})
edit.change(0,'1');edit.change(1,'3');edit.click('Cancelar')
assert.deepEqual(d,original)
edit.change(0,'0');edit.click('Guardar valoración')
const pref=d.libraryPrefs.exercisePrefs.find(x=>x.id===id)
assert.equal(pref.technicalDemand,0);assert.equal(pref.physicalDemand,2)
assert.deepEqual(d.sessions,original.sessions)
console.log('OK Cancelar descarta la edición. Guardar un único campo conserva el otro y las sesiones.')
let opened
const family=harness(ui.FamilyComparison,{entries,e,open:x=>opened=x})
const short=entries.find(x=>x.b.variant==='Serie corta')
family.change(0,short.id)
family.click('Abrir ficha comparada')
assert.equal(opened,short.id)
const changed=ui.WeeklyDemand({xs:entries.filter(x=>x.b.c===6),w:{...w,tempi:w.targets.map((_,c)=>c===6?62:null)},c:6})
assert([...walk(changed)].some(x=>String(x.props.children).includes('La semana usa otros parámetros')))
console.log('OK El enlace abre la variante seleccionada y los cambios de tempo semanal se distinguen de Biblioteca.')
delete globalThis.b739
