import assert from 'node:assert/strict'
import {reviewFixture} from './b729-fixture.mjs'
import {adaptWeek,applyAdaptation,undoAdaptation} from '../app/week-adapt.mjs'
import {addDays,setDayLabel,setOccurrenceState} from '../app/agenda.mjs'
import {currentDiary,restoreDiary} from '../app/persistence.mjs'
const now='2026-12-26',next=addDays(now,1),opts={now,minute:420},approve={...opts,approved:true}
const d=reviewFixture(now),snapshot=structuredClone(d)
const view=x=>adaptWeek(x,opts),v=view(d),row=(v,c)=>v.rows.find(x=>x.c===c)
assert.equal(row(v,4).limit,3);assert(!row(v,6));assert.equal(v.missed.length,1) // Lo no realizado se ofrece aparte (AIRE-067).
assert.equal(v.plan.slots[6].work,3);assert.equal(v.plan.slots[6].chunks[4],3)
assert.equal(v.plan.slots[5].plan,null);assert.deepEqual(d,snapshot)
assert.throws(()=>applyAdaptation(d,v,[next],opts))
assert.throws(()=>applyAdaptation(d,v,[now],approve))
assert.throws(()=>applyAdaptation(d,v,[next,next],approve))
assert.deepEqual(d,snapshot)
console.log('OK Sesión parcial, minutos previstos y práctica posterior, selección y confirmación obligatoria.')
const alt=structuredClone(d),earlier=alt.sessions.find(s=>s.date===now&&!s.partial)
earlier.results[0]={done:true,elapsed:120}
assert.equal(row(view(alt),6).limit,3)
earlier.results[0]={done:true}
assert.equal(row(view(alt),6).limit,0);assert(row(view(alt),6).unknown)
const overdue=structuredClone(d)
setOccurrenceState(overdue,overdue.agenda.at(-1).id,'scheduled')
assert.equal(view(overdue).overdue.length,1);assert(!row(view(overdue),6))
setOccurrenceState(overdue,overdue.agenda.at(-1).id,'cancelled')
assert.equal(view(overdue).overdue.length,0);assert(!row(view(overdue),6))
console.log('OK Duraciones desconocidas, minutos parciales medidos, sesiones vencidas y canceladas.')
for(const label of ['Descanso','Recuperación','Descarga']){
 const other=structuredClone(d);setDayLabel(other,next,label)
 assert(!view(other).plan.slots.some(s=>s.plan))
 assert.throws(()=>applyAdaptation(other,v,[next],approve))
}
const change=structuredClone(d)
change.sessions.find(x=>x.date===now&&x.partial).after=8
assert.throws(()=>applyAdaptation(change,v,[next],approve))
assert.throws(()=>applyAdaptation(d,v,[next],{...approve,now:next}))
assert.deepEqual(d,snapshot)
console.log('OK Días protegidos, fecha distinta y aviso de fatiga invalidan la propuesta anterior.')
const receipt=applyAdaptation(d,v,[next],approve)
assert(currentDiary(d));assert.deepEqual(d.weeklyPlans,snapshot.weeklyPlans)
assert.deepEqual(d.sessions,snapshot.sessions);assert.deepEqual(d.agenda.slice(0,-1),snapshot.agenda)
assert.deepEqual(view(d).plan,null)
const restored=restoreDiary(JSON.parse(JSON.stringify(d)))
assert.equal(restored.agenda.at(-1).date,next)
assert.deepEqual(restored.weeklyPlans,d.weeklyPlans)
undoAdaptation(d,receipt);assert.deepEqual(d,snapshot)
console.log('OK Alta, restauración, objetivos intactos, prevención de duplicados y deshacer.')
const f=reviewFixture(now,true),backup=structuredClone(f),a=view(f)
assert(a.alert);assert.equal(a.plan,null);assert.equal(a.moves.length,1)
const id=a.moves[0].id
assert.throws(()=>applyAdaptation(f,a,[next],approve))
assert.throws(()=>applyAdaptation(f,a,id,opts))
const moved=applyAdaptation(f,a,id,approve)
assert.equal(moved.move.after.date,next);assert.equal(moved.move.before.date,now)
assert.equal(f.agenda.length,backup.agenda.length);assert.deepEqual(f.standalone,backup.standalone)
assert.equal(moved.move.after.changes.at(-1).date,now)
assert(currentDiary(f))
assert.throws(()=>applyAdaptation(f,a,id,approve))
const edited=structuredClone(f);edited.agenda.find(o=>o.id===moved.move.after.id).time='12:30'
assert.throws(()=>undoAdaptation(edited,moved))
undoAdaptation(f,moved)
const old=f.agenda.find(o=>o.id===moved.move.before.id)
assert.equal(old.date,now);assert.equal(old.changes.at(-1).date,next)
assert(currentDiary(f))
console.log('OK Aplazamiento sin minutos nuevos, historial, rechazo de ediciones simultáneas y reversión.')
