import {reviewFixture as previous} from './b79-fixture.mjs'
import {today} from '../app/model.js'
import {weekDays,addDays,addScheduledPlan} from '../app/agenda.mjs'
import {storeWeek} from '../app/week.mjs'
import {begin} from '../app/engine.mjs'
export function reviewFixture(now=today()){
 const d=previous(now),start=weekDays(now)[0],prior=d.weeklyPlans.find(w=>w.start===addDays(start,-7))
 const source=d.sessions.find(s=>s.title.startsWith('Articulación · muestra'))
 for(const i of [4,3,2]){
  const w=structuredClone(prior)
  w.start=addDays(start,-7*i);w.cycle=d.cycles[i===2?1:0].id
  storeWeek(d,w)
  for(const j of [1,4]){
   const date=addDays(w.start,j),minutes=i===2?5:3
   const {p,c}=addScheduledPlan(d,{items:[{...source.items[0],min:minutes,group:0}],groups:[{title:'',pause:0}]},w.cycle,'Articulación · ejemplo',date)
   const s=begin(c,p,undefined,d.agenda.at(-1))
   Object.assign(s,{date,done:true,after:i})
   Object.assign(s.results[0],{done:true,rating:4,bpm:60,attempt:3,ok:3,effort:3,elapsed:minutes*60,timedPlay:minutes*40,timedRest:minutes*20})
   d.sessions.push(s)
  }
 }
 const next=d.weeklyPlans.at(-1)
 next.targets[6]=10;next.budgets=[30,25,10,25,25,20,0]
 return d
}
