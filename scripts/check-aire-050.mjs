// AIRE-050 · Cómo interpreta Aire hoy el tiempo que falta. Fija el comportamiento actual, no lo aprueba:
// si alguna de estas líneas cambia, tiene que ser por una decisión de Juan (docs/PERIODIZACION.md, §2 y §11).
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {reviewFixture} from './b743-fixture.mjs'
import {adapt,recommend,minutes} from '../app/practice.mjs'
import {total,resize} from '../app/blocks.mjs'
import {begin} from '../app/engine.mjs'
import {addScheduledPlan,setOccurrenceState,weekDays} from '../app/agenda.mjs'
import {weekOptions,proposeWeek,minimumMinutes} from '../app/week.mjs'
import {adaptWeek} from '../app/week-adapt.mjs'
import {homeSuggestion} from '../app/home-adapt.mjs'
import {currentDiary} from '../app/persistence.mjs'

const now='2026-12-16',opts={now,minute:420},days=weekDays(now),clone=structuredClone
const it=(name,c,min,group,more={})=>({c,kind:'standard',method:'Ficticio',name,exerciseId:'f-'+name,min,group,bpm:'',ref:'',variant:'',...more})
const groups=n=>Array.from({length:n},(_,i)=>({title:'',pause:i<n-1?5:0}))
const plan={title:'Ficticia de 60',groups:groups(3),items:[
 it('Largas',1,10,0,{kind:'long',noteRoute:['Do4','Mi4','Sol4','Do5'].map((note,i)=>({id:'n'+i,note,on:20,off:20,dynamic:'mp'}))}),it('Flujo',3,8,0),
 it('Ligados',4,12,1,{play:'60',rest:'60',attempt:'5',bpm:'96'}),it('Picado',6,8,1),it('Escala',7,7,2),it('Agudo',8,5,2)]}
const find=(p,name)=>p.items.find(b=>b.name===name)

// 1 · El cálculo anterior de «Adaptar la sesión de hoy». Desde AIRE-057 la aplicación ya no lo usa.
{
 assert.deepEqual([minutes(plan),total(plan)],[50,60]);const x=adapt(plan,1,40)
 assert.deepEqual([minutes(x),total(x)],[40,50],'las pausas no cuentan: con 40 min disponibles ocupa 50')
 assert.deepEqual([find(x,'Ligados').min,minimumMinutes(find(x,'Ligados'))],[7,10],'una serie de 10 min se queda en 7 sin avisar')
 assert.deepEqual([recommend(3,50,50),recommend(4,50,50),recommend(7,50,50),recommend(1,50,50,true)],[0,2,3,2],'umbrales fijos de fatiga: 4 y 7')
 const less=adapt(plan,2,50),rest=adapt(plan,3,50)
 assert.deepEqual([minutes(less),minutes(rest)],[32,15],'65 % y 15 min fijos');assert(!find(less,'Agudo')&&!find(less,'Largas')&&less.items[0].name==='Notas largas en el centro'&&!less.items[0].noteRoute,'cambia el recorrido por otro')
}
for(const f of readdirSync(new URL('../app',import.meta.url)))if(/\.(mjs|tsx?)$/.test(f)&&f!=='practice.mjs'){const code=readFileSync(new URL('../app/'+f,import.meta.url),'utf8');for(const x of code.matchAll(/import \{([^}]*)\} from '\.\/practice\.mjs'/g))assert(!/\b(adapt|recommend)\b/.test(x[1]),f+' no vuelve al cálculo anterior')}
console.log('OK 1 Cálculo anterior de adaptar hoy: sin contar pausas, con series cortadas y reducciones fijas. Retirado de la aplicación.')

// 2 · «Cambiar duración», en Planificación
{
 const x=clone(plan);assert(resize(x.items,30));assert.deepEqual([find(x,'Ligados').min,minimumMinutes(find(x,'Ligados'))],[5,10])
 assert.equal(find(plan,'Ligados').min,12)
}
console.log('OK 2 Cambiar duración: reparto proporcional, sin mirar si la serie cabe entera.')

// 3 · Lo que falta se convierte en minutos por recuperar
function week(kind){
 const d=reviewFixture(now);for(const k of ['sessions','agenda','standalone','ensayos','dayLabels','goals'])d[k]=[]
 d.fatigueLimit=null
 d.weeklyPlans=[{start:days[0],budgets:[60,60,60,60,60,60,0],times:Array(7).fill(''),targets:[0,0,0,0,20,20,0,0,0,0],exercises:weekOptions(d).map(x=>x[0]?.id||''),priorities:Array(10).fill(false),block:25,pause:5,cycle:''}]
 const {p}=addScheduledPlan(d,{title:'Prevista',groups:groups(2),items:[it('Ligados',4,20,0),it('Dedos',5,20,1)]},null,'Prevista',days[1]),o=d.agenda.at(-1)
 if(kind==='omitida')setOccurrenceState(d,o.id,'missed')
 else if(kind!=='cancelada'){
  const s=begin(null,p,kind==='acordada'?adapt(p,1,20):undefined,o);Object.assign(s,{date:days[1],done:true,coverage:1});s.timer.at=0
  s.items.forEach((b,j)=>{const n=+b.min*60;Object.assign(s.results[j],{done:true,elapsed:n,timedPlay:n,timedRest:0,timedOther:0})});d.sessions.push(s)
 }else setOccurrenceState(d,o.id,'cancelled')
 assert(currentDiary(d));const raw=JSON.stringify(d),v=adaptWeek(d,opts),home=homeSuggestion(d,now,opts),fill=proposeWeek(d,d.weeklyPlans[0],opts).goals.reduce((n,g)=>n+g.added,0)
 assert.equal(JSON.stringify(d),raw);return {d,added:(v.plan?.slots||[]).reduce((n,s)=>n+(s.plan?s.work:0),0),kinds:v.incidents.map(x=>x.kind),home,fill}
}
const get=k=>{const {added,kinds,home,fill}=week(k);return [added,kinds.join(),home?.title||null,fill]}
assert.deepEqual(get('completa'),[0,'',null,0])
// Desde AIRE-058, decisión de Juan. El reparto que se abre a mano sigue llegando hasta el objetivo (paso 4 de §11, sin decidir).
assert.deepEqual(get('acordada'),[0,'',null,20],'lo acortado a propósito no se vuelve a proponer')
assert.deepEqual(get('omitida'),[40,'No realizada','Completar la semana',40])
assert.deepEqual(get('cancelada'),[0,'',null,40],'cancelar no genera propuesta, pero el objetivo semanal sigue pidiendo los minutos')
{
 const s=week('acordada').d.sessions[0];assert.deepEqual([minutes({items:s.prescription}),minutes({items:s.adaptation})],[40,20],'Aire sí guarda el original y lo acordado')
}
console.log('OK 3 Semana: una sesión omitida vuelve como minutos por añadir; una acortada a propósito, no.')

// 4 · El reparto semanal admite varias técnicas al día
{
 const {d}=week('cancelada'),w={...d.weeklyPlans[0],start:days[0],targets:[0,20,0,20,20,20,20,20,0,0],budgets:[0,0,75,75,75,75,0],block:60}
 const v=proposeWeek(d,w,opts);assert(Math.max(...v.slots.map(s=>s.count))>2,'no se limita a una o dos')
 assert.equal(w.exercises.length,10,'un ejercicio por técnica y semana')
}
console.log('OK 4 Varias capacidades por día, con un ejercicio por técnica.')
