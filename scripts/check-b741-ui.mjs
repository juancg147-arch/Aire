import {readFileSync} from 'node:fs'
import {build} from 'esbuild'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {reviewFixture} from './b741-fixture.mjs'
import {routineSources,routineMatches} from '../app/routines.mjs'
import {today} from '../app/model.js'
import {findPlan,occurrenceFor} from '../app/agenda.mjs'
import assert from 'node:assert/strict'
const dir=mkdtempSync(join(tmpdir(),'aire-b75-'))
try{
 const path=join(dir,'ui.mjs')
 await build({stdin:{contents:"export {WeeklyPlanner,WeekEditor} from './app/WeekPlanner'",resolveDir:process.cwd()},bundle:true,jsx:'automatic',platform:'node',format:'esm',outfile:path,define:{'process.env.NODE_ENV':'"production"'},plugins:[{name:'hooks',setup(ctx){
 ctx.onLoad({filter:/\/app\/model\.js$/},args=>({contents:readFileSync(args.path,'utf8').replace(/export function today\(\)\{[^\n]+/,"export function today(){return '2026-12-27'}")}))
 ctx.onResolve({filter:/^react$/},x=>/\/app\/(AgendaViews|RoutinePicker|RoutineDraft|SavedRoutineEditor|RoutineDifferences|WeekSeries|WeekReplacement|WeekPlanner|Plan)\.tsx$/.test(x.importer)?{path:'hooks',namespace:'mock'}:null)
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
 main.click('Planificar semana')
 const editor=child(main,'WeekEditor')
 editor.click('Planificar varias semanas')
 const ui=child(editor,'WeekSeries')
 const change=(name,value)=>ui.nodes().find(x=>x.props['aria-label']===name).props.onChange({target:{value}})
 change('Qué quieres variar','exercise')
 assert(!ui.nodes().some(x=>x.props['aria-label']==='Tamaño del paso'))
 ui.click('Revisar objetivos')
 function choose(){
  ui.nodes().find(x=>x.props['aria-label']==='Buscar alternativa para la semana 2').props.onClick()
  return child(ui,'WeekReplacement')
 }
 const first=choose()
 first.click('Cancelar')
 assert.deepEqual(d,snap)
 function accept(){
  const view=child(choose(),'Preview')
  assert.match(text(view.nodes()),/Serie corta/)
  view.nodes().find(x=>x.type==='input'&&x.props.type==='checkbox').props.onChange({target:{checked:true}})
  view.click('Usar en el borrador')
  assert.match(text(ui.nodes()),/Retomar ejercicio base/)
 }
 accept();ui.click('Deshacer sustitución')
 assert(!text(ui.nodes()).includes('Retomar ejercicio base'))
 accept();assert.deepEqual(d,snap)
 ui.click('Guardar objetivos de 3 semanas')
 assert.equal(updates,1)
 assert.equal(d.weeklyPlans.at(-3).exercises[6],d.custom.find(x=>x.variant==='Serie corta').exerciseId)
 assert.equal(d.weeklyPlans.at(-2).exercises[6],snap.weeklyPlans.at(-1).exercises[6])
 assert.deepEqual(d.agenda,snap.agenda)
 console.log('OK Revisión de varias semanas, cancelar, aprobar, deshacer y guardar una sola vez sin crear sesiones.')
}finally{rmSync(dir,{recursive:true,force:true})}
