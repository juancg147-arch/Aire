import {reviewFixture as previous} from './b712-fixture.mjs'
import {today} from '../app/model.js'
export function reviewFixture(now=today()){
 const d=previous(now)
 Object.assign(d.sessions.at(-1).results[0],{bpm:60,attempt:3,ok:2,rating:3,quality:4,control:3,effort:5})
 return d
}
