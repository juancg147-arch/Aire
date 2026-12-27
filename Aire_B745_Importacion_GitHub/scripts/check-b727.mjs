import assert from 'node:assert/strict'
import {reviewFixture} from './b724-fixture.mjs'
import {weeklySummary,checkSummary} from '../app/weekly-summary.mjs'
import {focusRows,withoutChoice} from '../app/week-focus.mjs'

const now='2026-12-26',opts={now,minute:0}
const d=reviewFixture(now),w=d.weeklyPlans.at(-1),snapshot=JSON.stringify(d)
const v=weeklySummary(d,w,[],opts),before=JSON.stringify(v)
const rows=focusRows(v)
assert.deepEqual(rows.filter(x=>x.attention).map(x=>x.c),[4,6])
assert.equal(rows.find(x=>x.c===8).label,'Mantener')
assert.equal(rows.find(x=>x.c===0).label,'Sin objetivo')
assert.equal(new Set(rows.map(x=>x.c)).size,rows.length)
for(const row of rows){
 assert.equal(row.slots.length,7)
 assert.equal(row.slots.reduce((a,x)=>a+x.minutes,0),row.added)
 assert.equal(row.slots[6].minutes,0)
}
const selected=v.revisit.find(x=>x.c===6)
assert.equal(focusRows(v,selected.sessionId)[0].c,6)
assert.equal(JSON.stringify(v),before)
console.log('OK Una fila por técnica, acceso desde Estudio, minutos por día y descanso sin mutar el resumen.')
const noRow={...v,rows:[],revisit:[selected,{...selected,id:'otro',sessionId:'segunda'}]}
const single=focusRows(noRow,'segunda')
assert.equal(single.length,1);assert.equal(single[0].recent[0].sessionId,'segunda')
assert.equal(single[0].recent.length,2)
const sample={...rows.find(r=>r.c===8),seconds:120,previous:7}
const test=(fields={},closed=true)=>focusRows({...v,previous:{closed},rows:[{...sample,...fields}],revisit:[]})[0]
assert.equal(test({},false).label,'Mantener')
assert.match(test().reason,/5 min por debajo/)
assert.equal(test({seconds:0}).label,'Sin registro')
assert.match(test({missing:true}).reason,/Faltan tiempos/)
assert.equal(test({left:3}).label,'Falta tiempo')
const shortage=weeklySummary(d,{...w,budgets:w.budgets.map(()=>0)},[],opts)
assert.equal(focusRows(shortage).filter(r=>r.label==='Falta tiempo').length,4)
console.log('OK Repasos sin objetivo, varios ejercicios, periodos abiertos, datos ausentes y objetivos sin hueco.')
const ids=['4-goal0',selected.alternatives[0].id]
const pair=weeklySummary(d,w,ids,opts)
assert.equal(pair.week.work,75)
assert(focusRows(pair).some(r=>r.slots.some(s=>s.minutes!==s.old)))
const remaining=withoutChoice(d,w,pair,ids[0],opts)
assert.deepEqual(remaining,weeklySummary(d,w,[ids[1]],opts))
assert.equal(remaining.next.tempi[6],72)
assert.equal(remaining.next.targets[4],25)
assert.equal(remaining.week.work,70)
assert.equal(checkSummary(d,w,remaining,opts).tempi[6],72)
assert.throws(()=>withoutChoice(d,w,pair,'no existe',opts))
const stale=structuredClone(d)
stale.sessions.find(s=>s.title==='Articulación · seguimiento').results[0].effort=9
assert.throws(()=>withoutChoice(stale,w,pair,ids[0],opts))
assert.equal(JSON.stringify(d),snapshot)
console.log('OK Retirada selectiva, recálculo de 75 a 70 min, 72 BPM preservados y rechazo de registros obsoletos.')
