import {readFileSync} from 'node:fs'
import {build} from 'esbuild'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {reviewFixture} from './b735-fixture.mjs'
import {routineSources,routineMatches} from '../app/routines.mjs'
import {today} from '../app/model.js'
import {findPlan,occurrenceFor} from '../app/agenda.mjs'
import assert from 'node:assert/strict'
const dir=mkdtempSync(join(tmpdir(),'aire-b75-'))
try{
 const path=join(dir,'ui.mjs')
 await build({stdin:{contents:"export {WeeklyPlanner,WeekEditor} from './app/WeekPlanner'",resolveDir:process.cwd()},bundle:true,jsx:'automatic',platform:'node',format:'esm',outfile:path,define:{'process.env.NODE_ENV':'"production"'},plugins:[{name:'hooks',setup(ctx){
 ctx.onLoad({filter:/\/app\/model\.js$/},args=>({contents:readFileSync(args.path,'utf8').replace(/export function today\(\)\{[^\n]+/,"export function today(){return '2026-12-27'}")}))
 ctx.onResolve({filter:/^react$/},x=>/\/app\/(AgendaViews|RoutinePicker|RoutineDraft|SavedRoutineEditor|RoutineDifferences|WeekTransfer|WeekPlanner|Plan)\.tsx$/.test(x.importer)?{path:'hooks',namespace:'mock'}:null)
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
  editor.click('Redistribuir minutos')
  return child(editor,'WeekTransfer')
 }
 const field=(ui,type)=>ui.nodes().find(x=>x.type===type)
 const set=(ui,type,value)=>field(ui,type).props.onChange({target:{value:String(value)}})
 const button=(ui,label)=>ui.nodes().find(x=>x.type==='button'&&text(x)===label)
 let ui=open()
 assert.match(text(ui.nodes()),/Objetivo cubierto/)
 assert.match(text(ui.nodes()),/4 min por debajo del objetivo/)
 set(ui,'input',5)
 assert(button(ui,'Revisar cambio').props.disabled)
 set(ui,'input',3)
 ui.click('Revisar cambio')
 ui.click('Ajustar propuesta')
 assert.equal(field(ui,'input').props.value,3)
 ui.click('Volver sin aplicar')
 assert.deepEqual(d,snap);assert.equal(updates,0)
 console.log('OK Selección con minutos fuera de rango, revisión, vuelta al borrador y cancelación.')
 ui=open()
 set(ui,'select',3);set(ui,'input',2)
 ui.click('Revisar cambio')
 const action=button(ui,'Confirmar cambio de 2 min')
 action.props.onClick();action.props.onClick()
 assert.equal(updates,1);assert.equal(selected,'2026-12-29')
 assert.equal(d.cycles[0].plans.at(-1).items[2].min,6)
 assert.match(text(main.nodes()),/Minutos redistribuidos/)
 globalThis.confirm=()=>true
 main.click('Deshacer')
 assert.equal(updates,2);assert.deepEqual(d,snap)
 console.log('OK Cambio de fecha y técnica, aplicación de 2 min, doble pulsación y deshacer desde el calendario.')
 ui=open();ui.click('Revisar cambio')
 d.weeklyPlans.at(-1).targets[1]++
 const before=structuredClone(d)
 ui.click('Confirmar cambio de 4 min')
 assert.match(text(ui.nodes()),/Ha cambiado la semana/)
 assert.deepEqual(d,before);assert.equal(updates,2)
 console.log('OK Los objetivos cambiados durante la revisión impiden aplicar una propuesta antigua.')
}finally{rmSync(dir,{recursive:true,force:true})}
