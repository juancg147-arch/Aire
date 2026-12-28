import {offInstrument} from './practice-mode.mjs'
import {createAgendaProjection,addDays} from './agenda.mjs'
import {resultTimes,hasResult} from './clock.mjs'

// Seven days plus the Sunday before and Monday after. Use the actual date
// for performed work, including a session moved away from its original day.
export function techniqueDays(d,start,now,count){
 const agenda=createAgendaProjection(d)
 return Array.from({length:9},(_,i)=>{
  const date=addDays(start,i-1),label=agenda.label(date)?.label||''
  const cells=Array.from({length:count},()=>({seconds:0,planned:0,unknown:false}))
  for(const x of agenda.entries(date,now)){
   if(x.session){
    if(x.session.date!==date)continue
    x.session.items.forEach((b,j)=>{
     if(offInstrument(b))return
     const r=x.session.results[j],t=resultTimes(r)
     if(t.total>0)cells[b.c].seconds+=t.total
     else if(hasResult(r)||!x.session.done)cells[b.c].unknown=true
    })
   }else if(x.state==='scheduled'){
    for(const b of x.p.items)if(!offInstrument(b))cells[b.c].planned+=Number(b.min)
   }
  }
  return {date,label,cells}
 })
}
export const occupied=x=>x.seconds>0||x.planned>0||x.unknown
// Exhaustive search over the 128 weekday subsets for one technique.
// Prefer coverage, then number of distinct working days, then wider spacing.
export function allowedDays(days,slots,g,block,reserved){
 const capacity=slots.map((s,i)=>{
  if(days[i+1].label||days.slice(i,i+3).some(d=>occupied(d.cells[g.c])))return 0
  const room=Math.min(s.available,block)
  return room>=g.minimum?room:0
 })
 let best=0,score=0
 for(let mask=1;mask<128;mask++){
  if(mask&(mask<<1))continue
  let sum=0,free=0,n=0,last=-1,gap=8
  for(let i=0;i<7;i++)if(mask&(1<<i)){
   if(!capacity[i]){sum=0;break}
   sum+=capacity[i];free+=Math.min(capacity[i],Math.max(0,slots[i].available-reserved[i]));n++
   if(last>=0)gap=Math.min(gap,i-last)
   last=i
  }
  if(!sum||n*g.minimum>g.remaining)continue
  const rank=Math.min(sum,g.remaining)*1e7+Math.min(free,g.remaining)*1000+n*100+gap
  if(rank>score){best=mask;score=rank}
 }
 return best
}
export function spacingMasks(days,slots,goals,block,spacing){
 const reserved=slots.map(()=>0),masks=new Map()
 const ordered=goals.filter(g=>spacing.includes(g.c)).sort((a,b)=>Number(b.priority)-Number(a.priority)||b.remaining-a.remaining)
 for(const g of ordered){
  const mask=allowedDays(days,slots,g,block,reserved)
  masks.set(g.c,mask)
  const indices=slots.map((_,i)=>i).filter(i=>mask&(1<<i))
  let left=g.remaining
  for(const [k,i] of indices.entries()){
   const amount=Math.min(block,slots[i].available,Math.ceil(left/(indices.length-k)))
   reserved[i]+=amount;left-=amount
  }
 }
 return masks
}
export function distribution(preview,selected){
 const visible=new Set(selected)
 return preview.goals.map(g=>{
  const cells=preview.days79.map((day,i)=>{
   const x=day.cells[g.c],added=i>0&&i<8&&visible.has(day.date)?preview.slots[i-1].chunks[g.c]:0
   return {...x,date:day.date,label:day.label,added,active:occupied(x)||added>0}
  })
  return {c:g.c,cells,adjacent:cells.slice(1).some((x,i)=>x.active&&cells[i].active),added:cells.reduce((a,x)=>a+x.added,0)}
 }).filter(r=>preview.goals[r.c].target||r.cells.slice(1,-1).some(x=>x.active))
}
