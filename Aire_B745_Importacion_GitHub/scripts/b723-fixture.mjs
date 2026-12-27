import {reviewFixture as previous} from './b722-fixture.mjs'
import {today} from '../app/model.js'

export function reviewFixture(now=today()){
 const d=previous(now),s=d.sessions.find(x=>x.title==='Articulación · seguimiento')
 Object.assign(s.results[0].sets[0],{ok:3,effort:3})
 s.after=9
 d.sessions.at(-1).after=2
 d.weeklyPlans.at(-1).targets[6]=14
 return d
}
