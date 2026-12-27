import {reviewFixture as previous} from './b720-fixture.mjs'
import {today} from '../app/model.js'

export function reviewFixture(now=today()){
 const d=previous(now),s=d.sessions.find(x=>x.title==='Articulación · seguimiento')
 s.results[0].bpm=72
 return d
}
