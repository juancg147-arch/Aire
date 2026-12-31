import {readFileSync} from 'node:fs'
import {build} from 'esbuild'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {reviewFixture} from './b733-fixture.mjs'
import {routineSources,routineMatches} from '../app/routines.mjs'
import {today} from '../app/model.js'
import {findPlan,occurrenceFor} from '../app/agenda.mjs'
import assert from 'node:assert/strict'
const dir=mkdtempSync(join(tmpdir(),'aire-b75-'))
try{
 const path=join(dir,'ui.mjs')
 await build({stdin:{contents:"export {NewSessionSheet} from './app/AgendaViews';export {RoutinePicker} from './app/RoutinePicker';export {WeekEditor} from './app/WeekPlanner'",resolveDir:process.cwd()},bundle:true,jsx:'automatic',platform:'node',format:'esm',outfile:path,define:{'process.env.NODE_ENV':'"production"'},plugins:[{name:'hooks',setup(ctx){
 ctx.onLoad({filter:/\/app\/model\.js$/},args=>({contents:readFileSync(args.path,'utf8').replace(/export function today\(\)\{[^\n]+/,"export function today(){return '2026-12-26'}")}))
 ctx.onResolve({filter:/^react$/},x=>/\/app\/(AgendaViews|RoutinePicker|RoutineDraft|SavedRoutineEditor|WeekPlanner|Plan)\.tsx$/.test(x.importer)?{path:'hooks',namespace:'mock'}:null)
 ctx.onLoad({filter:/.*/,namespace:'mock'},()=>({contents:['useState','useRef','useMemo','useEffect'].map(k=>'export const '+k+'=(...a)=>globalThis.b75.'+k+'(...a)').join('\n')}))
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
 const act=(ui,label)=>{
  const x=ui.nodes().find(n=>n.props['aria-label']===label)
  assert(x&&!x.props.disabled,label);x.props.onClick()
 }
 const checkboxes=ui=>ui.nodes().filter(x=>x.type==='input'&&x.props.type==='checkbox')
 const manage=verb=>{act(picker,verb+' Técnica semanal');return child(picker,'SavedRoutineEditor')}
 const orig=d.templates.at(-1),first=orig.items[0].name,second=orig.items[1].name
 let ui=manage('Editar')
 act(ui,'Duplicar '+second+' 2')
 assert.equal(ui.nodes().filter(x=>x.props.className==='row731').length,4)
 act(ui,'Subir '+second+' 2')
 ui.click('Deshacer')
 act(ui,'Quitar '+first+' 1')
 ui.click('Cancelar')
 assert.equal(JSON.stringify(d),snap);assert.equal(updates,0)
 console.log('OK Reordenar, duplicar, deshacer y salir sin guardar no cambia el diario.')
 ui=manage('Editar')
 act(ui,'Ajustar '+second+' 2')
 const modal=child(ui,'ExerciseEdit')
 modal.nodes();form.bpm('72');modal.click('Aplicar a este ejercicio')
 assert.match(text(ui.nodes()),/72 BPM/)
 ui.click('Revisar cambios')
 assert.equal(checkboxes(ui).length,2);assert(checkboxes(ui).every(x=>!x.props.checked))
 assert.match(text(ui.nodes()),/Con otra versión · 1/)
 checkboxes(ui)[0].props.onChange({target:{checked:true}})
 ui.click('Seguir editando');ui.click('Revisar cambios')
 assert(checkboxes(ui).every(x=>!x.props.checked))
 checkboxes(ui)[1].props.onChange({target:{checked:true}})
 assert.equal(JSON.stringify(d),snap)
 ui.click('Guardar y actualizar 1 sesión')
 assert.equal(updates,1)
 picker.nodes().find(x=>x.type==='button'&&/^Estudiar .+/.test(x.props['aria-label'])).props.onClick()
 assert.equal(+studied.items[1].bpm,72)
 assert.equal(+d.cycles[0].plans.at(-1).items[1].bpm,72)
 assert.equal(+d.standalone.at(-2).items[1].bpm,60)
 assert.deepEqual(d.sessions,history)
 console.log('OK Ajustar tempo, revisar, volver a editar y aplicar a una única fecha. Estudio recibe el nuevo tempo.')
 ui=manage('Duplicar')
 ui.click('Revisar cambios');assert.equal(checkboxes(ui).length,0)
 ui.click('Guardar copia');assert.equal(updates,2)
 picker.click('Planificar')
 const copy=d.templates.at(-1)
 assert.equal(planned,'template:'+copy.id)
 assert.notEqual(copy.id,orig.id)
 let created
 const sheet=harness(NewSessionSheet,{d,fields,initialDay:'2026-12-31',initialSource:planned,close(){},update,onCreated:e=>created=e})
 const submit=sheet.nodes().filter(n=>n.type==='button').at(-1)
 assert(!submit.props.disabled);submit.props.onClick()
 assert.equal(created.p.routineId,copy.id)
 assert.equal(+created.p.items[1].bpm,72)
 console.log('OK Duplicar y planificar crea una sesión vinculada únicamente a la copia.')
 ui=manage('Editar')
 const input=ui.nodes().find(n=>n.type==='input'&&n.props.type==='text')
 input.props.onChange({target:{value:'Técnica semanal revisada'}})
 const agenda=structuredClone(d.agenda),cycles=structuredClone(d.cycles)
 ui.click('Revisar cambios');ui.click('Guardar solo la rutina')
 assert.deepEqual(d.agenda,agenda);assert.deepEqual(d.cycles,cycles)
 assert(d.templates.some(t=>t.title==='Técnica semanal revisada'))
 const embedded=harness(RoutinePicker,{d,day,update,fields,onSelect(){}})
 assert(!embedded.nodes().some(n=>n.type==='button'&&['Editar','Duplicar'].includes(text(n))))
 console.log('OK El cambio de nombre aislado respeta la agenda y el selector integrado sigue simplificado.')
}finally{rmSync(dir,{recursive:true,force:true})}
