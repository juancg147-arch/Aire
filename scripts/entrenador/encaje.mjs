// Diseño del entrenador (#178): la semana por huecos, escrita y leída con las funciones y los datos que Aire ya tiene.
// Trabaja sobre un diario en memoria. La aplicación no lo importa.
import {addDays,addScheduledPlan,findPlan} from '../../app/agenda.mjs'
import {total} from '../../app/blocks.mjs'
import {key} from '../../app/engine.mjs'
import {historyKey} from '../../app/evolution.mjs'
import {attachSlots,exerciseId,isLong} from '../../app/identity.mjs'
import {cleanNote,freshId,noteRoute} from '../../app/notes.mjs'
import {minimumMinutes,storeWeek,weekSettings} from '../../app/week.mjs'
import {fnOf,sessionsOf} from './datos.mjs'
import {estado,fold} from './estado.mjs'
import {pack} from './dia.mjs'
import {buildDay,shorts} from './semana.mjs'

const clone=structuredClone,J=JSON.stringify
// Dos datos opcionales que hoy no existen. En cada rutina guardada, su turno en «tu base» (`turn`). En cada ejercicio previsto que viene
// de una decisión, la revisión en que Juan la aceptó (`accepted`): lo que no lleva esa marca es de ese día y no sigue la semana siguiente.
export const baseOf=d=>d.templates.filter(t=>t.turn).sort((a,b)=>a.turn-b.turn)
export const sessionsIn=d=>{const base=baseOf(d);return sessionsOf(base).map((s,n)=>({...s,title:base[n].title}))}
// Un fragmento con número es el corte de un bloque por tiempo, no otro pasaje.
const whole=b=>typeof b.fragment==='number'?{...b,fragment:undefined}:b
export const condition=(b,r={})=>key(whole(b),r)+'@'+(r.bpm||b.bpm||'')
// Qué se ha cambiado de un ejercicio de tu rutina. Los minutos y el sitio no cuentan: los pone el día.
const daily=new Set(['min','group','slotId','revision','accepted']),place=b=>Object.fromEntries(Object.entries(whole(b)).filter(([k])=>!daily.has(k)))
export const changes=(was,b)=>{const x=place(was),y=place(b);return [...new Set([...Object.keys(x),...Object.keys(y)])].filter(k=>J(fold(x[k]??''))!==J(fold(y[k]??''))).sort().map(k=>[k,x[k]??null,y[k]??null])}
// Un día corto lleva menos notas largas: las que caben, con sus segundos y su descanso enteros.
export function piece(b,min){
 if(!isLong(b)||minimumMinutes(b)<=min)return b
 const all=noteRoute(b).map(cleanNote);let s=0;const fits=all.filter(n=>(s+=n.on+n.off)<=min*60)
 return fits.length?{...b,noteRoute:fits}:b
}
// Lo que se compara al leer: ejercicio y minutos. Dos fragmentos del mismo estudio en la misma sesión son intercambiables.
export const shape=slots=>slots.map(s=>[s.key.split(' ⇒ ').at(-1).replace(/^\d+·/,''),s.min])

