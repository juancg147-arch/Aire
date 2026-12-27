import {reviewFixture as previous} from './b739-fixture.mjs'
import {setCatalogPref,savePersonalExercise} from '../app/catalogue.mjs'
export function reviewFixture(now='2026-12-27'){
 const d=previous(now)
 const item=savePersonalExercise(d,{c:6,name:'Ataques separados en Sol',method:'Propio',ref:'',variant:'',min:5,bpm:'60',sub:'Negras',attempt:'2',reg:'Sol 2ª línea',play:'8',rest:'12',kind:'standard',articulation:'Picado simple'})
 setCatalogPref(d,'exercise',item.exerciseId,{technicalDemand:1,physicalDemand:1})
 return d
}
