// Diseño del entrenador (#178): la semana por huecos, escrita y leída con las funciones y los datos que Aire ya tiene.
// Trabaja sobre un diario en memoria. La aplicación no lo importa.
import {addDays,addScheduledPlan,findPlan} from '../../app/agenda.mjs'
import {total} from '../../app/blocks.mjs'
import {key} from '../../app/engine.mjs'
import {attachSlots,exerciseId} from '../../app/identity.mjs'
import {freshId} from '../../app/notes.mjs'
import {storeWeek,weekSettings} from '../../app/week.mjs'
import {fnOf,sessionsOf} from './datos.mjs'
import {pack} from './dia.mjs'
import {buildDay,shorts} from './semana.mjs'

const clone=structuredClone,J=JSON.stringify
// Qué rutinas guardadas forman «tu base», y en qué orden: un número en cada una (`turn`). Es el único dato que hoy no existe.
export const baseOf=d=>d.templates.filter(t=>t.turn).sort((a,b)=>a.turn-b.turn)
export const sessionsIn=d=>{const base=baseOf(d);return sessionsOf(base).map((s,n)=>({...s,title:base[n].title}))}
// Un fragmento con número es el corte de un bloque por tiempo, no otro pasaje.
const whole=b=>typeof b.fragment==='number'?{...b,fragment:undefined}:b
export const condition=(b,r={})=>key(whole(b),r)+'@'+(r.bpm||b.bpm||'')
// Qué se ha cambiado de un ejercicio de tu rutina. Los minutos y el sitio no cuentan: los pone el día.
const daily=new Set(['min','group','slotId','revision']),place=b=>Object.fromEntries(Object.entries(whole(b)).filter(([k])=>!daily.has(k)))
export const changes=(was,b)=>{const x=place(was),y=place(b);return [...new Set([...Object.keys(x),...Object.keys(y)])].filter(k=>J(x[k]??'')!==J(y[k]??'')).sort().map(k=>[k,x[k]??null,y[k]??null])}
// Menos tempo, menos repeticiones, nota más corta o más descanso: se afloja.
const eases={bpm:-1,attempt:-1,play:-1,rest:1},easier=diff=>diff.length>0&&diff.every(([k,from,to])=>eases[k]&&+from>0&&+to>0&&Math.sign(+to-+from)===eases[k])
// Lo que se compara al leer: ejercicio y minutos. Dos fragmentos del mismo estudio en la misma sesión son intercambiables.
export const shape=slots=>slots.map(s=>[s.key.split(' ⇒ ').at(-1).replace(/^\d+·/,''),s.min])

// Escribir: cada día es una copia fechada de su rutina, con los minutos de ese día y lo decidido en su sitio.
// `content`: por decisión, el ejercicio que entra (`item`), lo que cambia del que hay (`patch`) o el registro que se vuelve a comprobar (`check`).
export function writeWeek(d,{week,sessions,content,start}){
 const base=baseOf(d),pids=[]
 week.forEach((day,i)=>{
  if(!day.slots.length)return
  const t=base.find(t=>t.title===day.session),session=sessions.find(s=>s.title===day.session),{p}=addScheduledPlan(d,t,null,t.title,addDays(start,i))
  const own=day.slots.filter(s=>!day.added.includes(s.key)),groups=(day.how==='mantener'?[...new Set(own.map(s=>s.group))].map(g=>({from:[g]})):pack(own,session).groups).concat(day.added.map(k=>({from:['+'+k]})))
  p.items=day.slots.map(s=>{
   const c=s.decided?content.get(s.decided):null,b=c?.item?{...clone(c.item),slotId:freshId(),revision:1}:{...p.items[s.pos],...clone(c?.patch??{})}
   if(c?.check)c.check.recheck=addDays(start,i)
   return {...b,min:s.min,group:groups.findIndex(g=>g.from.includes(s.group))}
  })
  p.groups=groups.map(()=>({title:'',pause:session.pause}));attachSlots(p);pids.push(p.id)
 })
 // La fila semanal de hoy se rellena con lo que sale de los huecos: las pantallas anteriores la siguen entendiendo.
 const w=weekSettings(d,start),items=pids.flatMap(id=>findPlan(d,id).p.items)
 storeWeek(d,{...w,budgets:week.map(d=>d.T),targets:w.targets.map((_,c)=>items.filter(b=>b.c===c).reduce((n,b)=>n+ +b.min,0)),exercises:w.exercises.map((x,c)=>{const b=items.find(b=>b.c===c);return b?exerciseId(b):x}),...(w.tempi?{tempi:w.tempi.map(()=>null)}:{}),...(w.settings?{settings:w.settings.map(()=>null)}:{})})
}

