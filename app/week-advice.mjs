import {offInstrument} from './practice-mode.mjs'
import {fatigueWindow} from './fatigue.mjs'
// Explanatory evidence is derived on demand. No notes or ratings are copied to plans.
import {addDays,validDay} from './agenda.mjs'
import {exerciseId} from './identity.mjs'
import {isMain,isComplement} from './main-reference.mjs'
import {verificationFor} from './catalogue.mjs'
import {resultTimes} from './clock.mjs'
import {metricValue} from './evolution.mjs'
import {categories} from './model.js'

export function recentPractice(d,start,now){
 const end=addDays(start,6)<now?addDays(start,6):now
 const from=addDays(end,-27),previous=addDays(start,-7)
 const prior=d.weeklyPlans?.find(w=>w.start===previous)
 const previousClosed=start<=now&&!d.sessions.some(s=>!s.done&&validDay(s.date)&&s.date>=previous&&s.date<start)
 const rows=categories.map((_,c)=>({seconds:0,missing:0,priorTarget:prior?.targets[c]??null}))
 const recent=new Map()
 const fatigue=fatigueWindow(d,end)
 for(const s of d.sessions){
  if(!s.done||!validDay(s.date)||s.date>end||s.date<from)continue
  for(const [i,b] of s.items.entries()){
   if(offInstrument(b))continue
   const r=s.results[i],t=resultTimes(r),row=rows[b.c]
   if(s.date>=previous&&s.date<start){
    if(t.measured)row.seconds+=t.total
    else if(r.done)row.missing++
   }
   if(!r.done&&t.total<=0)continue
   const id=exerciseId(b),last=recent.get(id)
   if(!last||last.date<=s.date)recent.set(id,{date:s.date,rating:metricValue(r.rating,'rating')})
  }
 }
 for(const row of rows){
  // Never extrapolate gaps from an unfinished week, a missing time or no evidence.
  row.gap=previousClosed&&row.priorTarget>0&&row.seconds>0&&!row.missing?
   Math.max(0,1-row.seconds/(60*row.priorTarget)):0
 }
 return {rows,previous,previousClosed,from,end,fatigue,recent}
}
export function exerciseAdvice(d,choices,context){
 const methods=new Set((d.libraryPrefs?.methodPrefs||[]).filter(p=>p.favorite).map(p=>p.id))
 return choices.map(xs=>{
  const byId=new Map()
  let best=null,high=-Infinity
  for(const [index,e] of xs.entries()){
   const last=context.recent.get(e.id)||null,source=verificationFor(d,e)
   const favorite=!!e.pref.favorite,method=methods.has(e.method),personal=!!e.b.own
   const facts={id:e.id,last,source,favorite,method,personal}
   byId.set(e.id,facts)
   // An unverified book entry cannot displace the default on reputation alone.
   // Explicit exercise favorites remain eligible, with a visible source warning.
   if(!favorite&&e.origins.size===1&&e.origins.has('history'))continue
   const main=isMain(e)
   // Complementario: nunca se propone solo, salvo que se haya marcado como favorito.
   if(!favorite&&isComplement(e))continue
   if(index!==0&&!main&&!favorite&&!personal&&source!=='user'&&!(last?.rating>=4)&&!(method&&source==='personal'))continue
   const score=(main?200:0)+(favorite?100:0)+(method?25:0)+(personal?20:0)+(source==='user'?30:0)+
     (last?.rating>=4?40:0)+(last?.rating!=null&&last.rating<=2?-15:0)
   if(score>high||score===high&&(last?.date||'')>(best?.last?.date||'')){best=facts;high=score}
  }
  return {best,byId}
 })
}
export function adviceFor(d,start,now,choices){
 const context=recentPractice(d,start,now)
 return {...context,options:exerciseAdvice(d,choices,context)}
}
