// Las cuatro semanas ficticias de #178 (8265945165), contadas por el propio motor: lo que Juan vería cada domingo, lo que contesta y la semana que sale.
// Los ejercicios son de la biblioteca de Aire; los minutos, las pulsaciones y lo que pasa son inventados. Termina con error si algo no sale como pide #178.
// Uso: node scripts/entrenador/cuatro-semanas.mjs
import {pathToFileURL} from 'node:url'
import {addDays,findPlan} from '../../app/agenda.mjs'
import {catalogueEntries} from '../../app/catalogue.mjs'
import {begin} from '../../app/engine.mjs'
import {exerciseId} from '../../app/identity.mjs'
import {validBackup} from '../../app/practice.mjs'
import * as planner from '../../app/week.mjs'
import {dayOptions} from './dia.mjs'
import {appRoutine,confirmed,fresh,sessionsOf,time,weekdays} from './datos.mjs'
import {baseOf,condition,sessionsIn,toRoutine,writeWeek} from './encaje.mjs'
import {comoHaIdo,cuentas,nombre,tarjeta} from './palabras.mjs'
import {accept,checksIn,history,inherit,review} from './revision.mjs'
import {buildWeek,changeAvailability,matrix,rotation,shorts} from './semana.mjs'

const first='2027-01-04',sum=(xs,f)=>xs.reduce((n,x)=>n+f(x),0),is=(b,x)=>exerciseId(b)===exerciseId(x),dayOf=date=>weekdays[(new Date(date+'T12:00:00Z').getUTCDay()+6)%7]
const sets=(purpose,outcome,bpm,more={})=>[{purpose,...(outcome?{outcome}:{}),...(bpm?{bpm:String(bpm)}:{}),...more}],tried=(outcome,bpm,more={})=>({sets:sets('consolidate',outcome,bpm),...more})

