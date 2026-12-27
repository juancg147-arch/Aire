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




 const original=JSON.stringify(d)
 const visible=()=>editor.nodes().filter(x=>x.props.className==='pane716').map(x=>!x.props.hidden)
 const find=label=>editor.nodes().find(x=>x.props['aria-label']===label)
 const input=(el,v)=>el.props.onChange({target:{value:String(v)}})
 assert.deepEqual(visible(),[true,false,false])
 input(find('Objetivo de Articulación'),12)
 editor.click('Ejercicios')
 assert.deepEqual(visible(),[false,true,false])
 const exercise=()=>editor.nodes().find(x=>x.type.name==='Choice'&&x.props.c===6)
 const expand=()=>[...walk(exercise().type(exercise().props))]
 assert.match(text(expand().find(x=>x.type==='summary')),/12 min/)
 const tempo=()=>expand().find(x=>x.props['aria-label']==='Tempo semanal Articulación')
 input(tempo(),66)
 editor.click('Ajustes')
 assert.deepEqual(visible(),[false,false,true])
 input(find('Máximo por tanda'),1)
 assert.match(text(editor.nodes().find(x=>x.props.role==='alert')),/Ajustes/)
 assert(editor.nodes().find(x=>x.type==='button'&&text(x)==='Ver reparto semanal').props.disabled)
 input(find('Máximo por tanda'),25)
 editor.click('Tiempo')
 assert.equal(find('Objetivo de Articulación').props.value,12)
 editor.click('Ejercicios')
 assert.equal(tempo().props.value,66)
 assert.match(text(expand().find(x=>x.type==='summary')),/66 BPM/)
 input(tempo(),1001)
 editor.click('Tiempo')
 assert.match(text(editor.nodes().find(x=>x.props.role==='alert')),/Ejercicios/)
 input(tempo(),66)
 editor.click('Ver reparto semanal')
 assert.equal(editor.nodes().filter(x=>x.type==='button'&&text(x).includes('ajustar')).length,1)
 editor.click('Volver a ajustar')
 assert.equal(tempo().props.value,66)
 assert.equal(JSON.stringify(d),original);assert.equal(saves,0)
 console.log('OK tres secciones, minutos y tempo conservados, validación por sección y regreso de la vista previa sin escritura')
}finally{rmSync(dir,{recursive:true,force:true})}
