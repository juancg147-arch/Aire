import assert from 'node:assert/strict'
import {reviewFixture} from './b712-fixture.mjs'
import {today} from '../app/model.js'
import {projection,filterDefaults} from '../app/evolution.mjs'
import {goalHistory} from '../app/goal-history.mjs'
import {restoreDiary} from '../app/persistence.mjs'
import {build} from 'esbuild'
const now=today(),d=restoreDiary(reviewFixture(),{now:true}),f=filterDefaults()
const p=projection(d,f,now),before=JSON.stringify(d)
const read=(filter=f)=>goalHistory(d,projection(d,filter,now),filter,now)
const [a,b]=read()
assert.equal(a.seconds,360);assert.equal(a.delta,-240);assert.equal(a.rows[0].session,d.sessions.at(-1))
assert.equal(b.target,10);assert.equal(b.reference,30);assert.equal(b.seconds,null)
assert.equal(read({...f,method:'x'}).length,0)
assert.equal(read({...f,period:'day'}).length,0)
assert.equal(read({...f,category:'6'}).length,1)
const code=(await build({entryPoints:['app/Evolution.tsx'],bundle:true,jsx:'automatic',platform:'node',format:'cjs',write:false,define:{'process.env.NODE_ENV':'"production"'}})).outputFiles[0].text
const mod={exports:{}}
new Function('module','exports',code)(mod,mod.exports)
let source,next
const tree=mod.exports.GoalHistory({d,p,f,set:x=>next=x,drill:x=>source=x})
function buttons(x){return !x?[]:Array.isArray(x)?x.flatMap(buttons):x.type==='button'?[x]:buttons(x.props?.children)}
const actions=buttons(tree)
actions[0].props.onClick();assert.equal(source.rows[0].session,d.sessions.at(-1));assert.equal(source.rows[0].j,0)
actions.at(-1).props.onClick();assert.equal(read(next)[0].delta,600);assert.equal(read(next)[0].rows.length,2)
assert.equal(JSON.stringify(d),before)
d.goals.push({...d.goals[0],title:'Otro'});assert.equal(read().length,3)
d.sessions.at(-1).results[0]={done:true}
assert.equal(read()[0].missing,1);assert.equal(read()[0].delta,null)
d.sessions.at(-1).done=false;assert.equal(read()[0].open,true)
d.weeklyPlans=[];assert.equal(read()[0].target,null)
console.log('OK tiempos, metas, agrupación, filtros, apertura de fuentes, cambio de semana, datos incompletos y lectura sin cambios')
