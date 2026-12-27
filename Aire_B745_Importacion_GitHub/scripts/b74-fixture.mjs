import {reviewFixture as previous} from './b73-fixture.mjs'
import {today,item} from '../app/model.js'
import {savePersonalExercise} from '../app/catalogue.mjs'
import {begin} from '../app/engine.mjs'
import {weekDays,addDays,addScheduledPlan} from '../app/agenda.mjs'
import {noteRoute,routeSeconds} from '../app/notes.mjs'
import {storeWeek} from '../app/week.mjs'
export function reviewFixture(now=today()){
 const d=previous(now),start=weekDays(now)[0]
 const b=savePersonalExercise(d,{...item(1),kind:'long',name:'Notas largas · centro',tempo:false,play:'8',rest:'8',countdownSeconds:0,autoRest:true,autoNext:true,
  noteRoute:['Do4','Re4','Mi4'].map((note,i)=>({id:'nota'+i,note,on:i===1?10:8,off:i===1?10:8,dynamic:'p – mf – p',profile:[{at:0,level:'p'},{at:60,level:'mf'},{at:100,level:'p'}]}))})
 const flex=savePersonalExercise(d,{...item(4),method:'Propio',name:'Flexibilidad ligada',bpm:'60',reg:'Centro',tempo:true,articulation:'Ligado',attempt:'3',play:'8',rest:'6',countdownSeconds:0,autoRest:true,autoNext:true})
 for(const prior of [...d.weeklyPlans]){
  const w=structuredClone(prior)
  w.exercises[1]=b.exerciseId;w.exercises[4]=flex.exerciseId
  w.targets=[5,10,0,0,10,0,10,0,0,0]
  w.priorities[1]=true
  storeWeek(d,w)
 }
 for(let i=0;i<2;i++){
  const date=addDays(start,-6+i*3)
  const {p}=addScheduledPlan(d,{items:[{...b,group:0,min:2},{...flex,group:0,min:2}],groups:[{title:'',pause:0}]},null,'Sonido y flexibilidad',date,'09:00')
  const s=begin(null,p,undefined,d.agenda.at(-1)),xs=noteRoute(b)
  s.done=true;s.date=date;s.before=2;s.after=3
  Object.assign(s.results[0],{done:true,rating:5,effort:3,elapsed:routeSeconds(xs),timedPlay:26,timedRest:26,noteRoute:xs.map(n=>({...n,actualOn:n.on,actualOff:n.off,mark:'Bien',attemptId:'prueba'+i+n.id}))})
  Object.assign(s.results[1],{done:true,rating:4,effort:3,reg:'Do4 a Sol4',bpm:60,attempt:3,ok:3,timedPlay:24,timedRest:18,elapsed:42})
  d.sessions.push(s)
 }
 return d
}
