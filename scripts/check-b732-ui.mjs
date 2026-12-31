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
 ctx.onResolve({filter:/^react$/},x=>/\/app\/(AgendaViews|RoutinePicker|RoutineDraft|WeekPlanner|Plan)\.tsx$/.test(x.importer)?{path:'hooks',namespace:'mock'}:null)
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

 const day='2026-12-26',d=reviewFixture(day),snap=JSON.stringify(d)
 let updates=0,studied,planned
 const update=()=>updates++

 const form={}
 const fields=(b,keys,change)=>{for(const key of keys.split(' '))form[key]=v=>{b[key]=v;change()};return null}
 const picker=harness(RoutinePicker,{d,day,update,fields,onStudy:p=>studied=p,onPlan:id=>planned=id})
 const child=(ui,name,index=0)=>{
  const x=ui.nodes().filter(n=>n.type.name===name)[index];assert(x,name)
  return harness(x.type,x.props)
 }
 picker.click('Crear rutina personalizada')
 const ui=child(picker,'RoutineDraft')
 const field=name=>{const x=ui.nodes().find(n=>n.props['aria-label']===name);assert(x,name);return x}
 const click=name=>{const x=field(name);assert(!x.props.disabled,name);x.props.onClick()}
 const set=(name,v)=>field(name).props.onChange({target:{value:String(v)}})
 const rows=()=>ui.nodes().filter(n=>n.props.className==='row731')
 const labels=()=>rows().map(x=>text(x.props.children[1]).split(' min')[0])
 assert.equal(rows().length,3)
 click('Duplicar Flexibilidad 2')
 assert.equal(rows().length,4);assert.match(text(ui.nodes()),/Sobran 6 min/)
 assert(ui.nodes().find(n=>text(n)==='Guardar como rutina').props.disabled)
 set('Minutos de Flexibilidad 3',2);set('Límite en minutos',17)
 click('Ajustar Flexibilidad 3')
 const modal=child(ui,'ExerciseEdit')
 modal.nodes();form.bpm('72');modal.nodes();form.reg('Centro');modal.click('Aplicar a este ejercicio')
 assert.match(text(rows()[2]),/72 BPM/);assert.match(text(rows()[1]),/60 BPM/)
 click('Subir Flexibilidad 3');assert.match(text(rows()[1]),/72 BPM/)
 ui.click('Deshacer');assert.match(text(rows()[2]),/72 BPM/)
 const drag=ui.nodes().filter(n=>n.props.draggable)[2]
 drag.props.onDragStart({dataTransfer:{setData(){}}})
 rows()[0].props.onDrop({preventDefault(){}})
 assert.match(text(rows()[0]),/72 BPM/)
 assert(field('Subir Flexibilidad 1').props.disabled)
 click('Quitar Flexibilidad 1');assert.equal(rows().length,3)
 ui.click('Deshacer');assert.equal(rows().length,4)
 assert.equal(JSON.stringify(d),snap)
 console.log('OK Duplicar, ajustar tempo, mover con flechas y arrastre, eliminar y deshacer en el borrador.')
 const add=child(ui,'AddRoutineExercise')
 const select=add.nodes().find(n=>n.type==='select')
 const choice=select.props.children[1].find(x=>x.props.value!==field('Ejercicio de Flexibilidad 1').props.value)
 select.props.onChange({target:{value:choice.props.value}})
 add.click('Añadir a la rutina')
 assert.equal(rows().length,5);assert.equal(field('Ejercicio de Flexibilidad 2').props.value,choice.props.value)
 ui.click('Deshacer')
 click('Ajustar Flexibilidad 1')
 const cancel=ui.nodes().find(x=>x.type.name==='ExerciseEdit')
 cancel.props.close()
 assert.equal(updates,0)
 ui.click('Guardar como rutina')
 assert.equal(updates,1)
 picker.nodes().find(x=>x.type==='button'&&/^Estudiar .+/.test(x.props['aria-label'])).props.onClick()
 assert.deepEqual(studied.items.map(b=>b.c),[4,1,4,6])
 assert.equal(studied.items[0].reg,'Centro')
 assert.equal(+studied.items[0].bpm,72)
 assert.equal(+studied.items[2].bpm,60)
 assert.equal(d.agenda.length,JSON.parse(snap).agenda.length)
 console.log('OK Elegir otro ejercicio de la misma técnica, cancelar el editor y guardar la versión elegida.')
}finally{rmSync(dir,{recursive:true,force:true})}
