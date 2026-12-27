import {readFileSync} from 'node:fs'
import {build} from 'esbuild'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {reviewFixture} from './b741-fixture.mjs'
import {weekDays,addDays,setDayLabel} from '../app/agenda.mjs'
import {today} from '../app/model.js'
import {prepare} from '../app/identity.mjs'
import {weekSettings,storeWeek} from '../app/week.mjs'
import assert from 'node:assert/strict'
const dir=mkdtempSync(join(tmpdir(),'aire-b71-'))
try{
 const path=join(dir,'week.mjs')
 await build({entryPoints:['app/WeekPlanner.tsx'],bundle:true,jsx:'automatic',platform:'node',format:'esm',outfile:path,define:{'process.env.NODE_ENV':'"production"'},plugins:[{name:'week-hooks',setup(ctx){
 ctx.onLoad({filter:/\/app\/model\.js$/},args=>({contents:readFileSync(args.path,'utf8').replace(/export function today\(\)\{[^\n]+/,"export function today(){return '2026-12-27'}")}))
 ctx.onResolve({filter:/^react$/},x=>(x.importer.endsWith('/app/WeekPlanner.tsx')||x.importer.endsWith('/app/WeeklyTechnique.tsx'))?{path:'hooks',namespace:'mock'}:null)
 ctx.onLoad({filter:/.*/,namespace:'mock'},()=>({contents:['useState','useRef','useMemo'].map(k=>'export const '+k+'=(...a)=>globalThis.b71.'+k+'(...a)').join('\n')}))
 }}]})
 const {WeekEditor,WeeklyPlanner,WeekProgress}=await import(pathToFileURL(path))
 const d=reviewFixture(),day=d.weeklyPlans.at(-1).start,previous=d.agenda.length
 const start=weekDays(day)[0]
 const text=x=>Array.isArray(x)?x.map(text).join(''):typeof x==='string'||typeof x==='number'?String(x):x?.props?text(x.props.children):''
 function* walk(node){if(Array.isArray(node))for(const x of node)yield* walk(x);else if(node?.props){yield node;yield* walk(node.props.children)}}
 function harness(component,props){
  let i=0;const cache=[]
  const hooks={useState(init){const k=i++;if(!(k in cache))cache[k]=typeof init==='function'?init():init;return [cache[k],v=>cache[k]=typeof v==='function'?v(cache[k]):v]},useRef(init){return cache[i++]??={current:init}},useMemo(fn){return fn()}}
  function nodes(){i=0;globalThis.b71=hooks;return [...walk(component(props))]}
  function click(t){const el=nodes().find(x=>x.type==='button'&&text(x).trim()===t);assert(el&&!el.props.disabled,t);el.props.onClick()}
  return {nodes,click}
 }
 let saves=0,chosen=''
 const parent=harness(WeeklyPlanner,{d,day,update(){prepare(d);saves++},setDay(x){chosen=x}})
 parent.click('Planificar semana')
 const editor=harness(WeekEditor,parent.nodes().find(x=>x.type===WeekEditor).props)
 globalThis.confirm=()=>true
 function child(name){
  const node=editor.nodes().find(x=>x.type?.name===name);assert(node,name)
  return [...walk(node.type(node.props))]
 }
 function button(nodes,label){
  const node=nodes.find(x=>x.type==='button'&&text(x).trim()===label)
  assert(node&&!node.props.disabled,label);node.props.onClick()
 }


 editor.click('Ver reparto semanal')

 const props=()=>editor.nodes().find(x=>x.type.name==='WeekRhythm').props
 const rhythm=()=>child('WeekRhythm')
 const compare=()=>button(rhythm(),'Comparar días de práctica')
 function personal(){
  const view=rhythm().find(x=>x.type.name==='PersonalRhythm')
  assert(view)
  return [...walk(view.type(view.props))]
 }
 const snap=JSON.stringify(d)
 compare()
 assert.match(text(personal()),/Prioridad semanal/)
 assert.match(text(personal()),/Objetivo personal/)
 assert.match(text(personal()),/15 → 10 min/)
 assert.match(text(personal()),/5 → 10 min/)
 button(personal(),'Probar este reparto')
 assert.equal(props().preview.exchange.id,'personal')
 assert.equal(props().preview.slots[1].chunks[6],5)
 button(rhythm(),'Deshacer propuesta')
 assert.equal(props().preview.slots[1].chunks[6],0)
 compare()
 button(personal(),'Probar este reparto')
 editor.click('Quitar selección')
 assert.equal(props().selected.length,0)
 assert(!props().preview.exchange)
 editor.click('Seleccionar todas')
 compare()
 button(personal(),'Probar este reparto')
 assert.equal(JSON.stringify(d),snap);assert.equal(saves,0)
 editor.click('Añadir 6 sesiones al calendario')
 assert.equal(d.agenda.length,previous+6)
 parent.click('Deshacer')
 assert.equal(d.agenda.length,previous)
 console.log('OK La interfaz explica el motivo y el cambio diario. Deshacer, excluir fechas, confirmar y retirar sesiones.')
}finally{rmSync(dir,{recursive:true,force:true})}
