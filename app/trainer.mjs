// Foundation for a future trainer. It holds no pedagogical rule: facts are derived
// from the diary, and a rule must arrive with its own reviewed source and parameters.
// Nothing here writes to the diary or is called from a screen.
import {key} from './engine.mjs'
import {exerciseId} from './identity.mjs'
import {hasResult,timeSources} from './clock.mjs'
import {itemTimes,rowRef,metricValue} from './evolution.mjs'
import {measuredValue,measurements} from './result-data.mjs'
import {offInstrument} from './practice-mode.mjs'
import {validDay} from './agenda.mjs'
import {tempos,sequence,reliability,followUps,registerKinds} from './learning.mjs'

const text=v=>typeof v==='string'&&v.trim()!==''
// De dónde sale cada dato. «medido»: reloj de Aire; «declarado»: escrito en el ejercicio; «mixto»: suma de ambos;
// «series»: anotado en las series; «ausente»: no consta y no se rellena. Los tiempos usan las mismas columnas que `times`;
// lo medido es la fase de ejecución del reloj, no segundos de sonido.
function provenance(b,r,tempo){
 const from=k=>metricValue(measuredValue(r,k),k)===null?'ausente':metricValue(r[k],k)===null?'series':'declarado'
 const {total,play,...time}=timeSources(r),off=offInstrument(b)
 return {time:total,play:off?'ausente':play,off:off?play:'ausente',...time,tempo:tempoSources(r,tempo,from),effort:from('effort'),rating:from('rating'),quality:from('quality'),control:from('control')}
}
// Cada tempo trabajado conserva dónde se anotó. Con varios no hay un tempo único («no-comparable»), pero sí observaciones.
// El satisfactorio no se decide aquí: solo se indica si está escrito, viene de una serie lograda o lo deduce el criterio actual.
function tempoSources(r,{worked,source},from){
 const typed=metricValue(r.bpm,'bpm'),steps=sequence(r)
 return {single:measurements(r).mixed?'no-comparable':from('bpm'),good:{explicit:'declarado',steps:'series',result:'deducido'}[source]||'ausente',
  worked:worked.map(bpm=>({bpm,declared:typed===bpm,steps:steps.filter(x=>x.bpm===bpm).map(x=>x.order)}))}
}
export function exerciseFacts(d,b,now){
 const id=exerciseId(b),practice=b.practice||'instrument',observations=[]
 for(const s of d.sessions){
  if(!s.done||!validDay(s.date)||s.date>now)continue
  s.items.forEach((x,j)=>{
   const r=s.results[j]
   if(exerciseId(x)!==id||(x.practice||'instrument')!==practice||!hasResult(r))return
   const row=rowRef(d,s,j),tempo=tempos(r),num=k=>metricValue(measuredValue(r,k),k)
   observations.push({ref:{sessionId:row.id,index:j},date:s.date,complete:!!r.done&&!s.partial,condition:key(x,r),aim:x.aim||null,aimMet:r.aimMet||null,
    tempo,rating:num('rating'),quality:num('quality'),control:num('control'),effort:num('effort'),reliability:reliability(r),
    sequence:sequence(r),provenance:provenance(x,r,tempo),difficulty:r.difficulty||null,strategy:r.strategy||null,times:itemTimes(row),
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
