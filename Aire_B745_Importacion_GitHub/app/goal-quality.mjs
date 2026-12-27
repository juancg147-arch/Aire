import {measurements,measuredValue} from './result-data.mjs'
import {allAttempts} from './notes.mjs'
import {conditions,metricValue,number} from './evolution.mjs'
import {exerciseId} from './identity.mjs'
import {strongTake} from './engine.mjs'

const scales=[['rating','Valoración',5],['quality','Sonido',5],['control','Control',5],['effort','Esfuerzo',10]]
const fmt=v=>Number(v.toFixed(1)).toLocaleString('es-ES')
function attempts(r){
 const v=measurements(r).values,n=number(v.attempt),ok=number(v.ok)
 return Number.isSafeInteger(n)&&n>0&&Number.isSafeInteger(ok)&&ok<=n?[ok,n]:null
}
export function metrics(rows){
 const pairs=rows.map(x=>attempts(x.r)).filter(Boolean)
 const stats=[]
 if(pairs.length){
  const n=pairs.reduce((s,p)=>s+p[1],0),ok=pairs.reduce((s,p)=>s+p[0],0)
  stats.push({text:ok+'/'+n+' limpios ('+fmt(100*ok/n)+' %)',count:pairs.length})
 }
 for(const [k,label,max] of scales){
  const values=rows.map(x=>metricValue(measuredValue(x.r,k),k)).filter(v=>v!==null)
  if(values.length)stats.push({text:label+' '+fmt(values.reduce((a,b)=>a+b,0)/values.length)+'/'+max,count:values.length})
 }
 return stats
}
function metricNotes(r){
 const {info,warnings}=measurements(r)
 return [...info,...warnings]
}
export const resultDetails=r=>[...metrics([{r}]).map(x=>x.text),...metricNotes(r)]
const has=v=>v!=null&&String(v).trim()!==''
export function reliable({r}){
 return !cautionFor(r)&&strongTake(r)&&scales.every(([k])=>!has(r[k])||metricValue(r[k],k)!==null)
  &&(!(has(r.attempt)||has(r.ok))||!!attempts(r))
}
export function qualityGroups(rows){
 const result=[]
 for(const condition of conditions(rows)){
  const groups=new Map()
  for(const x of condition.rows){
   const bpm=metricValue(measuredValue(x.r,'bpm'),'bpm')
   const id=JSON.stringify([condition.id,exerciseId(x.b),bpm])
   if(!groups.has(id))groups.set(id,{id,bpm,name:[x.label.name,x.label.variant].filter(Boolean).join(" · "),method:x.label.method,label:condition.label,rows:[]})
   groups.get(id).rows.push(x)
  }
  for(const g of groups.values()){
   const stats=metrics(g.rows),notes=[...new Set(g.rows.flatMap(x=>metricNotes(x.r)))]
   if(!stats.length&&!g.bpm&&!notes.length)continue
   const complete=g.rows.slice().reverse().filter(x=>x.r.done&&!x.session.partial)
   const days=[...new Set(complete.map(x=>x.date))]
   const pair=days.slice(0,2).map(day=>complete.find(x=>x.date===day))
   const evidence=!g.bpm?'Sin tempo registrado':pair.length<2?'Falta otro día comparable a este tempo':pair.every(reliable)?'Dos días con valoración alta y resultados favorables':'Revisa las dos últimas ejecuciones de días distintos'
   result.push({...g,stats,notes,mixed:g.rows.some(x=>measurements(x.r).mixed),evidence,days,rows:g.rows.slice().reverse().map(x=>({...x,qualityDetail:true,display:resultDetails(x.r).join(' · ')||'Sin valoración'}))})
  }
 }
 return result
}

export function loadCaution(r){
 if(measurements(r).peak>=7)return 'Esfuerzo alto en una serie'
 if(metricValue(r.effort,'effort')>=7)return 'Esfuerzo alto'
 for(const [k,label] of scales.slice(0,3)){
  const n=metricValue(r[k],k)
  if(n!==null&&n<=2)return label+' de '+n+'/5'
 }
 return ''
}
export function cautionFor(r){
 const warning=loadCaution(r)
 if(warning)return warning
 const flagged=m=>m==='Descartada'||m==='Revisar'
 if(r.roundAttempts?.some(a=>a.mark==='discarded')||Object.values(r.marks||{}).some(flagged)||r.noteRoute?.some(x=>allAttempts(x).some(a=>flagged(a.mark))))return 'Intentos descartados o por revisar'
 return ''
}
