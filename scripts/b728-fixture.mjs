import {reviewFixture as previous} from './b724-fixture.mjs'
export function reviewFixture(now){
 const d=previous(now),w=d.weeklyPlans.at(-1)
 w.targets=[0,20,0,0,20,0,30,0,5,0]
 w.priorities[4]=true
 w.budgets=[10,25,10,5,10,20,0]
 return d
}
