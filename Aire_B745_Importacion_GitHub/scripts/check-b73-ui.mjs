import {build} from 'esbuild'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {reviewFixture} from './b73-fixture.mjs'
import {weekDays,addDays,setDayLabel} from '../app/agenda.mjs'
import {today} from '../app/model.js'
import {prepare} from '../app/identity.mjs'
import {weekSettings,storeWeek} from '../app/week.mjs'
import assert from 'node:assert/strict'
const dir=mkdtempSync(join(tmpdir(),'aire-b71-'))
try{
 const path=join(dir,'week.mjs')
 await build({entryPoints:['app/WeekPlanner.tsx'],bundle:true,jsx:'automatic',platform:'node',format:'esm',outfile:path,define:{'process.env.NODE_ENV':'"production"'},plugins:[{name:'week-hooks',setup(ctx){
 ctx.onResolve({filter:/^react$/},x=>x.importer.endsWith('/app/WeekPlanner.tsx')?{path:'hooks',namespace:'mock'}:null)
 ctx.onLoad({filter:/.*/,namespace:'mock'},()=>({contents:['useState','useRef','useMemo'].map(k=>'export const '+k+'=(...a)=>globalThis.b71.'+k+'(...a)').join('\n')}))
 }}]})
 const {WeekEditor,WeeklyPlanner,WeekProgress}=await import(pathToFileURL(path))
 const d=reviewFixture(),day=today(),previous=d.agenda.length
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
 button(child('ReviewPanel'),'Mantener objetivos y ejercicios anteriores')
 button(child('ReviewPanel'),'Probar 64 bpm esta semana')
 const choose=()=>editor.nodes().find(x=>x.type?.name==='Choice'&&x.props.c===6)
 let choice=choose()
 assert.equal(choice.props.w.tempi[6],64)
 // Switching the library exercise resets the weekly override.
 const other=choice.props.xs.find(x=>x.id!==choice.props.w.exercises[6])
 choice.props.change('exercises',6,other.id)
 assert.equal(choose().props.w.tempi[6],null)
 button(child('ReviewPanel'),'Mantener objetivos y ejercicios anteriores')
 button(child('ReviewPanel'),'Probar 64 bpm esta semana')
 // One available day, enough for a ten-minute articulation task.
 for(const field of editor.nodes().filter(x=>x.type==='input'&&x.props['aria-label']?.startsWith('Minutos '))){
  const date=field.props['aria-label'].slice(8)
  const current=editor.nodes().find(x=>x.props['aria-label']==='Minutos '+date)
  current.props.onChange({target:{value:date===day?'10':'0'}})
 }
 for(const field of editor.nodes().filter(x=>x.type==='input'&&x.props['aria-label']?.startsWith('Objetivo de '))){
  const label=field.props['aria-label']
  editor.nodes().find(x=>x.props['aria-label']===label).props.onChange({target:{value:label==='Objetivo de Articulación'?'20':'0'}})
 }
 button(child('FitPanel'),'Calcular ajuste')
 assert(text(child('FitPanel')).includes('20 → 10 min'))
 button(child('FitPanel'),'Usar objetivos ajustados')
 assert.equal(d.agenda.length,previous)
 editor.click('Ver reparto semanal')
 assert(editor.nodes().some(x=>x.type==='span'&&text(x)==='64 BPM previstos'))
 editor.click('Añadir 1 sesión al calendario')
 assert.equal(saves,1);assert.equal(d.agenda.length,previous+1)
 assert.equal(d.weeklyPlans.find(w=>w.start===start).tempi[6],64)
 assert.equal(d.standalone.at(-1).items[0].bpm,'64')
 parent.click('Deshacer')
 assert.equal(saves,2);assert.equal(d.agenda.length,previous)
 assert.equal(d.weeklyPlans.find(w=>w.start===start).tempi[6],64)
 let next=''
 button([...walk(WeekProgress({d,day,next:x=>next=x}))],'Preparar siguiente semana')
 assert.equal(next,addDays(start,7))
 console.log('OK React simulado · revisión, cambio de ejercicio, ajuste de carga, tempo, aprobación, deshacer y navegación')
}finally{rmSync(dir,{recursive:true,force:true})}
