// AIRE-067 · Una sesión omitida o cancelada no vuelve como minutos por completar. Tras una omitida, Juan elige. Datos ficticios.
import assert from 'node:assert/strict'
import {reviewFixture} from './b743-fixture.mjs'
import {begin} from '../app/engine.mjs'
import {addScheduledPlan,setOccurrenceState,setDayLabel,weekDays,addDays,localDay} from '../app/agenda.mjs'
import {weekOptions,weekEvidence,proposeWeek} from '../app/week.mjs'
import {adaptWeek,applyAdaptation,undoAdaptation,undoQuestion} from '../app/week-adapt.mjs'
import {homeSuggestion} from '../app/home-adapt.mjs'
import {currentDiary,restoreDiary} from '../app/persistence.mjs'

const now='2026-12-16',opts={now,minute:420},ok={...opts,approved:true},days=weekDays(now)
const it=(name,c,min,group)=>({c,kind:'standard',method:'Ficticio',name,exerciseId:'f-'+name,min,group,bpm:'',ref:'',variant:''})
// Martes: 20 min de flexibilidad y 20 de articulación, con 5 de pausa. Quedan libres miércoles, jueves y viernes.
function diary(state='missed',{budgets=[0,45,45,45,30,0,0]}={}){
 const d=reviewFixture(now);for(const k of ['sessions','agenda','standalone','ensayos','dayLabels','goals'])d[k]=[]
 d.fatigueLimit=null
 d.weeklyPlans=[{start:days[0],budgets,times:Array(7).fill(''),targets:[0,0,0,0,20,0,20,0,0,0],exercises:weekOptions(d).map(x=>x[0]?.id||''),priorities:Array(10).fill(false),block:25,pause:5,cycle:''}]
 addScheduledPlan(d,{title:'Prevista',groups:[{title:'',pause:5},{title:'',pause:0}],items:[it('Ligados',4,20,0),it('Picado',6,20,1)]},null,'Prevista',days[1])
 const o=d.agenda[0];if(state!=='scheduled')setOccurrenceState(d,o.id,state)
 if(o.changes.length)o.changes.at(-1).at=new Date(now+'T12:00:00').toISOString()
 assert(currentDiary(d));return d
}
const fill=d=>proposeWeek(d,d.weeklyPlans[0],opts).goals.reduce((n,g)=>n+g.added,0)

for(const state of ['missed','cancelled']){
 const d=diary(state),raw=JSON.stringify(d),v=adaptWeek(d,opts),e=weekEvidence(d,now,now)
 assert.deepEqual([fill(d),v.plan,v.rows,e.dropped[4],e.dropped[6]],[0,null,[],20,20],state);assert.equal(JSON.stringify(d),raw,'solo lee')
 assert.equal(proposeWeek(d,{...d.weeklyPlans[0],start:addDays(days[0],7)},opts).goals.reduce((n,g)=>n+g.added,0),40,'la semana siguiente parte del objetivo entero')
 d.weeklyPlans[0].targets[4]=30;assert.equal(fill(d),10,'si Juan sube el objetivo, se añade solo lo nuevo')
}
assert.equal(adaptWeek(diary('cancelled'),opts).missed.length,0,'una cancelada no ofrece nada')
{const d=diary('scheduled');assert.equal(weekEvidence(d,now,now).agreed[4],0,'pasada sin confirmar: no se da por omitida');assert.equal(adaptWeek(d,opts).missed.length,0)}
console.log('OK 1 Omitida o cancelada: sin minutos por añadir; objetivo guardado y semana siguiente, intactos.')

