import {migrate,begin} from '../app/engine.mjs'
import {teacher,today} from '../app/model.js'
import {addDays,addPlan,schedule} from '../app/agenda.mjs'
export function fixture(){
 const d=migrate(teacher()),now=today(),c=d.cycles[0]
 for(let i=0;i<3;i++){
  const p=addPlan(d,c.plans[0],null,'Prueba '+(i+1)).p,date=addDays(now,-i),o=schedule(d,p.id,date,'09:00'),s=begin(null,p,undefined,o)
  s.done=true;s.date=date;s.partial=i===2;s.before=2+i;s.after=4+i;s.clockStats={countdown:3,blockRest:60}
  const a=s.results[0],b=s.results[1];Object.assign(a,{done:true,timedPlay:10+i*2,timedRest:8,timedOther:0,elapsed:18+i*2,rating:4,effort:3,noteRoute:[{id:'sample1',note:'Do4',on:16,off:16,dynamic:'p – mf – p',actualOn:10+i*2,actualOff:8,mark:'Bien',attemptId:'sample'+i}]})
  Object.assign(b,{done:i!==2,timedPlay:60+i*15,timedRest:20,timedOther:0,elapsed:80+i*15,bpm:60+i*5,rating:i===2?3:4,effort:3+i})
  d.sessions.push(s)
 }
 schedule(d,c.plans[3].id,now,'18:00')
 d.ensayos.push({id:'simulated',date:now,type:'Ensayo',title:'Ensayo de prueba',future:false})
 const s=d.sessions[0];s.items[0]={...s.items[0],name:'Largas de sustitución (prueba)',exerciseId:'b4-validation-substitute'};s.after='';s.before=0
 d.muted=true
 return d
}
