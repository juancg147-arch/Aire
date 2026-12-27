import {readFileSync} from 'node:fs'
import {build} from 'esbuild'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {reviewFixture} from './b740-fixture.mjs'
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
 editor.click('Ejercicios')
 const choice=(c=6)=>editor.nodes().find(x=>x.type.name==='Choice'&&x.props.c===c)
 const start=(c=6)=>{
  const el=choice(c)
  harness(el.type,el.props).click('Buscar alternativa')
  return child(editor,'WeekReplacement')
 }
 const clickCheck=(ui,i)=>ui.nodes().filter(x=>x.type==='input'&&x.props.type==='checkbox')[i].props.onChange({target:{checked:true}})
 const set=(ui,i,value)=>ui.nodes().filter(x=>x.type==='select')[i].props.onChange({target:{value}})
 const blocked=ui=>ui.nodes().find(x=>x.type==='button'&&text(x)==='Usar en el borrador').props.disabled
 let ui=start(),box=child(ui,'Preview')
 assert.match(text(box.nodes()),/Serie corta/)
 assert(blocked(box))
 ui.click('Cancelar')
 assert.deepEqual(d,snap);assert.equal(updates,0)
 ui=start()
 set(ui,1,'slower')
 box=child(ui,'Preview')
 assert.match(text(box.nodes()),/54 BPM/)
 clickCheck(box,0)
 assert(!blocked(box))
 box.click('Usar en el borrador')
 const slow=d.custom.find(x=>x.variant==='Pulso lento')
 assert.equal(choice().props.w.exercises[6],slow.exerciseId)
 assert.deepEqual(d,snap);assert.equal(updates,0)
 editor.click('Deshacer')
 assert.deepEqual(choice().props.w,snap.weeklyPlans.at(-1))
 console.log('OK Cancelar y deshacer conservan el borrador original. La sustitución no se guarda por adelantado.')
 ui=start(1);box=child(ui,'Preview')
 assert.match(text(box.nodes()),/Pausas amplias/);assert.match(text(box.nodes()),/pausa 12 s/)
 assert(!blocked(box))
 ui.click('Volver a ejercicios')
 ui=start();set(ui,0,'other')
 box=child(ui,'Preview')
 assert.match(text(box.nodes()),/Ataques separados/)
 assert(blocked(box))
 clickCheck(box,0);assert(blocked(box))
 clickCheck(box,1);assert(!blocked(box))
 box.click('Usar en el borrador')
 const other=d.custom.find(x=>x.name==='Ataques separados en Sol')
 assert.equal(choice().props.w.exercises[6],other.exerciseId)
 assert.equal(updates,0);assert.deepEqual(d,snap)
 editor.click('Guardar solo los ajustes')
 assert.equal(updates,1)
 assert.equal(d.weeklyPlans.at(-1).exercises[6],other.exerciseId)
 assert.deepEqual({...d,weeklyPlans:snap.weeklyPlans},snap)
 console.log('OK Pausas por nota, confirmaciones independientes y guardado único de objetivos sin programar sesiones.')
}finally{rmSync(dir,{recursive:true,force:true})}
