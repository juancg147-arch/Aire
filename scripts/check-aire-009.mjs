// AIRE-009 · Prueba de aceptación: una semana ficticia de principio a fin.
import assert from 'node:assert/strict'
import {acceptanceFixture,ACCEPTANCE_DAY as now,pieces} from './acceptance-fixture.mjs'
import {capacityView,planned} from './multidimensional/capacidades.mjs'
import {validBackup} from '../app/practice.mjs'
import {currentDiary,restoreDiary} from '../app/persistence.mjs'
import {begin,key} from '../app/engine.mjs'
import {weekDays,entriesOn,routineFromSession} from '../app/agenda.mjs'
import {weekComparison} from '../app/week-comparison.mjs'
import {weekEvidence} from '../app/week.mjs'
import {adaptWeek,applyAdaptation,undoAdaptation} from '../app/week-adapt.mjs'
import {projection,filterDefaults} from '../app/evolution.mjs'
import {sessionTimes} from '../app/clock.mjs'
import {followUps,openCheck} from '../app/learning.mjs'
import {catalogueEntries,methodsFor,setMethodSource,sourceAccess,savePersonalExercise} from '../app/catalogue.mjs'
import {importV9,reconstruct} from '../app/entities/codec.mjs'
const d=acceptanceFixture(),days=weekDays(now),period={start:days[0],end:days[6]},clone=structuredClone
assert(validBackup(d)&&currentDiary(d));assert(d.sessions.every(s=>s.date<=now))
const at=date=>d.sessions.find(s=>s.date===date),full=at(days[1]),half=at(days[3]),off=at(days[0])
assert(full&&half&&off&&half.partial)

// 1 · Plan y ejecución
const v=weekComparison(d,period,now),rows=v.groups.flatMap(([,x])=>x),named=n=>rows.filter(x=>(x.p||x.current)?.name===n)
const scale=named('Escala ficticia ligada y picada');assert.deepEqual(scale.map(x=>x.status).sort(),['Completada','No realizada','Parcial'])
const done=scale.find(x=>x.status==='Completada');assert.equal(+done.p.bpm,72);assert(done.record.tempos.includes(76),'tempo de partida y tempo real')
assert.deepEqual(named('Flexibilidad ficticia').map(x=>[x.status,x.record.present]).sort(),[['Completada',true],['Parcial',false]])
assert.equal(named('Flexibilidad ficticia')[0].p.parentExerciseId,'prueba-flex');assert.equal(named('Notas largas ficticias')[0].p.noteRoute.length,3)
assert.equal(rows.filter(x=>x.record?.off).length,2);assert(rows.filter(x=>x.record?.off).every(x=>!x.record.favorable))
assert(v.labels.some(x=>x.date===days[6]&&x.label==='Descanso'))
console.log('OK 1 Plan y ejecución: completa, parcial, omitida, variante, tempo, notas largas, sin instrumento y descanso.')

// 2 · Tiempos y carga
const t=sessionTimes(full);assert.deepEqual([t.play,t.off,t.shortRest,t.other,t.total],[710,0,430,60,1200])
const e=weekEvidence(d,days[0],now),day=i=>e.days[i]
assert.deepEqual([day(1).playing,day(1).off,day(3).playing],[710,0,120]);assert.equal(day(0).off,400)
assert.equal(e.done.reduce((a,b)=>a+b,0),d.sessions.filter(s=>s.date>=days[0]).flatMap(s=>s.items.map((b,i)=>b.practice?0:(s.results[i].elapsed||0))).reduce((a,b)=>a+b,0))
const p=projection(d,filterDefaults(),now);assert.equal(p.times.play,day(0).playing+day(1).playing+day(3).playing);assert.equal(p.times.off,400)
console.log('OK 2 Tocando, sin instrumento, pausas y otros coinciden en sesión, semana y Evolución.')

// 3 · Adaptar, revisar antes de confirmar y deshacer
const raw=JSON.stringify(d),history=JSON.stringify(d.sessions),view=adaptWeek(d,{now,minute:600})
assert.equal(JSON.stringify(d),raw,'la vista previa no escribe');assert.deepEqual(view.incidents.map(x=>x.kind),['No realizada','Incompleta'])
const slots=view.plan.slots.filter(x=>x.plan);assert(slots.length>0&&slots.every(x=>x.date>=now&&x.date!==days[6]),'solo hoy o después, y nunca en descanso')
const week=clone(d);assert.throws(()=>applyAdaptation(week,view,slots.map(x=>x.date),{now,minute:600}),/Confirma/);assert.equal(JSON.stringify(week),raw)
const receipt=applyAdaptation(week,view,slots.map(x=>x.date),{approved:true,now,minute:600})
assert.equal(JSON.stringify(week.sessions),history);assert(currentDiary(week));assert(entriesOn(week,slots[0].date,now).length>entriesOn(d,slots[0].date,now).length)
const applied=clone(week);undoAdaptation(week,receipt);assert.deepEqual(week.agenda.map(x=>x.id),d.agenda.map(x=>x.id));assert.equal(JSON.stringify(week.sessions),history)
console.log('OK 3 Adaptación: vista previa sin escribir, confirmación expresa, historial intacto y reversible.')

