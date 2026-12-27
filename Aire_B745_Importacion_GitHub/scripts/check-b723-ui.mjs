import {build} from 'esbuild'
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
import {reviewFixture} from './b723-fixture.mjs'
const require=createRequire(import.meta.url)
const code=(await build({entryPoints:['app/PersonalGoal.tsx'],external:['react','react/*'],bundle:true,format:'cjs',platform:'node',jsx:'automatic',write:false})).outputFiles[0].text
const mod={exports:{}}
let cursor=0,cache=[]
const useState=initial=>{
 const k=cursor++
 if(!(k in cache))cache[k]=typeof initial==='function'?initial():initial
 return [cache[k],v=>cache[k]=v]
}
new Function('module','exports','require',code)(mod,mod.exports,k=>k==='react'?{...require(k),useState}:require(k))
const walk=x=>Array.isArray(x)?x.flatMap(walk):x?.props?[x,...walk(x.props.children)]:[]
const text=x=>Array.isArray(x)?x.map(text).join(''):x?.props?text(x.props.children):String(x??'')
const d=reviewFixture(),w=d.weeklyPlans.at(-1),snapshot=JSON.stringify(d),calls=[]
const render=()=>{cursor=0;return mod.exports.PersonalGoal({d,w,apply:(next,c)=>calls.push(next.targets[c]),valid:true})}
const click=label=>{
 const btn=walk(render()).find(x=>x.type==='button'&&text(x)===label)
 assert(btn&&!btn.props.disabled,label);btn.props.onClick()
}
click('Revisar desde 14 min')
assert.match(text(render()),/14 → 13 min/)
assert.deepEqual(calls,[])
click('Probar objetivo en el borrador')
assert.deepEqual(calls,[13])
click('Ver propuesta con mi meta de 10 min')
assert.match(text(render()),/14 → 10 min/)
assert.deepEqual(calls,[13])
click('Probar objetivo en el borrador')
assert.deepEqual(calls,[13,10])
assert.equal(JSON.stringify(d),snapshot)
click('Revisar desde 14 min')
d.sessions.find(s=>s.title==='Articulación · seguimiento').after=1
click('Probar objetivo en el borrador')
assert.deepEqual(calls,[13,10])
assert.match(text(render()),/Revisa la propuesta actualizada/)
console.log('OK interfaz simulada · dos bases, vista previa separada, confirmación y recálculo ante cambios')
