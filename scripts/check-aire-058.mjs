// AIRE-058 · Lo acortado a propósito no se vuelve a proponer. Datos ficticios.
import assert from 'node:assert/strict'
import {reviewFixture} from './b743-fixture.mjs'
import {begin} from '../app/engine.mjs'
import {addScheduledPlan,setOccurrenceState,weekDays} from '../app/agenda.mjs'
import {weekOptions} from '../app/week.mjs'
import {adaptWeek} from '../app/week-adapt.mjs'
import {homeSuggestion} from '../app/home-adapt.mjs'
import {currentDiary} from '../app/persistence.mjs'

const now='2026-12-16',opts={now,minute:420},days=weekDays(now)
const it=(name,c,min,group)=>({c,kind:'standard',method:'Ficticio',name,exerciseId:'f-'+name,min,group,bpm:'',ref:'',variant:''})
// Previsto: 20 min de flexibilidad y 20 de articulación. `agreed` y `done`: minutos de cada una.
function week({agreed=null,done=null,state=null}){
 const d=reviewFixture(now);for(const k of ['sessions','agenda','standalone','ensayos','dayLabels','goals'])d[k]=[]
 d.fatigueLimit=null
 d.weeklyPlans=[{start:days[0],budgets:[60,60,60,60,60,60,0],times:Array(7).fill(''),targets:[0,0,0,0,20,0,20,0,0,0],exercises:weekOptions(d).map(x=>x[0]?.id||''),priorities:Array(10).fill(false),block:25,pause:5,cycle:''}]
 const {p}=addScheduledPlan(d,{title:'Prevista',groups:[{title:'',pause:5},{title:'',pause:0}],items:[it('Ligados',4,20,0),it('Picado',6,20,1)]},null,'Prevista',days[1]),o=d.agenda.at(-1)
 if(state)setOccurrenceState(d,o.id,state)
 else{
  const draft=agreed&&structuredClone({...p,items:p.items.map((b,index)=>({...b,index,min:agreed[index]})).filter(b=>b.min)})
  const s=begin(null,p,draft||undefined,o);Object.assign(s,{date:days[1],done:true,coverage:1});s.timer.at=0
  s.items.forEach((b,j)=>{const n=done[b.planIndex]*60;Object.assign(s.results[j],{done:true,elapsed:n,timedPlay:n,timedRest:0,timedOther:0})});d.sessions.push(s)
 }
 assert(currentDiary(d));const raw=JSON.stringify(d),v=adaptWeek(d,opts),home=homeSuggestion(d,now,opts);assert.equal(JSON.stringify(d),raw,'solo lee')
 return [v.rows.map(r=>[r.c,Math.round(r.missed+r.short)]),v.incidents.map(x=>x.kind),home?.title||null]
}
const none=[[],[],null],add='Completar la semana'
assert.deepEqual(week({done:[20,20]}),none)
assert.deepEqual(week({agreed:[10,10],done:[10,10]}),none,'todos más cortos')
assert.deepEqual(week({agreed:[20,0],done:[20,0]}),none,'un ejercicio que se dejó a propósito')
assert.deepEqual(week({agreed:[10,20],done:[15,20]}),none,'hacer más de lo acordado tampoco')
console.log('OK 1 Una sesión acortada a propósito y hecha entera no genera ninguna propuesta.')
// Lo que no es un acuerdo sigue como estaba: cambiarlo necesita otra decisión de Juan.
assert.deepEqual(week({done:[10,20]}),[[[4,10]],['Menos tiempo'],add])
assert.deepEqual(week({agreed:[15,15],done:[15,5]}),[[[6,10]],['Menos tiempo'],add],'por debajo de lo acordado: solo esa diferencia')
assert.deepEqual(week({agreed:[30,20],done:[20,20]}),none,'acordar más que el plan nunca pide más que antes')
assert.deepEqual(week({state:'missed'}),[[],['No realizada'],null],'lo omitido se ofrece aparte, sin minutos (AIRE-067)')
console.log('OK 2 Hechas por debajo de lo acordado: sin cambios. Omitidas: sin minutos por recuperar.')
