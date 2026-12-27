import {reviewFixture as previous} from './b741-fixture.mjs'
import {savePersonalExercise} from '../app/catalogue.mjs'
import {weekOptions,weekExercise} from '../app/week.mjs'
export function reviewFixture(now='2026-12-27'){
 const d=previous(now),b=weekExercise(d.weeklyPlans.at(-1),weekOptions(d),4)
 savePersonalExercise(d,{...b,variant:'Flexibilidad con pausa amplia',rest:'9'},b)
 return d
}
