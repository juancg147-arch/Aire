// Datos ficticios para probar la aplicación. No proceden de ningún diario real.
import {reviewFixture} from './b743-fixture.mjs'
import {addDays,weekDays,addScheduledPlan} from '../app/agenda.mjs'
import {begin} from '../app/engine.mjs'
import {setCatalogPref} from '../app/catalogue.mjs'
import {setPractice} from '../app/practice-mode.mjs'
const FIXED='2026-12-27'
const between=(a,b)=>Math.round((Date.parse(b+'T12:00Z')-Date.parse(a+'T12:00Z'))/864e5)
export function previewFixture(now){
 // Semanas completas: los objetivos siguen empezando en lunes y nada registrado queda en el futuro.
 const shift=between(weekDays(FIXED)[0],addDays(weekDays(now)[0],-7))
 const d=JSON.parse(JSON.stringify(reviewFixture(FIXED)).replace(/(?<![\d-])\d{4}-\d{2}-\d{2}(?!\d)/g,x=>addDays(x,shift)))
 const start=weekDays(now)[0],last=d.weeklyPlans.find(w=>w.start===addDays(start,-7))
 if(last&&!d.weeklyPlans.some(w=>w.start===start)){d.weeklyPlans.push({...structuredClone(last),start});d.weeklyPlans.sort((a,b)=>a.start.localeCompare(b.start))}
 const source=d.sessions.flatMap(s=>s.items).find(b=>b.c===6&&+b.bpm>0)
 const base=(x={})=>({...structuredClone(source),slotId:undefined,exerciseId:'prueba-articulacion',method:'Ejemplo',name:'Articulación ficticia',ref:'',variant:'',min:8,group:0,bpm:'72',...x})
 const high=()=>({exerciseId:'prueba-agudo',c:8,method:'Ejemplo',name:'Registro agudo ficticio',ref:'',variant:'',min:6,group:0,bpm:'',sub:'',aim:'Llegar sin apretar'})
 const make=(title,items,date)=>addScheduledPlan(d,{title,items,groups:[{title:'',pause:0}]},null,title,date)
 function done(ago,title,items,results){
  const date=addDays(now,-ago),{p,c}=make(title,items,date)
  const s=begin(c,p,undefined,d.agenda.at(-1))
  Object.assign(s,{date,done:true,before:2,after:4});s.timer.at=0
  s.results.forEach((r,i)=>Object.assign(r,{done:true,elapsed:items[i].min*60,timedPlay:items[i].min*40,timedRest:items[i].min*20,timedOther:0,...results[i]}))
  d.sessions.push(s)
 }
 done(9,'Ejemplo · Aprendizaje',[base({aim:'Ataque limpio a volumen suave'}),high()],[
  {rating:4,effort:4,goodBpm:'66',aimMet:'partly',difficulty:'Lengua',strategy:'Sílaba más suave',recheck:addDays(now,-1),sets:[{purpose:'explore',bpm:'80',outcome:'no'},{purpose:'correct',bpm:'60',outcome:'yes'},{purpose:'consolidate',bpm:'66',outcome:'yes'}]},
  {rating:3,effort:5,regReached:'Do6',regControlled:'La5',regArticulated:'Sol5',difficulty:'Aire',sets:[]}])
 done(4,'Ejemplo · Sin instrumento',[setPractice(base({min:5}),'sing'),setPractice(base({min:5}),'finger'),high()],[
  {rating:4,sets:[]},{rating:4,sets:[]},{rating:4,effort:4,regReached:'Do6',regControlled:'Si♭5',regArticulated:'La5',regDynamic:'Sol5',regFunctional:'Sol5',strategy:'Más pausa entre intentos',sets:[]}])
 make('Prueba de hoy',[setPractice(base({min:3}),'sing'),base({aim:'Ataque limpio a volumen suave'}),high()],now)
 // Documento inexistente: comprueba también que un enlace caído no impide estudiar.
 setCatalogPref(d,'method','custom:ejemplo',{edition:'Edición ficticia',documentName:'Documento ficticio',url:'https://example.com/ficticio.pdf'})
 for(const id of ['prueba-articulacion','prueba-agudo'])setCatalogPref(d,'exercise',id,{page:12,ref:id==='prueba-agudo'?'Ejercicio 2, línea 5':'Ejercicio 1, línea 2'})
 return d
}
