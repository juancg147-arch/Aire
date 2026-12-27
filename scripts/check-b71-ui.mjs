import {build} from 'esbuild'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {fixture} from './b4-fixture.mjs'
import {weekDays,addDays,setDayLabel} from '../app/agenda.mjs'
import {today} from '../app/model.js'
import {prepare} from '../app/identity.mjs'
import assert from 'node:assert/strict'
const dir=mkdtempSync(join(tmpdir(),'aire-b71-'))
try{
 const path=join(dir,'week.mjs')
 await build({entryPoints:['app/WeekPlanner.tsx'],bundle:true,jsx:'automatic',platform:'node',format:'esm',outfile:path,define:{'process.env.NODE_ENV':'"production"'},plugins:[{name:'week-hooks',setup(ctx){
 ctx.onResolve({filter:/^react$/},x=>x.importer.endsWith('/app/WeekPlanner.tsx')?{path:'hooks',namespace:'mock'}:null)
 ctx.onLoad({filter:/.*/,namespace:'mock'},()=>({contents:['useState','useRef','useMemo'].map(k=>'export const '+k+'=(...a)=>globalThis.b71.'+k+'(...a)').join('\n')}))
 }}]})
 const {WeekEditor,WeeklyPlanner,WeekProgress}=await import(pathToFileURL(path))
 const d=fixture(),day=addDays(weekDays(today())[0],7),previous=d.agenda.length
 setDayLabel(d,addDays(day,6),'Descanso')
 setDayLabel(d,addDays(day,2),'Recuperación',15)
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
 const field=editor.nodes().find(x=>x.props['aria-label']==='Minutos '+day)
 field.props.onChange({target:{value:'20'}})
 editor.click('Ver reparto semanal')
 const boxes=editor.nodes().filter(x=>x.type==='input'&&x.props.type==='checkbox')
 assert.equal(boxes.length,6);assert.equal(d.agenda.length,previous)
 boxes[0].props.onChange({target:{checked:false}})
 assert.equal(editor.nodes().filter(x=>x.props.checked).length,5)
 editor.click('Añadir 5 sesiones al calendario')
 assert.equal(d.agenda.length,previous+5);assert.equal(saves,1);assert.equal(chosen,addDays(day,1))
 assert.equal(d.weeklyPlans[0].budgets[0],20)
 assert(text(WeekProgress({d,day})).includes('Objetivos de la semana'))
 globalThis.confirm=()=>true
 parent.click('Deshacer')
 assert.equal(saves,2);assert.equal(d.agenda.length,previous);assert.equal(d.weeklyPlans.length,1)
 console.log('OK Controles React simulados · editar, previsualizar, desmarcar, confirmar 5 días, revisar y deshacer')
}finally{rmSync(dir,{recursive:true,force:true})}