{
 const d=diary(),before=structuredClone(d),v=adaptWeek(d,opts),m=v.missed[0]
 assert.deepEqual([m.minutes,m.days.map(x=>x.date),m.items.map(x=>x.days.map(y=>y.date))],[45,days.slice(2,4),[days.slice(2,5),days.slice(2,5)]])
 for(const bad of [{missed:m.id},{missed:m.id,date:days[4]},{missed:m.id,date:days[1]},{missed:'otra',date:days[2]},{missed:m.id,item:9,date:days[2]}])assert.throws(()=>applyAdaptation(d,v,bad,ok))
 assert.throws(()=>applyAdaptation(d,v,{missed:m.id,date:days[2]},opts),/Confirma/);assert.deepEqual(d,before)
 // Pasarla entera: la misma sesión, sin duplicarla, y sus minutos cuentan como previstos.
 const moved=applyAdaptation(d,v,{missed:m.id,date:days[3]},ok)
 assert.deepEqual([d.agenda.length,d.agenda[0].date,d.agenda[0].state,moved.first,fill(d)],[1,days[3],'scheduled',days[3],0]);assert(currentDiary(restoreDiary(JSON.parse(JSON.stringify(d)))))
 assert.match(undoQuestion(moved),/no realizada/);undoAdaptation(d,moved)
 assert.deepEqual([d.agenda[0].date,d.agenda[0].state,fill(d)],[days[1],'missed',0],'deshacer la devuelve a no realizada');assert(currentDiary(d))
}
{
 const d=diary(),before=structuredClone(d),v=adaptWeek(d,opts),r=applyAdaptation(d,v,{missed:v.missed[0].id,item:1,date:days[4]},ok)
 const p=d.standalone.at(-1);assert.deepEqual([p.items.map(b=>[b.name,b.min]),d.agenda.at(-1).date,d.agenda[0].state,fill(d)],[[['Picado',20]],days[4],'missed',0],'solo el elegido; la original sigue como no realizada')
 assert.notEqual(p.items[0].slotId,before.standalone[0].items[1].slotId);assert.deepEqual(d.weeklyPlans,before.weeklyPlans);undoAdaptation(d,r);assert.deepEqual(d,before)
}
{
 // Caduca si algo cambia, y respeta descansos, días ocupados y avisos de fatiga.
 const d=diary(),v=adaptWeek(d,opts);setDayLabel(d,days[2],'Descanso');assert.throws(()=>applyAdaptation(d,v,{missed:v.missed[0].id,date:days[3]},ok),/cambiado/)
 assert.deepEqual(adaptWeek(d,opts).missed[0].days.map(x=>x.date),[days[3]])
 const small=adaptWeek(diary('missed',{budgets:[0,45,20,0,0,0,0]}),opts).missed[0];assert.deepEqual([small.days,small.items.map(x=>x.index)],[[],[0,1]],'si no cabe entera, aún se puede elegir un ejercicio')
}
console.log('OK 2 Dejarla, pasarla a otro día o elegir un ejercicio; caducidad y deshacer.')

{
 const d=diary(),home=(day=now)=>homeSuggestion(d,day,{now:day,minute:420});assert.deepEqual([home().kind,home().title],['missed','Sesión no realizada']);assert.doesNotMatch(home().detail,/\d+ min/)
 assert.equal(home(days[3]),null,'al día siguiente Inicio no insiste');assert.equal(adaptWeek(d,{now:days[3],minute:420}).missed.length,1,'pero se puede seguir eligiendo en Planificación')
 for(const changes of [[],[{...d.agenda[0].changes[0],at:'sin fecha'}]]){const old=structuredClone(d);old.agenda[0].changes=changes;const x=restoreDiary(JSON.parse(JSON.stringify(old)));assert.equal(homeSuggestion(x,now,opts),null,'sin fecha del cambio, Inicio abre y no lo ofrece');assert.equal(adaptWeek(x,opts).missed.length,1)}
 assert.equal(homeSuggestion(diary('cancelled'),now,opts),null);assert.equal(homeSuggestion(diary('missed',{budgets:Array(7).fill(0)}),now,opts),null,'sin días libres no se ofrece nada')
}
{
 // Junto a una sesión incompleta: se propone solo lo que faltó en ella.
 const d=diary(),{p}=addScheduledPlan(d,{title:'Corta',groups:[{title:'',pause:0}],items:[it('Ligados',4,10,0)]},null,'Corta',days[0]),s=begin(null,p,undefined,d.agenda.at(-1))
 Object.assign(s,{date:days[0],done:true,coverage:1});s.timer.at=0;Object.assign(s.results[0],{done:true,elapsed:240,timedPlay:240,timedRest:0,timedOther:0});d.sessions.push(s);d.weeklyPlans[0].targets[4]=30
 const v=adaptWeek(d,opts);assert.deepEqual([v.rows.map(r=>[r.c,r.short,r.limit]),v.missed.length],[[[4,6,6]],1])
}
console.log('OK 3 Inicio lo ofrece el día en que se marca, sin minutos ni insistencia.')
