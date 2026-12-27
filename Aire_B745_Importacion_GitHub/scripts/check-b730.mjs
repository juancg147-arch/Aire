import assert from 'node:assert/strict'
import {reviewFixture} from './b729-fixture.mjs'
import {homeSuggestion,changeLabel} from '../app/home-adapt.mjs'
import {adaptWeek,applyAdaptation,undoAdaptation} from '../app/week-adapt.mjs'
import {setOccurrenceState,setDayLabel,weekDays,createAgendaProjection} from '../app/agenda.mjs'
import {restoreDiary} from '../app/persistence.mjs'
const now='2026-12-26',next='2026-12-27',opts={now,minute:420}
const see=(d,date=now)=>homeSuggestion(d,date,{...opts,agenda:createAgendaProjection(d)})
const make=flag=>restoreDiary(JSON.parse(JSON.stringify(reviewFixture(now,flag))),{now:true})
for(const flag of [false,true]){
 const d=make(flag),before=structuredClone(d)
 const h=see(d)
 assert.equal(h.kind,flag?'move':'add')
 assert.match(h.detail,flag?/aplazar.*domingo 27/:/Flexibilidad · 3 min · domingo 27/)
 assert.equal(see(d,next),null)
 assert.equal(see(d,'2026-12-25'),null)
 const active=structuredClone(d);active.sessions[0].done=false
 assert.equal(see(active),null)
 const empty=structuredClone(d);empty.weeklyPlans=[]
 assert.equal(see(empty),null)
 assert.deepEqual(d,before)
 const v=adaptWeek(d,opts)
 const selection=flag?v.moves[0].id:v.plan.slots.filter(s=>s.plan).map(s=>s.date)
 const receipt=applyAdaptation(d,v,selection,{...opts,approved:true})
 assert.match(changeLabel(receipt),/domingo 27/)
 assert.equal(see(d),null)
 assert.equal(see(restoreDiary(JSON.parse(JSON.stringify(d)))),null)
 undoAdaptation(d,receipt)
 assert.deepEqual(see(d),h)
 console.log('OK Inicio y Plan comparten la propuesta, restauración y deshacer · '+h.kind)
}
const d=make(false)
setDayLabel(d,next,'Descanso')
assert.equal(see(d),null)
const missed=d.agenda.find(x=>x.state==='missed'&&x.date==='2026-12-25')
setOccurrenceState(d,missed.id,'scheduled')
assert.equal(see(d).date,missed.date)
assert.match(see(d).detail,/Articulación breve/)
setOccurrenceState(d,missed.id,'cancelled')
assert.equal(see(d),null)
const f=make(true);setDayLabel(f,next,'Descanso')
assert.equal(see(f).kind,'calendar')
assert.equal(see(f).date,now)
assert.match(see(f).detail,/No hay un día libre/)
console.log('OK Sin huecos, vencidas, canceladas, descanso y aviso sin fecha alternativa.')
const x=make(false)
const stored=x.weeklyPlans.find(w=>w.start===weekDays(now)[0])
stored.budgets[6]=0
assert.equal(see(x),null)
stored.budgets[6]=35
const shown=adaptWeek(x,opts)
stored.budgets[6]=1
assert.throws(()=>applyAdaptation(x,shown,[next],{...opts,approved:true}),/cambiado/)
assert.match(see(x).detail,/1 min/)
console.log('OK La disponibilidad cambia el resumen e invalida la confirmación obsoleta.')
