import {invalid,jump,periods,startClock} from './engine.mjs'
import {learningKeys,learningError} from './learning.mjs'
import {hasResult,materializeTime} from './clock.mjs'
export function resultError(b,r){return invalid(b,r,true)||learningError(r)}
export function saveResult(s,index,draft){
 if(s.done||s.focus!==index||s.timer.at||s.timer.pos%2)throw Error('Revisa el ejercicio actual antes de guardar.')
 const error=resultError(s.items[index],draft)
 if(error)throw Error(error)
 // Only the editable measurements belong to this panel. Clock and note history remain authoritative.
 const r=s.results[index]
 for(const k of ['rating','bpm','last','sub','reg','keys','quality','control','effort','attempt','ok','min','play','rest','before','after','note','sets','autoMin','autoPlay','autoRestValue',...learningKeys]){
  if(Object.hasOwn(draft,k))r[k]=structuredClone(draft[k])
 }
}

// The normal confirmation advances in pause. Only an explicit second action
// can start a fresh exercise or the scheduled recovery between groups.
export function nextStep(s,index){
 let i=s.results.findIndex((r,k)=>k>index&&!r.done)
 if(i<0)i=s.results.findIndex((r,k)=>k!==index&&!r.done)
 if(i<0)return {index:-1}
 const from=s.items[index].group,to=s.items[i].group
 const rest=from+1===to&&s.timer.pos===2*from&&periods(s)[2*from+1]>0
 const q=s.results[i].q
 const canStart=!s.results[index].done&&i>index&&(rest||from===to&&!hasResult(s.results[i])&&!q?.countdownStarted&&!(q?.enabled&&q.i>=q.count))
 return {index:i,rest,canStart}
}
export function completeResult(s,index,startNext=false,now=Date.now()){
 if(s.done||s.focus!==index||s.timer.at||s.timer.pos%2)throw Error('Revisa el ejercicio actual antes de continuar.')
 const r=s.results[index],error=resultError(s.items[index],r)
 if(error)throw Error(error)
 const step=nextStep(s,index)
 r.done=true;delete r.v4
 materializeTime(r)
 if(step.index<0)return step
 const position=step.rest?s.timer.pos+1:s.items[step.index].group*2
 if(position!==s.timer.pos)jump(s,position)
 s.focus=step.index
 if(startNext&&step.canStart&&(!step.rest||s.timer.left>0))startClock(s,now)
 return step
}
