import {reviewFixture as previous} from './b74-fixture.mjs'
import {addDays,copyPlan} from '../app/agenda.mjs'
import {today} from '../app/model.js'
import {prepare} from '../app/identity.mjs'

export function reviewFixture(now=today()){
 const d=previous(now),items=d.sessions.at(-1).items.map(b=>({...b,group:0}))
 d.templates.push(copyPlan({title:'Sonido y flexibilidad · rutina propia',items,groups:[{title:'Sonido y flexibilidad',pause:0}]}))
 const g=copyPlan({title:'Sonido · tanda propia',items:items.slice(0,1),groups:[{title:'Sonido',pause:0}]})
 d.savedGroups.push({id:g.id,title:g.title,pause:0,items:g.items})
 return prepare(d)
}