// Escribir: cada día es una copia fechada de su rutina, con los minutos de ese día y lo decidido en su sitio.
// Cada decisión lleva lo que cambia del ejercicio que hay (`patch`) o el que entra (`item`); al comprobar, qué registro (`check`); y `since`, si ya venía de otra revisión.
export function writeWeek(d,{week,sessions,decisions=[],start}){
 const base=baseOf(d),pids=[],by=new Map(decisions.map(t=>[t.id,t]))
 week.forEach((day,i)=>{
  if(!day.slots.length)return
  const t=base.find(t=>t.title===day.session),session=sessions.find(s=>s.title===day.session),{p}=addScheduledPlan(d,t,null,t.title,addDays(start,i))
  const own=day.slots.filter(s=>!day.added.includes(s.key)),put=(b,patch={})=>{for(const [k,v] of Object.entries(clone(patch)))if(v==null)delete b[k];else b[k]=v;return b},groups=(day.how==='mantener'?[...new Set(own.map(s=>s.group))].map(g=>({from:[g]})):pack(own,session).groups).concat(day.added.map(k=>({from:['+'+k]})))
  p.items=day.slots.map(s=>{
   const x=by.get(s.decided),b=!x?piece(p.items[s.pos],s.min):x.item&&!x.patch?{...clone(x.item),slotId:freshId(),revision:1}:put({...p.items[s.pos]},x.patch)
   // «Comprobar si se mantiene el día»: el campo que Juan ya tiene en cada registro.
   if(x?.check)d.sessions.find(s=>historyKey(d,s)===x.check.sessionId).results[x.check.index].recheck=addDays(start,i)
   return {...b,...(x?{accepted:x.since??start}:{}),min:s.min,group:groups.findIndex(g=>g.from.includes(s.group))}
  })
  p.groups=groups.map(()=>({title:'',pause:session.pause}));attachSlots(p);pids.push(p.id)
 })
 // La fila semanal de hoy se rellena con lo que sale de los huecos: las pantallas anteriores la siguen entendiendo.
 const w=weekSettings(d,start),items=pids.flatMap(id=>findPlan(d,id).p.items)
 storeWeek(d,{...w,budgets:week.map(d=>d.T),targets:w.targets.map((_,c)=>items.filter(b=>b.c===c).reduce((n,b)=>n+ +b.min,0)),exercises:w.exercises.map((x,c)=>{const b=items.find(b=>b.c===c);return b?exerciseId(b):x}),...(w.tempi?{tempi:w.tempi.map(()=>null)}:{}),...(w.settings?{settings:w.settings.map(()=>null)}:{})})
}

// El momento no se guarda: se lee comparando lo aceptado con lo que pone tu rutina y con lo que había salido cuando Juan lo aceptó (`start`), no después:
// un estudio nuevo que sale a la segunda semana sigue siendo nuevo hasta que pasa a la rutina.
export function readMoment(d,{b,was,date,start}){
 const now=addDays(start,-1),moved=was&&exerciseId(was)===exerciseId(b)&&changes(was,b).length>0
 // Una fecha para comprobar no cambia nada del ejercicio. Si cambia algo, es otra cosa, aunque coincida el día.
 if(!moved&&d.sessions.some(s=>s.done&&s.date<=now&&s.items.some((x,j)=>s.results[j].recheck===date&&condition(x,s.results[j])===condition(b))))return 'afianzar'
 const e=estado(d,{planned:b,routine:was},{now}),came=e.conditions.some(c=>c.days.some(x=>x.value==='si')),change=e.routine
 if(!was||change.kind==='ejercicio')return came?'recuperar':'renovar'
 if(!moved)return 'sostener'
 // Con otro objetivo o recordatorio, o aflojando, se resuelve. Más, se avanza. Si solo es distinto, depende de si lo de siempre salía.
 return change.kind==='enfoque'||change.way==='menos'?'resolver':change.way==='mas'||change.last?.value==='si'?'avanzar':'resolver'
}

