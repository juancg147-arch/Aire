import {readFileSync} from 'node:fs'
import {build} from 'esbuild'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {reviewFixture} from './b736-fixture.mjs'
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
 ctx.onResolve({filter:/^react$/},x=>(x.importer.endsWith('/app/WeekPlanner.tsx')||x.importer.endsWith('/app/WeeklySummary.tsx')||x.importer.endsWith('/app/WeeklyTechnique.tsx'))?{path:'hooks',namespace:'mock'}:null)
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




 const snap=structuredClone(d)
 const open=()=>{
  const node=editor.nodes().find(x=>x.type.name==='WeeklySummary')
  const ui=harness(node.type,node.props)
  ui.click('Revisión semanal')
  return ui
 }
 const progress=(ui,c)=>{
  const panel=ui.nodes().find(x=>x.type.name==='WeekProgression'&&x.props.row.c===c)
  assert(panel);return [...walk(panel.type(panel.props))]
 }
 const simulate=(ui,c)=>{
  const button=ui.nodes().find(x=>x.type==='button'&&x.props['aria-label']?.startsWith('Probar esta opción de '+c+' · '))
  assert(button&&!button.props.disabled);button.props.onClick()
 }
 const test=open()
 assert.match(text(test.nodes()),/Progresión · 10 → 11 min/)
 assert.match(text(test.nodes()),/Descarga · 10 → 9 min/)
 const flex=progress(test,4),art=progress(test,6)
 assert.match(text(flex),/Fatiga tras el ejercicio · 7\/10/)
 assert.match(text(flex),/El último ligado/)
 assert.match(text(flex),/Inicio 2 · Final 4/)
 assert.doesNotMatch(text(art),/El último ligado/)
 assert.match(text(art),/Ataques cómodos/)
 assert.equal(art.filter(x=>x.type==='progress').length,3)
 assert.match(text(art),/En curso/)
 simulate(test,'Flexibilidad');simulate(test,'Articulación')
 assert.match(text(test.nodes()),/Simulación · 2 cambios/)
 test.click('Quitar último cambio');test.click('Volver sin aplicar')
 assert.deepEqual(d,snap);assert.equal(saves,0)
 console.log('OK Revisión por técnica, fatiga, sensaciones separadas, barras semanales y cancelación.')
 const ui=open()
 simulate(ui,'Flexibilidad');simulate(ui,'Articulación')
 ui.click('Usar cambios y ver reparto')
 assert.equal(saves,0);assert.deepEqual(d,snap)
 editor.click('Quitar selección')
 editor.nodes().find(x=>x.props.type==='checkbox').props.onChange({target:{checked:true}})
 editor.click('Añadir 1 sesión al calendario')
 assert.equal(saves,1);assert.equal(d.agenda.length,previous+1)
 assert.equal(d.weeklyPlans.at(-1).targets[6],11)
 assert.equal(d.weeklyPlans.at(-1).targets[4],9)
 assert.deepEqual(d.sessions,snap.sessions)
 parent.click('Deshacer')
 assert.equal(d.agenda.length,previous)
 console.log('OK Dos decisiones independientes, vista previa, confirmación de un día y retirada del calendario.')
}finally{rmSync(dir,{recursive:true,force:true})}
