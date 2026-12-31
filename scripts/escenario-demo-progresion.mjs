// Demostración de progresión (petición de #27, 30/12): cuatro semanas ficticias con la rutina habitual
// y la semana en curso sin sesiones, para ver qué propone hoy Aire. Aparte de la prueba de aceptación.
// Nada procede de un diario real: tempos, resultados y sensaciones son inventados.
// Uso: node scripts/escenario-demo-progresion.mjs [AAAA-MM-DD] → outputs/aire-demo-progresion-AAAA-MM-DD.json
import fs from 'node:fs'
import {previewFixture} from './preview-fixture.mjs'
import {addDays,weekDays,addScheduledPlan,setOccurrenceState} from '../app/agenda.mjs'
import {begin} from '../app/engine.mjs'
import {exerciseId} from '../app/identity.mjs'
import {guideItem} from '../app/catalogue.mjs'
import {units} from '../app/guides.js'
import {weekOptions} from '../app/week.mjs'
import {today} from '../app/model.js'
import {currentDiary} from '../app/persistence.mjs'

const unit=(book,name,c,x={})=>{const u=units.find(u=>u[0]===book&&u[1]===name);if(!u)throw Error('No está en Biblioteca: '+name);return {...guideItem(u,c),...x}}
const own=(id,name,c,x={})=>({exerciseId:'demo-'+id,c,method:'Demostración',name,ref:'',variant:'',min:5,bpm:'',sub:'',...x})
const route=['Sol4','Do5','Mi5'].map((note,i)=>({id:'demo-nota-'+i,note,on:10,off:10,dynamic:'mp'}))

// Orden de la rutina habitual: base primero y complementarios al final.
const routine={
 largas:()=>own('largas','Notas largas (ficticio)',1,{kind:'long',bpm:'60',tempo:false,noteRoute:route}),
 bending:()=>unit('bm','Bending · A1–A3',2),
 flujo:()=>unit('fr','Frases de flujo',3),
 pedales:()=>unit('st','Pedales y digitación',9),
 flex:()=>unit('bai','IV · nº 17',4,{bpm:'80',sub:'Corcheas',reg:'Do4–Sol5',articulation:'Ligado'}),
 clarke:()=>unit('cl','I · cromatismos',5,{bpm:'88',sub:'Semicorcheas',articulation:'Ligado'}),
 articulacion:()=>own('articulacion','Picado regular (ficticio)',6,{bpm:'100',sub:'Semicorcheas',articulation:'Simple'}),
 registro:()=>own('registro','Ascenso cómodo (ficticio)',8),
 digitacion:()=>unit('ar','Escalas mayores',7,{bpm:'72',sub:'Corcheas'})
}
const set=(purpose,bpm,ok,attempt,outcome)=>({purpose,bpm:String(bpm),ok:String(ok),attempt:String(attempt),...(outcome?{outcome}:{})})

