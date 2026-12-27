import assert from 'node:assert/strict'
import {reviewFixture} from './b724-fixture.mjs'
import {startToday,resumeClock,canResumeClock} from '../app/quick-study.mjs'
import {nextStep,completeResult} from '../app/quick-result.mjs'
import {frame,freeze} from '../app/engine.mjs'
import {restoreDiary} from '../app/persistence.mjs'
const t=Date.now()
function sample(rest=false){
 const d=reviewFixture(),p=d.standalone.find(x=>x.title==='Estudio de hoy · prueba')
 if(rest){p.groups[0].pause=2;p.groups.push({title:'Técnica',pause:0});p.items[1].group=1}
 p.items[1].countdownSeconds=4
 const n=d.sessions.length,s=startToday(d,p.id,t)
 return {d,p,n,s}
}
{
 const {d,n,s}=sample()
 assert(!canResumeClock(s))
 assert.throws(()=>completeResult(s,0,true,t))
 freeze(s,frame(s,t+1000))
 const restored=restoreDiary(JSON.parse(JSON.stringify(d)),{now:true})
 const open=restored.sessions.at(-1),id=open.sessionId
 assert(canResumeClock(open));assert.throws(()=>resumeClock(restored,'old',t+2500))
 assert.equal(resumeClock(restored,id,t+3000),open)
 assert.throws(()=>resumeClock(restored,id,t+3500))
 assert.equal(restored.sessions.length,n+1)
 assert.equal(open.results[0].q.countdownLeft,2)
 freeze(open,frame(open,t+7000))
 assert.equal(open.results[0].timedPlay,2)
 open.results[0].q.i=open.results[0].q.count
 assert(!canResumeClock(open))
 assert.throws(()=>resumeClock(restored,id))
 console.log('OK sesión única, reanudación tras restaurar, cuenta atrás restante y rechazo de dobles pulsaciones')
}
for(const rest of [true,false])for(const quick of [true,false]){
 const {s,d,p}=sample(rest),before=structuredClone(p)
 freeze(s,frame(s,t+8000))
 const step=nextStep(s,0)
 assert.deepEqual(step,{index:1,rest,canStart:true})
 assert.deepEqual(completeResult(s,0,quick,t+9000),step)
 assert.equal(s.timer.pos,rest?1:0)
 assert.equal(s.timer.at,quick?t+9000:0)
 assert.equal(s.focus,1);assert(s.results[0].done)
 assert.equal(s.results[0].timedPlay,5)
 assert.throws(()=>completeResult(s,0,true))
 if(!quick)resumeClock(d,s.sessionId,t+9000)
 if(rest){
  assert.equal(s.timer.left,120)
  freeze(s,frame(s,t+12000))
  assert.equal(s.timer.left,117);assert.equal(s.clockStats.blockRest,3)
  assert(!s.results[1].elapsed);assert(canResumeClock(s))
  s.timer.left=0;assert(!canResumeClock(s));assert.throws(()=>completeResult(s,1))
 }else{
  assert.equal(s.results[1].q.countdownLeft,4)
  freeze(s,frame(s,t+16000))
  assert.equal(s.results[1].elapsed,3)
  assert.equal(completeResult(s,1,true).index,-1)
  assert(!s.done);assert(!s.timer.at);assert(!canResumeClock(s))
 }
 assert.deepEqual(p,before)
}
console.log('OK avance manual y directo, descanso de tanda respetado, tiempos diferenciados y cierre pendiente de confirmación')
{
 const {s}=sample()
 freeze(s,frame(s,t+4000))
 s.results[1].effort=0
 assert(!nextStep(s,0).canStart)
 s.results[0].attempt=1.5
 assert.throws(()=>completeResult(s,0,true))
 assert(!s.results[0].done)
 s.results[0].attempt=1
 completeResult(s,0,true)
 assert.equal(s.timer.at,0)
 console.log('OK resultado inválido y ejercicio con registro previo, incluido esfuerzo cero')
}
{
 const {enableStudySound}=await import('../app/quick-study.mjs')
 let count=0
 globalThis.window={AudioContext:class {resume(){count++}}}
 const audio={current:{state:'closed'}}
 enableStudySound({muted:true},audio)
 assert.equal(count,0)
 enableStudySound({},audio)
 assert.equal(count,1)
 console.log('OK reapertura simulada del audio al reanudar y respeto del silencio')
}