// La historia. `did`: lo que anota, por día y ejercicio (`k`, la vez de esa semana). `says`: lo que contesta cada domingo.
export function story(){
 const d=fresh(),library=catalogueEntries(fresh()).map(e=>e.b);d.templates=confirmed()
 const clarke=d.templates[0].items.find(b=>b.method==='Clarke'),molina=d.templates[0].items.find(b=>b.method==='Tony Molina')
 const next={...structuredClone(clarke),name:'Estudio II · nº 28',ref:'PDF 10 · II, nº 28'};delete next.exerciseId
 const gekker={...structuredClone(library.find(b=>b.name==='Fluidez con Clarke II')),bpm:'82',articulation:'Picado simple'}
 const did={
  1:(day,b)=>is(b,clarke)?{L:tried('yes',96,{aimMet:'yes'}),M:{sets:sets('explore',null,108),bpm:'108',rating:4},J:tried('yes',96,{aimMet:'yes',recheck:addDays(first,26)})}[day]:is(b,molina)&&{L:{rating:4},J:{rating:4}}[day],
  2:(day,b,k)=>is(b,gekker)?tried('partly',82,k?{difficulty:'Irregular al final de la sesión'}:{}):is(b,next)?!k&&tried('partly',96,{difficulty:'Se corta en un cambio de posición'}):is(b,molina)&&{L:{rating:4},X:{reg:'Do4–Do6',sets:sets('explore',null,null,{effort:'8'})},V:{rating:4}}[day],
  3:(day,b)=>is(b,next)&&day==='X'&&tried('yes',96),
  4:(day,b,k)=>is(b,gekker)?tried('yes',82,{aimMet:'yes'}):is(b,next)?!k&&tried('yes',96):is(b,clarke)?day==='S'&&{sets:sets('check','yes',96)}:is(b,molina)&&day==='L'&&{rating:4}
 }
 const find=(r,b)=>[...r.entries.values()].find(x=>x.item&&is(x.item,b))
 const says={
  2:r=>[[find(r,clarke).id,{code:'siguiente-contenido',item:next}],['tiempo-libre',[{code:'complemento',item:gekker,min:10}]]],
  4:r=>[[r.cards.find(c=>c.kind==='profesor').items[0].id,{code:'a-un-ejercicio',on:find(r,gekker).id,text:'Con claridad'}]]
 }
 const said=(r,id,a)=>({pregunta:id==='tiempo-libre'?'Más tiempo':id.startsWith('profesor')?'Tu profesor':nombre(r.entries.get(id).item),respuesta:[a].flat().map(x=>x.on?'A '+nombre(r.entries.get(x.on).item)+', «'+x.text+'»':nombre(x.item)+(x.min?', '+x.min+' min':'')).join(' y ')})

 const weeks=[]
 for(let n=1;n<=5;n++){ // la quinta es solo el domingo: no se practica
  const start=addDays(first,7*(n-1)),days=time[n===5?4:n].map((x,i)=>({...x,date:addDays(start,i),day:new Date(addDays(start,i)+'T12:00:00Z').getUTCDay()})),past=history(d,start)
  const r=review(d,{start,days}),today=addDays(start,-1),answers=new Map(says[n]?.(r)??[]),{decisions:taken,routine,refused}=accept(r,answers)
  for(const x of routine)toRoutine(d,x)
  const decisions=[...taken,...checksIn(d,start,taken)],sessions=sessionsIn(d),all={sessions,days,...inherit(past,sessions,days),decisions},built=buildWeek(all),{week,plan}=built
  const names=new Map(decisions.map(t=>[t.id,t])),label=t=>t.action==='comprobar'?'Comprobar '+nombre(clarke):(t.by==='profesor'?'Con claridad: ':'')+nombre(t.item??clarke)
  weeks.push({n,start,today,r,refused,all,built,decisions,ids:new Map([...names].map(([id,t])=>[id,label(t)])),
   domingo:{comoHaIdo:comoHaIdo(r,today),menosTiempo:r.less,tarjetas:r.cards.flatMap(c=>tarjeta(c,today)),cuentas:cuentas(r),respuestas:[...answers].map(([id,a])=>said(r,id,a))},
   dias:week.map(x=>({dia:dayOf(x.date),disponible:x.available,ensayo:x.inside,tiempo:x.T,plan:x.total,libre:x.free,entera:x.how==='mantener',ejercicios:x.slots.map(s=>({fn:s.fn,min:s.min,nuevo:s.decided?label(names.get(s.decided)):null})),fuera:x.out.map(k=>k.replace(/^\d+·/,''))})),
   marcha:decisions.map(t=>({que:label(t),dias:(plan.get(t.id)??[]).map(dayOf)}))})
  if(n===5)break
  writeWeek(d,{week,sessions,decisions,start})
  const seen=new Map();for(const o of d.agenda.filter(o=>o.date>=start&&o.date<addDays(start,7))){
   if(n===3&&dayOf(o.date)==='J')continue
   const {p}=findPlan(d,o.pid),s=begin(null,p,undefined,o);Object.assign(s,{done:true,date:o.date})
   s.items.forEach((b,j)=>{const id=exerciseId(b),k=seen.get(id)??0;seen.set(id,k+1);s.results[j]={...s.results[j],done:true,...(did[n](dayOf(o.date),b,k)||{})}})
   d.sessions.push(s)
  }
  if(n===3)d.ensayos.push({id:'clase',type:'Clase',date:addDays(start,2),correction:'Claridad antes que velocidad en el picado simple',task:''})
 }
 return {d,weeks,clarke,molina,next,gekker,find}
}

