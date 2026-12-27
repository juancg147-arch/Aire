import assert from 'node:assert/strict'
import {reviewFixture} from './b711-fixture.mjs'
import {goalProposal,activeGoals} from '../app/personal-goal.mjs'
import {restoreDiary} from '../app/persistence.mjs'
import {importV9,reconstruct} from '../app/entities/codec.mjs'
import {weekOptions,proposeWeek} from '../app/week.mjs'
const d=restoreDiary(reviewFixture(),{now:true}),w=d.weeklyPlans.at(-1),[g,f,h]=d.goals
const snapshot=JSON.stringify(d),a=goalProposal(d,w,g)
assert.equal(a.to,11);assert.equal(a.next.priorities[6],true)
assert.equal(goalProposal(d,w,f).to,30)
assert.equal(goalProposal(d,w,h).next.priorities[1],w.priorities[1])
assert.equal(JSON.stringify(d),snapshot)
const x=await importV9(snapshot)
assert.deepEqual((await reconstruct(x.snapshot)).goals,d.goals)
d.goals.push({title:'Antiguo'});assert.equal(activeGoals(d).length,3)
g.closed=true;assert.throws(()=>goalProposal(d,w,g));g.closed=false
g.focusExercise='missing';assert.throws(()=>goalProposal(d,w,g),/disponible/)
g.focusExercise=weekOptions(d)[6].find(x=>x.id!==w.exercises[6]).id
const alt=goalProposal(d,{...w,tempi:w.targets.map((_,i)=>i===6?60:null)},g)
assert(alt.reset);assert.equal(alt.to,10);assert.equal(alt.next.tempi[6],null)
assert(proposeWeek(d,alt.next).slots.some(s=>s.plan?.items.some(b=>b.exerciseId===g.focusExercise)))
g.focusMinutes=-1;assert.throws(()=>goalProposal(d,w,g))
assert.throws(()=>goalProposal(d,{...w,budgets:w.budgets.map(()=>0)},f))
console.log('OK personalización, progresión, cambio de ejercicio, objetivos archivados y antiguos, agenda sin huecos, restauración y reconstrucción por entidades')
