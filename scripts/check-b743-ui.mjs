import {readFileSync} from 'node:fs'
import {build} from 'esbuild'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {reviewFixture} from './b743-fixture.mjs'
import {routineSources,routineMatches} from '../app/routines.mjs'
import {today} from '../app/model.js'
import {findPlan,occurrenceFor} from '../app/agenda.mjs'
import assert from 'node:assert/strict'
const dir=mkdtempSync(join(tmpdir(),'aire-b75-'))
try{
 const path=join(dir,'ui.mjs')
 await build({stdin:{contents:"export {WeeklyPlanner,WeekEditor} from './app/WeekPlanner'",resolveDir:process.cwd()},bundle:true,jsx:'automatic',platform:'node',format:'esm',outfile:path,define:{'process.env.NODE_ENV':'"production"'},plugins:[{name:'hooks',setup(ctx){
 ctx.onLoad({filter:/\/app\/model\.js$/},args=>({contents:readFileSync(args.path,'utf8').replace(/export function today\(\)\{[^\n]+/,"export function today(){return '2026-12-27'}")}))
 ctx.onResolve({filter:/^react$/},x=>/\/app\/(AgendaViews|RoutinePicker|RoutineDraft|SavedRoutineEditor|RoutineDifferences|WeekSeries|PersonalReview|WeekReplacement|WeekPlanner|Plan)\.tsx$/.test(x.importer)?{path:'hooks',namespace:'mock'}:null)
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
 function open(){
  editor.click('Preparar semana personalizada')
  return child(editor,'PersonalReview')
 }
 let ui=open()
 assert.match(text(ui.nodes()),/Flexibilidad con pausa amplia/)
 const apply=()=>ui.nodes().find(x=>x.type==='button'&&text(x)==='Usar propuesta y revisar sesiones')
 assert(apply().props.disabled)
 const select=value=>ui.nodes().find(x=>x.type==='select').props.onChange({target:{value}})
 select('reduce')
 assert.match(text(ui.nodes()),/55 → 54/)
 select('')
 assert(!apply())
 ui.click('Volver sin aplicar')
 assert.deepEqual(d,snap)
 ui=open()
 ui.nodes().find(x=>x.props['aria-label']==='Priorizar Sonido').props.onClick()
 ui.nodes().find(x=>x.type==='input'&&x.props.type==='checkbox').props.onChange({target:{checked:true}})
 ui.click('Usar propuesta y revisar sesiones')
 assert.deepEqual(d,snap)
 editor.click('Volver a ajustar')
 editor.click('Deshacer')
 assert.deepEqual(editor.nodes().find(x=>x.type.name==='WeeklySummary').props.w,snap.weeklyPlans.at(-1))
 console.log('OK Reducir, mantener, cancelar y deshacer los ajustes combinados sin escrituras.')
 ui=open()
 ui.nodes().find(x=>x.type==='input'&&x.props.type==='checkbox').props.onChange({target:{checked:true}})
 ui.click('Usar propuesta y revisar sesiones')
 editor.click('Añadir 6 sesiones al calendario')
 assert.equal(updates,1)
 assert.equal(d.agenda.length,snap.agenda.length+6)
 assert.equal(d.weeklyPlans.at(-1).exercises[4],d.custom.at(-1).exerciseId)
 assert.deepEqual(d.goals,snap.goals)
 assert.deepEqual(d.sessions,snap.sessions)
 console.log('OK Confirmar las sesiones conserva metas e historial y usa la variante elegida.')
}finally{rmSync(dir,{recursive:true,force:true})}
