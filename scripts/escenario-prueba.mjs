// AIRE-009 · Escenario ficticio para la prueba de aceptación de Juan, fechado en el día de la prueba.
// Se restaura en Aire Pruebas desde Ajustes. Todo el contenido es inventado.
// Uso: node scripts/escenario-prueba.mjs [AAAA-MM-DD] → outputs/aire-escenario-AAAA-MM-DD.json
import fs from 'node:fs'
import {previewFixture} from './preview-fixture.mjs'
import {addDays,weekDays,addScheduledPlan,setOccurrenceState} from '../app/agenda.mjs'
import {begin} from '../app/engine.mjs'
import {today} from '../app/model.js'
import {setAlso} from '../app/capacities.mjs'
import {currentDiary} from '../app/persistence.mjs'

export function escenario(now=today()){
 const d=previewFixture(now),monday=weekDays(now)[0]
 // La sesión de ejemplo de hoy se retira: queda solo la del escenario.
 d.agenda=d.agenda.filter(o=>o.date!==now);d.standalone=d.standalone.filter(p=>p.title!=='Prueba de hoy')
 const item=(id,name,c,min,group,x={})=>({exerciseId:'escenario-'+id,c,method:'Ejemplo',name,ref:'',variant:'',min,group,bpm:'',...x})
 const flex=()=>item('flex','Flexibilidad ficticia',4,15,1,{bpm:'96',sub:'Corcheas',reg:'Do4–Sol5',articulation:'Ligado',play:'60',rest:'60',attempt:'5',priority:'Prioritario'})
 const flow=()=>item('flujo','Flujo ficticio',3,10,0,{priority:'Prioritario'})
 const high=()=>{const b=item('agudo','Agudo ficticio',8,15,2,{priority:'Mantenimiento'});setAlso(b,['articulacion']);return b}
 const set=(purpose,bpm,ok,attempt,outcome)=>({purpose,bpm:String(bpm),ok:String(ok),attempt:String(attempt),...(outcome?{outcome}:{})})
 function record(date,title,items,results,extra={}){
  const {p,c}=addScheduledPlan(d,{title,items,groups:items.map((_,i)=>({title:'',pause:i<items.length-1?5:0}))},null,title,date)
  const s=begin(c,p,undefined,d.agenda.at(-1))
  Object.assign(s,{date,done:true,before:2,after:4,...extra});s.timer.at=0
  s.results.forEach((r,i)=>Object.assign(r,{done:true,elapsed:items[i].min*60,timedPlay:items[i].min*30,timedRest:items[i].min*30,timedOther:0},results[i]))
  d.sessions.push(s)
 }
 const one=(ago,sets,extra={})=>record(addDays(now,-ago),'Flexibilidad ficticia',[{...flex(),group:0}],[{rating:4,sets,...extra}])
 // Historial: varias condiciones, con y sin comprobación, para Evolución y el estado semanal.
 one(24,[set('consolidate',96,3,3,'yes')])
 const lastWeek=addDays(monday,-5),ago=Math.round((Date.parse(now)-Date.parse(lastWeek))/864e5)
 one(ago,[set('check',96,2,3),set('explore',116,1,2)],{effort:5})
 // Esta semana: un día completo y otro sin hacer, solo si ya han pasado.
 if(monday<now)record(monday,'Lunes ficticio',[{...flow(),group:0},{...flex(),group:1}],[{rating:4,effort:3},{rating:4,effort:4,sets:[set('consolidate',96,3,3,'yes')]}])
 const missed=addDays(monday,1)
 if(missed<now){addScheduledPlan(d,{title:'Sesión ficticia sin hacer',items:[{...high(),group:0}],groups:[{title:'',pause:0}]},null,'Sesión ficticia sin hacer',missed);setOccurrenceState(d,d.agenda.at(-1).id,'missed')}
 // Hoy: 40 min de estudio y 10 de pausas, para adaptar el tiempo y estudiar.
 addScheduledPlan(d,{title:'Hoy ficticio',groups:[{title:'',pause:5},{title:'',pause:5},{title:'',pause:0}],items:[flow(),flex(),high()]},null,'Hoy ficticio',now)
 for(const w of d.weeklyPlans)if(w.start===monday){w.targets[3]=30;w.targets[4]=45;w.targets[8]=30}
 d.sessions.sort((a,b)=>(a.done?0:1)-(b.done?0:1)||a.date.localeCompare(b.date))
 if(!currentDiary(d))throw Error('El escenario no es un diario válido.')
 return d
}

if(process.argv[1]?.endsWith('escenario-prueba.mjs')){
 const now=process.argv[2]||today()
 fs.mkdirSync('outputs',{recursive:true})
 const file='outputs/aire-escenario-'+now+'.json'
 fs.writeFileSync(file,JSON.stringify(escenario(now)));console.log(file)
}