// El momento no se guarda: se lee comparando lo previsto con tu base y con lo que habías logrado antes de esa semana.
// `came(b)`: esa condición ya había salido. En la aplicación lo dice el estado (§4).
export function readMoment(d,{b,was,date,start}){
 const past=d.sessions.filter(s=>s.done&&s.date<start).flatMap(s=>s.items.map((x,j)=>({x,r:s.results[j]}))),yes=p=>p.r.aimMet==='yes'||(p.r.sets||[]).some(z=>z.outcome==='yes'&&z.purpose!=='explore')
 const came=b=>past.some(p=>yes(p)&&condition(p.x,p.r)===condition(b))
 if(past.some(p=>p.r.recheck===date&&condition(p.x,p.r)===condition(b)))return 'afianzar'
 if(!was||exerciseId(was)!==exerciseId(b))return past.some(p=>yes(p)&&exerciseId(p.x)===exerciseId(b))?'recuperar':'renovar'
 const diff=changes(was,b)
 if(!diff.length)return 'sostener'
 return diff.some(([k])=>k==='aim')||easier(diff)||came(b)||!came(was)?'resolver':'avanzar'
}

// Leer: se alinean los ejercicios del día con los de su rutina, en orden. Lo que no está en ella, o está de otra forma, es lo decidido.
function align(a,b){
 const score=(x,y)=>exerciseId(x)===exerciseId(y)?100+(changes(x,y).length?0:2)+(+x.min===+y.min?1:0):-1,m=Array.from({length:a.length+1},()=>Array(b.length+1).fill(0))
 for(let i=a.length-1;i>=0;i--)for(let j=b.length-1;j>=0;j--)m[i][j]=Math.max(m[i+1][j],m[i][j+1],score(a[i],b[j])>0?score(a[i],b[j])+m[i+1][j+1]:0)
 const pairs=new Map();let i=0,j=0
 while(i<a.length&&j<b.length){const s=score(a[i],b[j]);if(s>0&&m[i][j]===s+m[i+1][j+1])pairs.set(i++,j++);else if(m[i][j]===m[i+1][j])i++;else j++}
 return pairs
}
export function readWeek(d,start){
 const sessions=sessionsIn(d),own=shorts(sessions),budgets=d.weeklyPlans.find(w=>w.start===start)?.budgets??[],found=new Map()
 const days=budgets.map((T,i)=>{
  const date=addDays(start,i),o=d.agenda.find(o=>o.date===date&&o.state==='scheduled')
  if(!o)return {date,T,slots:[],decisions:[],edited:false}
  const {p}=findPlan(d,o.pid),t=d.templates.find(t=>t.id===p.routineId),session=sessions.find(s=>s.title===t.title),pairs=align(p.items,t.items),taken=new Set(pairs.values()),mine=new Map()
  const slots=p.items.map((b,k)=>{
   const fn=fnOf(b),paired=pairs.get(k),j=paired??session.slots.findIndex((s,j)=>s.fn===fn&&!taken.has(j)),slot=session.slots[j],was=j>=0?t.items[j]:null
   if(j>=0)taken.add(j)
   const moment=readMoment(d,{b,was,date,start}),same=paired!==undefined
   // Una comprobación es una sola vez al día: la primera.
   if(same&&(moment==='sostener'||moment==='afianzar'&&[...mine.values()].some(x=>x.target===slot.ex)))return {key:slot.key,min:+b.min}
   const id=same?J([slot.ex,moment==='afianzar'?'comprobar':changes(was,b).map(([k,,to])=>[k,to])]):exerciseId(b)
   if(!mine.has(id))mine.set(id,{id,fn,moment,item:b,was,...(slot?{target:slot.ex,mode:'en-lugar'}:{mode:'añadir'}),...(same?{}:{min:+b.min})})
   return {key:slot?slot.key+' ⇒ '+id:id,min:+b.min,decided:id}
  })
  // Para recomponer el día basta saber si lo decidido llega a todos los huecos de ese ejercicio o a uno.
  const left=x=>slots.some((s,k)=>!s.decided&&pairs.has(k)&&session.slots[pairs.get(k)].ex===x.target)
  const decisions=[...mine.values()].map(x=>({...x,action:x.moment==='afianzar'?'comprobar':x.mode==='añadir'?'complemento':left(x)?'siguiente-contenido':'buscar-alternativa'}))
  for(const x of decisions){const f=found.get(x.id)??found.set(x.id,{...x,dates:[]}).get(x.id);f.dates.push(date);if(x.min)f.min=Math.max(f.min,x.min)}
  // «Editado a mano» no se guarda: es que lo escrito no coincide con lo que Aire pondría con ese tiempo y ese contenido.
  const expected=buildDay(session,{date,available:T},decisions,own)
  return {date,T,pid:p.id,session:t.title,total:total(p),slots,decisions,edited:J(shape(expected.slots))!==J(shape(slots))}
 })
 return {days,decisions:[...found.values()]}
}
// Lo que ha salido pasa a la rutina, solo si Juan lo dice. En la aplicación, `saveManagedRoutine`, que ya actualiza las sesiones futuras sin tocar.
export function toRoutine(d,x,placed=[]){
 for(const t of baseOf(d)){
  let done=false
  t.items=t.items.map(b=>{if(x.mode!=='en-lugar'||exerciseId(b)!==x.target||!x.all&&done)return b;done=true;return {...clone(place(x.item)),min:x.min??b.min,group:b.group,slotId:b.slotId,revision:b.revision+1}})
  if(x.mode==='añadir'&&placed.includes(t.title)){t.groups.push({title:'',pause:t.groups.at(-1).pause});t.items.push({...clone(x.item),min:x.min,group:t.groups.length-1,slotId:freshId(),revision:1})}
 }
}
