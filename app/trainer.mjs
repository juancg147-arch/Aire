// Foundation for a future trainer. It holds no pedagogical rule: facts are derived
// from the diary, and a rule must arrive with its own reviewed source and parameters.
// Nothing here writes to the diary or is called from a screen.
import {key} from './engine.mjs'
import {exerciseId} from './identity.mjs'
import {hasResult} from './clock.mjs'
import {itemTimes,rowRef,metricValue} from './evolution.mjs'
import {measuredValue} from './result-data.mjs'
import {validDay} from './agenda.mjs'
import {tempos,sequence,reliability,followUps,registerKinds} from './learning.mjs'

const text=v=>typeof v==='string'&&v.trim()!==''
const written=v=>v!=null&&String(v).trim()!==''
// De dónde sale cada dato. «medido»: reloj de Aire; «declarado»: escrito en el ejercicio;
// «series»: deducido de las series anotadas; «ausente»: no consta y no se rellena.
const clocked=(typed,auto,timed)=>written(typed)&&!auto?'declarado':+timed>0?'medido':'ausente'
function provenance(r){
 const from=k=>metricValue(measuredValue(r,k),k)===null?'ausente':metricValue(r[k],k)===null?'series':'declarado'
 return {time:clocked(r.min,r.autoMin,r.elapsed),play:clocked(r.play,r.autoPlay,r.timedPlay),rest:clocked(r.rest,r.autoRestValue,r.timedRest),
  tempo:from('bpm'),effort:from('effort'),rating:from('rating'),quality:from('quality'),control:from('control')}
}
export function exerciseFacts(d,b,now){
 const id=exerciseId(b),practice=b.practice||'instrument',observations=[]
 for(const s of d.sessions){
  if(!s.done||!validDay(s.date)||s.date>now)continue
  s.items.forEach((x,j)=>{
   const r=s.results[j]
   if(exerciseId(x)!==id||(x.practice||'instrument')!==practice||!hasResult(r))return
   const row=rowRef(d,s,j),num=k=>metricValue(measuredValue(r,k),k)
   observations.push({ref:{sessionId:row.id,index:j},date:s.date,complete:!!r.done&&!s.partial,condition:key(x,r),aim:x.aim||null,aimMet:r.aimMet||null,
    tempo:tempos(r),rating:num('rating'),quality:num('quality'),control:num('control'),effort:num('effort'),reliability:reliability(r),
    sequence:sequence(r),provenance:provenance(r),difficulty:r.difficulty||null,strategy:r.strategy||null,times:itemTimes(row),
    register:Object.fromEntries(Object.keys(registerKinds).flatMap(k=>r[k]?[[k,r[k]]]:[])),fatigue:{before:metricValue(s.before,'before'),after:metricValue(s.after,'after')}})
  })
 }
 observations.sort((a,z)=>a.date.localeCompare(z.date))
 return {now,exerciseId:id,practice,condition:key(b),observations,
  checks:followUps(d,now,id).filter(x=>(x.row.b.practice||'instrument')===practice).map(x=>({ref:{sessionId:x.row.id,index:x.row.j},on:x.on,status:x.status,later:x.later&&{sessionId:x.later.id,index:x.later.j}}))}
}
export const defaultRules=Object.freeze([])
export function ruleError(x){
 if(!x||!text(x.id)||!Number.isInteger(x.version)||x.version<1)return 'La regla necesita identidad y versión.'
 if(!text(x.source?.reference)||!text(x.source?.reviewedBy)||!validDay(x.source?.reviewedOn))return 'La regla necesita una fuente revisada.'
 if(!x.params||typeof x.params!=='object'||Array.isArray(x.params))return 'La regla debe declarar sus parámetros.'
 if(typeof x.evaluate!=='function')return 'La regla no se puede evaluar.'
 return ''
}
const freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.freeze(x);Object.values(x).forEach(freeze)}return x}
// A result is only a proposal that cites its records. Applying it is another, explicit step.
export function evaluateRules(facts,rules=defaultRules){
 const known=new Set(facts.observations.map(x=>JSON.stringify([x.ref.sessionId,x.ref.index]))),view=freeze(structuredClone(facts))
 return rules.flatMap(rule=>{
  const error=ruleError(rule)
  if(error)throw Error(error)
  if(rule.enabled!==true)return []
  const out=rule.evaluate(view,freeze(structuredClone(rule.params)))
  if(out==null)return []
  if(!text(out.reason)||!Array.isArray(out.evidence)||!out.evidence.length||!out.evidence.every(e=>known.has(JSON.stringify([e.sessionId,e.index]))))throw Error('La propuesta debe explicar su motivo y citar registros existentes.')
  return [{rule:rule.id,version:rule.version,source:structuredClone(rule.source),params:structuredClone(rule.params),proposal:structuredClone(out.proposal??null),reason:out.reason,evidence:structuredClone(out.evidence),applied:false}]
 })
}
