// AIRE-037 · Punto de partida de la evaluación individual (#100). Diario ficticio; solo lectura.
// Fija lo que calculan hoy las reglas con cada caso: una lectura nueva no puede cambiarlo sin decidirlo.
import assert from 'node:assert/strict'
import {cases,planned,progressDiary,now} from './aire-037-fixture.mjs'
import {tempos,reliability,followUps} from '../app/learning.mjs'
import {tempoAdvice} from '../app/engine.mjs'
import {exerciseId} from '../app/identity.mjs'
import {rowRef} from '../app/evolution.mjs'
import {validBackup} from '../app/practice.mjs'

const d=progressDiary(),before=JSON.stringify(d)
assert(validBackup(d),'los casos son diarios que Aire acepta')
assert.equal(new Set(cases.map(c=>c.id)).size,cases.length)
for(const c of cases){
 const b=planned(c),rows=d.sessions.filter(s=>exerciseId(s.items[0])===exerciseId(b)).map(s=>rowRef(d,s,0)),ratio=x=>x&&x.ok+'/'+x.attempts
 const got={good:rows.map(x=>tempos(x.r).good),reliability:rows.map(x=>ratio(reliability(x.r))),checks:followUps(d,now,exerciseId(b)).map(x=>x.status),tempo:tempoAdvice(b,rows.toReversed())?.delta||0}
 assert.deepEqual(got,{checks:[],tempo:0,...c.legacy},c.id)
}
assert.equal(JSON.stringify(d),before,'solo lee')
console.log('OK '+cases.length+' casos ficticios conservan los cálculos actuales.')
