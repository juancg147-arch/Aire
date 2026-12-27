import {reviewFixture as previous} from './b736-fixture.mjs'
export function reviewFixture(now='2026-12-27'){
 const d=previous(now),w=d.weeklyPlans.at(-1)
 w.priorities=w.targets.map((_,c)=>c===6)
 d.cycles.at(-1).durationWeeks=3
 return d
}