if(import.meta.url===pathToFileURL(process.argv[1]??'').href){
 const {d,weeks,clarke,molina,next,gekker,find}=story(),fails=[],must=(ok,what)=>{if(!ok)fails.push(what)}
 for(const w of weeks){
  const {domingo:x}=w
  console.log('\n'+(w.n===5?'DESPUÉS DE LA SEMANA 4':'ANTES DE LA SEMANA '+w.n)+(x.menosTiempo?' · menos tiempo que la anterior: nada nuevo':''))
  console.log('  '+(x.comoHaIdo.join(' ')||'Sin registros todavía. Sale de tu rutina.')+(x.cuentas?'  ['+x.cuentas+']':''))
  for(const t of x.tarjetas)console.log('  ▸ '+t.titulo+'\n      '+t.porque+(t.pregunta?' '+t.pregunta:'')+'\n      '+t.botones.map(b=>b.code===t.recomendado?'['+b.texto+']':b.texto).join(' · '))
  if(!x.tarjetas.length&&w.n>1)console.log('  Nada que decidir. Esta es tu semana.')
  for(const a of x.respuestas)console.log('  → '+a.pregunta+': '+a.respuesta)
  if(w.n===5)break
  console.log('  SEMANA '+w.n+' · disponible',sum(w.dias,x=>x.disponible),'· ensayo dentro',sum(w.dias,x=>x.ensayo),'· plan',sum(w.dias,x=>x.plan),'· libre',sum(w.dias,x=>x.libre),w.marcha.length?'· '+w.marcha.map(t=>t.que+' ('+(t.dias.join(', ')||'espera')+')').join(' · '):'')
  for(const y of w.dias.filter(y=>y.tiempo))console.log('   ',y.dia,String(y.tiempo).padStart(3),'· plan',String(y.plan).padStart(3),'· libre',String(y.libre).padStart(2),'·',y.ejercicios.map(e=>(e.nuevo?'«'+e.nuevo+'»':e.fn)+' '+e.min).join(' | '),y.fuera.length?'· fuera: '+y.fuera.join(', '):'')
 }
 console.log('\nFUNCIÓN POR SEMANA');for(const r of matrix(weeks.slice(0,4).map(w=>w.built.week),weeks.map(w=>w.decisions)))console.log('  ',r.fn.padEnd(15),r.cells.map(c=>c.days?c.days+'d '+[c.back,...c.moments].filter(Boolean).join(' · '):'—').join('  |  '))

 // — Lo que pide #178 (§3 de la simulación) —
 const [w1,w2,w3,w4,w5]=weeks,total=w=>sum(w.dias,x=>x.plan),base=(w,only)=>w.built.week.map(x=>x.slots.filter(s=>s.role==='base'&&(!only||x.how==='mantener')).map(s=>s.fn+' '+s.min).join()).join('/')
 const entry=(w,b)=>find(w.r,b),card=(w,kind)=>w.r.cards.find(c=>c.kind===kind),offers=x=>x.options.map(o=>o.code)
 must(!w1.domingo.tarjetas.length&&!w1.decisions.length,'F5.5 · sin historial, la primera semana es su rutina')
 must(w2.built.week.every(x=>x.total<=x.T)&&sum(w2.dias,x=>x.libre)>200,'F1 · con más tiempo queda margen: no se llena')
 must(w2.built.week.filter(x=>x.slots.length).every((x,i)=>x.slots.filter(s=>s.role==='base').every(s=>w1.built.week[i].slots.some(y=>y.fn===s.fn&&y.min===s.min))),'F2 · más tiempo no alarga ni repite la base')
 must(w3.dias[4].disponible===120&&w3.dias[4].tiempo===60,'F1 · el ensayo se resta una sola vez')
 must(w3.r.less&&!w3.r.cards.length&&w3.decisions.every(t=>t.since<w3.start),'F1 · con menos tiempo, nada nuevo ni preguntas')
 must(base(w4)===base(w1)&&total(w4)===total(w1)+2*(10+5),'F5.3 · la semana 4 parte de lo habitual, no de la corta ni de la larga, y no compensa')
 for(const w of weeks.slice(0,4))for(const x of w.built.week)must(x.slots.filter(s=>s.pos<1000).every((s,i,xs)=>!i||s.pos>xs[i-1].pos),'F2.1 · el orden de la base no cambia')
 must(weeks.slice(0,4).every(w=>w.built.week.every(x=>!x.slots.length||x.slots.some(s=>s.fn==='flexibilidad'&&!s.decided))),'F3 · Molina sigue mientras funciona')
 must(entry(w2,clarke).recommended===null&&entry(w2,clarke).options.find(o=>o.code==='consolidar-lo-explorado')?.change.to===108&&w2.domingo.tarjetas[0].titulo.includes('a 96'),'F4 · lo conseguido es 96; 108 se ofrece, no se da por logrado ni se recomienda')
 const lastKnown=x=>x.e.conditions.find(c=>c.id===x.e.focus).last.value
 must(lastKnown(entry(w3,next))==='a-medias'&&lastKnown(entry(w3,clarke))==='si'&&entry(w3,clarke).situation.code==='sin-evidencia','F3–F4 · que el nº 28 no salga no borra lo del nº 27, que esa semana no se anotó')
 must(entry(w3,molina).situation.code==='estable'&&entry(w3,molina).limits.includes('esfuerzo-alto')&&!offers(entry(w3,molina)).includes('bajar-exigencia'),'F4–F5 · un esfuerzo de 8 explorando no pide bajar lo que iba bien: solo frena ir a más')
 must(w4.r.cards.map(c=>c.kind).join()==='profesor,en-espera'&&w4.decisions.filter(t=>t.by==='profesor').length===1,'F6 · la indicación del profesor va al ejercicio que Juan dice, y a ninguno más')
 must(!w4.r.cards.some(c=>c.items.some(x=>x.item&&is(x.item,clarke)))&&w4.r.counts.unknown.length>5,'F6 · lo que no consta se cuenta; no se pregunta ejercicio por ejercicio')
 const check=w4.decisions.find(t=>t.action==='comprobar');must(JSON.stringify(w4.built.plan.get(check?.id))===JSON.stringify([addDays(first,26)]),'F6 · la fecha que puso Juan va en su día, aunque haya otra cosa a prueba')
 must(w5.r.facts.some(f=>f.code==='se-mantiene'&&is(f.x.item,clarke))&&card(w5,'cierre').items.some(x=>is(x.item,gekker)&&x.recommended===null),'F7 · se reconoce lo que se mantiene y lo nuevo que sale; pasarlo a la rutina lo decide Juan')
 must(JSON.stringify(baseOf(d).flatMap(t=>t.items).map(b=>exerciseId(b)+condition(b)))===JSON.stringify(confirmed().flatMap(t=>t.items).map(b=>exerciseId(b)+condition(b))),'F5.4 · la rutina no ha cambiado: nadie lo ha pedido')
 must(validBackup(d)&&weeks.every(w=>!w.refused.length),'el diario sigue siendo válido y nada de lo aceptado se pierde')

 // — A mitad de semana —
 const diff=(a,b)=>b.filter((x,i)=>JSON.stringify(x)!==JSON.stringify(a[i])).map(x=>dayOf(x.date)).join(', ')||'ninguno',at=(w,i)=>addDays(w.start,i),list=slots=>slots.map(s=>s.fn+' '+s.min).join(' | ')
 const done={...w3.built,week:w3.built.week.map((x,i)=>({...x,done:[0,2,4].includes(i)}))},more=changeAvailability(done,w3.all,{[at(w3,5)]:120}).week
 console.log('\nSEMANA 3 · el jueves no se hizo y el sábado pasa de 60 a 120 · cambia:',diff(done.week,more),'· sábado:',list(more[5].slots));must(diff(done.week,more)==='S','F1.4 · cambiar el sábado no toca otro día, y del jueves no queda nada pendiente')
 const cut=changeAvailability(w2.built,w2.all,{[at(w2,1)]:60}).week
 console.log('SEMANA 2 · el martes baja a 60 · cambia:',diff(w2.built.week,cut),'· se queda fuera lo decidido:',cut[1].lost.map(id=>w2.ids.get(id)).join(', '));must(diff(w2.built.week,cut)==='M'&&cut[1].lost.length===1,'F1.4 · lo que se cae se dice')
 const mine={slots:[{key:'mío',fn:'flujo',role:'base',min:40,pos:0,group:0}],total:40,base:['flujo'],functions:['flujo'],added:[],lost:[],complete:true},edited=buildWeek({...w2.all,edits:{[at(w2,2)]:mine}}),after=changeAvailability(edited,w2.all,{[at(w2,2)]:30}).week[2]
 console.log('SEMANA 2 · Juan rehace el miércoles a mano y después baja a 30 · miércoles:',list(after.slots),'·',after.notice);must(after.slots[0].key==='mío'&&!!after.notice,'F6 · lo que Juan rehace a mano no se pisa, y se avisa')

 const show=(title,all,times)=>{
  const own=shorts(all),s=rotation(all)[0];console.log('\nUN DÍA SEGÚN EL TIEMPO · '+title+' (sesión completa: '+s.total+')')
  for(const T of times){const {options,recommended,change}=dayOptions(s,T,own)
   console.log(' ',String(T).padStart(3),options.slice(recommended==='mantener'?0:1).map(o=>o.id+(o.title?' «'+o.title+'»':'')+' '+o.total+': '+list(o.slots)+(o.like?' (= «'+o.like+'»)':'')).join('\n      '),change.length?'· a cambiar por: '+change.join(', '):'')}
 }
 const sessions=sessionsOf(confirmed());show('contenido confirmado, minutos ficticios',sessions,[20,30,45,60,75,90,110]);show('rutina que trae Aire',appRoutine(),[15,20,30,45,55,75,90,105])

 // El generador actual con los mismos minutos por técnica.
 const empty=fresh(),targets=Array(10).fill(0);for(const t of confirmed())for(const b of t.items)targets[b.c]+=+b.min
 console.log('\nMOTOR ACTUAL · los mismos minutos por técnica, repartidos por proposeWeek')
 for(const n of [1,2,3,4]){
  const cfg={...planner.weekSettings(empty,first),budgets:time[n].map(x=>x.available-x.inside),targets},v=planner.proposeWeek(empty,cfg,{now:addDays(first,-1)})
  console.log('  semana '+n,'· plan',sum(v.slots,s=>s.minutes),'·',[1,2,3,4,5,6,7].map(c=>planner.names[c]+' '+v.slots.map((s,i)=>cfg.budgets[i]?weekdays[i]+(s.chunks[c]||'·'):null).filter(Boolean).join(' ')).join(' · '))
 }
 console.log('\n'+(fails.length?'FALLOS\n  '+fails.join('\n  '):'Las cuatro semanas salen como pide #178.'));process.exitCode=fails.length?1:0
}
