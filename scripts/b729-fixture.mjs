import {reviewFixture as previous} from './b728-fixture.mjs'
import {weekDays,setDayLabel,addScheduledPlan,setOccurrenceState} from '../app/agenda.mjs'
import {item,today} from '../app/model.js'
export function reviewFixture(now=today(),fatigue=false){
 const d=previous(now),days=weekDays(now),w=d.weeklyPlans.find(w=>w.start===days[0])
 const last=days[6]
 setDayLabel(d,last,'')
 w.budgets[6]=35
 const missed=days[Math.max(0,days.indexOf(now)-1)]
 addScheduledPlan(d,{items:[{...item(6,0,5),group:0}],groups:[{title:'',pause:0}]},null,'Articulación breve',missed)
 setOccurrenceState(d,d.agenda.at(-1).id,'missed')
 if(fatigue)d.sessions.find(s=>s.date===now&&s.partial).after=8
 return d
}
// Los 5 min de la articulación no realizada ya no vuelven solos (AIRE-067). Los ejemplos de rutinas los piden en el objetivo.
export function routineFixture(now=today(),fatigue=false){
 const d=reviewFixture(now,fatigue)
 d.weeklyPlans.find(w=>w.start===weekDays(now)[0]).targets[6]+=5
 return d
}
