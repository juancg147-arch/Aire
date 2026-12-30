import assert from 'node:assert/strict'
import {reviewFixture} from './b736-fixture.mjs'
import {reviewFixture as transfers} from './b735-fixture.mjs'
import {reviewFixture as recovery} from './b729-fixture.mjs'
import {exerciseAlerts,fatigueWindow,fatigueValue} from '../app/fatigue.mjs'
import {weeklySummary,checkSummary} from '../app/weekly-summary.mjs'
import {focusRows,withoutChoice} from '../app/week-focus.mjs'
import {transferOptions} from '../app/week-transfer.mjs'
import {adaptWeek} from '../app/week-adapt.mjs'
import {recommendLoad} from '../app/load-trend.mjs'
import {reviewWeek} from '../app/week-review.mjs'
import {proposeWeek,applyWeek,undoWeek} from '../app/week.mjs'
import {restoreDiary,currentDiary} from '../app/persistence.mjs'
import {importV9,reconstruct} from '../app/entities/codec.mjs'
const now='2026-12-27',opts={now,minute:0}
const fixture=reviewFixture(now)
const init=()=>{
 const d=structuredClone(fixture),w=d.weeklyPlans.at(-1),s=d.sessions.find(s=>s.title==='Flexibilidad · práctica breve'),a=d.sessions.find(s=>s.title==='Articulación · seguimiento')
 return {d,w,s,a}
}
for(const v of [null,undefined,'',' ',false,'abc',-1,11,Infinity])assert.equal(fatigueValue(v),null)
assert.equal(fatigueValue('0'),0);assert.equal(fatigueValue(10),10)
{
 const {d,w,s,a}=init(),snap=structuredClone(d)
 assert(!fatigueWindow(d,now).alert)
 assert.deepEqual([...exerciseAlerts(d,now).keys()],[4])
 const v=weeklySummary(d,w,[],opts)
 const rows=focusRows(v),flex=rows.find(x=>x.c===4),art=rows.find(x=>x.c===6)
 assert.equal(flex.label,'Revisar')
 assert.equal(flex.progress.alert.value,7)
 assert.deepEqual(flex.options[0].step,{kind:'Descarga',from:10,to:9})
 assert.match(flex.options[0].reason,/fatiga al terminar/)
 assert.deepEqual(art.options[0].step,{kind:'Progresión',from:10,to:11})
 assert.deepEqual(art.progress.periods.map(p=>[p.start,p.seconds,p.provisional]),[['2026-12-07',600,false],['2026-12-14',1200,false],['2026-12-21',360,true]])
 assert.deepEqual(art.progress.periods.map(p=>p.good).slice(0,2),[2,2])
 assert.equal(art.progress.periods[2].peak,2)
 assert.equal(flex.progress.periods[2].sessions[0].after,4)
 assert(art.progress.periods[2].stats.some(x=>x.text.includes('Control 4/5')))
 assert(!JSON.stringify(v).includes(a.feel))
 assert(!JSON.stringify(v).includes(s.feel))
 assert.deepEqual(d,snap)
 const both=weeklySummary(d,w,['4-goal0','6-goal0'],opts)
 assert.equal(both.next.targets[4],9);assert.equal(both.next.targets[6],11)
 assert.equal(!!both.next.priorities[4],!!w.priorities[4])
 const reduced=withoutChoice(d,w,both,'4-goal0',opts)
 assert.equal(reduced.next.targets[4],10);assert.equal(reduced.next.targets[6],11)
 assert.deepEqual(checkSummary(d,w,both,opts),both.next)
 assert.deepEqual(d,snap)
 console.log('OK Dos semanas cerradas y periodo provisional, fatiga localizada, métricas, privacidad y simulaciones reversibles.')
}
{
 const {d,w,s,a}=init()
 s.results[0].after='';assert(!exerciseAlerts(d,now).size)
 s.results[0].after=11;assert(!exerciseAlerts(d,now).size)
 d.fatigueLimit=null;s.results[0].after=9;assert(!exerciseAlerts(d,now).size)
 d.fatigueLimit=7;s.results[0].after=6;assert(!exerciseAlerts(d,now).size)
 s.results[0].after='7';assert(exerciseAlerts(d,now).has(4))
 s.date='2026-12-13';assert(!exerciseAlerts(d,now).size)
 s.date='2026-12-28';assert(!exerciseAlerts(d,now).size)
 s.date=now;s.done=false;assert(!exerciseAlerts(d,now).size)
 s.done=true;a.after=8
 assert.equal(recommendLoad(d,w,6,opts).kind,'Descarga')
 assert.equal(recommendLoad(d,w,4,opts).kind,'Descarga')
 console.log('OK Escala 0–10, límite personal, fechas, sesiones abiertas y distinción entre fatiga general y local.')
}
{
 const {d,w,a}=init()
 const current=d.weeklyPlans.at(-2)
 a.results[0].after=7
 assert.equal(recommendLoad(d,w,6,opts).kind,'Descarga')
 const tempo=reviewWeek(d,current,opts).tempi[6]
 assert(tempo&&tempo.to<=tempo.from)
 a.results[0].after=2;a.results[0].effort=8
 assert.equal(recommendLoad(d,w,6,opts).kind,'Descarga')
 a.results[0].effort=3;a.results[0].quality=2
 assert.equal(recommendLoad(d,w,6,opts).kind,'Descarga')
 a.results[0].quality=4;a.partial=true
 assert.equal(recommendLoad(d,w,6,opts).kind,'Mantener')
 a.partial=false
 const earlier=d.sessions.find(x=>x.date==='2026-12-08'&&x.items[0].c===6)
 earlier.results[0].elapsed=60;earlier.results[0].timedPlay=40;earlier.results[0].timedRest=20
 assert.equal(recommendLoad(d,w,6,opts).kind,'Mantener')
 console.log('OK Esfuerzo, sonido, registros parciales, cumplimiento y bloqueo de subidas de tempo.')
}
{
 const {d,w,a}=init()
 const view=weeklySummary(d,w,['6-goal0'],opts),proposal=proposeWeek(d,view.next,opts)
 const dates=proposal.slots.filter(s=>s.plan).map(s=>s.date)
 a.results[0].after=9
 const before=structuredClone(d)
 assert.throws(()=>checkSummary(d,w,view,opts))
 assert.throws(()=>applyWeek(d,proposal,dates,{...opts,approved:true}))
 assert.deepEqual(d,before)
 console.log('OK Se invalida una propuesta obsoleta al modificar la fatiga de un ejercicio durante la revisión.')
}
{
 const d=transfers(),start=d.weeklyPlans.at(-1).start
 const session=d.sessions.find(s=>s.date==='2026-12-26'&&s.items.some(b=>b.c===4))
 session.results[session.items.findIndex(b=>b.c===4)].after=7
 const view=transferOptions(d,start,now)
 assert(view.offers.length&&view.offers.every(o=>o.to!==4))
 const day='2026-12-26',r=recovery(day),entry=r.sessions.find(s=>s.date===day&&s.items.some(b=>b.c===6))
 entry.results[entry.items.findIndex(b=>b.c===6)].after=7
 const adapt=adaptWeek(r,{now:day,minute:0})
 assert(!adapt.rows.some(x=>x.c===6));for(const m of adapt.missed.filter(m=>m.p.items.some(b=>b.c===6)))assert(m.alert&&!m.days.length&&!m.items.some(x=>m.p.items[x.index].c===6))
 assert(!adapt.plan?.slots.some(s=>s.chunks[6]))
 console.log('OK Recuperación y redistribución sin añadir minutos a la técnica con aviso.')
}
{
 const {d,w}=init(),snap=structuredClone(d)
 const view=weeklySummary(d,w,['4-goal0','6-goal0'],opts)
 const preview=proposeWeek(d,checkSummary(d,w,view,opts),opts)
 const dates=preview.slots.filter(s=>s.plan).map(s=>s.date)
 const receipt=applyWeek(d,preview,dates,{...opts,approved:true})
 assert.deepEqual(d.sessions,snap.sessions)
 assert.equal(d.weeklyPlans.at(-1).targets[4],9)
 assert.equal(d.weeklyPlans.at(-1).targets[6],11)
 const restored=restoreDiary(JSON.parse(JSON.stringify(d)))
 const replay=await reconstruct((await importV9(JSON.stringify(restored))).snapshot)
 assert(currentDiary(replay))
 assert.equal(replay.weeklyPlans.at(-1).targets[6],11)
 undoWeek(d,receipt)
 assert.deepEqual(d.agenda,snap.agenda);assert.deepEqual(d.sessions,snap.sessions)
 console.log('OK Confirmación, agenda, restauración en dos formatos y retirada de sesiones nuevas sin alterar el historial.')
}
