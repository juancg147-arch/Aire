// Diseño del entrenador (#178): ¿cabe la semana por huecos en lo que Aire ya guarda, sin campos nuevos?
// Escribe semanas al azar con las funciones de la aplicación en un diario ficticio en memoria, valida el diario entero,
// las lee de vuelta y comprueba que se nota lo que se cambia a mano. No guarda nada.
// Uso: node scripts/entrenador/guardado.mjs
import {addDays,addScheduledPlan,copyPlan,findPlan} from '../../app/agenda.mjs'
import {total} from '../../app/blocks.mjs'
import {catalogueEntries} from '../../app/catalogue.mjs'
import {begin} from '../../app/engine.mjs'
import {attachSlots,exerciseId} from '../../app/identity.mjs'
import {freshId} from '../../app/notes.mjs'
import {validBackup} from '../../app/practice.mjs'
import {minimumMinutes,proposeWeek,storeWeek,weekSettings} from '../../app/week.mjs'
import {weeklySummary} from '../../app/weekly-summary.mjs'
import {fnOf,fresh,sessionsOf,weekdays} from './datos.mjs'
import {pack} from './dia.mjs'
import {buildDay,buildWeek,shorts} from './semana.mjs'

let seed=11
const rnd=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648},int=n=>Math.floor(rnd()*n),pick=a=>a[int(a.length)],J=JSON.stringify
const fails=new Map(),must=(ok,name,detail)=>{if(!ok){const f=fails.get(name)??{n:0,detail};f.n++;fails.set(name,f)}}
const start='2027-01-04',now='2027-01-03',library=catalogueEntries(fresh()).map(e=>e.b).filter(b=>minimumMinutes(b)<=15)

// Una rutina al azar hecha con ejercicios reales de la que trae Aire, guardada en «Mis rutinas».
function diary(){
 const d=fresh(),plans=d.cycles[0].plans.filter(()=>rnd()<.7)
 d.templates=(plans.length?plans:d.cycles[0].plans.slice(0,1)).map((p,n)=>{
  const items=structuredClone(p.items).filter((b,i)=>!i||rnd()<.8),used=[...new Set(items.map(b=>b.group))]
  return copyPlan({title:(n+1)+' · '+p.title,groups:used.map(i=>structuredClone(p.groups[i])),items:items.map(b=>({...b,group:used.indexOf(b.group)}))})
 })
 return {d,sessions:sessionsOf(d.templates).map((s,n)=>({...s,title:d.templates[n].title}))}
}

// Escribir: cada día es una copia fechada de su rutina, con los minutos del día y lo decidido en su sitio.
function write(d,week,sessions,content){
 week.forEach((day,i)=>{
  if(!day.slots.length)return
  const t=d.templates.find(t=>t.title===day.session),session=sessions.find(s=>s.title===day.session),{p}=addScheduledPlan(d,t,null,t.title,addDays(start,i))
  const own=day.slots.filter(s=>!day.added.includes(s.key)),groups=(day.how==='mantener'?[...new Set(own.map(s=>s.group))].map(g=>({from:[g]})):pack(own,session).groups).concat(day.added.map(k=>({from:['+'+k]})))
  p.items=day.slots.map(s=>({...(s.decided?{...structuredClone(content.get(s.decided)),slotId:freshId(),revision:1}:p.items[s.pos]),min:s.min,group:groups.findIndex(g=>g.from.includes(s.group))}))
  p.groups=groups.map(()=>({title:'',pause:session.pause}));attachSlots(p)
 })
 // La fila semanal de hoy se rellena con lo que sale de los huecos: las pantallas anteriores la siguen entendiendo.
 const w=weekSettings(d,start),items=d.agenda.flatMap(o=>findPlan(d,o.pid).p.items)
 storeWeek(d,{...w,budgets:week.map(d=>d.T),targets:w.targets.map((_,c)=>items.filter(b=>b.c===c).reduce((n,b)=>n+ +b.min,0)),exercises:w.exercises.map((x,c)=>{const b=items.find(b=>b.c===c);return b?exerciseId(b):x}),...(w.tempi?{tempi:w.tempi.map(()=>null)}:{}),...(w.settings?{settings:w.settings.map(()=>null)}:{})})
}

// Leer: se alinean los ejercicios del día con los de su rutina, en orden. Lo que no está en ella es contenido decidido.
function align(a,b){
 const score=(x,y)=>exerciseId(x)===exerciseId(y)?100+(+x.min===+y.min?1:0):-1,m=Array.from({length:a.length+1},()=>Array(b.length+1).fill(0))
 for(let i=a.length-1;i>=0;i--)for(let j=b.length-1;j>=0;j--)m[i][j]=Math.max(m[i+1][j],m[i][j+1],score(a[i],b[j])>0?score(a[i],b[j])+m[i+1][j+1]:0)
 const pairs=new Map();let i=0,j=0
 while(i<a.length&&j<b.length){const s=score(a[i],b[j]);if(s>0&&m[i][j]===s+m[i+1][j+1])pairs.set(i++,j++);else if(m[i][j]===m[i+1][j])i++;else j++}
 return pairs
}
function read(d,sessions){
 const own=shorts(sessions),{budgets}=d.weeklyPlans.find(w=>w.start===start)
 return budgets.map((T,i)=>{
  const o=d.agenda.find(o=>o.date===addDays(start,i)&&o.state==='scheduled')
  if(!o)return {T,slots:[],decisions:[],edited:false}
  const {p}=findPlan(d,o.pid),t=d.templates.find(t=>t.id===p.routineId),session=sessions.find(s=>s.title===t.title),pairs=align(p.items,t.items),taken=new Set(pairs.values()),decisions=[]
  const slots=p.items.map((b,k)=>{
   if(pairs.has(k))return {key:session.slots[pairs.get(k)].key,min:+b.min}
   const fn=fnOf(b),j=session.slots.findIndex((s,j)=>s.fn===fn&&!taken.has(j)),id=exerciseId(b)
   if(j>=0)taken.add(j)
   decisions.push({id,fn,mode:j>=0?'en-lugar':'añadir',min:+b.min,action:'nuevo'})
   return {key:j>=0?session.slots[j].key+' ⇒ '+id:id,min:+b.min}
  })
  // «Editado a mano» no se guarda: es que lo escrito no coincide con lo que Aire pondría con ese tiempo y ese contenido.
  const expected=buildDay(session,{date:o.date,available:T},decisions,own)
  return {T,total:total(p),slots,decisions,edited:J(shape(expected.slots))!==J(shape(slots))}
 })
}
// Se compara por ejercicio y minutos. Dos fragmentos del mismo estudio en la misma sesión son intercambiables.
const shape=slots=>slots.map(s=>[s.key.split(' ⇒ ').at(-1).replace(/^\d+·/,''),s.min])

