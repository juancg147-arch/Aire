import assert from 'node:assert/strict'
import {routineFixture as reviewFixture} from './b729-fixture.mjs'
import {routineContext,proposeRoutine,reviewRoutine,saveRoutineDraft} from '../app/routine-draft.mjs'
import {currentDiary,restoreDiary} from '../app/persistence.mjs'
import {routineSources} from '../app/routines.mjs'
import {addScheduledPlan} from '../app/agenda.mjs'
import {total} from '../app/blocks.mjs'
const now='2026-12-26',d=reviewFixture(now),initial=structuredClone(d)
const context=x=>routineContext(x,now,now)
const ctx=context(d),draft=proposeRoutine(ctx),title='Estudio breve',ok={approved:true,now}
const result=reviewRoutine(ctx,draft,15,title)
assert.deepEqual(result.plan.items.map(b=>[b.c,b.min]),[[1,5],[4,6],[6,4]])
assert.equal(result.minutes,15)
assert.equal(ctx.rows[4].goal,'Flexibilidad ligada')
assert.equal(ctx.rows[6].remaining,4)
assert.equal(ctx.rows[6].options.find(o=>o.id===draft[6].id).review.why,'2 de 3 intentos limpios')
assert.equal(+result.plan.items.at(-1).bpm,60)
assert(!result.plan.items.some(b=>b.rating||b.effort||b.ok||b.results))
assert.deepEqual(d,initial)
console.log('OK Prioridades, 5 + 6 + 4 minutos, parámetros semanales y repaso sin copiar resultados.')
for(const block of [5,10,25])for(const pause of [0,2,5])for(const budget of [3,5,10,12,15,20,30,45]){
 const conf={...ctx,block,pause}
 const suggestion=proposeRoutine(conf,budget),plan=reviewRoutine(conf,suggestion,budget,title)
 assert.equal(plan.minutes,total(plan.plan));assert(plan.minutes<=budget)
 assert.equal(plan.minutes-plan.work,pause*(plan.groups-1))
 for(const item of plan.plan.items){
  const r=conf.rows[item.c]
  assert(item.min<=r.remaining&&item.min<=block)
  assert(item.min>=r.options.find(x=>x.id===suggestion[r.c].id).minimum)
 }
}
const changed=structuredClone(draft);changed[6].min=5
assert.throws(()=>reviewRoutine(ctx,changed,15,title),/Sobran/)
assert.deepEqual(reviewRoutine(ctx,changed,16,title).over,['Articulación'])
const long=structuredClone(ctx)
long.rows[1].options.find(o=>o.id===draft[1].id).minimum=7
assert.throws(()=>reviewRoutine(long,draft,15,title),/serie completa/)
assert.equal(proposeRoutine(long,12)[1].min,0)
console.log('OK 72 combinaciones de tiempo, tanda y pausas, límites y series indivisibles.')
const altered=structuredClone(d);altered.weeklyPlans.at(-2).targets[6]=6
assert.equal(proposeRoutine(context(altered))[6].min,0)
const absent=structuredClone(d);absent.weeklyPlans=[];absent.goals=[];absent.sessions=[]
assert(proposeRoutine(context(absent)).every(x=>!x.min))
assert(context(reviewFixture(now,true)).alert)
assert.throws(()=>saveRoutineDraft(d,ctx,draft,15,title,{now}))
assert.throws(()=>saveRoutineDraft(altered,ctx,draft,15,title,ok),/Actualiza/)
const stale=structuredClone(d);stale.sessions.find(s=>s.title==='Articulación · seguimiento').results[0].ok=3
assert.throws(()=>saveRoutineDraft(stale,ctx,draft,15,title,ok),/Actualiza/)
assert.deepEqual(d,initial)
console.log('OK Objetivo cubierto, ausencia de datos, aviso de fatiga y rechazo de cambios obsoletos.')
const saved=saveRoutineDraft(d,ctx,draft,15,title,ok)
assert(currentDiary(d))
assert.deepEqual({...d,templates:initial.templates},initial)
assert.throws(()=>saveRoutineDraft(d,context(d),draft,15,title,ok),/nombre/)
const restored=restoreDiary(JSON.parse(JSON.stringify(d)))
const selected=routineSources(restored).find(e=>e.key==='template:'+saved.id)
assert(selected)
const {p}=addScheduledPlan(restored,selected.p,null,title,now,'')
assert.notEqual(p.items[0].slotId,saved.items[0].slotId)
p.items[0].min=12
assert.equal(selected.p.items[0].min,5)
assert.equal(restored.agenda.length,initial.agenda.length+1)
assert(currentDiary(restored))
console.log('OK Guardado explícito, rechazo de duplicados, restauración y copia independiente en Plan.')
