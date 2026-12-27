import {readFileSync} from 'node:fs'
import {build} from 'esbuild'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {reviewFixture} from './b737-fixture.mjs'
import {routineSources,routineMatches} from '../app/routines.mjs'
import {today} from '../app/model.js'
import {findPlan,occurrenceFor} from '../app/agenda.mjs'
import assert from 'node:assert/strict'
const dir=mkdtempSync(join(tmpdir(),'aire-b75-'))
try{
 const path=join(dir,'ui.mjs')
 await build({stdin:{contents:"export {WeeklyPlanner,WeekEditor} from './app/WeekPlanner'",resolveDir:process.cwd()},bundle:true,jsx:'automatic',platform:'node',format:'esm',outfile:path,define:{'process.env.NODE_ENV':'"production"'},plugins:[{name:'hooks',setup(ctx){
 ctx.onLoad({filter:/\/app\/model\.js$/},args=>({contents:readFileSync(args.path,'utf8').replace(/export function today\(\)\{[^\n]+/,"export function today(){return '2026-12-27'}")}))
 ctx.onResolve({filter:/^react$/},x=>/\/app\/(AgendaViews|RoutinePicker|RoutineDraft|SavedRoutineEditor|RoutineDifferences|WeekSeries|WeekPlanner|Plan)\.tsx$/.test(x.importer)?{path:'hooks',namespace:'mock'}:null)
 ctx.onLoad({filter:/.*/,namespace:'mock'},()=>({contents:['useState','useRef','useMemo','useEffect'].map(k=>'export const '+k+'=(...a)=>globalThis.b75.'+k+'(...a)').join('\n')}))
 }}]})
 const {WeeklyPlanner,WeekEditor}=await import(pathToFileURL(path))
 const text=x=>Array.isArray(x)?x.map(text).join(''):typeof x==='string'||typeof x==='number'?String(x):x?.props?text(x.props.children):''
 function* walk(node){if(Array.isArray(node))for(const x of node)yield* walk(x);else if(node?.props){yield node;yield* walk(node.props.children)}}
 function harness(component,props){
  let i=0;const cache=[]
  const hooks={useState(init){const k=i++;if(!(k in cache))cache[k]=typeof init==='function'?init():init;return [cache[k],v=>cache[k]=typeof v==='function'?v(cache[k]):v]},useRef(init){return cache[i++]??={current:init}},useMemo(fn){return fn()}}
  function nodes(){i=0;globalThis.b75=hooks;return [...walk(component(props))]}
  function click(t){const el=nodes().find(x=>x.type==='button'&&text(x).trim()===t);assert(el&&!el.props.disabled,t);el.props.onClick()}
  return {nodes,click}
 }

 const d=reviewFixture(),snap=structuredClone(d)
 const day='2026-12-28'
 let updates=0,selected
 const update=()=>updates++
 const child=(ui,name)=>{
  const e=ui.nodes().find(x=>x.type.name===name)
  assert(e,name);return harness(e.type,e.props)
 }
 const main=harness(WeeklyPlanner,{d,day,update,setDay:v=>selected=v})
 const open=()=>{
  main.click('Planificar semana')
  const editor=child(main,'WeekEditor')
  editor.click('Planificar varias semanas')
  return child(editor,'WeekSeries')
 }
 const field=(ui,type)=>ui.nodes().find(x=>x.type===type)
 const set=(ui,type,value)=>field(ui,type).props.onChange({target:{value:String(value)}})
 const button=(ui,label)=>ui.nodes().find(x=>x.type==='button'&&text(x)===label)
 let ui=open()
 assert.equal(field(ui,'select').props.value,6)
 ui.click('Revisar objetivos')
 assert.match(text(ui.nodes()),/Progresión/)
 assert.match(text(ui.nodes()),/Consolidación/)
 assert.match(text(ui.nodes()),/Descarga/)
 ui.click('Volver a ajustar')
 set(ui,'input',0);ui.click('Revisar objetivos')
 assert.match(text(ui.nodes()),/entre 1 y 15/)
 ui.click('Volver sin guardar');assert.equal(updates,0);assert.deepEqual(d,snap)
 console.log('OK Vista de las fases, paso inválido, vuelta y cancelación intacta.')
 ui=open()
 const cycle=ui.nodes().find(x=>x.props['aria-label']==='Microciclo de la semana 2')
 cycle.props.onChange({target:{value:d.cycles.at(-1).id}})
 ui.click('Revisar objetivos')
 const save=button(ui,'Guardar objetivos de 3 semanas')
 assert(save);save.props.onClick();save.props.onClick()
 assert.equal(selected,'2027-01-04');assert.equal(updates,1)
 assert.equal(d.weeklyPlans.at(-3).cycle,d.cycles.at(-1).id)
 assert.deepEqual(d.agenda,snap.agenda)
 assert.match(text(main.nodes()),/Objetivos guardados/)
 ui=open()
 assert.match(text(ui.nodes()),/ya tiene objetivos/)
 assert(!button(ui,'Revisar objetivos'))
 console.log('OK Guardar una vez, navegar a la primera semana y proteger las semanas guardadas.')
}finally{rmSync(dir,{recursive:true,force:true})}
