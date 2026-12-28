// AIRE-037 · Punto de partida de la evaluación individual (#100). Diario ficticio; solo lectura.
// Fija lo que calculan hoy las reglas con cada caso: una lectura nueva no puede cambiarlo sin decidirlo.
import assert from 'node:assert/strict'
import {cases,longCases,planned,progressDiary,now} from './aire-037-fixture.mjs'
import {tempos,reliability,followUps} from '../app/learning.mjs'
import {tempoAdvice} from '../app/engine.mjs'
import {technicalReview} from '../app/technical-review.mjs'
import {exerciseId} from '../app/identity.mjs'
import {rowRef} from '../app/evolution.mjs'
import {validBackup} from '../app/practice.mjs'

const all=[...cases,...longCases],d=progressDiary(),before=JSON.stringify(d)
assert(validBackup(d),'los casos son diarios que Aire acepta')
assert.equal(new Set(all.map(c=>c.id)).size,all.length)
for(const c of all){
 const b=planned(c),rows=d.sessions.filter(s=>exerciseId(s.items[0])===exerciseId(b)).map(s=>rowRef(d,s,0)),recent=rows.toReversed(),ratio=x=>x&&x.ok+'/'+x.attempts
 const got={good:rows.map(x=>tempos(x.r).good),reliability:rows.map(x=>ratio(reliability(x.r))),checks:followUps(d,now,exerciseId(b)).map(x=>x.status),tempo:tempoAdvice(b,recent)?.delta||0,review:technicalReview(b,recent,false)?.title||null}
 assert.deepEqual(got,{checks:[],tempo:0,review:null,...c.legacy},c.id)
}
assert.equal(JSON.stringify(d),before,'solo lee')
console.log('OK '+all.length+' casos ficticios conservan los cálculos actuales.')
