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
 const change=(ui,label,value)=>{
  const el=ui.nodes().find(n=>n.props['aria-label']===label)
  assert(el,label);el.props.onChange({target:{value:String(value)}})
 }
 let ui=open()
 change(ui,'Qué quieres variar','bpm')
 assert.match(text(ui.nodes()),/60 BPM/)
 assert.match(text(ui.nodes()),/Corcheas/)
 change(ui,'Tamaño del paso',3)
 ui.click('Revisar objetivos')
 assert.match(text(ui.nodes()),/63 BPM/)
 ui.click('Volver a ajustar')
 change(ui,'Qué quieres variar','attempt')
 ui.click('Revisar objetivos')
 assert.match(text(ui.nodes()),/4 rep\./)
 ui.click('Volver sin guardar')
 assert.deepEqual(d,snap);assert.equal(updates,0)
 console.log('OK Ajustar el paso, cambiar de tempo a repeticiones y cancelar sin escrituras.')
 ui=open()
 set(ui,'select',1)
 change(ui,'Qué quieres variar','rest')
 change(ui,'Fase de la semana 2',1)
 ui.click('Revisar objetivos')
 assert.match(text(ui.nodes()),/9–11 s por nota/)
 assert.match(text(ui.nodes()),/Do4/)
 ui.click('Volver sin guardar')
 assert.deepEqual(d,snap)
 console.log('OK Nombres de notas y vista previa del descanso por nota.')
 ui=open()
 change(ui,'Qué quieres variar','bpm')
 ui.click('Revisar objetivos')
 const save=button(ui,'Guardar objetivos de 3 semanas')
 save.props.onClick();save.props.onClick()
 assert.equal(updates,1)
 assert.equal(selected,'2027-01-04')
 assert.deepEqual(d.agenda,snap.agenda)
 const editor=harness(WeekEditor,{d,day:selected})
 assert.match(text(editor.nodes()),/60 → 62 BPM/)
 const second=harness(WeekEditor,{d,day:'2027-01-11'})
 assert.match(text(second.nodes()),/Articulación · 62 BPM/)
 console.log('OK Confirmación única y lectura de la semana de subida y la de consolidación en Planificación.')
}finally{rmSync(dir,{recursive:true,force:true})}
