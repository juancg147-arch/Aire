import assert from 'node:assert/strict'
import {migrate,begin,setup,startClock,frame,freeze} from '../app/engine.mjs'
import {teacher} from '../app/model.js'
import {schedule,setOccurrenceState,addPlan} from '../app/agenda.mjs'
import {projection,filterDefaults,rangeFor,periodExport,conditions,noteEvidence,metricEvidence,originalComparison,historyKey,calendarEntries,evolutionCalendarFlags} from '../app/evolution.mjs'
import {sessionTimes,timeCoverage} from '../app/clock.mjs'
import {correctResult,exerciseId} from '../app/identity.mjs'
import {noteResults} from '../app/notes.mjs'
import {validBackup,logs} from '../app/practice.mjs'
const now='2026-12-24',base=()=>migrate(teacher()),all={...filterDefaults(),period:'all'}
const test=(name,fn)=>{fn();console.log('OK '+name)}
function sample(d,day='2026-12-23',options={}){
 const c=d.cycles[0],entry=options.standalone?addPlan(d,c.plans[0],null):{p:c.plans[options.index||0],c}
 const o=options.scheduled?schedule(d,entry.p.id,options.scheduled,''):undefined,s=begin(entry.c,entry.p,undefined,o)
 s.done=true;s.date=day;s.partial=!!options.partial;d.sessions.push(s);return s
}
test('B4.01 Fechas inclusivas, semanas de lunes a domingo, mes y rango inválido',()=>{
 assert.deepEqual(rangeFor({...all,period:'week'},now),{from:'2026-12-21',to:'2026-12-27'})
 assert.deepEqual(rangeFor({...all,period:'month'},'2028-02-20'),{from:'2028-02-01',to:'2028-02-29'})
 assert.equal(rangeFor({...all,period:'custom',from:'2026-02-30',to:now},now),null)
 const d=base();sample(d,'2026-12-21');sample(d,'2026-12-27',{index:1});sample(d,'2026-12-20',{index:2})
 assert.equal(projection(d,{...all,period:'week'},now).sessions.length,2)
 assert.equal(projection(d,{...all,period:'week'},now).days,4)
})
test('B4.02 Tiempos medidos y no clasificados; no se imputan descansos generales a ejercicios',()=>{
 const d=base(),s=sample(d)
 Object.assign(s.results[0],{min:'2',done:true});Object.assign(s.results[1],{elapsed:9,timedPlay:5,timedRest:4,timedOther:0})
 s.clockStats={blockRest:60,countdown:3}
 const p=projection(d,all,now),a=projection(d,{...all,exercise:exerciseId(s.items[1])},now)
 assert.deepEqual(p.times,{...sessionTimes(s)})
 assert.equal(p.times.total,192);assert.equal(p.times.play,5);assert.equal(p.times.unknown,120);assert.equal(p.coverage.play,1);assert.equal(a.times.total,9);assert.equal(a.times.blockRest,0);assert.equal(a.times.other,0)
})
test('B4.03 Ceros explícitos no se confunden con ausencia; fases genéricas B2 no se inventan',()=>{
 assert.equal(timeCoverage({min:'2'}).play,false);assert.equal(timeCoverage({elapsed:3,timedPlay:0,timedRest:0}).play,false);assert.equal(timeCoverage({elapsed:3,timedPlay:0,timedRest:0,timedOther:3}).play,true);assert.equal(timeCoverage({play:0}).play,true)
 const d=base(),s=sample(d);s.results[0].effort=0;s.results[0].play=0;s.after=0
 const p=projection(d,all,now);assert.equal(p.effort.value,0);assert.equal(p.fatigueAfter.value,0);assert.equal(p.coverage.registered,1);assert.equal(p.coverage.play,1)
})
test('B4.04 Agenda usa fecha prevista, sesión usa fecha real; canceladas y futuras no penalizan',()=>{
 const d=base(),s=sample(d,'2026-12-23',{scheduled:'2026-12-22'}),c=d.cycles[0]
 const late=schedule(d,c.plans[1].id,'2026-12-21',''),cancel=schedule(d,c.plans[2].id,'2026-12-23',''),future=schedule(d,c.plans[3].id,'2026-12-26','')
 setOccurrenceState(d,cancel.id,'cancelled')
 const p=projection(d,{...all,period:'week'},now);assert.equal(p.planned.length,4);assert.equal(p.due.length,2);assert.equal(p.completed.length,1)
 const actual=projection(d,{...all,period:'custom',from:'2026-12-23',to:'2026-12-23'},now);assert.equal(actual.sessions.length,1);assert.equal(actual.completed.length,0);assert.equal(actual.planned.length,1)
})
test('B4.05 Ejercicios sustituidos o añadidos no cuentan como originales; sin plan se indica desconocido',()=>{
 const d=base(),s=sample(d);const original=s.prescription[0]
 s.results[0].done=true;s.items[0].exerciseId='otro'
 s.items.push({...s.items[1],planIndex:-1});s.results.push({sets:[],done:true})
 const x=originalComparison(d,s,all)
 assert(!x.rows[0].done);assert.equal(x.rows[0].substituted.length,1);assert.equal(x.added.length,1)
 delete s.prescription;assert(!originalComparison(d,s,all).known)
})
test('B4.06 Identidad estable con nombre cambiado, filtros por categoría/método/ciclo y sin ciclo',()=>{
 const d=base(),a=sample(d,'2026-12-22'),b=sample(d,'2026-12-23',{standalone:true});const id=exerciseId(a.items[0])
 a.results[0].done=true;b.results[0].done=true;b.items[0].name='Nombre corregido'
 assert.equal(projection(d,{...all,exercise:id},now).rows.length,2)
 assert.equal(projection(d,{...all,cycle:'none'},now).sessions.length,1)
 assert.equal(projection(d,{...all,cycle:'micro:'+a.cid},now).sessions.length,1)
 assert.equal(projection(d,{...all,category:String(a.items[0].c),method:a.items[0].method},now).rows.length,2)
})
test('B4.07 Los registros parciales de reloj también aparecen en históriales y evolución',()=>{
 const d=base(),s=sample(d,'2026-12-23',{partial:true})
 Object.assign(s.results[1],{elapsed:5,timedPlay:0,timedRest:0,timedOther:5})
 assert.equal(logs(d.sessions).length,1);assert.equal(projection(d,all,now).rows.length,1)
 assert.equal(projection(d,all,now).times.other,5)
})
test('B4.08 Condiciones y tempo comparable: no mezclar referencias y no sustituir dato ausente',()=>{
 const d=base(),a=sample(d),b=sample(d,'2026-12-24',{standalone:true})
 a.results[1].bpm=60;b.results[1].bpm=65;a.results[1].rating=4;b.results[1].rating=2
 const p=projection(d,{...all,exercise:exerciseId(a.items[1])},now)
 assert.equal(conditions(p.rows).length,1);assert.deepEqual(metricEvidence(p.rows,'bpm').map(x=>x.value),[60,65])
 b.results[1].reg='otro registro';assert.equal(conditions(projection(d,{...all,exercise:exerciseId(a.items[1])},now).rows).length,2)
 assert.equal(metricEvidence(p.rows,'play').length,0)
})
test('B4.09 Notas largas: intentos repetidos y marcas omitidas sin inferir sonido ni tiempo',()=>{
 const d=base(),s=sample(d),r=s.results[0];r.noteRoute=[{id:'a',note:'Do4',on:5,off:2,dynamic:'p',mark:'Bien',actualOn:4,actualOff:2,attemptId:'new',attempts:[{id:'a',attemptId:'old',note:'Do4',on:5,off:2,dynamic:'p',mark:'Descartada',actualOn:1}]},{id:'b',note:'Re4',on:5,off:2,dynamic:'mf',mark:'Omitida'}]
 assert(Array.isArray(noteResults(s.items[0],r)));assert.equal(noteResults(s.items[0],r).length,2)
 const e=noteEvidence(projection(d,all,now).rows);assert.equal(e.length,3);assert.equal(e[0].mark,'Descartada');assert.equal(e[2].on,null)
})
test('B4.10 Corrección actualiza proyección, conserva original y vincula origen exportado',()=>{
 const d=base(),s=sample(d),r=s.results[1];r.play=5;r.done=true
 const before=JSON.stringify(s.prescription);correctResult(s,1,{...r,play:8,autoPlay:false});const x=projection(d,all,now),saved=periodExport(x)
 assert.equal(x.times.play,8);assert.equal(s.corrections[0].previousResult.play,5);assert.equal(JSON.stringify(s.prescription),before);assert.equal(saved.records[0].sessionId,historyKey(d,s));assert.equal(saved.records[0].index,1);assert(validBackup(d))
})
test('B4.11 Sumas de distribución y días coinciden sin duplicar tiempos de sesión; externos separados',()=>{
 const d=base(),s=sample(d);s.results[0].play=20;s.results[1].play=10;s.clockStats.blockRest=5;d.ensayos.push({date:s.date,type:'Ensayo',min:40,future:false},{date:s.date,type:'Clase',min:30,future:true})
 const p=projection(d,all,now);assert.equal(p.times.total,35);assert.equal(p.externalMinutes,40);assert.equal(p.distribution.category.reduce((a,x)=>a+x.time.play,0),30);assert.equal(p.daily.reduce((a,x)=>a+x.time.total,0),35)
 assert.equal(projection(d,{...all,exercise:exerciseId(s.items[0])},now).external.length,0)
 assert.equal(JSON.stringify(projection(d,all,now).times),JSON.stringify(p.times))
})
test('B4.12 Proyección no modifica datos; entradas legacy sin fecha no entran en estadística fechada',()=>{
 const d=base(),s=sample(d);s.date='';const before=JSON.stringify(d);assert.equal(projection(d,all,now).sessions.length,0);assert.equal(JSON.stringify(d),before)
})

test('B4.13 Calendario mantiene fecha real y programada, y aplica filtros sin cambiar agenda',()=>{
 const d=base(),s=sample(d,'2026-12-23',{scheduled:'2026-12-22'});s.results[0].done=true
 d.ensayos.push({id:'sim',date:'2026-12-23',type:'Ensayo',min:40,future:false})
 const f={...all,exercise:exerciseId(s.items[0])},unknown={...all,exercise:'no-existe'},before=JSON.stringify(d)
 assert.equal(calendarEntries(d,'2026-12-22',f).length,1);assert.equal(calendarEntries(d,'2026-12-23',f).length,1)
 assert.equal(evolutionCalendarFlags(d,'2026-12-22',f).done,false);assert.equal(evolutionCalendarFlags(d,'2026-12-22',f).pending,true);assert.equal(evolutionCalendarFlags(d,'2026-12-23',f).done,true)
 assert.equal(evolutionCalendarFlags(d,'2026-12-23',all).events,1);assert.equal(evolutionCalendarFlags(d,'2026-12-23',f).events,0);assert.equal(calendarEntries(d,'2026-12-23',unknown).length,0)
 assert.equal(JSON.stringify(d),before)
})