// 4 · Estudiar hoy la sesión prevista
const o=applied.agenda.find(x=>x.date===now&&x.state==='scheduled'),plan=applied.standalone.find(x=>x.id===o.pid),s=begin(null,plan,undefined,o)
const j=s.items.findIndex(b=>b.exerciseId==='prueba-articulacion'&&!b.practice)
const check=openCheck(applied,now,s.items[j],s.results[j]);assert(check,'aparece la comprobación pendiente')
Object.assign(s,{date:now,done:true});s.timer.at=0
Object.assign(s.results[j],{done:true,timedPlay:240,timedRest:60,timedOther:0,elapsed:300,rating:4,effort:3,bpm:'72',returned:'held',sets:[{purpose:'check',bpm:'72',outcome:'yes'}]})
applied.sessions.push(s);assert(currentDiary(applied))
assert.equal(openCheck(applied,now,s.items[j],s.results[j]),null);assert(followUps(applied,now,'prueba-articulacion').some(x=>x.status==='held'))
assert.equal(projection(applied,filterDefaults(),now).times.play,p.times.play+240)
assert.equal(projection(applied,{...filterDefaults(),exercise:'prueba-articulacion'},now).rows.some(x=>x.date===now),true)
console.log('OK 4 Estudio de hoy: comprobación pendiente resuelta y datos en Evolución.')

// 5 · Biblioteca: documento con edición cambiada
const access=x=>sourceAccess(x,catalogueEntries(x).find(y=>y.id==='prueba-articulacion').b),library=clone(applied),method=methodsFor(library).find(m=>m.id==='custom:ejemplo')
const page=access(library);assert(page.pageUrl.endsWith('#page=12')&&page.state!=='stale')
setMethodSource(library,method,{edition:'Otra edición ficticia',documentName:'Documento ficticio',url:'https://example.com/otra.pdf'})
assert.deepEqual([access(library).state,access(library).pageUrl],['stale',null]);assert.equal(JSON.stringify(library.sessions),JSON.stringify(applied.sessions));assert(currentDiary(library))
const vc=clone(d),kinds=[1,10,11].map(n=>savePersonalExercise(vc,{c:3,min:5,method:'Cichowicz',name:'VC '+n,ref:'',variant:''})).map(b=>catalogueEntries(vc).find(x=>x.id===b.exerciseId).method)
assert.deepEqual(kinds,['vc','custom:cichowicz','custom:cichowicz'])
console.log('OK 5 Biblioteca: al cambiar la edición la página queda por revisar; VC 1, 10 y 11 no se mezclan.')

// 6 · Varias capacidades (prototipo de AIRE-010)
const strip=x=>JSON.parse(JSON.stringify(x),(k,v)=>k==='also'?undefined:v),plain=strip(d),m=capacityView(d,now)
assert.deepEqual(weekEvidence(plain,days[0],now).done,e.done);assert.deepEqual(projection(plain,filterDefaults(),now).times,p.times)
assert.deepEqual(adaptWeek(plain,{now,minute:600}).rows,view.rows);assert.deepEqual(weekComparison(plain,period,now).count,v.count)
assert.deepEqual([m.integrated.articulacion.length,m.integrated.registro.length,m.integrated.arpegios.length],[2,3,1],'ni la omitida ni el ejercicio no hecho cuentan')
assert.deepEqual(planned(half).map(x=>[x.also.join(),x.done]),[['articulacion,registro',true],['arpegios,intervalos',false]])
assert.equal(routineFromSession(full).items[2].also,'articulacion,registro');assert.equal(key(pieces.scale()),key(strip(pieces.scale())))
console.log('OK 6 Varias capacidades: ocasiones según lo realizado y los mismos tiempos, carga y adaptación.')

// 7 · Exportar, restaurar y recargar
const file=JSON.stringify(library,null,2),expected=JSON.parse(file),back=restoreDiary(JSON.parse(file),{now:true})
assert.deepEqual(back,expected);assert.deepEqual(restoreDiary(JSON.parse(JSON.stringify(back)),{now:true}),expected)
const stored=await reconstruct(await importV9(JSON.stringify(library)).then(x=>x.snapshot||x)),again=stored.diary||stored.data||stored
const sorted=x=>Array.isArray(x)?x.map(sorted):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,sorted(x[k])])):x
assert.deepEqual(sorted(again.sessions),sorted(expected.sessions));assert.deepEqual(sorted(again.libraryPrefs),sorted(expected.libraryPrefs))
for(const k of ['practice','also','aim','goodBpm','aimMet','difficulty','strategy','recheck','returned','regFunctional','purpose','outcome','parentExerciseId','noteRoute','edition','partial'])assert(file.includes('"'+k+'"'),k)
assert.throws(()=>restoreDiary({...library,sessions:[{}]}),/incompatible/)
assert.equal(JSON.stringify(d),raw)
console.log('OK 7 Copia, restauración, recarga y almacenamiento conservan todos los campos; una copia dañada se rechaza.')
