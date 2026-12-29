// AIRE-063 · El reparto semanal no vuelve a pedir lo que Juan acortó a propósito. Datos ficticios.
import assert from 'node:assert/strict'
import {reviewFixture} from './b743-fixture.mjs'
import {begin} from '../app/engine.mjs'
import {addScheduledPlan,setOccurrenceState,weekDays,addDays} from '../app/agenda.mjs'
import {weekOptions,weekEvidence,proposeWeek,selectedWeek,applyWeek,undoWeek} from '../app/week.mjs'
import {adaptWeek,applyAdaptation} from '../app/week-adapt.mjs'
import {weekOverview} from '../app/week-overview.mjs'
import {transferBalance} from '../app/week-transfer.mjs'
import {fitReview} from '../app/week-review.mjs'
import {weeklySummary} from '../app/weekly-summary.mjs'
import {focusRows} from '../app/week-focus.mjs'
import {routineContext} from '../app/routine-draft.mjs'
import {currentDiary} from '../app/persistence.mjs'

const now='2026-12-16',opts={now,minute:420},days=weekDays(now)
const it=(name,c,min,group,more={})=>({c,kind:'standard',method:'Ficticio',name,exerciseId:'f-'+name,min,group,bpm:'',ref:'',variant:'',...more})
function diary(target=20){
 const d=reviewFixture(now);for(const k of ['sessions','agenda','standalone','ensayos','dayLabels','goals'])d[k]=[]
 d.fatigueLimit=null
 d.weeklyPlans=[{start:days[0],budgets:[60,60,60,60,60,60,0],times:Array(7).fill(''),targets:[0,0,0,0,target,0,0,0,0,0],exercises:weekOptions(d).map(x=>x[0]?.id||''),priorities:Array(10).fill(false),block:25,pause:5,cycle:''}]
 return d
}
// Sesión de flexibilidad programada con `min`; `agreed`, si se acortó; `done`, minutos medidos.
function session(d,date,{min=20,agreed=null,done=null,state=null}={}){
 const {p}=addScheduledPlan(d,{title:'Prevista',groups:[{title:'',pause:0}],items:[it('Ligados',4,min,0)]},null,'Prevista',date),o=d.agenda.at(-1)
 if(state)return setOccurrenceState(d,o.id,state)
 const s=begin(null,p,agreed===null?undefined:structuredClone({...p,items:p.items.map((b,index)=>({...b,index,min:agreed}))}),o);Object.assign(s,{date,done:true,coverage:1});s.timer.at=0
 Object.assign(s.results[0],{done:true,elapsed:done*60,timedPlay:done*60,timedRest:0,timedOther:0});d.sessions.push(s)
}
const read=d=>{assert(currentDiary(d));const raw=JSON.stringify(d),w=d.weeklyPlans[0],v=proposeWeek(d,w,opts),e=weekEvidence(d,now,now);assert.equal(JSON.stringify(d),raw,'solo lee')
 const g=v.goals[4],all=selectedWeek(v,v.slots.filter(s=>s.plan).map(s=>s.date));return {added:g.added,agreed:g.agreed,left:all.left,need:transferBalance(w,e)[4].need,overview:weekOverview(w,e,now,420).pending,routine:routineContext(d,now,now).rows[4].remaining}}
const week=(target,x)=>{const d=diary(target);session(d,days[1],x);return read(d)}
const same=(x,n,agreed)=>assert.deepEqual(x,{added:n,agreed,left:0,need:n,overview:n,routine:n})

same(week(20,{agreed:10,done:10}),0,10)
same(week(40,{agreed:10,done:10}),20,10)
same(week(40,{agreed:10,done:15}),20,5)
same(week(40,{agreed:10,done:5}),25,10)
assert.equal(week(30,{agreed:10,done:10}).added,10,'si Juan sube el objetivo, se añade solo lo nuevo')
console.log('OK 1 Reparto, resumen, traspasos y rutinas coinciden: lo acortado a propósito no se vuelve a pedir.')

same(week(20,{done:20}),0,0);same(week(20,{done:10}),10,0);for(const state of ['missed','cancelled']){same(week(20,{state}),0,20);same(week(40,{state}),20,20)} // AIRE-067
same(week(20,{agreed:20,done:20}),0,0);same(week(20,{min:10,agreed:20,done:20}),0,0)
{
 // Solo cuenta en su semana: la siguiente vuelve a partir del objetivo entero.
 const d=diary(20);session(d,days[1],{agreed:10,done:10});const next={...d.weeklyPlans[0],start:addDays(days[0],7)};assert.equal(proposeWeek(d,next,opts).goals[4].added,20)
 // Una sesión sin programar no quita minutos del objetivo.
 const free=structuredClone(d);delete free.sessions[0].oid;assert.equal(weekEvidence(free,now,now).agreed[4],0)
 const sung=structuredClone(d);for(const xs of ['prescription','adaptation','items'])sung.sessions[0][xs][0].practice='sing';assert.equal(weekEvidence(sung,now,now).agreed[4],0,'sin instrumento queda fuera, como siempre')
}
console.log('OK 2 Omitidas y canceladas no vuelven; incompletas y semana siguiente, sin cambios.')

{
 // Un recorte y una incompleta la misma semana: se ofrece lo que faltó en la incompleta, sin el recorte.
 const d=diary(40);session(d,days[0],{agreed:10,done:10});session(d,days[1],{done:5})
 const v=adaptWeek(d,opts);assert.deepEqual([v.rows.map(r=>[r.c,r.short,r.limit]),v.plan.goals[4].added],[[[4,15,15]],15])
 const receipt=applyAdaptation(d,v,v.plan.slots.filter(s=>s.plan).map(s=>s.date),{approved:true,...opts});assert.equal(read(d).added,0);undoWeek(d,receipt);assert.equal(read(d).added,15)
 const p=proposeWeek(d,d.weeklyPlans[0],opts);applyWeek(d,p,p.slots.filter(s=>s.plan).map(s=>s.date),{approved:true,...opts});assert.equal(read(d).added,0);assert.equal(d.weeklyPlans[0].targets[4],40,'el objetivo guardado no cambia')
}
{
 // Ajustar los objetivos a lo que cabe no quita trabajo que sí cabe, y repetirlo no cambia nada.
 const d=diary(40);session(d,days[1],{agreed:10,done:10});const w={...d.weeklyPlans[0],budgets:[0,0,0,10,0,0,0]};assert.equal(proposeWeek(d,w,opts).goals[4].added,10)
 const f=fitReview(d,w,opts),next={...w,targets:f.targets};assert.equal(f.targets[4],30);assert.equal(proposeWeek(d,next,opts).goals[4].added,10);assert.equal(fitReview(d,next,opts).changed,false)
 const all=diary(20);session(all,days[1],{agreed:10,done:10});const v=weeklySummary(all,all.weeklyPlans[0],[],opts),r=v.rows.find(x=>x.c===4)
 assert.equal(r.left,0);assert(!JSON.stringify(focusRows(v)).includes('Falta tiempo'),'el resumen tampoco pide lo acortado')
}
console.log('OK 3 Recorte y sesión incompleta juntos; aplicar y deshacer funcionan igual.')
