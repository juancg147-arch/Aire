// Derived measurements only. Never write these values back over a diary entry.
const has=v=>v!=null&&String(v).trim()!==''
const numeric=v=>has(v)&&['string','number'].includes(typeof v)&&Number.isFinite(+v)
const count=v=>numeric(v)&&Number.isSafeInteger(+v)&&+v>=0
const validEffort=v=>numeric(v)&&+v>=0&&+v<=10
const pulse=v=>numeric(v)&&+v>0
const complete=x=>count(x.attempt)&&+x.attempt>0&&count(x.ok)&&+x.ok<=+x.attempt

export function measurementError(r){
 for(const [i,x] of [r,...(r.sets||[])].entries()){
  const prefix=i?'Serie '+i+' · ':''
  if(['attempt','ok'].some(k=>has(x[k])&&!count(x[k])))return prefix+'Usa números enteros para los intentos.'
  if(has(x.ok)&&!complete(x))return prefix+'Revisa los intentos limpios y totales.'
  if(has(x.effort)&&!validEffort(x.effort))return prefix+'El esfuerzo debe estar entre 0 y 10.'
  if(has(x.bpm)&&!pulse(x.bpm))return prefix+'Revisa el tempo real.'
 }
 return ''
}

// El total escrito y las series no pueden ser ciertos a la vez. Se devuelven los dos, sin elegir uno.
// Una serie anotada sin recuento puede explicar lo que falta: entonces solo cuenta lo que ya es imposible.
function contradiction(r){
 const total={ok:count(r.ok)?+r.ok:null,attempts:count(r.attempt)?+r.attempt:null},noted=(r.sets||[]).filter(s=>['purpose','outcome','bpm','attempt','ok','effort'].some(k=>has(s[k]))),xs=noted.filter(complete),all=xs.length===noted.length
 const series=xs.length?{ok:xs.reduce((a,s)=>a+ +s.ok,0),attempts:xs.reduce((a,s)=>a+ +s.attempt,0)}:null
 const differs=k=>series&&total[k]!==null&&(all?total[k]!==series[k]:total[k]<series[k])
 const both=total.ok!==null&&total.attempts!==null,misses=x=>x.attempts-x.ok
 return both&&(total.ok>total.attempts||series&&misses(total)<misses(series))||differs('ok')||differs('attempts')?{total,series}:null
}
export function measurements(r){
 const sets=(r.sets||[]).filter(s=>['bpm','attempt','ok','effort'].some(k=>has(s[k])))
 const info=[],warnings=[]
 const values={attempt:r.attempt,ok:r.ok,bpm:r.bpm,effort:r.effort}
 const invalid=measurementError(r)
 if(invalid)warnings.push(invalid)
 const effort=sets.filter(s=>validEffort(s.effort)).map(s=>+s.effort)
 const peak=effort.length?effort.reduce((a,b)=>Math.max(a,b)):null
 if(peak!==null){
  if(!has(r.effort))values.effort=peak
  if(!has(r.effort)||peak!==+r.effort)info.push('Esfuerzo máximo en series · '+peak+'/10')
 }
 const counted=sets.filter(s=>has(s.attempt)||has(s.ok))
 if(counted.length){
  const n=counted.reduce((sum,s)=>sum+(+s.attempt),0)
  const ok=counted.reduce((sum,s)=>sum+(+s.ok),0)
  if(counted.length===sets.length&&counted.every(complete)&&Number.isSafeInteger(n)&&Number.isSafeInteger(ok)){
   const sameTotal=!has(r.attempt)||+r.attempt===n
   if(!sameTotal||has(r.ok)&&+r.ok!==ok)warnings.push('El total del ejercicio difiere de las series ('+ok+'/'+n+' limpios).')
   else if(!has(r.ok)&&sameTotal){
    values.attempt=n;values.ok=ok
    info.push('Intentos de las series · '+ok+'/'+n+' limpios')
   }
  }else if(!invalid)warnings.push('Faltan datos de intentos en las series.')
 }
 if(!complete(values)&&(has(values.attempt)||has(values.ok))&&!invalid&&!warnings.length)warnings.push('Falta el resultado de los intentos.')
 const tempos=new Set(sets.filter(s=>pulse(s.bpm)).map(s=>+s.bpm))
 if(pulse(r.bpm))tempos.add(+r.bpm)
 if(tempos.size>1){
  values.bpm=null
  warnings.push('Varios tempos registrados · '+[...tempos].join(' / ')+' BPM. Sin comparación de tempo.')
 }else if(!has(r.bpm)&&tempos.size===1&&sets.every(s=>pulse(s.bpm))){
  values.bpm=[...tempos][0];info.push('Tempo de las series · '+values.bpm+' BPM')
 }
 return {values,peak,info,warnings,mixed:tempos.size>1,conflict:contradiction(r),blocked:warnings.length>0||peak>5}
}
export const measuredValue=(r,k)=>['bpm','effort','attempt','ok'].includes(k)?measurements(r).values[k]:r[k]
// Lo que un registro dice sobre progresar (Juan, 29/12/2026; docs/TRANSICION_REGLAS.md). Lo usan las propuestas de subir o bajar, no los minutos.
// A · Un registro con series de exploración no es evidencia para subir ni bajar. B · «A medias» o «No conseguido», en una serie o en el objetivo, no es un día favorable.
const missed=v=>v==='no'||v==='partly'
export const exploring=r=>(r.sets||[]).some(x=>x.purpose==='explore')
export const notAchieved=r=>missed(r.aimMet)||(r.sets||[]).some(x=>missed(x.outcome))
export const lowRating=r=>+r.rating>0&&+r.rating<=2
export const highEffort=r=>measurements(r).peak>=7||+r.effort>=7&&+r.effort<=10
// El esfuerzo alto explorando sigue impidiendo subir. `rows`: los registros del mismo ejercicio, a cualquier tempo.
export const strainExploring=(rows,since)=>!!since&&rows.some(x=>x.date>=since&&exploring(x.r)&&highEffort(x.r))
