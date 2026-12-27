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

 const prior=JSON.stringify(d)
 const rows=()=>editor.nodes().filter(x=>x.props.className==='day726'&&!x.props.hidden)
 const strip=()=>editor.nodes().find(x=>x.props.className==='strip726').props.children
 const select=i=>strip()[i].props.onClick()
 const find=key=>editor.nodes().find(x=>x.props['aria-label']===key)
 const change=(key,v)=>find(key).props.onChange({target:{value:String(v)}})
 const summary=()=>text(editor.nodes().find(x=>x.props.className==='overview726'))
 const dates=weekDays(start),minutes=i=>'Minutos '+dates[i],time=i=>'Hora '+dates[i]
 assert.equal(strip().length,7);assert.equal(rows().length,1);assert(strip()[0].props['aria-pressed'])
 assert(summary().includes('135 min'));assert(summary().includes('70 min'))
 select(6);assert(text(rows()).includes('Descanso'));assert(!find(minutes(6)))
 select(1);change(time(1),'23:59');assert(summary().includes('111 min'))
 select(0);editor.click('Usar 30 min en 4 días')
 assert.equal(find(minutes(1)).props.value,30);assert.equal(find(time(1)).props.value,'23:59')
 assert.equal(find(minutes(2)).props.value,10)
 editor.click('Deshacer');assert.equal(find(minutes(1)).props.value,25)
 assert.equal(find(time(1)).props.value,'23:59')
 change(minutes(0),'');assert.equal(summary(),'');assert(strip()[0].props['data-error'])
 select(4);select(0);assert.equal(find(minutes(0)).props.value,'')
 change(minutes(0),1);editor.click('Usar 1 min en 4 días')
 assert(summary().includes('Faltan al menos 55 min'))
 editor.click('Ejercicios');editor.click('Tiempo');assert.equal(find(minutes(5)).props.value,1)
 editor.click('Ver reparto semanal');editor.click('Volver a ajustar');editor.click('Deshacer')
 assert.equal(find(minutes(5)).props.value,20)
 assert.equal(saves,0);assert.equal(JSON.stringify(d),prior)
 console.log('OK Día seleccionado, horarios, edición, copia, deshacer, déficit y vista previa sin escrituras.')
}finally{rmSync(dir,{recursive:true,force:true})}
