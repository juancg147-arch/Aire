import {reviewFixture as previous} from './b76-fixture.mjs'
import {today} from '../app/model.js'
import {weekDays,addDays,setDayLabel} from '../app/agenda.mjs'
import {weekSettings,storeWeek} from '../app/week.mjs'
export function reviewFixture(now=today()){
 const d=previous(now),start=addDays(weekDays(now)[0],7),w=weekSettings(d,start)
 w.targets=[0,20,0,0,25,0,20,0,15,0]
 w.budgets=[20,15,10,20,20,20,0]
 setDayLabel(d,addDays(start,2),'Recuperación',10)
 setDayLabel(d,addDays(start,6),'Descanso','')
 storeWeek(d,w)
 return d
}
