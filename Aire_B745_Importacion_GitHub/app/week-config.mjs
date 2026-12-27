import {validTechnical} from './week-technical.mjs'
import {validDay,weekDays,validTime} from './agenda.mjs'
const int=(x,max,min=0)=>Number.isInteger(x)&&x>=min&&x<=max
const exact=(x,keys)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k))
const list=(x,n,ok)=>Array.isArray(x)&&x.length===n&&Array.from(x).every(ok)
export function validWeek(x){
 const keys=['start','budgets','times','targets','exercises','block','pause','cycle']
 if(x&&Object.hasOwn(x,'priorities')){
  if(!list(x.priorities,10,v=>typeof v==='boolean'))return false
  keys.push('priorities')
 }
 if(x&&Object.hasOwn(x,'tempi')){
  if(!list(x.tempi,10,v=>v===null||int(v,1000,1)))return false
  keys.push('tempi')
 }
 if(x&&Object.hasOwn(x,'settings')){
  if(!Array.isArray(x.exercises)||!list(x.settings,10,(v,i)=>validTechnical(v,x.exercises[i])))return false
  keys.push('settings')
 }
 return !!(exact(x,keys)&&validDay(x.start)&&weekDays(x.start)[0]===x.start&&
 list(x.budgets,7,v=>int(v,1440))&&list(x.times,7,validTime)&&list(x.targets,10,v=>int(v,10080))&&list(x.exercises,10,v=>typeof v==='string'&&v.length<=8192)&&
 int(x.block,120,5)&&int(x.pause,60)&&typeof x.cycle==='string'&&x.cycle.length<=2048)
}
export function validWeeks(xs){
 return xs===undefined||Array.isArray(xs)&&Array.from(xs).every(validWeek)&&new Set(xs.map(x=>x.start)).size===xs.length
}
