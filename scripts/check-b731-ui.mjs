import {readFileSync} from 'node:fs'
import {build} from 'esbuild'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {routineFixture as reviewFixture} from './b729-fixture.mjs'
import {routineSources,routineMatches} from '../app/routines.mjs'
import {today} from '../app/model.js'
import {findPlan,occurrenceFor} from '../app/agenda.mjs'
import assert from 'node:assert/strict'
const dir=mkdtempSync(join(tmpdir(),'aire-b75-'))
try{
 const path=join(dir,'ui.mjs')
 await build({stdin:{contents:"export {NewSessionSheet} from './app/AgendaViews';export {RoutinePicker} from './app/RoutinePicker';export {WeekEditor} from './app/WeekPlanner'",resolveDir:process.cwd()},bundle:true,jsx:'automatic',platform:'node',format:'esm',outfile:path,define:{'process.env.NODE_ENV':'"production"'},plugins:[{name:'hooks',setup(ctx){
 ctx.onLoad({filter:/\/app\/model\.js$/},args=>({contents:readFileSync(args.path,'utf8').replace(/export function today\(\)\{[^\n]+/,"export function today(){return '2026-12-26'}")}))
 ctx.onResolve({filter:/^react$/},x=>/\/app\/(AgendaViews|RoutinePicker|RoutineDraft|WeekPlanner)\.tsx$/.test(x.importer)?{path:'hooks',namespace:'mock'}:null)
 ctx.onLoad({filter:/.*/,namespace:'mock'},()=>({contents:['useState','useRef','useMemo'].map(k=>'export const '+k+'=(...a)=>globalThis.b75.'+k+'(...a)').join('\n')}))
 }}]})
 const {NewSessionSheet,RoutinePicker,WeekEditor}=await import(pathToFileURL(path))
 const text=x=>Array.isArray(x)?x.map(text).join(''):typeof x==='string'||typeof x==='number'?String(x):x?.props?text(x.props.children):''
 function* walk(node){if(Array.isArray(node))for(const x of node)yield* walk(x);else if(node?.props){yield node;yield* walk(node.props.children)}}
 function harness(component,props){
  let i=0;const cache=[]
  const hooks={useState(init){const k=i++;if(!(k in cache))cache[k]=typeof init==='function'?init():init;return [cache[k],v=>cache[k]=typeof v==='function'?v(cache[k]):v]},useRef(init){return cache[i++]??={current:init}},useMemo(fn){return fn()}}
  function nodes(){i=0;globalThis.b75=hooks;return [...walk(component(props))]}
  function click(t){const el=nodes().find(x=>x.type==='button'&&text(x).trim()===t);assert(el&&!el.props.disabled,t);el.props.onClick()}
  return {nodes,click}
 }

 const day='2026-12-26',d=reviewFixture(day),snap=JSON.stringify(d)
 let updates=0,studied,planned
 const update=()=>updates++
 const picker=harness(RoutinePicker,{d,day,update,onStudy:p=>studied=p,onPlan:id=>planned=id})
 function begin(picker){
  picker.click('Crear rutina personalizada')
  const x=picker.nodes().find(x=>x.type.name==='RoutineDraft')
  return harness(x.type,x.props)
 }
 const edit=begin(picker)
 assert.match(text(edit.nodes()),/15 min en total/)
 assert.match(text(edit.nodes()),/2 de 3 intentos limpios/)
 edit.click('Usar para repasar')
 assert.match(text(edit.nodes()),/Referencia pendiente de verificación/)
 const limit=edit.nodes().find(x=>x.props['aria-label']==='Límite en minutos')
 limit.props.onChange({target:{value:'10'}})
 assert(edit.nodes().find(x=>text(x)==='Guardar como rutina').props.disabled)
 globalThis.confirm=()=>true
 edit.click('Actualizar propuesta')
 assert.match(text(edit.nodes()),/10 min en total/)
 edit.click('Volver a rutinas')
 assert.equal(JSON.stringify(d),snap);assert.equal(updates,0)
 const fresh=begin(picker)
 fresh.click('Guardar como rutina')
 assert.equal(updates,1);const saved=d.templates.at(-1)
 picker.nodes().find(x=>x.type==='button'&&/^Estudiar .+/.test(x.props['aria-label'])).props.onClick();assert.equal(studied.id,saved.id)
 picker.click('Planificar');assert.equal(planned,'template:'+saved.id)
 console.log('OK Controles de Inicio, alternativa de repaso, verificación, cambio de tiempo, cancelar y reutilizar.')
 let entry
 const sheet=harness(NewSessionSheet,{d,initialDay:day,close(){},update,onCreated:e=>entry=e})
 sheet.click('Desde rutina o tanda')
 const nested=sheet.nodes().find(x=>x.type===RoutinePicker)
 const editing=begin(harness(nested.type,nested.props))
 editing.nodes().find(x=>x.props.type==='text').props.onChange({target:{value:'Repaso personal'}})
 editing.click('Guardar como rutina')
 assert.equal(updates,2);assert.equal(d.agenda.length,JSON.parse(snap).agenda.length)
 assert(sheet.nodes().some(x=>x.type==='b'&&text(x)==='Repaso personal'))
 sheet.click('Crear y programar')
 assert.equal(updates,3);assert.equal(entry.p.title,'Repaso personal')
 assert.equal(occurrenceFor(d,entry.p.id).date,day)
 assert.notEqual(entry.p.id,d.templates.at(-1).id)
 console.log('OK Creación desde Plan, selección automática de la plantilla y confirmación de agenda separada.')
}finally{rmSync(dir,{recursive:true,force:true})}
