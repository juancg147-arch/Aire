import assert from 'node:assert/strict'
import {migrate,begin,setup,key} from '../app/engine.mjs'
import {teacher} from '../app/model.js'
import {schedule,addPlan} from '../app/agenda.mjs'
import {projection,conditions,filterDefaults,periodExport,metricEvidence,metricValue,exerciseOptions,filteredExerciseOptions,calendarEntries,evolutionCalendarFlags,historyKey} from '../app/evolution.mjs'
import {exerciseId,correctResult} from '../app/identity.mjs'
import {resultTimes,timeCoverage,sessionTimes} from '../app/clock.mjs'
import {validBackup} from '../app/practice.mjs'
const now='2026-12-24',all={...filterDefaults(),period:'all'},base=()=>migrate(teacher())
const test=(name,fn)=>{fn();console.log('OK '+name)}
function sample(d,day=now,planned=null){
 const p=addPlan(d,d.cycles[0].plans[0],null).p,o=planned?schedule(d,p.id,planned,''):undefined,s=begin(null,p,undefined,o)
 s.done=true;s.date=day;d.sessions.push(s);return s
}
test('B4V.01 Sustituido el mismo día: origen previsto y ejecución real no se confunden',()=>{
 const d=base(),s=sample(d,now,now),original=exerciseId(s.items[0]),replacement='nuevo-id'
 s.items[0]={...s.items[0],exerciseId:replacement,name:'Sustituido'};s.results[0].done=true
 const f={...all,exercise:original},g={...all,exercise:replacement}
 assert.equal(calendarEntries(d,now,f).length,1)
 assert.equal(calendarEntries(d,now,f)[0].planMatch,true)
 assert.equal(calendarEntries(d,now,f)[0].actualMatch,false)
 assert.equal(evolutionCalendarFlags(d,now,f).pending,true);assert.equal(evolutionCalendarFlags(d,now,f).done,false)
 assert.equal(evolutionCalendarFlags(d,now,g).done,true);assert.equal(calendarEntries(d,now,g)[0].planMatch,false)
 assert.equal(projection(d,f,now).plannedExercises,1);assert.equal(projection(d,f,now).completedExercises,0)
 assert.equal(projection(d,g,now).rows.length,1)
})
test('B4V.02 Sustitución estudiada otro día: no aparece en su fecha programada',()=>{
 const d=base(),s=sample(d,'2026-12-24','2026-12-23'),original=exerciseId(s.items[0])
 s.items[0].exerciseId='nuevo';s.results[0].done=true
 const f={...all,exercise:'nuevo'},g={...all,exercise:original}
 assert.equal(calendarEntries(d,'2026-12-23',f).length,0)
 assert.equal(calendarEntries(d,'2026-12-24',g).length,0)
 assert.equal(calendarEntries(d,'2026-12-24',f).length,1)
 assert.equal(calendarEntries(d,'2026-12-23',g).length,1)
 assert.equal(evolutionCalendarFlags(d,'2026-12-24',g).done,false)
})
test('B4V.03 Ejercicio previsto sin resultado no produce un día de ejecución, incluidas sesiones libres',()=>{
 const d=base(),s=sample(d)
 const f={...all,exercise:exerciseId(s.items[0])}
 assert.equal(calendarEntries(d,now,f).length,0);assert.equal(projection(d,f,now).rows.length,0)
 s.results[0].elapsed=5;s.results[0].timedOther=5;s.results[0].timedPlay=0;s.results[0].timedRest=0
 assert.equal(evolutionCalendarFlags(d,now,f).done,true);assert.equal(projection(d,f,now).rows.length,1)
 assert.equal(calendarEntries(d,now,all).length,1)
})
test('B4V.04 Selector incluye origen histórico retirado y alias sin dividir identidad',()=>{
 const d=base(),s=sample(d),id='retirado'
 s.prescription[0]={...s.prescription[0],exerciseId:id,method:'Método anterior',name:'Retirado'}
 s.items[0]={...s.items[0],exerciseId:id,method:'Método nuevo',name:'Renombrado',c:3}
 const options=exerciseOptions(d)
 assert.equal(options.exercises.filter(x=>x.id===id).length,1)
 assert.equal(options.exercises.find(x=>x.id===id).variants.length,2)
 assert.equal(filteredExerciseOptions(d,{...all,method:'Método anterior'}).some(x=>x.id===id),true)
 assert.equal(filteredExerciseOptions(d,{...all,method:'Método nuevo',category:'3'}).some(x=>x.id===id),true)
 assert.equal(filteredExerciseOptions(d,{...all,method:'Método anterior',category:'3'}).some(x=>x.id===id),false)
})
test('B4V.05 Vacíos, booleanos, valores fuera de escala y cero válido no se mezclan',()=>{
 const d=base(),a=sample(d),b=sample(d)
 Object.assign(a.results[0],{done:true,effort:0,rating:0,play:' ',min:' ',rest:false})
 Object.assign(b.results[0],{done:true,effort:11,rating:5,play:0})
 a.before=0;a.after=23;b.before='  ';b.after=0
 const p=projection(d,all,now)
 assert.equal(p.effort.value,0);assert.equal(p.effort.n,1);assert.equal(p.rating.value,5);assert.equal(p.rating.n,1)
 assert.equal(p.fatigueBefore.value,0);assert.equal(p.fatigueBefore.n,1);assert.equal(p.fatigueAfter.value,0);assert.equal(p.fatigueAfter.n,1)
 assert.equal(resultTimes(a.results[0]).measured,false);assert.equal(timeCoverage(a.results[0]).play,false);assert.equal(timeCoverage(b.results[0]).play,true)
 assert.equal(p.coverage.play,1);assert.equal(metricEvidence(p.rows,'rating').length,1)
 assert.equal(metricValue(true,'effort'),null);assert.equal(metricValue('11','effort'),null)
})
test('B4V.06 Actividad externa sin duración se distingue de duración cero; fatiga no implica ejecución',()=>{
 const d=base(),s=sample(d);s.after=3;s.results[0].min='2'
 d.ensayos.push({date:now,type:'Ensayo',future:false},{date:now,type:'Clase',future:false,min:0},{date:now,type:'Ensayo',future:true,min:30})
 const p=projection(d,all,now);assert.equal(p.external.length,2);assert.equal(p.externalCoverage,1);assert.equal(p.externalMinutes,0)
 assert.equal(p.fatigue.length,1);assert.equal(p.fatigue[0].playKnown,false)
})
test('B4V.07 Exportación histórica usa claves coherentes y correcciones limitadas al ejercicio seleccionado',()=>{
 const d=base(),s=sample(d);delete s.sessionId
 s.results[0].done=true;s.results[0].play=3;s.results[1].done=true;s.results[1].play=7
 correctResult(s,0,{...s.results[0],play:4});correctResult(s,1,{...s.results[1],play:8})
 const f={...all,exercise:exerciseId(s.items[0])},p=projection(d,f,now),e=periodExport(p),id=historyKey(d,s)
 assert.equal(e.sessions[0].id,id);assert.equal(e.originalComparisons[0].sessionId,id);assert.equal(e.records[0].sessionId,id)
 assert.equal(e.records[0].corrections.length,1);assert.equal(e.records[0].corrections[0].previousResult.play,3)
 assert.equal(e.records.length,1);assert.equal(e.times.play,4);assert.equal(e.sessions[0].times.play,4)
 assert(validBackup(d))
})
test('B4V.08 Comparación de totales y cobertura en 100 combinaciones, sin mutar el historial',()=>{
 const d=base(),s=sample(d);const n=s.items.length
 for(let k=0;k<100;k++){
  s.results=s.items.map((_,j)=>{const a=(k+j*7)%7;return a===0?{sets:[]}:a===1?{sets:[],min:'2'}:a===2?{sets:[],play:'0'}:{sets:[],elapsed:a+5,timedPlay:a,timedRest:3,timedOther:2,done:a%2===0}})
  s.clockStats={blockRest:k%4,countdown:k%3}
  const before=JSON.stringify(d),p=projection(d,all,now)
  assert.deepEqual(p.times,sessionTimes(s));assert.equal(p.times.total,p.times.play+p.times.rest+p.times.other+p.times.unknown)
  const sum=p.distribution.exercise.reduce((a,x)=>a+x.time.total,0)
  assert.equal(sum+p.times.blockRest+s.clockStats.countdown,p.times.total)
  assert.equal(p.daily.reduce((a,x)=>a+x.time.total,0),p.times.total)
  assert.equal(JSON.stringify(d),before)
 }
})

test('B4V.09 No comparar una serie desactivada con una temporizada, ni colisionar separadores de texto',()=>{
 const d=base(),a=sample(d),b=sample(d),j=1
 a.items[j].play=12;a.items[j].rest=8;a.items[j].attempt=3
 b.items[j]={...a.items[j]}
 a.results[j].q=setup(a.items[j]);a.results[j].done=true
 b.results[j].q={...setup(b.items[j]),enabled:false};b.results[j].done=true
 assert.equal(key(a.items[j]),key(a.items[j],a.results[j]))
 assert.notEqual(key(a.items[j],a.results[j]),key(b.items[j],b.results[j]))
 assert.equal(conditions(projection(d,{...all,exercise:exerciseId(a.items[j])},now).rows).length,2)
 const x={...a.items[j],ref:'ref|otro',variant:'resto'},y={...a.items[j],ref:'ref',variant:'otro|resto'}
 assert.notEqual(key(x),key(y));assert.notEqual(key({...x,exerciseId:'A'}),key({...x,exerciseId:'a'}))
})
