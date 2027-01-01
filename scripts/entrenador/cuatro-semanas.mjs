// Las cuatro semanas ficticias de #178, un día según el tiempo y lo mismo con el motor actual.
// Uso: node scripts/entrenador/cuatro-semanas.mjs
import {dayOptions} from './dia.mjs'
import {buildWeek,changeAvailability,coincidences,lessTime,matrix,rotation,shorts} from './semana.mjs'
import {appRoutine,decisions,fresh,sessions,time,weekdays} from './datos.mjs'
import * as planner from '../../app/week.mjs'

const clean=k=>k.replace(/^\d+·/,''),list=slots=>slots.map(s=>(s.decided??clean(s.key))+' '+s.min).join(' | '),sum=(xs,f)=>xs.reduce((n,x)=>n+f(x),0)
const need=['largas','bending','flujo','flexibilidad','dedos','picado simple'],weeks=[]
let last=[]
for(const n of [1,2,3,4]){
 const {plan,week}=buildWeek({sessions,days:time[n],last,decisions:decisions[n]}),on=week.filter(d=>d.T>0)
 weeks.push(week);last=on.map(d=>({day:d.day,session:d.session}))
 console.log('\nSEMANA '+n+' · disponible',sum(week,d=>d.available),'· ensayo dentro',sum(week,d=>d.inside),'· plan',sum(week,d=>d.total),'· libre',sum(week,d=>d.free),lessTime(week,weeks.at(-2))?'· menos tiempo que la anterior: nada nuevo':'')
 for(const d of on)console.log('  ',d.day,String(d.T).padStart(3),'· sesión',d.session,'·',d.how,d.complete?'':'(base incompleta)','· plan',d.total,'· libre',d.free,'·',list(d.slots),d.out.length?'· FUERA '+d.out.map(clean).join(', '):'')
 for(const [id,dates] of plan)console.log('   decisión:',id,'→',dates.join(', ')||'no cabe; espera')
 for(const x of coincidences(decisions[n]))console.log('   coincide',x.axis,'en',x.fns.join(' y '))
 console.log('   base presente:',need.map(f=>f+' '+on.filter(d=>d.base.includes(f)).length+'/'+on.length).join(' · '))
}
console.log('\nMATRIZ · función por semana');for(const r of matrix(weeks,Object.values(decisions).flat()))console.log('  ',r.fn.padEnd(15),r.cells.map(c=>c.days?c.days+'d '+[c.back,...c.moments].filter(Boolean).join(' · ')+(c.what.length?': '+c.what.join(', '):'')+(c.axes.length?' ['+c.axes.join(', ')+']':''):'—').join('  |  '))

const diff=(a,b)=>b.filter((d,i)=>JSON.stringify(d)!==JSON.stringify(a[i])).map(d=>d.day).join(', ')||'ninguno'
const done=weeks[2].map(d=>({...d,done:['L','X','V'].includes(d.day)})),more=changeAvailability({week:done,plan:new Map()},{sessions},{S:120}).week
console.log('\nSEMANA 3 · el jueves no se hizo y el sábado pasa de 60 a 120 · cambian:',diff(done,more),'· sábado:',list(more[5].slots))
const two=buildWeek({sessions,days:time[2],last:weeks[0].filter(d=>d.T).map(d=>({day:d.day,session:d.session})),decisions:decisions[2]}),day=[...two.plan.values()][1][0],cut=changeAvailability(two,{sessions,decisions:decisions[2]},{[day]:60}).week
console.log('SEMANA 2 · el',day,'baja a 60 · cambian:',diff(two.week,cut),'· se queda fuera lo decidido:',cut.find(d=>d.date===day).lost.join(', ')||'nada')

const show=(title,all,times)=>{
 const own=shorts(all),s=rotation(all)[0];console.log('\nUN DÍA SEGÚN EL TIEMPO · '+title+' (sesión completa: '+s.total+')')
 for(const T of times){const {options,recommended,change}=dayOptions(s,T,own)
  console.log(' ',String(T).padStart(3),options.slice(recommended==='mantener'?0:1).map(o=>o.id+(o.title?' «'+o.title+'»':'')+' '+o.total+': '+list(o.slots)+(o.like?' (= «'+o.like+'»)':'')).join('\n      '),change.length?'· a cambiar por: '+change.join(', '):'')}
}
show('contenido confirmado, minutos ficticios',sessions,[20,30,45,60,75,90,110])
show('rutina que trae Aire',appRoutine(),[15,20,30,45,55,75,90,105])

// El generador actual con los mismos minutos por técnica.
const tech={largas:1,bending:2,flujo:3,flexibilidad:4,dedos:5,'picado simple':6,'doble y triple':6,escalas:7,arpegios:7,intervalos:7},d=fresh(),targets=Array(10).fill(0)
for(const s of sessions)for(const x of s.slots)targets[tech[x.fn]]+=x.min
console.log('\nMOTOR ACTUAL · los mismos minutos por técnica, repartidos por proposeWeek')
for(const n of [1,2,3,4]){
 const cfg={...planner.weekSettings(d,'2027-01-04'),budgets:time[n].map(x=>x.available-x.inside),targets},v=planner.proposeWeek(d,cfg,{now:'2027-01-03'})
 console.log('  semana '+n,'· plan',sum(v.slots,s=>s.minutes),'·',[1,2,3,4,5,6,7].map(c=>planner.names[c]+' '+v.slots.map((s,i)=>cfg.budgets[i]?weekdays[i]+(s.chunks[c]||'·'):null).filter(Boolean).join(' ')).join(' · '))
}
