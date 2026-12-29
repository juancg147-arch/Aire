import {reviewFixture as previous} from './b729-fixture.mjs'
import {routineContext,proposeRoutine,saveRoutineDraft} from '../app/routine-draft.mjs'
import {addDays,addScheduledPlan,weekDays} from '../app/agenda.mjs'
import {today} from '../app/model.js'
export function reviewFixture(now=today()){
 const d=previous(now)
 // Los 5 min de la articulación no realizada ya no vuelven solos (AIRE-067): el ejemplo los pide en el objetivo.
 d.weeklyPlans.find(w=>w.start===weekDays(now)[0]).targets[6]+=5
 const ctx=routineContext(d,now,now)
 const t=saveRoutineDraft(d,ctx,proposeRoutine(ctx,15),15,'Técnica semanal',{approved:true,now})
 addScheduledPlan(d,t,null,t.title,addDays(now,2),'10:00')
 addScheduledPlan(d,t,d.cycles[0].id,'Técnica de tarde',addDays(now,3),'17:30')
 const {p}=addScheduledPlan(d,t,null,'Técnica adaptada',addDays(now,4),'11:00')
 p.items[0].min++
 return d
}
