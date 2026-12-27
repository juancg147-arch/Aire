import {migrate,begin} from '../app/engine.mjs'
import {teacher,today} from '../app/model.js'
import {weekDays,addDays,addScheduledPlan,setDayLabel} from '../app/agenda.mjs'
import {weekOptions,weekSettings,storeWeek} from '../app/week.mjs'
import {setCatalogPref} from '../app/catalogue.mjs'
export function reviewFixture(now=today()){
 const d=migrate(teacher()),start=weekDays(now)[0],previous=addDays(start,-7)
 const choices=weekOptions(d),entry=choices[6].find(x=>+x.b.bpm===60&&x.b.method==='Propio')
 if(!entry)throw Error('Falta el ejercicio de demostración')
 setCatalogPref(d,'exercise',entry.id,{favorite:true})
 const prior=weekSettings(d,previous)
 prior.exercises[6]=entry.id;prior.targets=[10,20,0,10,20,0,20,10,0,0]
 prior.priorities[4]=prior.priorities[6]=true
 storeWeek(d,prior)
 for(let i=0;i<2;i++){
  const date=addDays(previous,i*3+1),{p}=addScheduledPlan(d,{items:[{...entry.b,group:0,min:10}],groups:[{title:'',pause:0}]},null,'Articulación · muestra '+(i+1),date,'10:00')
  const s=begin(null,p,undefined,d.agenda.at(-1))
  s.done=true;s.date=date;s.before=2;s.after=3+i;s.results[0]={...s.results[0],done:true,bpm:60,rating:4+i,attempt:3,ok:3,timedPlay:360,timedRest:240,elapsed:600}
  d.sessions.push(s)
 }
 if(now<addDays(start,6))setDayLabel(d,addDays(start,6),'Descanso')
 const current=weekSettings(d,start)
 current.exercises=[...prior.exercises];current.targets=[...prior.targets];current.priorities=[...prior.priorities]
 current.budgets=weekDays(start).map((date,i)=>date<now||i===6&&now<date?0:35)
 storeWeek(d,current)
 d.fatigueLimit=7;d.muted=true
 return d
}
