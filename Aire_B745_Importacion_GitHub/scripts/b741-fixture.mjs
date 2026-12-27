import {reviewFixture as previous} from './b740-fixture.mjs'
import {addScheduledPlan} from '../app/agenda.mjs'
import {begin} from '../app/engine.mjs'
import {exerciseSelection} from '../app/week-replacement.mjs'
export function reviewFixture(now='2026-12-27'){
 const d=previous(now),w=d.weeklyPlans.at(-2)
 const variant=d.custom.find(b=>b.variant==='Serie corta')
 Object.assign(w,exerciseSelection(w,6,variant.exerciseId))
 const {p,c}=addScheduledPlan(d,{items:[{...variant,min:4,group:0}],groups:[{title:'',pause:0}]},null,'Articulación · Serie corta','2026-12-26')
 const s=begin(c,p,undefined,d.agenda.at(-1))
 Object.assign(s,{date:'2026-12-26',done:true,after:3})
 Object.assign(s.results[0],{done:true,elapsed:240,timedPlay:180,timedRest:60,bpm:'60',attempt:'2',ok:'2',rating:4})
 d.sessions.push(s)
 return d
}
