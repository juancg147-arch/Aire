import {reviewFixture as previous} from './b710-fixture.mjs'
import {today} from '../app/model.js'
import {weekOptions} from '../app/week.mjs'
export function reviewFixture(now=today()){
 const d=previous(now),w=d.weeklyPlans.at(-1),choices=weekOptions(d)
 d.goals=[
 {title:'Articulación regular',date:now,task:'Mantener el pulso con ataques limpios.',focusCategory:6,focusMode:'progress',focusStep:1,focusMinutes:10,focusExercise:w.exercises[6]},
 {title:'Flexibilidad ligada',date:now,focusCategory:4,focusMode:'focus',focusMinutes:30,focusExercise:choices[4].find(x=>x.b.name==='Flexibilidad ligada')?.id||w.exercises[4]},
 {title:'Sonido estable',date:now,focusCategory:1,focusMode:'hold',focusMinutes:20}]
 return d
}
