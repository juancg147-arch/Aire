import {measurements} from './result-data.mjs'
import {originalComparison,filterDefaults,metricValue,number} from './evolution.mjs'
import {cautionFor,resultDetails} from './goal-quality.mjs'
import {hasResult,resultTimes} from './clock.mjs'

export function reviewReason(r){
 if(!hasResult(r))return ''
 const warning=cautionFor(r)
 if(warning)return warning
 const m=measurements(r)
 if(m.warnings.length)return m.warnings[0]
 const n=number(m.values.attempt),ok=number(m.values.ok)
 if(Number.isInteger(n)&&n>0&&Number.isInteger(ok)&&ok<n)return ok+' de '+n+' intentos limpios'
 for(const [k,name] of [['rating','Valoración'],['quality','Sonido'],['control','Control']]){
  if(metricValue(r[k],k)===3)return name+' de 3/5'
 }
 return ''
}
export function sessionReview(d,s){
 const original=originalComparison(d,s,filterDefaults())
 const pending=[],review=[],missing=[]
 s.results.forEach((r,j)=>{
  if(!r.done)pending.push(j)
  if(r.done&&!resultTimes(r).measured)missing.push(j)
  const why=reviewReason(r)
  if(why)review.push({j,why,stats:resultDetails(r).filter(x=>x!==why)})
 })
 const before=metricValue(s.before,'before'),after=metricValue(s.after,'after')
 return {completed:s.items.length-pending.length,pending,review,missing,before,after,
  plan:original.known?{total:original.rows.length,done:original.completed,minutes:original.planned,
   added:original.added.length,substituted:original.rows.filter(x=>x.substituted.length).length,
   omitted:original.rows.filter(x=>!x.matched.length&&!x.substituted.length).length}:null}
}
