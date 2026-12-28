// Semana ficticia con ejercicios de varias capacidades sobre el diario de prueba.
import {previewFixture} from '../preview-fixture.mjs'
import {addScheduledPlan} from '../../app/agenda.mjs'
import {begin} from '../../app/engine.mjs'
import {setPractice} from '../../app/practice-mode.mjs'
import {setAlso} from './capacidades.mjs'
export const fictional={c:0,method:'Propio',ref:'',variant:'',bpm:'',sub:'',kind:'standard',group:0,priority:'Complementario'}
export const cases=[
 {b:{c:7,name:'Escala ficticia ligada y picada',min:8},also:['articulacion','registro'],time:[360,60]},
 {b:{c:4,name:'Arpegio ficticio en armónicos',min:10},also:['arpegios','intervalos'],time:[420,180]},
 {b:{c:5,name:'Patrón ficticio de dedos',min:6},also:['articulacion'],practice:'finger',time:[300,0]},
 {b:{c:1,name:'Largas ficticias con regulador',min:8},also:['registro'],time:null},
 {b:{c:6,name:'Picado ficticio en el centro',min:5},also:[],time:[240,60]}
]
export function multiFixture(now){
 const d=previewFixture(now)
 const items=cases.map(x=>{const b={...fictional,...x.b,exerciseId:'ficticio-'+x.b.name};if(x.practice)setPractice(b,x.practice);return setAlso(b,x.also)})
 const {p,c}=addScheduledPlan(d,{title:'Sesión ficticia combinada',items,groups:[{title:'',pause:0}]},null,'Sesión ficticia combinada',now)
 const s=begin(c,p,undefined,d.agenda.at(-1))
 Object.assign(s,{date:now,done:true,sessionId:'ficticia-multidimensional'})
 cases.forEach((x,i)=>x.time&&Object.assign(s.results[i],{done:true,elapsed:x.time[0]+x.time[1],timedPlay:x.time[0],timedRest:x.time[1],timedOther:0,rating:4,effort:3}))
 const active=d.sessions.findIndex(x=>!x.done);d.sessions.splice(active<0?d.sessions.length:active,0,s)
 return {d,s}
}
