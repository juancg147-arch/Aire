import {occupied} from './week-spacing.mjs'
import {chunkLayout} from './week-rhythm.mjs'
import {exerciseAlerts} from './fatigue.mjs'
import {parameterChanges} from './demand.mjs'

// A transient projection of personal choices. No notes, results or grades enter a plan.
export function rhythmContext(d,w,now,choices,exercises){
 const alerts=exerciseAlerts(d,now)
 return exercises.map((b,c)=>{
  if(!w.targets[c]||!b)return null
  const e=choices[c].find(x=>x.id===w.exercises[c])
  const high=e?.pref?.physicalDemand===3&&!parameterChanges(e.b,b).length
  const goal=(d.goals||[]).some(g=>!g.closed&&g.focusCategory===c&&(!g.focusExercise||g.focusExercise===w.exercises[c]))
  return {goal,high,alert:alerts.get(c)||null}
 })
}
const pairs=(a,step)=>a.slice(step).reduce((n,x,i)=>n+Number(x&&a[i]),0)
const better=(a,b)=>{
 for(let i=0;i<a.length;i++)if(a[i]!==b[i])return a[i]>b[i]
 return false
}
// Move whole blocks only. Keep the number of sessions, their breaks, and the highest
// daily duration. At most one move per technique and three moves per proposal.
export function personalOption(p,dates){
 if(p.exchange||dates.length<2||!p.personal)return null
 const chosen=new Set(dates)
 const usable=p.slots.map(s=>!!s.plan&&chosen.has(s.date)&&!s.locked&&!s.label&&!s.events.length&&!s.existing&&!s.hasSession)
 const chunks=p.slots.map(s=>[...s.chunks])
 const duration=p.slots.map(s=>s.minutes)
 const cap=Math.max(0,...duration.filter((_,i)=>usable[i]))
 const high=p.personal.map(x=>!!(x?.alert||x?.high))
 const count=i=>chunks[i].filter((n,c)=>n&&high[c]).length
 const moves=[]
 for(let step=0;step<3;step++){
  let best=null
  for(const g of p.goals){
   const {c}=g,context=p.personal[c]
   if(!c||!context||p.spacing.includes(c)||moves.some(m=>m.c===c))continue
   const low=g.reason?.last?.rating!=null&&g.reason.last.rating<=2
   const important=high[c]||g.priority||context.goal||low
   if(!important)continue
   const activity=p.days79.map((x,k)=>occupied(x.cells[c])||(k>0&&k<8&&chosen.has(x.date)&&chunks[k-1][c]>0))
   const before=pairs(activity,1)
   for(let from=0;from<7;from++){
    const n=chunks[from][c]
    if(!usable[from]||!n||occupied(p.days79[from+1].cells[c]))continue
    const left=chunks[from].slice();left[c]=0
    const a=chunkLayout(left,p.config)
    if(!a.work||a.groups!==p.slots[from].plan.groups.length)continue
    for(let to=0;to<7;to++){
     if(!usable[to]||activity[to+1])continue
     const next=activity.slice();next[from+1]=false;next[to+1]=true
     const after=pairs(next,1)
     if(after>before||next[to]||next[to+2])continue
     const cautious=p.fatigue?.alert||context.alert||low
     if(cautious&&pairs(next,2)>pairs(activity,2))continue
     // Avoid stacking a marked exercise with another marked one.
     if(high[c]&&count(to))continue
     const separated=high[c]?Math.max(0,count(from)-1):0
     if(after===before&&!separated)continue
     const right=chunks[to].slice();right[c]=n
     const b=chunkLayout(right,p.config)
     if(b.groups!==p.slots[to].plan.groups.length||b.minutes>Math.min(cap,p.slots[to].available))continue
     const rank=[+!!context.alert,+!!high[c],+low,+g.priority,+context.goal,separated,before-after,-b.minutes,-Math.abs(to-from)]
     if(best&&!better(rank,best.rank))continue
     const reasons=[context.alert&&'Aviso de fatiga en esta técnica',context.high&&'Esfuerzo físico alto en Biblioteca',low&&'Última valoración de 1 o 2 sobre 5',g.priority&&'Prioridad semanal',context.goal&&'Objetivo personal'].filter(Boolean)
     const adjacent=[from,from+2].filter(i=>activity[i]).map(i=>p.days79[i].date)
     const alongside=separated?chunks[from].flatMap((value,i)=>value&&i!==c&&high[i]?[i]:[]):[]
     best={rank,move:{from,to,c,minutes:n,before,after,separated,reasons,adjacent,alongside},left,right,a,b}
    }
   }
  }
  if(!best)break
  const {move,left,right,a,b}=best
  chunks[move.from]=left;chunks[move.to]=right
  duration[move.from]=a.minutes;duration[move.to]=b.minutes
  moves.push(move)
 }
 if(!moves.length)return null
 const days=p.slots.flatMap((s,i)=>s.chunks.some((n,c)=>n!==chunks[i][c])?[{i,date:s.date,before:s.minutes,after:duration[i],chunks:chunks[i]}]:[])
 return {id:'personal',moves,days}
}
