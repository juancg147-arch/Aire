import {build} from 'esbuild'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {reviewFixture} from './b724-fixture.mjs'
import {weekDays,addDays,setDayLabel} from '../app/agenda.mjs'
import {today} from '../app/model.js'
import {prepare} from '../app/identity.mjs'
import {weekSettings,storeWeek} from '../app/week.mjs'
import assert from 'node:assert/strict'
const dir=mkdtempSync(join(tmpdir(),'aire-b71-'))
try{
 const path=join(dir,'week.mjs')
 await build({entryPoints:['app/WeekPlanner.tsx'],bundle:true,jsx:'automatic',platform:'node',format:'esm',outfile:path,define:{'process.env.NODE_ENV':'"production"'},plugins:[{name:'week-hooks',setup(ctx){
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




 const panel=()=>editor.nodes().find(x=>x.type.name==='WeeklySummary')
 const open=()=>{
  const ui=harness(panel().type,panel().props)
  ui.click('Revisión semanal')
  assert.match(text(ui.nodes()),/70 min nuevos/)
  assert(!editor.nodes().some(x=>x.type.name==='PersonalGoal'))
  return ui
 }
 const exercise=d.sessions.find(s=>s.title==='Articulación · seguimiento').results[0]
 const ui=open(),snapshot=JSON.stringify(d)
 assert.match(text(ui.nodes()),/Repaso a 60 BPM · incidencia a 72 BPM/)
 ui.click('Probar 72 BPM')
 assert.match(text(ui.nodes()),/Simulación · 1 cambio/)
 ui.click('Quitar último cambio')
 assert.match(text(ui.nodes()),/Probar 72 BPM/)
 ui.click('Probar 72 BPM')
 ui.click('Usar cambios y ver reparto')
 assert.equal(JSON.stringify(d),snapshot)
 editor.click('Quitar selección')
 editor.nodes().find(x=>x.props.type==='checkbox').props.onChange({target:{checked:true}})
 exercise.effort=8
 editor.click('Añadir 1 sesión al calendario')
 assert.equal(saves,0)
 assert.equal(d.agenda.length,previous)
 assert.match(text(editor.nodes()),/Han cambiado los registros/)
 assert.notEqual(panel().props.w.tempi?.[6],72)
 exercise.effort=3
 const again=open()
 again.click('Probar 72 BPM')
 again.click('Usar cambios y ver reparto')
 editor.click('Volver a ajustar')
 assert.equal(panel().props.w.tempi[6],72)
 exercise.effort=9
 editor.click('Guardar solo los ajustes')
 assert.equal(saves,0);assert.notEqual(d.weeklyPlans.at(-1).tempi?.[6],72)
 assert.match(text(editor.nodes()),/Han cambiado los registros/)
 console.log('OK interfaz simulada · tempo, deshacer, bloqueo de calendario y ajustes obsoletos, vuelta al borrador')
}finally{rmSync(dir,{recursive:true,force:true})}