const WEEKS=1500;let days=0,hands=0
for(let n=0;n<WEEKS;n++){
 const {d,sessions}=diary(),content=new Map(),decisions=[]
 for(let k=int(4);k>0;k--){
  const b=pick(library),id=exerciseId(b),fn=fnOf(b)
  if(content.has(id)||decisions.some(x=>x.fn===fn)||d.templates.some(t=>t.items.some(x=>exerciseId(x)===id)))continue
  content.set(id,b);decisions.push({id,fn,mode:sessions.some(s=>s.slots.some(x=>x.fn===fn))?'en-lugar':'añadir',min:Math.max(minimumMinutes(b),pick([5,10])),action:pick(['nuevo','ajustar','comprobar'])})
 }
 const {week}=buildWeek({sessions,days:weekdays.map(day=>({date:day,day,available:rnd()<.2?0:15+int(150)})),decisions})
 write(d,week,sessions,content)
 must(validBackup(d),'el diario sigue siendo válido',{n})
 const back=read(d,sessions)
 week.forEach((day,i)=>{
  if(!day.slots.length)return
  days++
  must(J(shape(back[i].slots))===J(shape(day.slots)),'lo que se lee es lo que se escribió',{n,day:day.day,escrito:shape(day.slots),leido:shape(back[i].slots)})
  must(back[i].total===day.total,'el tiempo del día coincide, con sus pausas',{n,day:day.day,a:back[i].total,b:day.total})
  must(!back[i].edited,'un día sin tocar no parece editado',{n,day:day.day})
 })
 // Las pantallas de hoy leen la semana y no proponen nada encima.
 const view=proposeWeek(d,d.weeklyPlans[0],{now})
 must(view.goals.every(g=>g.added===0),'el planificador actual no añade nada encima',{n,añade:view.goals.filter(g=>g.added).map(g=>[g.c,g.target,g.planned,g.added])})
 weeklySummary(d,d.weeklyPlans[0],[],{now})
 // Cambios a mano, como los hace la pantalla de Plan.
 const open=week.map((x,i)=>i).filter(i=>week[i].slots.length>1)
 if(!open.length)continue
 const i=pick(open),p=findPlan(d,d.agenda.find(o=>o.date===addDays(start,i)).pid).p,kind=pick(['minutos','quitar','orden','sustituir']),k=int(p.items.length);hands++
 const mine=decisions.find(x=>x.id===exerciseId(p.items[k]))
 if(kind==='minutos'){p.items[k].min=+p.items[k].min+3;p.items[k].revision++}
 if(kind==='quitar')p.items.splice(k,1)
 if(kind==='orden')p.items.reverse()
 const other=pick(library);if(kind==='sustituir')p.items[k]={...structuredClone(other),slotId:p.items[k].slotId,revision:2,min:p.items[k].min,group:p.items[k].group}
 const after=read(d,sessions)[i]
 if(kind==='sustituir')must(after.edited||after.decisions.some(x=>x.id===exerciseId(other))||J(shape(after.slots))===J(shape(back[i].slots)),'sustituir a mano se lee como una decisión de Juan',{n,kind})
 // Cambiar los minutos de lo decidido es cambiar la decisión, y así se lee.
 else if(kind==='minutos'&&mine)must(after.decisions.some(x=>x.id===mine.id&&x.min===+p.items[k].min),'los minutos nuevos de lo decidido se respetan',{n})
 else must(after.edited,'un cambio a mano se nota: '+kind,{n,day:week[i].day,antes:shape(back[i].slots),despues:shape(after.slots)})
}
// Empezar la sesión guarda las tres versiones del día: previsto, acordado y hecho.
{
 const {d,sessions}=diary(),{week}=buildWeek({sessions,days:weekdays.map(day=>({date:day,day,available:60}))});write(d,week,sessions,new Map())
 const o=d.agenda[0],{p}=findPlan(d,o.pid);p.items.forEach(b=>b.group=Math.min(b.group,p.groups.length-1))
 const s=begin(null,p,undefined,o);d.sessions.push(s)
 must(s.prescription?.length===s.items.length&&s.results.length===s.items.length,'al empezar quedan lo previsto, lo acordado y lo hecho')
}
console.log('semanas',WEEKS,'· días escritos y leídos',days,'· cambios a mano',hands)
console.log(fails.size?'FALLOS\n'+[...fails].map(([k,v])=>'  '+k+': '+v.n+' · '+J(v.detail).slice(0,700)).join('\n'):'La semana cabe en lo que Aire ya guarda: se escribe, se valida, se lee igual y se nota lo cambiado a mano.')
process.exitCode=fails.size?1:0
