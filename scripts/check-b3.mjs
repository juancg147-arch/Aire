import assert from 'node:assert/strict'
import {teacher} from '../app/model.js'
import {migrate,begin,frame,freeze,jump,startClock,checkpoint,setup} from '../app/engine.mjs'
import {validBackup,totals} from '../app/practice.mjs'
import {sessionTimes,resultTimes,extendRest,finishRest,restartRound,materializeTime,recoverClock,configuredExercise} from '../app/clock.mjs'
import {schedule,routineFromSession,occurrenceFor} from '../app/agenda.mjs'
const data=()=>migrate(teacher()),test=(name,fn)=>{fn();console.log('OK '+name)}
const build=(options={},longNote=false)=>{
 const d=data(),c=d.cycles[0],p=c.plans[0],s=begin(c,p);s.flexClock=true;s.focus=longNote?0:1;Object.assign(s.items[s.focus],options);s.results[s.focus].q=setup(s.items[s.focus]);d.sessions.push(s);return {d,p,s,r:s.results[s.focus]}
}
const at=(s,t)=>{const v=frame(s,t);freeze(s,v);return v}
test('B3.01 Cuenta atrás no consume tiempo de ejercicio ni tanda; pausa/reanudación',()=>{
 const {s,r}=build({play:'',countdownSeconds:5});const init=s.timer.left;startClock(s,1000);let v=at(s,3000)
 assert.equal(v.countdown,3);assert.equal(r.elapsed,0);assert.equal(s.timer.left,init);assert.equal(s.clockStats.countdown,2)
 startClock(s,10000);v=at(s,16000);assert.equal(r.elapsed,3);assert.equal(r.timedPlay,3);assert.equal(s.clockStats.countdown,5);assert.equal(s.timer.left,init-3)
 assert.equal(sessionTimes(s).total,8)
})
test('B3.02 Ejecución continua, otros tiempos y descanso absoluto diferenciados',()=>{
 const {s,r}=build({play:'',openClock:true});startClock(s,1000);at(s,7000);assert.equal(r.timedPlay,6)
 r.q.otherMode=true;startClock(s,10000);at(s,14000);assert.equal(r.timedOther,4)
 jump(s,1);startClock(s,15000);at(s,22000);assert.equal(s.clockStats.blockRest,7)
 assert.deepEqual(sessionTimes(s),{play:6,off:0,shortRest:0,blockRest:7,rest:7,other:4,unknown:0,total:17,measured:true})
})
test('B3.03 Confirmación manual de descanso y siguiente vuelta, sin contar espera',()=>{
 const {s,r}=build({play:4,rest:3,attempt:2,autoRest:false,autoNext:false});startClock(s,1000)
 let v=at(s,20000);assert.match(v.reason,/confirma/);assert.equal(r.timedPlay,4);assert.equal(r.timedRest,0);assert(r.q.resting)
 startClock(s,21000);v=at(s,35000);assert.equal(v.reason,'Vuelta terminada');assert.equal(r.timedRest,3);assert.equal(r.q.i,1);assert.equal(r.roundAttempts[0].complete,true);assert.equal(r.elapsed,7)
})
test('B3.04 Descanso breve prolongado y terminado manualmente sin alterar prescripción',()=>{
 const {s,r,p}=build({play:4,rest:3,attempt:2});startClock(s,1000);at(s,6000);assert.equal(r.timedRest,1);assert(extendRest(s,10));startClock(s,7000);at(s,12000);assert.equal(r.timedRest,6);assert(finishRest(s));assert.equal(r.q.i,1);assert.equal(r.q.restExtra,0);assert.equal(s.items[s.focus].rest,3);assert(r.roundAttempts[0].complete)
})
test('B3.05 Intentos repetidos y descartados permanecen con tiempos propios',()=>{
 const {s,r}=build({play:4,rest:2,attempt:2});startClock(s,1000);at(s,3000);r.roundAttempts[0].mark='discarded';const id=r.roundAttempts[0].id;restartRound(r.q,0)
 startClock(s,4000);at(s,10000);assert.equal(r.roundAttempts.length,2);assert.equal(r.roundAttempts[0].id,id);assert.equal(r.roundAttempts[0].on,2);assert.equal(r.roundAttempts[0].mark,'discarded');assert.equal(r.roundAttempts[1].on,4);assert.equal(r.roundAttempts[1].off,2);assert.equal(r.timedPlay,6);assert.equal(r.timedRest,2)
})
test('B3.06 Checkpoint persistente conserva fracciones y no duplica segundos',()=>{
 const {s,r,d}=build({play:''});startClock(s,1000);assert(checkpoint(s,11500));assert.equal(r.elapsed,10);assert.equal(s.timer.at,11000);assert.equal(frame(s,16000).elapsed,15)
 at(s,16000);assert.equal(r.elapsed,15);assert.equal(r.timedPlay,15);startClock(s,20000);assert(checkpoint(s,31000));let copy=migrate(JSON.parse(JSON.stringify(d)));recoverClock(copy);assert.equal(copy.sessions[0].timer.at,0);assert.equal(copy.sessions[0].results[s.focus].elapsed,26);assert(validBackup(copy))
})
test('B3.07 Materialización automática y corrección manual no duplican ni inventan tiempos',()=>{
 const {s,r}=build({play:''});startClock(s,1000);at(s,7000);materializeTime(r);assert.equal(r.min,'0.1');startClock(s,10000);at(s,13000);materializeTime(r);assert.equal(r.play,'9');assert.equal(sessionTimes(s).play,9);assert.equal(sessionTimes(s).total,9)
 r.play='5';r.autoPlay=false;assert.equal(sessionTimes(s).play,5);assert.equal(sessionTimes(s).unknown,4);assert.equal(sessionTimes(s).total,9)
 assert.equal(resultTimes({min:'2'}).unknown,120);assert.equal(resultTimes({min:'2'}).play,0)
})
test('B3.08 Descanso entre tandas prolongado no consume ejecución ni afecta al plan',()=>{
 const {s}=build();jump(s,1);s.timer.left=2;startClock(s,1000);const v=at(s,5000);assert.equal(v.reason,'Descanso terminado');assert.equal(s.clockStats.blockRest,2);assert(extendRest(s,60));startClock(s,6000);at(s,16000);assert.equal(s.clockStats.blockRest,12);assert.equal(s.timer.left,50)
})
test('B3.09 Notas largas, cuenta atrás y regulador comparten fase medida',()=>{
 const {s,r}=build({countdownSeconds:3},true);startClock(s,1000)
 let v=frame(s,3000);assert.equal(v.countdown,1);assert.equal(v.q.sec,0)
 v=at(s,9000);assert.equal(v.countdown,0);assert.equal(v.q.sec,5);assert.equal(r.noteRoute[0].actualOn,5);assert.equal(sessionTimes(s).other,3)
})
test('B3.10 Migración v8 → v9 conserva agenda, historial y plan; copias válidas',()=>{
 const d=data(),p=d.cycles[0].plans[0],o=schedule(d,p.id,'2026-12-24','10:00'),s=begin(d.cycles[0],p,undefined,o);s.done=true;d.sessions.push(s);d.version=8;delete s.clockStats
 const original=JSON.stringify(d),m=migrate(d);assert.equal(m.version,9);assert.deepEqual(m.agenda,d.agenda);assert.deepEqual(m.sessions,d.sessions);assert.equal(JSON.stringify(d),original);assert(validBackup(m));assert.deepEqual(migrate(JSON.parse(JSON.stringify(m))),JSON.parse(JSON.stringify(m)))
})
test('B3.11 Configuración final reutilizada sin tiempos reales ni intentos',()=>{
 const {s,r,d}=build({play:4,rest:2,attempt:2,autoNext:false,countdownSeconds:3});startClock(s,1000);at(s,10000);r.q.on=5;r.q.autoRest=false
 const plan=routineFromSession(s,'final'),b=plan.items[s.focus];assert.equal(configuredExercise(s.items[s.focus],r).play,5);assert.equal(configuredExercise(s.items[s.focus],r).attempt,2);assert.equal(b.play,5);assert.equal(b.countdownSeconds,3);assert.equal(b.autoRest,false);assert.equal(b.autoNext,false);assert(!b.roundAttempts&&!b.q&&!plan.clockStats)
 d.templates.push(plan);assert(validBackup(d))
})
test('B3.12 Totales compartidos y validación de registros estructurados inválidos',()=>{
 const {s,r,d}=build({play:4,rest:2,attempt:2});startClock(s,1000);at(s,7000);assert.equal(totals([s])['Ejecución (s)'],4);assert.equal(totals([s])['Descanso (s)'],2);assert(validBackup(d))
 const bad=structuredClone(d);bad.sessions[0].results[s.focus].roundAttempts[0].on=-1;assert(!validBackup(bad))
})
