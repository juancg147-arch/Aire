import {build} from 'esbuild'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {reviewFixture} from './b713-fixture.mjs'
import {weekDays,addDays,setDayLabel} from '../app/agenda.mjs'
import {today} from '../app/model.js'
import {prepare} from '../app/identity.mjs'
import {weekSettings,storeWeek} from '../app/week.mjs'
import assert from 'node:assert/strict'
const dir=mkdtempSync(join(tmpdir(),'aire-b71-'))
try{
 const path=join(dir,'week.mjs')
 await build({entryPoints:['app/WeekPlanner.tsx'],bundle:true,jsx:'automatic',platform:'node',format:'esm',outfile:path,define:{'process.env.NODE_ENV':'"production"'},plugins:[{name:'week-hooks',setup(ctx){
 ctx.onResolve({filter:/^react$/},x=>(x.importer.endsWith('/app/WeekPlanner.tsx')||x.importer.endsWith('/app/PersonalGoal.tsx')||x.importer.endsWith('/app/WeeklyTechnique.tsx'))?{path:'hooks',namespace:'mock'}:null)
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




 const getGoal=()=>editor.nodes().find(x=>x.type.name==='PersonalGoal')
 const ui=harness(getGoal().type,getGoal().props)
 ui.click('Ver propuesta para mi objetivo')
 assert.equal(saves,0)
 const panel=ui.nodes().find(x=>x.type.name==='QualityEvidence')
 assert.match(text(panel.type(panel.props)),/2\/3 limpios/)
 assert.match(text(ui.nodes()),/Consolidación/)
 Object.assign(d.sessions.at(-1).results[0],{rating:5,control:5,ok:3})
 ui.click('Probar objetivo en el borrador')
 assert.match(text(ui.nodes()),/Hay cambios/)
 assert.equal(getGoal().props.w.targets[6],10)
 ui.click('Probar objetivo en el borrador')
 assert.equal(getGoal().props.w.targets[6],11)
 assert.equal(d.weeklyPlans.at(-1).targets[6],10)
 editor.click('Deshacer')
 assert.equal(getGoal().props.w.targets[6],10)
 assert.equal(saves,0)
 const second=harness(getGoal().type,getGoal().props)
 second.click('Ver propuesta para mi objetivo');second.click('Probar objetivo en el borrador')
 editor.click('Guardar solo los ajustes')
 assert.equal(saves,1);assert.equal(d.weeklyPlans.at(-1).targets[6],11)
 assert.equal(d.agenda.length,previous)
 console.log('OK vista previa, borrador, deshacer y guardado independiente del calendario')
}finally{rmSync(dir,{recursive:true,force:true})}
