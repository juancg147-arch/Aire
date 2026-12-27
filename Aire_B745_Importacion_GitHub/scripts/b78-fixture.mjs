import {reviewFixture as previous} from './b76-fixture.mjs'
import {weekDays} from '../app/agenda.mjs'
import {today} from '../app/model.js'
export function reviewFixture(now=today()){
 const d=previous(now),days=weekDays(now),w=d.weeklyPlans.find(x=>x.start===days[0])
 w.priorities=w.targets.map(()=>false)
 w.budgets=days.map(x=>x===now?10:0)
 return d
}
