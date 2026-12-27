import assert from 'node:assert/strict'
import {reviewFixture} from './b713-fixture.mjs'
import {today} from '../app/model.js'
import {projection,filterDefaults} from '../app/evolution.mjs'
import {goalHistory} from '../app/goal-history.mjs'
import {restoreDiary} from '../app/persistence.mjs'
import {build} from 'esbuild'
const now=today(),d=restoreDiary(reviewFixture(),{now:true}),f=filterDefaults()
const p=projection(d,f,now),before=JSON.stringify(d)
const read=(filter=f)=>goalHistory(d,projection(d,filter,now),filter,now)
import {qualityGroups} from '../app/goal-quality.mjs'
import {addDays} from '../app/agenda.mjs'
const x=read()[0].rows[0],change=(r={},date=now)=>({...x,date,r:{...x.r,...r}})
const good=change({rating:5,control:5,ok:3})
const prior={...good,date:addDays(now,-1)}
const [a]=qualityGroups([x])
assert.equal(a.bpm,60)
assert.equal(a.stats[0].text,'2/3 limpios (66,7 %)')
assert.equal(a.stats.length,5)
assert.equal(qualityGroups([good,good])[0].days.length,1)
assert.match(qualityGroups([prior,good])[0].evidence,/Dos días/)
for(const r of [{effort:8},{quality:2},{ok:2},{roundAttempts:[{mark:'discarded'}]},{attempt:3,ok:null}]){
 assert.doesNotMatch(qualityGroups([prior,{...good,r:{...good.r,...r}}])[0].evidence,/Dos días/)
}
assert.equal(qualityGroups([prior,{...good,session:{partial:true}}])[0].days.length,1)
assert.equal(qualityGroups([x,change({bpm:72}),change({reg:'Otro'}),{...x,b:{...x.b,exerciseId:'nuevo'}}]).length,4)
const [mixed]=qualityGroups([x,change({attempt:7,ok:7,effort:null,quality:7})])
assert.equal(mixed.stats[0].text,'9/10 limpios (90 %)')
assert.equal(mixed.stats.at(-1).count,1)
assert.equal(mixed.stats[2].count,1)
assert.equal(qualityGroups([change({ok:4})])[0].stats.length,4)
assert.equal(qualityGroups([change({bpm:null})])[0].bpm,null)
assert.equal(qualityGroups([{...x,r:{done:true}}]).length,0)
const code=(await build({entryPoints:['app/Evolution.tsx'],bundle:true,jsx:'automatic',platform:'node',format:'cjs',write:false,define:{'process.env.NODE_ENV':'"production"'}})).outputFiles[0].text
const mod={exports:{}}
new Function('module','exports',code)(mod,mod.exports)
let source,next
const tree=mod.exports.GoalHistory({d,p,f,set:x=>next=x,drill:x=>source=x})
function buttons(x){return !x?[]:Array.isArray(x)?x.flatMap(buttons):x.type==='button'?[x]:buttons(x.props?.children)}
// Identify the quality panel directly. Time breakdown now has its own record buttons.
function panel(x){
 if(!x)return
 if(Array.isArray(x)){for(const child of x){const found=panel(child);if(found)return found}return}
 if(x.props?.className==='quality713')return x
 return panel(x.props?.children)
}
const actions=buttons(panel(tree))
assert(actions.length>0)
actions[0].props.onClick()
assert.equal(source.rows[0].session,d.sessions.at(-1))
assert.match(source.rows[0].display,/2\/3 limpios/)
assert.equal(JSON.stringify(d),before)
console.log('OK comparación, días distintos, parciales, precisión ponderada, datos ausentes, controles, acceso a fuentes e integridad')
