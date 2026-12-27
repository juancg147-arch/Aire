import {addDays,validDay,weekDays} from './agenda.mjs'

// A session-level final rating is distinct from effort during an exercise.
export function fatigueValue(v){
 if(!(typeof v==='number'||typeof v==='string'&&v.trim()))return null
 return Number.isFinite(+v)&&+v>=0&&+v<=10?+v:null
}
export function finalFatigue(s){
 return s.done&&validDay(s.date)?fatigueValue(s.after):null
}
export const reachesLimit=(value,limit)=>value!=null&&limit!=null&&value>=limit

// The last reading remains visible. A later low reading does not erase a
// warning from this calendar week or the preceding one.
export function fatigueWindow(d,end){
 const from=addDays(weekDays(end)[0],-7),history=addDays(end,-27)
 const limit=d.fatigueLimit??null
 let latest=null,peak=null,count=0
 for(const s of d.sessions){
  if(s.date<history||s.date>end)continue
  const value=finalFatigue(s)
  if(value===null)continue
  if(!latest||s.date>=latest.date)latest={date:s.date,value}
  if(s.date<from||!reachesLimit(value,limit))continue
  count++
  if(!peak||peak.value<value||peak.value===value&&peak.date<=s.date)peak={date:s.date,value}
 }
 return latest?{...latest,limit,alert:count>0,from,peak,count}:null
}
export const fatigueReason='Se alcanzó tu aviso de fatiga. Revisa la carga antes de aumentar la dificultad.'

// Exercise ratings stay local to the technique. The player's session rating
// continues to govern the overall warning. Both use the same calendar window.
export function exerciseAlerts(d,end){
 const from=addDays(weekDays(end)[0],-7),alerts=new Map()
 for(const s of d.sessions){
  if(!s.done||!validDay(s.date)||s.date<from||s.date>end)continue
  s.items.forEach((b,i)=>{
   const value=fatigueValue(s.results[i]?.after)
   if(!reachesLimit(value,d.fatigueLimit))return
   const old=alerts.get(b.c)
   if(!old||old.value<value||old.value===value&&s.date>=old.date)
    alerts.set(b.c,{date:s.date,value,limit:d.fatigueLimit})
  })
 }
 return alerts
}
export const exerciseAlertReason='La fatiga al terminar un ejercicio alcanzó tu aviso personal en esta técnica.'
