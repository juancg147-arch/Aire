import {reviewFixture as previous} from './b734-fixture.mjs'
import {planEntries} from '../app/agenda.mjs'
export function reviewFixture(){
 const d=previous('2026-12-26'),w=d.weeklyPlans.find(x=>x.start==='2026-12-28')
 const t=d.templates.at(-1)
 t.items[0].priority='Complementario'
 for(const {p} of planEntries(d))if(p.routineId===t.id)p.items[0].priority='Complementario'
 w.targets=[0,12,0,0,22,0,16,0,0,0]
 w.budgets=[15,15,16,0,0,0,0]
 return d
}
