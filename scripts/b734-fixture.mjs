import {reviewFixture as previous} from './b733-fixture.mjs'
import {today} from '../app/model.js'
export function reviewFixture(now=today()){
 const d=previous(now),p=d.standalone.at(-1)
 p.items[1].bpm='72'
 p.items[1].reg='Centro y agudo'
 return d
}
