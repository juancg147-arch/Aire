// El estado de cada ejercicio trabajado en una semana, condición por condición (docs/PROGRESION_TECNICA.md).
// Describe lo anotado hasta el final de esa semana. No propone, no cuenta para el reparto y no crea cuotas ni deuda.
import {validDay} from './agenda.mjs'
import {hasResult} from './clock.mjs'
import {exerciseId} from './identity.mjs'
import {many} from './words.mjs'
import {exerciseFacts,noteFacts,samePractice} from './trainer.mjs'
import {attemptsOf,exerciseProgress,firm} from './progress.mjs'
import {progressReading} from './progress-text.mjs'
export const stateNames=Object.freeze({explore:'En exploración',learn:'En aprendizaje',consolidate:'En consolidación',pending:'Por comprobar',checked:'Comprobado',unreferenced:'Comprobación sin resultado anterior',none:'Sin intención indicada'})
const elapsed=(a,z)=>Math.round((Date.parse(z)-Date.parse(a))/864e5)
// Comprobada si consta una vuelta otro día; por comprobar si al consolidar quedó un resultado que sirva de referencia. Si no, lo último que se quiso hacer:
// un logro explorando sigue siendo exploración. Corregir forma parte del aprendizaje.
export function conditionState(x,attempts,asOf){
 if(x.retention.state==='comprobado'){const date=[...x.retention.checks,...x.retention.answers].map(y=>y.date).sort().at(-1);return {state:'checked',days:elapsed(date,asOf)}}
 const own=new Set(x.exposure.refs.map(r=>r.sessionId+'|'+r.index+'|'+r.order)),xs=attempts.filter(a=>own.has(a.ref.sessionId+'|'+a.ref.index+'|'+a.ref.order))
 if(xs.some(a=>a.purpose==='consolidate'&&firm(a)))return {state:'pending',days:null}
 const last=xs.filter(a=>['explore','learn','correct','consolidate'].includes(a.purpose)).at(-1)
 return {state:{explore:'explore',learn:'learn',correct:'learn',consolidate:'consolidate'}[last?.purpose]??(xs.some(a=>a.purpose==='check')?'unreferenced':'none'),days:null}
}
const inWeek=(s,{start,end},now)=>s.done&&validDay(s.date)&&s.date>=start&&s.date<=end&&s.date<=now
export const hasWeekStates=(d,week,now)=>d.sessions.some(s=>inWeek(s,week,now)&&s.results.some(hasResult))
export function weekStates(d,week,now){
 const asOf=week.end<now?week.end:now,seen=[]
 for(const s of d.sessions)if(inWeek(s,week,now))s.items.forEach((b,j)=>{if(hasResult(s.results[j])&&!seen.some(x=>exerciseId(x)===exerciseId(b)&&samePractice(x,b)))seen.push(b)})
 return seen.map(b=>{
  const facts=exerciseFacts(d,b,asOf),attempts=attemptsOf(facts),progress=exerciseProgress(facts),read=progressReading(progress,attempts,noteFacts(d,b,asOf)),worked=read.conditions.filter(x=>x.last>=week.start)
  const contradicted=x=>attempts.some(a=>a.conflict&&x.exposure.refs.some(r=>r.sessionId===a.ref.sessionId&&r.index===a.ref.index&&r.order===a.ref.order))
  return {b,common:read.common,earlier:read.conditions.length-worked.length,conditions:worked.map(x=>{const {state,days}=conditionState(progress.conditions[x.key],attempts,asOf)
   return {key:x.key,title:x.title,state,days,label:state==='checked'?days?'Comprobado hace '+many(days,'día'):'Comprobado ese mismo día':stateNames[state],detail:[x.brief,state==='checked'?x.state:''].filter(Boolean).join(' · ')||(progress.conditions[x.key].uncounted.length!==x.exposure.refs.length?'':contradicted(x)?'El recuento no cuadra':'Sin recuento')}})}
 })
}
