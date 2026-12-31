import {build} from 'esbuild'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {reviewFixture} from './b75-fixture.mjs'
import {routineSources,routineMatches} from '../app/routines.mjs'
import {today} from '../app/model.js'
import {findPlan,occurrenceFor} from '../app/agenda.mjs'
import assert from 'node:assert/strict'
const dir=mkdtempSync(join(tmpdir(),'aire-b75-'))
try{
 const path=join(dir,'ui.mjs')
 await build({stdin:{contents:"export {NewSessionSheet} from './app/AgendaViews';export {RoutinePicker} from './app/RoutinePicker';export {WeekEditor} from './app/WeekPlanner'",resolveDir:process.cwd()},bundle:true,jsx:'automatic',platform:'node',format:'esm',outfile:path,define:{'process.env.NODE_ENV':'"production"'},plugins:[{name:'hooks',setup(ctx){
 ctx.onResolve({filter:/^react$/},x=>/\/app\/(AgendaViews|RoutinePicker|WeekPlanner)\.tsx$/.test(x.importer)?{path:'hooks',namespace:'mock'}:null)
 ctx.onLoad({filter:/.*/,namespace:'mock'},()=>({contents:['useState','useRef','useMemo'].map(k=>'export const '+k+'=(...a)=>globalThis.b75.'+k+'(...a)').join('\n')}))
 }}]})
 const {NewSessionSheet,RoutinePicker,WeekEditor}=await import(pathToFileURL(path))
 const d=reviewFixture(),day=today(),sources=routineSources(d),group=sources.find(x=>x.kind==='group')
 assert(group)
 assert.equal(new Set(sources.map(x=>x.key)).size,sources.length)
 assert(routineMatches(group,'TANDA sonido'))
 assert.equal(group.p.items.every(b=>b.group===0),true)
 const original=JSON.stringify(d.savedGroups),history=JSON.stringify(d.sessions)
 const text=x=>Array.isArray(x)?x.map(text).join(''):typeof x==='string'||typeof x==='number'?String(x):x?.props?text(x.props.children):''
 function* walk(node){if(Array.isArray(node))for(const x of node)yield* walk(x);else if(node?.props){yield node;yield* walk(node.props.children)}}
 function harness(component,props){
  let i=0;const cache=[]
  const hooks={useState(init){const k=i++;if(!(k in cache))cache[k]=typeof init==='function'?init():init;return [cache[k],v=>cache[k]=typeof v==='function'?v(cache[k]):v]},useRef(init){return cache[i++]??={current:init}},useMemo(fn){return fn()}}
  function nodes(){i=0;globalThis.b75=hooks;return [...walk(component(props))]}
  function click(t){const el=nodes().find(x=>x.type==='button'&&text(x).trim()===t);assert(el&&!el.props.disabled,t);el.props.onClick()}
  return {nodes,click}
 }
 let chosen='',study
 const picker=harness(RoutinePicker,{d,onPlan:key=>chosen=key,onStudy:p=>study=p})
 const field=picker.nodes().find(x=>x.type==='input')
 field.props.onChange({target:{value:'Sonido tanda propia'}})
 assert.equal(picker.nodes().filter(x=>x.type==='button').length,2)
 picker.click('Planificar');assert.equal(chosen,group.key)
 picker.nodes().find(x=>x.type==='button'&&/^Estudiar .+/.test(x.props['aria-label'])).props.onClick();assert.deepEqual(study,group.p)
 let created,closed=0,updates=0
 globalThis.alert=e=>{throw Error(e)}
 globalThis.confirm=()=>true
 const preselected=harness(NewSessionSheet,{d,initialDay:day,initialSource:chosen,close:()=>closed++,update:()=>updates++,onCreated:e=>created=e})
 assert(preselected.nodes().some(x=>x.type==='b'&&text(x)===group.p.title))
 preselected.click('Crear y programar')
 assert.equal(closed,1);assert.equal(updates,1)
 assert.equal(occurrenceFor(d,created.p.id).date,day)
 assert.notEqual(created.p.items[0].slotId,group.p.items[0].slotId)
 assert.deepEqual(findPlan(d,created.p.id).p,created.p)
 assert.equal(JSON.stringify(d.savedGroups),original)
 assert.equal(JSON.stringify(d.sessions),history)
 const blank=harness(NewSessionSheet,{d,initialDay:day,close(){},update(){},onCreated(){}})
 blank.click('Desde rutina o tanda')
 const embedded=blank.nodes().find(x=>x.type===RoutinePicker)
 assert(embedded);embedded.props.onSelect(group.key)
 assert(blank.nodes().some(x=>x.type==='b'&&text(x)===group.p.title))
 const week=harness(WeekEditor,{d,day,disabled:false})
 assert(week.nodes().some(x=>x.type==='summary'&&text(x).startsWith('Revisión y propuestas')))
 const hidden=week.nodes().find(x=>x.type==='button'&&text(x).startsWith('Mostrar otras técnicas'))
 assert(hidden);hidden.props.onClick()
 assert(week.nodes().some(x=>x.type==='button'&&text(x)==='Mostrar solo objetivos activos'))
 const goal=week.nodes().find(x=>x.type==='input'&&x.props['aria-label']?.startsWith('Objetivo de '))
 goal.props.onChange({target:{value:'0'}})
 assert(week.nodes().some(x=>x.type==='input'&&x.props['aria-label']===goal.props['aria-label']))
 const agenda=d.agenda.length
 week.click('Ver reparto semanal');assert.equal(d.agenda.length,agenda)
 week.click('Quitar selección')
 assert(week.nodes().find(x=>x.type==='button'&&text(x)==='Sin sesiones seleccionadas').props.disabled)
 week.click('Seleccionar todas')
 assert(week.nodes().some(x=>x.type==='button'&&text(x).startsWith('Añadir ')&&!x.props.disabled))
 console.log('OK catálogo común, búsqueda, selección de tanda, programación independiente, objetivos y selección del reparto')
}finally{rmSync(dir,{recursive:true,force:true})}
