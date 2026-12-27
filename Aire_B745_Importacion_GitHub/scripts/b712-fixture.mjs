import {reviewFixture as previous} from './b711-fixture.mjs'
import {today} from '../app/model.js'
import {addScheduledPlan} from '../app/agenda.mjs'
import {begin} from '../app/engine.mjs'
export function reviewFixture(now=today()){
 const d=previous(now),b=d.sessions.find(s=>s.title.startsWith('Articulación · muestra')).items[0]
 const {p,c}=addScheduledPlan(d,{items:[{...b,min:6,group:0}],groups:[{title:'',pause:0}]},d.cycles[0].id,'Articulación · seguimiento',now)
 const s=begin(c,p,undefined,d.agenda.at(-1))
 Object.assign(s,{date:now,done:true})
 Object.assign(s.results[0],{done:true,elapsed:360,timedPlay:240,timedRest:120})
 d.sessions.push(s)
 return d
}
