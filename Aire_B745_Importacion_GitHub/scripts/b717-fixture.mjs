import {reviewFixture as previous} from './b713-fixture.mjs'
import {today} from '../app/model.js'
export function reviewFixture(now=today()){
 const d=previous(now),p=d.standalone.find(x=>x.title==='Estudio de hoy · prueba')
 p.items[0].countdownSeconds=3
 return d
}
