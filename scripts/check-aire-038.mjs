// AIRE-037 · Entrega 1A: la lectura individual frente a los resultados exigidos en docs/PROGRESION_TECNICA.md. Solo lectura.
import assert from 'node:assert/strict'
import {cases,longCases,planned,progressDiary,now} from './aire-037-fixture.mjs'
import {exerciseFacts,defaultRules} from '../app/trainer.mjs'
import {exerciseProgress,compareConditions,attemptsOf,families} from '../app/progress.mjs'

const buckets=['explore','learn','correct','consolidate','check','immediate','unordered','unspecified'],id=x=>JSON.stringify([x.sessionId,x.index,x.order])
const plain=x=>Object.fromEntries([...buckets.flatMap(k=>x[k]?[[k,[x[k].ok,x[k].attempts,x[k].days]]]:[]),...(x.uncounted.length?[['uncounted',x.uncounted.length]]:[]),['retention',x.retention.state],
 ...(x.retention.answers.length?[['answers',[...new Set(x.retention.answers.map(a=>a.returned))]]]:[])].sort(([a],[z])=>a<z?-1:1))
const sorted=xs=>xs.map(x=>JSON.stringify(Object.fromEntries(Object.entries(x).sort(([a],[z])=>a<z?-1:1)))).sort()
const all=[...cases,...longCases]
for(const c of all){
 const d=progressDiary([c]),before=JSON.stringify(d),facts=exerciseFacts(d,planned(c),now),copy=JSON.stringify(facts),p=exerciseProgress(facts)
 assert.deepEqual(sorted(p.conditions.map(plain)),sorted(Object.values(c.expected)),c.id)
 assert.deepEqual([p.conflicts.length,p.unattributed.length,p.off,p.transfer],[c.conflicts||0,c.unattributed||0,!!c.off,null],c.id)
 if(c.content)assert.deepEqual(facts.observations.map(x=>x.content.state),c.content,c.id)
 // Cada intento se cita una sola vez y su registro existe.
 const known=new Set(facts.observations.map(o=>JSON.stringify([o.ref.sessionId,o.ref.index]))),cited=p.conditions.flatMap(x=>[...buckets.flatMap(k=>x[k]?.refs||[]),...x.uncounted])
 assert.equal(new Set(cited.map(id)).size,cited.length,c.id+': ningún intento dos veces')
 assert.deepEqual(cited.map(id).sort(),attemptsOf(facts).map(x=>id(x.ref)).sort(),c.id+': ninguno se pierde')
 assert(cited.every(x=>known.has(JSON.stringify([x.sessionId,x.index]))),c.id)
 if(c.compare){
  const xs=attemptsOf(facts),v=compareConditions(p.family,xs[0],xs.at(-1))
  assert.deepEqual([v.level,...v.differs,...v.oneSided,...v.context],c.compare,c.id)
  if(c.supports)assert.deepEqual(v.supports,c.supports,c.id)
  if('exposure' in c)assert.equal(v.exposure.same,c.exposure,c.id+': un descanso previsto igual no demuestra la misma carga')
 }
 assert.deepEqual([JSON.stringify(d),JSON.stringify(facts)],[before,copy],c.id+': solo lee')
}
assert.equal(Object.keys(families).length,10);assert.equal(defaultRules.length,0)
console.log('OK '+all.length+' casos dan la lectura exigida, citan cada intento una vez y no cambian nada.')
