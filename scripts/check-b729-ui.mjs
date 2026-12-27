import {build} from 'esbuild'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {reviewFixture} from './b729-fixture.mjs'
import {weekDays,addDays,setDayLabel} from '../app/agenda.mjs'
import {readFileSync} from 'node:fs'
const today=()=>'2026-12-26'
import {prepare} from '../app/identity.mjs'
import {weekSettings,storeWeek} from '../app/week.mjs'
import assert from 'node:assert/strict'
const dir=mkdtempSync(join(tmpdir(),'aire-b71-'))
try{
 const path=join(dir,'week.mjs')
 await build({entryPoints:['app/WeekPlanner.tsx'],bundle:true,jsx:'automatic',platform:'node',format:'esm',outfile:path,define:{'process.env.NODE_ENV':'"production"'},plugins:[{name:'week-hooks',setup(ctx){
 ctx.onLoad({filter:/\/app\/model\.js$/},args=>({contents:readFileSync(args.path,'utf8').replace(/export function today\(\)\{[^\n]+/,"export function today(){return '2026-12-26'}")}))
 ctx.onResolve({filter:/^react$/},x=>(x.importer.endsWith('/app/WeekPlanner.tsx')||x.importer.endsWith('/app/WeekAdapt.tsx')||x.importer.endsWith('/app/WeeklyTechnique.tsx'))?{path:'hooks',namespace:'mock'}:null)
 ctx.onLoad({filter:/.*/,namespace:'mock'},()=>({contents:['useState','useRef','useMemo'].map(k=>'export const '+k+'=(...a)=>globalThis.b71.'+k+'(...a)').join('\n')}))
 }}]})
 const {WeekEditor,WeeklyPlanner,WeekProgress}=await import(pathToFileURL(path))
 for(const alert of [false,true]){
 const d=reviewFixture(today(),alert),day=today(),previous=d.agenda.length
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

 const open=()=>{
  editor.click('Adaptar lo que queda de semana')
  const x=editor.nodes().find(x=>x.type.name==='WeekAdapt')
  return harness(x.type,x.props)
 }
 const original=JSON.stringify(d)
 open().click('Volver sin aplicar')
 assert.equal(JSON.stringify(d),original)
 const panel=open()
 if(alert){
  assert.match(text(panel.nodes()),/aviso de fatiga/)
  panel.click('Confirmar cambio de fecha')
  assert.match(text(parent.nodes()),/cambiado la fecha/)
 }else{
  const checkbox=()=>panel.nodes().find(x=>x.props.type==='checkbox')
  checkbox().props.onChange({target:{checked:false}})
  assert(panel.nodes().find(x=>text(x)==='Añadir 0 min al calendario').props.disabled)
  checkbox().props.onChange({target:{checked:true}})
  panel.click('Añadir 3 min al calendario')
  assert.equal(d.agenda.length,previous+1)
 }
 assert.equal(saves,1);assert.equal(chosen,addDays(day,1))
 parent.click('Deshacer')
 assert.equal(saves,2);assert.equal(d.agenda.length,previous)
 if(alert)assert.equal(chosen,day)
 console.log('OK Controles simulados, cancelar, confirmar y deshacer · '+(alert?'cambio de día':'minutos pendientes'))
 }
}finally{rmSync(dir,{recursive:true,force:true})}
