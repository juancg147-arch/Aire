// AIRE-009 · Semana ficticia que reúne los casos de docs/CRITERIOS.md. Lunes sin
// instrumento, martes completa, miércoles omitida, jueves parcial, viernes por hacer,
// sábado libre y domingo de descanso.
import {previewFixture} from './preview-fixture.mjs'
import {weekDays,addDays,addScheduledPlan,setOccurrenceState,setDayLabel} from '../app/agenda.mjs'
import {begin} from '../app/engine.mjs'
import {guideItem} from '../app/catalogue.mjs'
import {units} from '../app/guides.js'
import {setAlso} from './multidimensional/capacidades.mjs'
export const ACCEPTANCE_DAY='2026-12-25'
const route=[{note:'Sol4',on:12,off:12,dynamic:'mp'},{note:'Do5',on:10,off:12,dynamic:'p'},{note:'Mi5',on:8,off:14,dynamic:'p'}]
const group=[{title:'',pause:0}]
export const pieces={
 long:()=>setAlso({c:1,kind:'long',exerciseId:'prueba-largas',method:'Ejemplo',name:'Notas largas ficticias',ref:'',variant:'',min:6,group:0,bpm:'60',tempo:false,noteRoute:route.map((x,i)=>({id:'nota-'+i,...x}))},['registro']),
 variant:()=>setAlso({c:4,kind:'standard',exerciseId:'prueba-flex-variante',parentExerciseId:'prueba-flex',origin:'variant',method:'Ejemplo',name:'Flexibilidad ficticia',ref:'',variant:'Con pausa amplia',min:6,group:0,bpm:'60',tempo:true},['arpegios','intervalos']),
 // Una ficha real del catálogo, para que Biblioteca pueda decir algo de ella.
 reading:()=>({...guideItem(units.find(u=>u[0]==='mo'&&u[2]==='31')),min:4,group:0,bpm:'96',sub:'Corcheas'}),
 scale:()=>setAlso({c:7,kind:'standard',exerciseId:'prueba-escala',method:'Ejemplo',name:'Escala ficticia ligada y picada',ref:'',variant:'',min:8,group:0,bpm:'72',sub:'Corcheas',tempo:true},['articulacion','registro'])
}
export function acceptanceFixture(now=ACCEPTANCE_DAY){
 const d=previewFixture(now),days=weekDays(now)
 if(days[4]!==now)throw Error('La semana de aceptación se mira en viernes.')
 const plan=(title,items,date)=>addScheduledPlan(d,{title,items,groups:group},null,title,date)
 function record(date,title,items,results,extra={}){
  const {p,c}=plan(title,items,date),s=begin(c,p,undefined,d.agenda.at(-1))
  Object.assign(s,{date,done:true,sessionId:'aceptacion-'+date,...extra});s.timer.at=0
  results.forEach((r,i)=>r&&Object.assign(s.results[i],{done:true,timedOther:0,...r,elapsed:r.timedPlay+r.timedRest+(r.timedOther||0)}))
  d.sessions.push(s);return s
 }
 record(days[1],'Aceptación · Completa',[pieces.long(),pieces.variant(),pieces.scale()],[
  {timedPlay:200,timedRest:160,rating:4,effort:3},{timedPlay:210,timedRest:150,rating:4,effort:4,bpm:'60'},
  {timedPlay:300,timedRest:120,timedOther:60,rating:5,effort:4,bpm:'76',goodBpm:'74',aimMet:'yes',sets:[{purpose:'check',bpm:'72',outcome:'yes'},{purpose:'consolidate',bpm:'76',outcome:'yes'}]}],{before:2,after:4,next:3,note:'Sensación ficticia: llegada fácil'})
 plan('Aceptación · Omitida',[pieces.scale()],days[2]);setOccurrenceState(d,d.agenda.at(-1).id,'missed')
 record(days[3],'Aceptación · Parcial',[pieces.scale(),pieces.variant()],[{timedPlay:120,timedRest:60,rating:3,effort:5,bpm:'70'},null],{partial:true,before:3,after:6})
 setDayLabel(d,days[2],'');setDayLabel(d,days[6],'Descanso')
 for(const p of d.standalone)if(p.title==='Prueba de hoy')setAlso(p.items.find(b=>b.exerciseId==='prueba-articulacion'&&!b.practice),['dedos'])
 // Dos semanas antes: una misma ficha en dos días, para leer en Evolución intención, condición, registro por facetas y dificultad repetida.
 const reading=(date,sets,extra={})=>record(date,'Aceptación · Lectura',[pieces.reading()],[{timedPlay:180,timedRest:60,rating:4,effort:4,difficulty:'Vuelta al grave',sets,...extra}])
 reading(addDays(now,-15),[{purpose:'consolidate',bpm:'96',ok:'3',attempt:'3',outcome:'yes'},{purpose:'explore',bpm:'104',ok:'1',attempt:'3'}],{regReached:'Sol5',regControlled:'Mi5'})
 record(addDays(now,-12),'Aceptación · Nota a nota',[pieces.long()],[{timedPlay:30,timedRest:24,rating:4,effort:3,noteRoute:route.map((x,i)=>({id:'nota-'+i,...x,...[{actualOn:12,actualOff:12,mark:'Bien'},{actualOn:6},{}][i]}))}])
 reading(addDays(now,-11),[{purpose:'check',bpm:'96',ok:'3',attempt:'3',outcome:'yes'}],{regReached:'Sol5'})
 // Meta ficticia: descontados los 8 min de la omitida, quedan los 5 que faltaron en la parcial.
 d.weeklyPlans.find(w=>w.start===days[0]).targets[7]=24
 // Las sesiones cerradas van por fecha; la que esté en curso, al final.
 d.sessions.sort((a,b)=>(a.done?0:1)-(b.done?0:1)||a.date.localeCompare(b.date))
 return d
}
