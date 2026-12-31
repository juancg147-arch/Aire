import assert from 'node:assert/strict'
import {readStudyView,rememberStudyView} from '../app/study-view.mjs'

const map=new Map([['unrelated','untouched']])
const host={localStorage:{getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)}}
assert.equal(readStudyView(host),0)
assert.equal(map.size,1)
for(const i of [1,2,0,2]){
 rememberStudyView(i,host)
 assert.equal(readStudyView(host),i)
 assert.equal(map.size,2)
}
assert.equal(map.get('unrelated'),'untouched')
for(const invalid of [-1,3,1.5,'1',null,undefined])rememberStudyView(invalid,host)
assert.equal(readStudyView(host),2)
const key=[...map.keys()].find(k=>k!=='unrelated')
assert.equal(map.get(key),'focus')
for(const invalid of ['','9','null','[object Object]','other']){
 map.set(key,invalid)
 assert.equal(readStudyView(host),0)
 assert.equal(map.get(key),invalid)
}
for(const restricted of [{},{get localStorage(){throw Error('denied')}},{localStorage:{getItem(){throw Error('denied')},setItem(){throw Error('quota')}}}]){
 assert.equal(readStudyView(restricted),0)
 assert.doesNotThrow(()=>rememberStudyView(1,restricted))
}
console.log('OK Estudio · tres vistas, primera visita, valores inválidos y almacenamiento restringido.')

// Exercise the real component and tab handlers across mounts, without a DOM.
import {build} from 'esbuild'
import {routineFixture} from './b729-fixture.mjs'
import {routineContext,proposeRoutine,reviewRoutine} from '../app/routine-draft.mjs'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
const dir=mkdtempSync(join(tmpdir(),'aire-view-'))
const outfile=join(dir,'study.mjs')
async function loadStudy(){
await build({
 entryPoints:['app/Study.tsx'],bundle:true,format:'esm',platform:'node',jsx:'automatic',
 outfile,define:{'process.env.NODE_ENV':'"production"'},plugins:[{name:'study-hooks',setup(b){
  b.onResolve({filter:/^react$/},a=>a.importer.endsWith('/Study.tsx')?{path:'hooks',namespace:'mock'}:null)
  b.onLoad({filter:/.*/,namespace:'mock'},()=>({contents:'export const {useState,useRef,useMemo,useEffect}=globalThis.studyTestHooks'}))
 }}]
})
return import(pathToFileURL(outfile))
}
function* nodes(x){
 if(Array.isArray(x)){for(const child of x)yield* nodes(child)}
 else if(x?.props){yield x;yield* nodes(x.props.children)}
}
const day='2026-12-26',d=routineFixture(day),ctx=routineContext(d,day,day)
const p=reviewRoutine(ctx,proposeRoutine(ctx,15),15,'Base').plan
p.id='test'
let cache=[],cursor=0,left=0
const hooks={
 useState(init){
  const i=cursor++
  if(!(i in cache))cache[i]=typeof init==='function'?init():init
  return [cache[i],v=>cache[i]=typeof v==='function'?v(cache[i]):v]
 },
 useRef(init){return cache[cursor++]??={current:init}},
 useMemo(fn){return fn()},useEffect(){}
}
const oldStorage=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
try{
 const before=JSON.stringify(d)
 map.clear()
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:host.localStorage})
 globalThis.studyTestHooks=hooks
 const {Study}=await loadStudy()
 function render(remount=false){
  if(remount)cache=[]
  cursor=0
  return [...nodes(Study({d,p,c:null,fields:()=>null,onLeave:()=>left++,update:()=>{}}))]
 }
 function tabs(tree){return tree.find(x=>x.props.values?.includes('Foco')).props}
 const first=tabs(render(true))
 assert.equal(first.index,0)
 assert.equal(map.size,0)
 first.set(2)
 assert.equal(map.get(key),'focus')
 const focused=render(true)
 assert(focused.some(n=>n.props.className==='focusMode'))
 assert(focused.some(n=>n.type==='button'&&[n.props.children].flat().includes('Iniciar estudio')))
 focused.find(n=>n.props['aria-label']==='Volver a Inicio').props.onClick()
 assert.equal(left,1)
 assert.equal(map.get(key),'focus')
 render(true).find(n=>n.props.children==='Salir de Foco').props.onClick()
 assert.equal(tabs(render(true)).index,0)
 tabs(render()).set(1)
 assert.equal(tabs(render(true)).index,1)
 assert.equal(JSON.stringify(d),before)
 assert.deepEqual([...map.keys()],[key])
 console.log('OK Estudio · Foco permite iniciar y volver, salir restaura Guiado y Lista se recuerda sin tocar el diario.')
 tabs(render()).set(2)
 const size=d.sessions.length
 render(true).find(n=>n.type==='button'&&[n.props.children].flat().includes('Iniciar estudio')).props.onClick()
 assert.equal(d.sessions.length,size+1)
 const session=d.sessions.find(s=>!s.done)
 assert(session.timer.at)
 const live=render()
 const words=n=>[n.props?.children].flat(9).map(x=>x?.props?words(x):x||'').join('')
 for(const label of ['Siguiente ejercicio','Terminar ejercicio','Finalizar sesión'])assert(live.some(n=>n.type==='button'&&words(n).trim().startsWith(label)),label)
 live.find(n=>n.props['aria-label']==='Volver a Inicio y pausar estudio').props.onClick()
 assert.equal(left,2)
 assert(!session.timer.at)
 assert(!session.done)
 const resumed=render(true)
 assert(resumed.some(n=>n.props.className==='focusMode'))
 assert.equal(d.sessions.length,size+1)
 assert.equal(map.get(key),'focus')
 console.log('OK Estudio · una sesión al iniciar, pausa al volver y reapertura en Foco sin duplicarla.')
}finally{
 rmSync(dir,{recursive:true,force:true})
 delete globalThis.studyTestHooks
 if(oldStorage)Object.defineProperty(globalThis,'localStorage',oldStorage)
 else delete globalThis.localStorage
}
