import assert from 'node:assert/strict'
import {teacher} from '../app/model.js'
import {begin,migrate,startClock,frame,freeze,checkpoint,jump,setup} from '../app/engine.mjs'
import {configureRound,sessionTimes,extendRest,recoverClock,configuredExercise} from '../app/clock.mjs'
import {noteRoute,setRoute} from '../app/notes.mjs'
import {validBackup,totals} from '../app/practice.mjs'
const build=(options={},long=false)=>{
 const d=migrate(teacher()),c=d.cycles[0],p=c.plans[0],s=begin(c,p);s.flexClock=true;s.focus=long?0:1;const b=s.items[s.focus],r=s.results[s.focus];Object.assign(b,options);r.q=setup(b);d.sessions.push(s);return {d,s,b,r}
}
const at=(s,t)=>{const v=frame(s,t);freeze(s,v);return v}
const test=(name,fn)=>{fn();console.log('OK '+name)}
test('B3V.01 Ajustes sin cambios y avance manual conservan fase, extensión e identidad del intento',()=>{
 const {s,r}=build({play:4,rest:3,attempt:2});startClock(s,1000);at(s,6000);assert(extendRest(s,10));const prior=structuredClone(r.q)
 r.q=configureRound(r.q,{...r.q,auto:false});assert.equal(r.q.sec,prior.sec);assert.equal(r.q.restExtra,10);assert.equal(r.q.attemptId,prior.attemptId);assert(r.q.resting)
 startClock(s,10000);at(s,22000);assert.equal(r.timedRest,13);assert.equal(r.roundAttempts.length,1);assert.equal(r.roundAttempts[0].off,13);assert.equal(r.q.i,1)
})
test('B3V.02 Cambiar duración abre fase nueva sin destruir el intento anterior; configurar tras finalizar no repite',()=>{
 const {s,r}=build({play:4,rest:0,attempt:1});startClock(s,1000);at(s,3000)
 const id=r.q.attemptId;r.q=configureRound(r.q,{...r.q,on:3});assert.equal(r.q.sec,0);assert.equal(r.q.attemptId,undefined);assert.equal(r.roundAttempts[0].id,id)
 startClock(s,4000);at(s,10000);assert.equal(r.roundAttempts.length,2);assert.equal(r.timedPlay,5);assert.equal(r.q.i,1)
 r.q=configureRound(r.q,{...r.q,auto:false});assert.equal(r.q.i,1);assert.equal(startClock(s,20000),false)
 r.q=configureRound(r.q,{...r.q,count:2});assert(startClock(s,20000));at(s,23000);assert.equal(r.timedPlay,8)
})
test('B3V.03 Cuenta atrás suspendida no se muestra ni se consume durante el descanso entre tandas',()=>{
 const {s,r}=build({play:'',countdownSeconds:5});startClock(s,1000);at(s,3000);assert.equal(r.q.countdownLeft,3)
 jump(s,1);startClock(s,10000);const v=at(s,17000);assert.equal(v.countdown,0);assert.equal(r.q.countdownLeft,3);assert.equal(s.clockStats.blockRest,7);assert.equal(s.clockStats.countdown,2);assert.equal(sessionTimes(s).total,9)
 jump(s,0);startClock(s,20000);at(s,25000);assert.equal(r.timedPlay,2);assert.equal(s.clockStats.countdown,5);assert.equal(sessionTimes(s).total,14)
})
test('B3V.04 Editar recorrido durante descanso extendido conserva fase y segundos por nota',()=>{
 const {s,b,r}=build({play:2,rest:2},true);startClock(s,1000);at(s,4000);assert(extendRest(s,10))
 startClock(s,5000);at(s,10000);assert.equal(r.q.sec,6);assert.equal(r.timedRest,6)
 const notes=noteRoute(b,r);setRoute(b,r,notes);assert.equal(r.q.sec,6);assert.equal(r.q.restExtra,10);assert(r.q.resting)
 startClock(s,11000);at(s,17000);assert.equal(r.q.i,1);assert.equal(r.timedRest,12);assert.equal(r.noteRoute[0].actualOff,12)
})
test('B3V.05 Restauración en pausa y reutilización no arrastran estado temporal',()=>{
 const {d,s,r,b}=build({play:3,rest:2,attempt:2,countdownSeconds:3});startClock(s,1000);assert(checkpoint(s,3000));const copy=recoverClock(migrate(JSON.parse(JSON.stringify(d))));const restored=copy.sessions[0]
 assert.equal(restored.timer.at,0);assert.equal(restored.results[s.focus].q.countdownLeft,1);assert.equal(sessionTimes(restored).total,2);assert(validBackup(copy));assert(!configuredExercise(b,r).countdownStarted)
})
test('B3V.06 Checkpoints y cierre directo coinciden en 240 escenarios de reloj',()=>{
 for(let i=0;i<240;i++){
  const play=2+i%9,rest=i%5,count=3+i%7,cd=i%6
  const {s}=build({play,rest,attempt:count,countdownSeconds:cd});const copy=structuredClone(s)
  startClock(s,1000);startClock(copy,1000)
  const end=1000+(i%48+1)*1000
  for(let t=2000;t<end;t+=2000){if(!checkpoint(copy,t)&&frame(copy,t).reason)break}
  at(s,end);at(copy,end)
  const a=sessionTimes(s),b=sessionTimes(copy);assert.deepEqual(a,b);assert.equal(a.total,a.play+a.rest+a.other+a.unknown)
  const normalize=r=>(r.roundAttempts||[]).map(({id,...x})=>x)
  assert.deepEqual(normalize(s.results[s.focus]),normalize(copy.results[copy.focus]))
  assert.equal(totals([s])['Ejecución (s)'],a.play)
 }
})
test('B3V.07 Rechaza fase imposible y segundos negativos, sin modificar copia válida',()=>{
 const {d,s,r}=build({play:2,rest:2,attempt:2});startClock(s,1000);at(s,4000);assert(validBackup(d))
 const bad=structuredClone(d);bad.sessions[0].results[s.focus].q.on=-1;assert(!validBackup(bad))
 const bad2=structuredClone(d);bad2.sessions[0].results[s.focus].timedPlay=-1;assert(!validBackup(bad2))
})
