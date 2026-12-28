import {offInstrument} from './practice-mode.mjs'
import {addDays,validDay,weekDays} from './agenda.mjs'
import {loadTrend} from './load-trend.mjs'
import {exerciseAlerts,fatigueValue,finalFatigue} from './fatigue.mjs'
import {metrics} from './goal-quality.mjs'
import {hasResult} from './clock.mjs'

// Read the same two weeks as the load engine. Keep provisional data separate.
// Session text stays in the original diary and is never part of a proposed plan.
export function progressionReport(d,w,now){
 const current=weekDays(now)[0]
 if(w.start<current)return []
 const trend=loadTrend(d,w,now),alerts=exerciseAlerts(d,now)
 const periods=[...trend.weeks.slice(-2),{...trend.recent,start:current,targets:d.weeklyPlans?.find(x=>x.start===current)?.targets}]
 const data=periods.map((week,i)=>{
  const end=i===2?now:addDays(week.start,6)
  const sessions=d.sessions.filter(s=>s.done&&validDay(s.date)&&s.date>=week.start&&s.date<=end)
  const entries=w.targets.map(()=>[]),references=w.targets.map(()=>[])
  for(const s of sessions){
   const seen=new Set()
   s.items.forEach((b,j)=>{
    if(offInstrument(b))return
    const r=s.results[j],c=b.c
    if(!hasResult(r))return
    entries[c].push({r})
    if(seen.has(c))return
    seen.add(c)
    references[c].push({id:s.sessionId,date:s.date,before:fatigueValue(s.before),after:finalFatigue(s)})
   })
  }
  return week.rows.map((v,c)=>({start:week.start,end,open:week.open,provisional:i===2,target:week.targets?.[c]??null,
   seconds:v.seconds,good:v.good,missing:v.missing,partial:v.partial,peak:v.peak,alerts:v.exerciseAlerts,
   stats:metrics(entries[c]),sessions:references[c].sort((a,b)=>b.date.localeCompare(a.date))}))
 })
 return w.targets.map((_,c)=>({periods:data.map(week=>week[c]),alert:alerts.get(c)||null,
  global:!!(trend.weeks.at(-1).alerts||trend.recent.alerts)}))
}