// Leer: se alinean los ejercicios del día con los de su rutina, en orden. Lo marcado es lo decidido; lo demás que no coincide lo cambió Juan ese día.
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
  if(!o)return {date,T,slots:[],decisions:[],due:new Set(),edited:false}
  const {p}=findPlan(d,o.pid),t=d.templates.find(t=>t.id===p.routineId),session=sessions.find(s=>s.title===t.title),pairs=align(p.items,t.items),taken=new Set(pairs.values()),mine=new Map();let hand=false
  const slots=p.items.map((b,k)=>{
   const fn=fnOf(b),paired=pairs.get(k),free=session.slots.map((s,j)=>j).filter(j=>session.slots[j].fn===fn&&!taken.has(j)),j=paired??free[0]??-1,slot=session.slots[j],was=j>=0?t.items[j]:null,same=paired!==undefined
   if(j>=0)taken.add(j)
   const moment=b.accepted?readMoment(d,{b,was,date,start:b.accepted}):null
   // Marcado, pero ya igual que la rutina: se cerró solo. Una comprobación es una sola vez al día: la primera.
   if(!moment||same&&(moment==='sostener'||moment==='afianzar'&&[...mine.values()].some(x=>x.target===slot.ex))){hand||=!b.accepted&&(!same||changes(piece(was,+b.min),b).length>0);return {key:slot?slot.key:exerciseId(b),min:+b.min}}
   const id=J([b.accepted,same?slot.ex:exerciseId(b),moment==='afianzar'&&date]) // cada comprobación es de su día
   if(!mine.has(id))mine.set(id,{id,fn,moment,since:b.accepted,item:b,was,sure:same||free.length===1,...(slot?{target:slot.ex,mode:'en-lugar'}:{mode:'añadir'}),...(same?{patch:Object.fromEntries(changes(was,b).map(([k,,to])=>[k,to]))}:{min:+b.min})})
   return {key:slot?slot.key+' ⇒ '+id:id,min:+b.min,decided:id}
  })
  // ¿Llega a todos los huecos que tenía ese ejercicio, o a uno?
  const plain=x=>slots.some((s,k)=>!s.decided&&pairs.has(k)&&session.slots[pairs.get(k)].ex===x.target)
  const decisions=[...mine.values()].map(x=>({...x,all:x.mode==='en-lugar'&&x.moment!=='afianzar'&&!plain(x)}))
  // Lo último que tocó Juan de una decisión es lo que vale; a quién sustituye, lo que dice el día más claro.
  for(const x of decisions){const f=found.get(x.id);found.set(x.id,f?{...x,...(!x.sure&&f.target?{target:f.target,was:f.was,sure:f.sure}:{}),all:f.all&&x.all,min:Math.max(f.min??0,x.min??0)||undefined,dates:[...f.dates,date]}:{...x,dates:[date]})}
  // «Editado a mano» no se guarda: es que lo escrito no coincide con lo que Aire pondría con ese tiempo y ese contenido.
  const expected=buildDay(session,{date,available:T},decisions,own)
  return {date,T,pid:p.id,session:t.title,how:expected.how,free:expected.free,total:total(p),slots,decisions,due:new Set(p.items.map(exerciseId)),edited:hand||J(shape(expected.slots))!==J(shape(slots))}
 })
 // En todos los días en que tocaba, o en algunos: así sigue la semana siguiente si Juan no dice otra cosa.
 const every=x=>x.mode==='en-lugar'&&!days.some(w=>w.slots.length&&!x.dates.includes(w.date)&&sessions.find(s=>s.title===w.session).slots.some(s=>s.ex===x.target&&w.slots.some(y=>y.key===s.key)))
 return {start,days,decisions:[...found.values()].map(x=>({...x,sure:undefined,times:x.moment!=='afianzar'&&every(x)?Infinity:x.dates.length}))}
}
// Lo que ha salido pasa a la rutina, solo si Juan lo dice. En la aplicación, `saveManagedRoutine`, que ya actualiza las sesiones futuras sin tocar.
// Un cambio del mismo ejercicio cambia solo esos campos, en todos sus huecos. Lo añadido va a las sesiones donde estuvo (`placed`).
export function toRoutine(d,x,placed=[]){
 const patch=x.was&&exerciseId(x.was)===exerciseId(x.item)?changes(x.was,x.item):null
 for(const t of baseOf(d)){
  let done=false
  t.items=t.items.map(b=>{
   if(x.mode!=='en-lugar'||exerciseId(b)!==x.target||!patch&&!x.all&&done)return b
   done=true;const own={min:x.min??b.min,group:b.group,slotId:b.slotId,revision:b.revision+1}
   if(!patch)return {...clone(place(x.item)),...own}
   const next={...b,...own};for(const [k,,to] of patch)if(to==null)delete next[k];else next[k]=clone(to)
   return {...next,min:Math.max(+next.min,minimumMinutes(next))}
  })
  if(x.mode==='añadir'&&placed.includes(t.title)){t.groups.push({title:'',pause:t.groups.at(-1).pause});t.items.push({...clone(x.item),min:x.min,group:t.groups.length-1,slotId:freshId(),revision:1})}
 }
}
