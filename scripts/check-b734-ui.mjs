import {readFileSync} from 'node:fs'
import {build} from 'esbuild'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {reviewFixture} from './b734-fixture.mjs'
import {routineSources,routineMatches} from '../app/routines.mjs'
import {today} from '../app/model.js'
import {findPlan,occurrenceFor} from '../app/agenda.mjs'
import assert from 'node:assert/strict'
const dir=mkdtempSync(join(tmpdir(),'aire-b75-'))
try{
 const path=join(dir,'ui.mjs')
 await build({stdin:{contents:"export {Plan} from './app/Plan';export {RoutinePicker} from './app/RoutinePicker';export {WeekEditor} from './app/WeekPlanner'",resolveDir:process.cwd()},bundle:true,jsx:'automatic',platform:'node',format:'esm',outfile:path,define:{'process.env.NODE_ENV':'"production"'},plugins:[{name:'hooks',setup(ctx){
 ctx.onLoad({filter:/\/app\/model\.js$/},args=>({contents:readFileSync(args.path,'utf8').replace(/export function today\(\)\{[^\n]+/,"export function today(){return '2026-12-26'}")}))
 ctx.onResolve({filter:/^react$/},x=>/\/app\/(AgendaViews|RoutinePicker|RoutineDraft|SavedRoutineEditor|RoutineDifferences|WeekPlanner|Plan)\.tsx$/.test(x.importer)?{path:'hooks',namespace:'mock'}:null)
 ctx.onLoad({filter:/.*/,namespace:'mock'},()=>({contents:['useState','useRef','useMemo','useEffect'].map(k=>'export const '+k+'=(...a)=>globalThis.b75.'+k+'(...a)').join('\n')}))
 }}]})
 const {Plan,RoutinePicker,WeekEditor}=await import(pathToFileURL(path))
 const text=x=>Array.isArray(x)?x.map(text).join(''):typeof x==='string'||typeof x==='number'?String(x):x?.props?text(x.props.children):''
 function* walk(node){if(Array.isArray(node))for(const x of node)yield* walk(x);else if(node?.props){yield node;yield* walk(node.props.children)}}
 function harness(component,props){
  let i=0;const cache=[]
  const hooks={useState(init){const k=i++;if(!(k in cache))cache[k]=typeof init==='function'?init():init;return [cache[k],v=>cache[k]=typeof v==='function'?v(cache[k]):v]},useRef(init){return cache[i++]??={current:init}},useMemo(fn){return fn()}}
  function nodes(){i=0;globalThis.b75=hooks;return [...walk(component(props))]}
  function click(t){const el=nodes().find(x=>x.type==='button'&&text(x).trim()===t);assert(el&&!el.props.disabled,t);el.props.onClick()}
  return {nodes,click}
 }

 const day='2026-12-26',d=reviewFixture(day),snap=JSON.stringify(d),history=structuredClone(d.sessions)
 let updates=0,studied,planned
 const update=()=>updates++

 const form={}
 const fields=(b,keys,change)=>{for(const key of keys.split(' '))form[key]=v=>{b[key]=v;change()};return null}
 const picker=harness(RoutinePicker,{d,day,update,fields,onStudy:p=>studied=p,onPlan:id=>planned=id})
 const child=(ui,name,index=0)=>{
  const x=ui.nodes().filter(n=>n.type.name===name)[index];assert(x,name)
  return harness(x.type,x.props)
 }
 const p=d.standalone.at(-1),t=d.templates.at(-1)
 function fromPicker(){
  const x=picker.nodes().find(n=>n.type.name==='RoutineDifferences'&&n.props.template===t)
  assert(x);return harness(x.type,x.props)
 }
 const checkboxes=ui=>ui.nodes().filter(x=>x.type==='input'&&x.props.type==='checkbox')
 const change=(x,checked)=>x.props.onChange({target:{checked}})
 const button=(ui,label)=>ui.nodes().find(n=>n.type==='button'&&text(n)===label)
 let ui=fromPicker()
 ui.click('Comparar sesiones · 1')
 assert(button(ui,'Revisar selección').props.disabled)
 assert.equal(checkboxes(ui).length,3)
 assert.match(text(ui.nodes()),/72 BPM60 BPM/)
 change(checkboxes(ui)[1],true)
 ui.click('Revisar selección')
 assert.match(text(ui.nodes()),/72 BPM60 BPM/);assert.doesNotMatch(text(ui.nodes()),/Centro y agudo/)
 ui.click('Seguir comparando');assert(checkboxes(ui)[1].props.checked)
 ui.click('Cancelar')
 assert.equal(JSON.stringify(d),snap);assert.equal(updates,0)
 console.log('OK Mis rutinas, revisar una diferencia, seguir comparando y cancelar sin modificar datos.')
 ui.click('Comparar sesiones · 1')
 change(checkboxes(ui)[1],true);ui.click('Revisar selección')
 const save=button(ui,'Aplicar a esta sesión');save.props.onClick();save.props.onClick()
 assert.equal(updates,1);assert.equal(p.items[1].bpm,'60');assert.equal(p.items[0].min,6)
 ui.click('Deshacer')
 assert.equal(JSON.stringify(d),snap);assert.equal(updates,2)
 ui.click('Cancelar')
 console.log('OK Recuperación selectiva desde Rutinas, doble pulsación y deshacer.')
 const plan=harness(Plan,{d,p,c:null,update,fields})
 ui=child(plan,'RoutineDifferences')
 ui.click('Comparar con rutina');ui.click('Usar rutina completa')
 assert(checkboxes(ui).every(x=>x.props.disabled&&x.props.checked))
 ui.click('Revisar selección')
 assert.match(text(ui.nodes()),/Tras el cambio 15 min/)
 ui.click('Aplicar a esta sesión')
 assert.equal(p.items[0].min,5);assert.equal(p.items[1].reg,'Centro')
 assert.match(text(ui.nodes()),/coinciden con la rutina actual/)
 ui.click('Listo')
 assert.match(text(ui.nodes()),/Coincide con/)
 assert(!fromPicker().nodes().length)
 assert.deepEqual(d.sessions,history)
 console.log('OK Planificación, restauración completa, duración actualizada y desaparición del aviso de diferencias.')
 p.items[0].min++
 const other=d.cycles[0].plans.at(-1)
 other.items[1].bpm='68'
 ui=fromPicker();ui.click('Comparar sesiones · 2')
 const select=ui.nodes().find(x=>x.type==='select');assert(select)
 select.props.onChange({target:{value:other.id}})
 change(checkboxes(ui)[0],true)
 select.props.onChange({target:{value:p.id}})
 assert(!checkboxes(ui)[0].props.checked)
 ui.click('Usar rutina completa');ui.click('Revisar selección')
 occurrenceFor(d,p.id).time='09:15'
 const before=structuredClone(d)
 ui.click('Aplicar a esta sesión')
 assert.match(text(ui.nodes()),/han cambiado/);assert.deepEqual(d,before)
 console.log('OK Seleccionar entre dos fechas, limpiar la selección y bloquear una edición obsoleta.')
}finally{rmSync(dir,{recursive:true,force:true})}