export function demo(now=today()){
 const d=previewFixture(now),monday=weekDays(now)[0]
 Object.assign(d,{sessions:[],agenda:[],weeklyPlans:[],ensayos:[],dayLabels:[]})
 const plan=list=>({title:'',items:list.map(([k,min],i)=>({...routine[k](),min,group:Math.min(2,Math.floor(i*3/list.length))})),groups:[{title:'',pause:5},{title:'',pause:5},{title:'',pause:0}].slice(0,Math.min(3,list.length))})
 function day(week,offset,title,list,results={},extra={},change){
  const date=addDays(monday,-7*week+offset),p0=plan(list),{p,c}=addScheduledPlan(d,{...p0,title},null,title,date)
  const draft=change&&{...structuredClone(p),items:change(structuredClone(p.items))}
  const s=begin(c,p,draft,d.agenda.at(-1))
  Object.assign(s,{date,done:true,before:2,after:4,...extra});s.timer.at=0
  s.results.forEach((r,i)=>{const b=s.items[i],key=list.map(x=>x[0])[i]
   Object.assign(r,{done:true,elapsed:b.min*60,timedPlay:b.min*35,timedRest:b.min*25,timedOther:0,rating:4,...results[key]})
   // Al registrar, Aire pide el tempo real: sin él, la semana siguiente no tendría con qué comparar.
   if(b.bpm&&b.kind!=='long'&&!r.bpm&&!r.sets?.some(x=>x.bpm))r.bpm=b.bpm})
  d.sessions.push(s)
 }
 const habitual=[['largas',8],['bending',5],['flujo',8],['pedales',4],['flex',10],['clarke',10]]
 const amplia=[...habitual,['articulacion',8],['registro',8],['digitacion',8]]
 const breve=[['largas',7],['bending',4],['flujo',9]]
 const flex=(...sets)=>({flex:{sets,effort:4}})
 const lengua={articulacion:{rating:3,effort:5,difficulty:'Lengua',sets:[set('consolidate',100,2,3,'partly')]}}

 // Semana 1 · habitual.
 day(4,0,'Semana 1 · base',habitual,flex(set('consolidate',80,3,3,'yes'),set('explore',88,1,2,'partly')))
 day(4,1,'Semana 1 · base y articulación',[...habitual,['articulacion',8]],lengua)
 day(4,3,'Semana 1 · base',habitual,{clarke:{sets:[set('consolidate',88,3,3,'yes')]}})
 day(4,5,'Semana 1 · base',habitual)
 // Semana 2 · más tiempo: entran complementarios. Progreso comprobado en flexibilidad.
 day(3,0,'Semana 2 · amplia',amplia,{...flex(set('check',80,3,3,'yes'),set('consolidate',88,2,3,'partly')),...lengua})
 day(3,1,'Semana 2 · amplia',amplia,{clarke:{sets:[set('explore',96,1,2,'partly')],effort:5}})
 day(3,2,'Semana 2 · base',habitual,flex(set('consolidate',88,3,3,'yes')))
 day(3,3,'Semana 2 · amplia',amplia,lengua)
 day(3,5,'Semana 2 · amplia',amplia)
 // Semana 3 · excepcionalmente breve.
 day(2,1,'Semana 3 · breve',breve)
 day(2,4,'Semana 3 · breve',breve)
 // Semana 4 · vuelta a lo habitual: comprobación, fatiga, una omitida y un cambio a mano.
 day(1,0,'Semana 4 · base',habitual,flex(set('check',88,3,3,'yes'),set('explore',96,0,2,'no')))
 day(1,1,'Semana 4 · con fatiga',[...habitual,['articulacion',8]],{...lengua,flex:{rating:2,effort:8},clarke:{rating:2,effort:8}},{before:6,after:8,note:'Ficticio: embocadura cansada'})
 addScheduledPlan(d,{...plan(habitual),title:'Semana 4 · sin hacer'},null,'Semana 4 · sin hacer',addDays(monday,-4));setOccurrenceState(d,d.agenda.at(-1).id,'missed')
 day(1,5,'Semana 4 · cambiada a mano',habitual,{},{note:'Ficticio: hoy menos Clarke y más flujo'},items=>items.map(b=>b.c===5?{...b,min:5}:b.c===3?{...b,min:13}:b))

 // Objetivos guardados de cada semana y de la que empieza, sin ninguna sesión puesta.
 const choices=weekOptions(d),pick=k=>{const b=routine[k](),same=choices[b.c].filter(e=>e.b.name===b.name);return (same.find(e=>e.id===exerciseId(b))||same[0])?.id}
 const exercises=Array(10).fill('')
 for(const k of Object.keys(routine)){const id=pick(k);if(id)exercises[routine[k]().c]=id}
 const weekly=(start,budgets,targets)=>({start,budgets,times:Array(7).fill(''),targets,exercises:[...exercises],priorities:Array(10).fill(false),block:30,pause:5,cycle:''})
 const usual=[0,32,20,32,40,40,0,0,0,16]
 d.weeklyPlans=[
  weekly(addDays(monday,-28),[55,60,0,55,0,55,0],[0,32,20,32,40,40,8,0,0,16]),
  weekly(addDays(monday,-21),[75,75,55,75,0,75,0],[0,40,25,40,50,50,30,30,30,20]),
  weekly(addDays(monday,-14),[0,30,0,0,30,0,0],[0,14,8,18,0,0,0,0,0,0]),
  weekly(addDays(monday,-7),[55,60,0,0,55,55,0],usual),
  weekly(monday,[55,55,55,55,0,55,0],[0,28,18,28,36,36,0,0,0,14])
 ]
 // La semana en curso parte del mismo pulso y condiciones que el historial; así Aire puede compararlos.
 const current=d.weeklyPlans.at(-1);current.tempi=Array(10).fill(null);current.settings=Array(10).fill(null)
 for(const k of ['flex','clarke']){const {c,bpm,sub,articulation,reg}=routine[k]();current.tempi[c]=Number(bpm);current.settings[c]={id:exercises[c],sub,articulation,...(reg?{reg}:{})}}
 d.sessions.sort((a,b)=>a.date.localeCompare(b.date))
 if(!currentDiary(d))throw Error('La demostración no es un diario válido.')
 return d
}

if(process.argv[1]?.endsWith('escenario-demo-progresion.mjs')){
 const now=process.argv[2]||today()
 fs.mkdirSync('outputs',{recursive:true})
 const file='outputs/aire-demo-progresion-'+now+'.json'
 fs.writeFileSync(file,JSON.stringify(demo(now)));console.log(file)
}
