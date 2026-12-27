import {reviewFixture as previous} from './b737-fixture.mjs'
import {catalogueEntries,setCatalogPref,savePersonalExercise} from '../app/catalogue.mjs'
export function reviewFixture(now='2026-12-27'){
 const d=previous(now),w=d.weeklyPlans.at(-1),entries=catalogueEntries(d)
 const base=entries.find(x=>x.id===w.exercises[6]).b
 function assess(b,technicalDemand,physicalDemand){
  setCatalogPref(d,'exercise',b.exerciseId,{technicalDemand,physicalDemand})
 }
 assess(base,2,2)
 const slow=savePersonalExercise(d,{...base,bpm:'54',variant:'Pulso lento'},base)
 assess(slow,1,2)
 const short=savePersonalExercise(d,{...base,attempt:'2',variant:'Serie corta'},base)
 assess(short,2,1)
 const sound=entries.find(x=>x.id===w.exercises[1]).b
 const route=sound.noteRoute.map(n=>({...n,off:n.off+2}))
 savePersonalExercise(d,{...sound,variant:'Pausas amplias',noteRoute:route},sound)
 return d
}
