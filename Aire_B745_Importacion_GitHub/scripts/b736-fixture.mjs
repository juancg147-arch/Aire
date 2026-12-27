import {addDays,addScheduledPlan} from '../app/agenda.mjs'
import {begin} from '../app/engine.mjs'
import {reviewFixture as previous} from './b724-fixture.mjs'
export function reviewFixture(now='2026-12-27'){
 const d=previous(now),w=d.weeklyPlans.at(-1)
 w.targets[4]=10
 Object.assign(d.goals.find(g=>g.focusCategory===4),{focusMode:'progress',focusMinutes:10,focusStep:1})
 const f=d.sessions.find(s=>s.title==='Flexibilidad · práctica breve')
 Object.assign(f,{partial:false,before:2,after:4,feel:'El último ligado ha costado más. Revisar la respuesta al subir.'})
 Object.assign(f.results[0],{done:true,elapsed:180,timedPlay:120,timedRest:60,effort:5,quality:4,control:3,before:3,after:7})
 const date=addDays(w.start,-18)
 const {p,c}=addScheduledPlan(d,{items:[{...f.items[0],min:5,group:0}],groups:[{title:'',pause:0}]},null,'Flexibilidad · ejemplo',date)
 const earlier=begin(c,p,null,d.agenda.at(-1))
 Object.assign(earlier,{date,done:true,before:2,after:3})
 Object.assign(earlier.results[0],{done:true,elapsed:300,timedPlay:200,timedRest:100,quality:4,control:4,effort:3})
 d.sessions.push(earlier)
 const a=d.sessions.find(s=>s.title==='Articulación · seguimiento')
 Object.assign(a,{before:1,after:3,feel:'Ataques cómodos en el centro.'})
 Object.assign(a.results[0],{before:1,after:2,quality:4,control:4,effort:3})
 return d
}
