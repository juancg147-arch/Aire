import assert from 'node:assert/strict'
import {reviewFixture} from './b743-fixture.mjs'
import {personalReview,confirmPersonal} from '../app/personal-review.mjs'
import {proposeWeek,applyWeek} from '../app/week.mjs'
import {currentDiary,restoreDiary} from '../app/persistence.mjs'
import {begin} from '../app/engine.mjs'
const now='2026-12-27',opts={now},ok={now,approved:true,keepGoals:true}
const d=reviewFixture(),w=d.weeklyPlans.at(-1),snap=structuredClone(d)
const view=personalReview(d,w,{},opts)
assert.deepEqual(view.changes.map(x=>x.c),[4])
assert.equal(view.before,55);assert.equal(view.after,55)
assert.equal(view.next.exercises[4],d.custom.at(-1).exerciseId)
assert.throws(()=>confirmPersonal(d,w,view,{now,approved:true}))
assert.throws(()=>confirmPersonal(d,w,view,opts))
const edit=structuredClone(view);edit.next.targets[4]=100
assert.throws(()=>confirmPersonal(d,w,edit,ok))
const stale=structuredClone(d);stale.fatigueLimit=9
assert.throws(()=>confirmPersonal(stale,w,view,ok))
assert.deepEqual(d,snap)
console.log('OK La sustitución exige confirmación y se rechazan datos obsoletos o modificados.')
const flags=w.priorities.slice();flags[1]=true
const reduced=personalReview(d,w,{priority:flags,picks:{4:'reduce'}},opts)
assert.equal(reduced.after,54)
assert.deepEqual(reduced.next.exercises,w.exercises)
assert(reduced.next.priorities[1])
assert.equal(reduced.next.targets[4],9)
assert.deepEqual(personalReview(d,w,{picks:{4:''}},opts).next,w)
assert.deepEqual(personalReview(stale,w,{},opts).changes,[])
assert.deepEqual(d,snap)
console.log('OK Prioridades, descarga por minutos, pausas, conservación del plan y semana sin alertas.')
const next=confirmPersonal(d,w,view,ok).next
const plan=proposeWeek(d,next,opts)
const receipt=applyWeek(d,plan,plan.slots.filter(s=>s.plan).map(s=>s.date),ok)
const copy=restoreDiary(JSON.parse(JSON.stringify(d)))
assert(currentDiary(copy))
const slot=receipt.added.find(x=>x.p.items.some(b=>b.c===4))
const saved=copy.standalone.find(x=>x.id===slot.p.id)
const item=begin(null,saved,undefined,slot.o).items.find(x=>x.c===4)
assert.equal(+item.rest,9);assert.equal(+item.bpm,60)
assert.equal(+item.play,8)
assert.deepEqual(d.sessions,snap.sessions)
console.log('OK Agenda, restauración y Estudio conservan 60 BPM, 8 s de ejecución y 9 s de pausa.')
