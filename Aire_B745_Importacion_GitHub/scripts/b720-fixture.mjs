import {reviewFixture as previous} from './b717-fixture.mjs'
import {weekOptions} from '../app/week.mjs'
import {today} from '../app/model.js'
import {begin} from '../app/engine.mjs'
import {addScheduledPlan} from '../app/agenda.mjs'
export function reviewFixture(now=today()){
 const d=previous(now),w=d.weeklyPlans.at(-1),options=weekOptions(d)
 const item=options[4].find(x=>x.id!==w.exercises[4]).b
 const {p,c}=addScheduledPlan(d,{items:[{...item,min:5,group:0}],groups:[{title:'',pause:0}]},null,'Flexibilidad · práctica breve',now)
 const s=begin(c,p,undefined,d.agenda.at(-1))
 Object.assign(s,{date:now,done:true,partial:true})
 d.sessions.push(s)
 return d
}
