import {build} from 'esbuild'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {reviewFixture} from './b74-fixture.mjs'
import {weekDays,addDays,setDayLabel} from '../app/agenda.mjs'
import {today} from '../app/model.js'
import {prepare} from '../app/identity.mjs'
import {weekSettings,storeWeek} from '../app/week.mjs'
import assert from 'node:assert/strict'
const dir=mkdtempSync(join(tmpdir(),'aire-b71-'))
try{
 const path=join(dir,'week.mjs')
 await build({entryPoints:['app/WeekPlanner.tsx'],bundle:true,jsx:'automatic',platform:'node',format:'esm',outfile:path,define:{'process.env.NODE_ENV':'"production"'},plugins:[{name:'week-hooks',setup(ctx){
 ctx.onResolve({filter:/^react$/},x=>(x.importer.endsWith('/app/WeekPlanner.tsx')||x.importer.endsWith('/app/WeeklyTechnique.tsx'))?{path:'hooks',namespace:'mock'}:null)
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
 function tech(){
  const cmp=child('ReviewPanel').find(x=>x.type.name==='TechniqueReview')
  return [...walk(cmp.type(cmp.props))]
 }
 function exercise(c){
  const node=editor.nodes().find(x=>x.type.name==='Choice'&&x.props.c===c)
  const input=[...walk(node.type(node.props))].find(x=>x.type.name==='TechniqueEditor')
  return harness(input.type,input.props)
 }
 const cfg=()=>editor.nodes().find(x=>x.type.name==='Choice'&&x.props.c===6).props.w
 button(tech(),'Usar propuesta de sonido')
 assert.equal(cfg().settings[1].noteRoute[0].on,9)
 button(tech(),'Usar propuesta de flexibilidad')
 assert.equal(cfg().settings[4].reg,'Do4 a Sol4')
 button(tech(),'Usar propuesta de articulación')
 assert.equal(cfg().settings[6].attempt,4)
 const notes=exercise(1)
 notes.click('Editar notas de esta semana')
 const dialog=notes.nodes().find(x=>x.type.name==='NoteEditor')
 assert(dialog.props.weekly&&dialog.props.template)
 const route=structuredClone(dialog.props.b.noteRoute)
 route[0].off=12
 dialog.props.save(route)
 assert.equal(cfg().settings[1].noteRoute[0].off,12)
 const standard=exercise(6)
 const edits=standard.nodes().filter(x=>x.type==='input')
 assert.equal(edits.length,7)
 edits[1].props.onChange({target:{value:'Ligado'}})
 assert.equal(cfg().settings[6].articulation,'Ligado')
 const select=editor.nodes().find(x=>x.type.name==='Choice'&&x.props.c===4)
 select.props.change('exercises',4,select.props.xs.find(x=>x.id!==select.props.w.exercises[4]).id)
 assert.equal(cfg().settings[4],null)
 assert.equal(d.agenda.length,previous)
 editor.click('Ver reparto semanal')
 const boxes=editor.nodes().filter(x=>x.type==='input'&&x.props.type==='checkbox')
 assert(boxes.length)
 editor.click('Añadir '+boxes.length+(boxes.length===1?' sesión':' sesiones')+' al calendario')
 assert.equal(d.agenda.length,previous+boxes.length)
 assert.equal(d.weeklyPlans.find(w=>w.start===start).settings[1].noteRoute[0].off,12)
 assert(d.standalone.some(p=>p.items.some(b=>b.articulation==='Ligado'&&b.attempt==='4')))
 parent.click('Deshacer')
 assert.equal(d.agenda.length,previous)
 console.log('OK React simulado · propuestas, edición por nota, articulación, sustitución, aprobación y retirada del lote')
}finally{rmSync(dir,{recursive:true,force:true})}
