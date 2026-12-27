import assert from 'node:assert/strict'
import {reviewFixture} from './b723-fixture.mjs'
import {reviewFixture as auditFixture} from './b720-fixture.mjs'
import {reviewWeek} from '../app/week-review.mjs'
import {weekDays,addDays} from '../app/agenda.mjs'
import {fatigueWindow} from '../app/fatigue.mjs'
import {weeklySummary,checkSummary} from '../app/weekly-summary.mjs'
import {weeklyBalance} from '../app/week-balance.mjs'
import {progressNotes,suggestions} from '../app/engine.mjs'
import {goalProposal} from '../app/personal-goal.mjs'
import {restoreDiary} from '../app/persistence.mjs'
import {recommendLoad} from '../app/load-trend.mjs'
import {proposeWeek,applyWeek,undoWeek} from '../app/week.mjs'
const now='2026-12-26',opts={now,minute:0},monday=weekDays(now)[0]
const plan=d=>d.weeklyPlans.find(q=>q.start===monday)
function sample(){
 const d=restoreDiary(auditFixture(now),{now:true})
 const s=d.sessions.find(x=>x.title==='Articulación · seguimiento')
 Object.assign(s.results[0],{rating:5,quality:4,control:4,ok:3})
 return {d,s,current:plan(d),w:d.weeklyPlans.at(-1),g:d.goals[0]}
}
const row=(d,w)=>weeklySummary(d,w,[],opts).rows.find(x=>x.c===6)
{
 const {d,s,current:w}=sample()
 w.budgets[5]=90
 s.after=9;d.sessions.at(-1).after=2
 const before=JSON.stringify(d)
 const f=proposeWeek(d,w,opts).fatigue
 assert.deepEqual([f.alert,f.peak.value,f.value,f.limit],[true,9,2,7])
 assert.equal(weeklyBalance(d,w,opts).fatigue,true)
 assert.equal(reviewWeek(d,w,opts).tempi[6].to,60)
 assert.equal(reviewWeek(d,w,opts).technical[6],null)
 assert.deepEqual(row(d,w).options.map(o=>o.id),['6-goal0'])
 assert.match(row(d,w).options[0].title,/Descarga · 10 → 9/)
 assert.equal(JSON.stringify(d),before)
 s.after=7;assert.equal(reviewWeek(d,w,opts).tempi[6].to,60)
 s.after=6;assert.equal(reviewWeek(d,w,opts).tempi[6].to,64)
 assert.equal(reviewWeek(d,w,opts).technical[6].fields.attempt,4)
 s.after=9;d.fatigueLimit=null;assert.equal(reviewWeek(d,w,opts).tempi[6].to,64)
 console.log('OK A2 · 9 y 2, umbral incluido, límite desactivado, revisión, reparto y vista previa sin escritura')
}
{
 const test=(after,date=now,done=true,fatigueLimit=7)=>fatigueWindow({sessions:[{date,done,after}],fatigueLimit},now)
 assert.equal(test(0,now,true,0).alert,true)
 assert.equal(test('7',addDays(monday,-7)).alert,true)
 assert.equal(test(10,addDays(monday,-8)).alert,false)
 for(const x of [null,undefined,'',' ',false,'oops',11,-1])assert.equal(test(x),null)
 for(const date of ['2026-02-31',addDays(now,1),addDays(now,-28)])assert.equal(test(10,date),null)
 assert.equal(test(10,now,false),null)
 console.log('OK ventanas de fatiga · cero, fechas, registros abiertos y valores ausentes o inválidos')
}
{
 const d=auditFixture('2027-01-02'),c=d.cycles[1],w=plan(d)
 const pair=d.sessions.filter(s=>s.cid===c.id)
 const check=expected=>{
  const weekly=reviewWeek(d,w,opts).tempi[6]
  const cycle=suggestions(d,c,now).find(x=>x.days.length&&x.b.c===6)
  assert.deepEqual(weekly.days,cycle.days)
  assert.equal(weekly.id,cycle.b.exerciseId)
  assert.deepEqual([weekly.to,cycle.tempo],[expected,expected])
  return cycle
 }
 check(64)
 pair.at(-1).after=9
 const result=check(60)
 assert.equal(result.delta,0);assert.match(result.reason,/fatiga/)
 assert.match(progressNotes(d,c,now).find(x=>x.b.c===6).reason,/fatiga/)
 pair.at(-1).results[0].rating=1;check(56)
 console.log('OK A6 · misma evidencia, semana y microciclo coinciden en 64, 60 y 56 BPM')
}
{
 const {d,w,g}=sample()
 for(const [from,to] of [[8,8],[10,11],[14,14]]){
  w.targets[6]=from
  const p=goalProposal(d,w,g,opts)
  assert.equal(p.to,to);assert.equal(p.from,from)
  assert.equal(recommendLoad(d,w,6,opts).to,to)
  const offer=row(d,w).options.find(x=>x.id==='6-goal0')
  assert.equal(offer.title.includes('Progresión'),to>from)
  assert.equal(weeklySummary(d,w,[offer.id],opts).next.targets[6],to)
  if(from!==10){
   assert.match(offer.reason,/borrador/)
   const reset=goalProposal(d,w,g,{...opts,usePersonal:true})
   assert.equal(reset.to,10);assert.equal(reset.label,'Usar meta personal')
  }
  assert.equal(w.targets[6],from);assert.equal(g.focusMinutes,10)
 }
 w.targets[6]=0
 assert.throws(()=>goalProposal(d,w,g,opts),/0 min/)
 assert.equal(goalProposal(d,w,g,{...opts,usePersonal:true}).to,10)
 console.log('OK A3 · 8, 10, 14 y 0 minutos, cambio de referencia explícito y separado de la progresión')
}
{
 const d=restoreDiary(reviewFixture(now),{now:true}),w=d.weeklyPlans.at(-1),before=d.agenda.length
 const view=weeklySummary(d,w,['6-goal0'],opts)
 const updated=checkSummary(d,w,view,opts)
 assert.equal(updated.targets[6],13)
 const preview=proposeWeek(d,updated,opts),dates=preview.slots.filter(s=>s.plan).map(x=>x.date)
 assert.throws(()=>applyWeek(d,preview,dates,opts),/Confirma/)
 const undo=applyWeek(d,preview,dates,{...opts,approved:true})
 assert(d.agenda.length>before)
 const saved=restoreDiary(structuredClone(d),{now:true})
 assert.equal(saved.weeklyPlans.find(x=>x.start===w.start).targets[6],13)
 assert.equal(saved.goals[0].focusMinutes,10)
 undoWeek(d,undo)
 assert.equal(d.agenda.length,before)
 const x=structuredClone(w);x.targets[6]=8
 assert.throws(()=>goalProposal(d,x,d.goals[0],{...opts,usePersonal:true}),/avisos de carga/)
 console.log('OK aplicación aprobada, restauración, meta intacta, deshacer lote y control de aumento con aviso')
}
