import {capacity} from './week.mjs'
import {validTime} from './agenda.mjs'
import {today} from './model.js'

const minutes=(x,max=1440)=>Number.isInteger(x)&&x>=0&&x<=max

// Only measure capacity here. Building a full proposal belongs to the preview.
export function weekOverview(w,evidence,now=today(),minute){
 const valid=w.budgets.every(v=>minutes(v))&&w.times.every(validTime)&&w.targets.every(v=>minutes(v,10080))
 if(!valid)return null
 const room=evidence.days.map((day,i)=>capacity(day,w,i,now,minute))
 const pending=w.targets.reduce((n,t,c)=>n+Math.max(0,t-evidence.planned[c]-evidence.done[c]/60-evidence.agreed[c]),0)
 const total=xs=>xs.reduce((a,b)=>a+b,0)
 return {room,free:total(room),target:total(w.targets),pending}
}

export function repeatBudget(w,days,index){
 const value=w.budgets[index],indices=[]
 const budgets=w.budgets.map((v,i)=>{
  const s=days[i]
  if(!days[index]||days[index].locked||!minutes(value)||!value||index===i||v===value||!minutes(v)||!v||
   s.locked||s.label||s.events.length||s.existing||s.hasSession||s.actual||s.missing||s.used)return v
  indices.push(i)
  return value
 })
 return {indices,budgets}
}
