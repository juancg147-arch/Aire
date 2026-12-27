import {reviewFixture as previous} from './b720-fixture.mjs'
import {today} from '../app/model.js'
export function reviewFixture(now=today()){
 const d=previous(now),s=d.sessions.find(x=>x.title==='Articulación · seguimiento')
 Object.assign(s.results[0],{rating:5,quality:4,control:4,attempt:'',ok:'',effort:'',bpm:'',sets:[{attempt:3,ok:1,effort:9,bpm:60}]})
 return d
}
