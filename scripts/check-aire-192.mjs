// #192 · Planificación abre en la semana: qué cuenta cada día y qué no. Datos ficticios.
import assert from 'node:assert/strict'
import {planWeek} from '../app/plan-week.mjs'
import {createAgendaProjection,addScheduledPlan,setOccurrenceState,setDayLabel} from '../app/agenda.mjs'
import {acceptanceFixture,ACCEPTANCE_DAY,pieces} from './acceptance-fixture.mjs'
const day='2026-12-23',read=(d,x=day,now=day)=>planWeek(d,x,createAgendaProjection(d),now)
function empty(){const d=acceptanceFixture();d.sessions=[];d.agenda=[];d.ensayos=[];d.dayLabels=[];d.standalone=[];d.weeklyPlans=[];return d}
const add=(d,title,date,...mins)=>{addScheduledPlan(d,{title,groups:mins.map((_,i)=>({title:'',pause:i<mins.length-1?5:0})),items:mins.map((min,group)=>({...pieces.scale(),min,group}))},null,title,date);return d.agenda.at(-1)}
{
 const d=empty();add(d,'Pasada','2026-12-21',10);add(d,'Hoy',day,20,10);add(d,'También hoy',day,5);const off=add(d,'Cancelada','2026-12-24',30);setOccurrenceState(d,off.id,'cancelled');add(d,'Otra semana','2026-12-28',40)
 const before=JSON.stringify(d),w=read(d)
 assert.deepEqual([w.start,w.end,w.days.length],['2026-12-21','2026-12-27',7])
 assert.deepEqual(w.days[2].rows.map(x=>[x.title,x.planned]),[['Hoy',35],['También hoy',5]],'la duración prevista incluye la pausa entre tandas')
 assert.equal(w.ahead,40,'ni lo pasado, ni lo cancelado, ni otra semana cuentan como estudio por delante')
 assert.equal(w.days[0].rows[0].state,'overdue');assert.equal(w.days[3].rows[0].state,'cancelled')
 assert(w.days.every(x=>x.available===null),'sin semana preparada no se inventa disponibilidad')
 assert.deepEqual(read(d,'2026-12-27').days,w.days,'cualquier día de la semana lee la misma semana')
 assert.equal(JSON.stringify(d),before,'consultar no cambia el diario')
}
{
 const d=empty();d.weeklyPlans=[{start:'2026-12-21',budgets:[60,60,60,0,90,0,0],times:Array(7).fill('')}];setDayLabel(d,'2026-12-24','Descanso','')
 const w=read(d);assert.deepEqual(w.days.map(x=>x.available),[null,null,60,0,90,0,0],'la disponibilidad orienta de hoy en adelante')
 assert.equal(w.days[3].label,'Descanso');assert.equal(w.ahead,0)
 assert(read(d,'2026-12-30').days.every(x=>x.available===null),'otra semana no hereda la disponibilidad')
}
{
 // Una sesión hecha otro día se ve en su fecha prevista y en la real, y su tiempo cuenta una sola vez.
 const d=acceptanceFixture(),s=d.sessions.find(x=>x.done&&x.oid&&d.agenda.some(o=>o.id===x.oid&&o.date===x.date)),o=d.agenda.find(x=>x.id===s.oid),sum=w=>w.days.flatMap(x=>x.rows).reduce((a,x)=>a+x.recorded,0),real=sum(read(d,s.date,ACCEPTANCE_DAY))
 assert(real>0);const target=read(d,s.date,ACCEPTANCE_DAY).days.find(x=>x.date!==s.date).date;o.date=target
 const w=read(d,s.date,ACCEPTANCE_DAY),planned=w.days.find(x=>x.date===target).rows.find(x=>x.key===o.id),done=w.days.find(x=>x.date===s.date).rows.find(x=>x.title===s.title)
 assert.deepEqual([planned.moved,planned.recorded,planned.planned],[s.date,0,0]);assert(done.recorded>0);assert(Math.abs(sum(w)-real)<1e-9)
}
console.log('OK Semana de Planificación: previsto, registrado y disponible por separado, sin deuda ni cambios al consultar.')
