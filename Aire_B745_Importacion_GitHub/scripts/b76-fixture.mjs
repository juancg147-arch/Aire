import {reviewFixture as previous} from './b75-fixture.mjs'
import {today} from '../app/model.js'
import {addScheduledPlan} from '../app/agenda.mjs'
import {prepare} from '../app/identity.mjs'

export function reviewFixture(now=today()){
 const d=previous(now),routine=d.templates.find(p=>p.title==='Sonido y flexibilidad · rutina propia')
 if(routine)addScheduledPlan(d,routine,null,'Estudio de hoy · prueba',now)
 return prepare(d)
}
