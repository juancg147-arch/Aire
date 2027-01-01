// Diseño del entrenador (#178), partes D y E: la semana. Prototipo aislado con datos ficticios.
// La semana es una función pura de la base, el tiempo, lo decidido y lo editado a mano: recalcular sin cambios no cambia nada.
import {dayOptions,functionsOf,pack} from './dia.mjs'

// Una sesión es versión corta de otra si no añade ninguna función ni dedica más a ninguna. Sin etiquetas ni umbral.
const dose=s=>s.slots.reduce((m,x)=>m.set(x.fn,(m.get(x.fn)??0)+x.min),new Map())
export function shortOf(a,b){
 if(a===b)return false
 const x=dose(a),y=dose(b)
 return [...x].every(([f,n])=>n<=(y.get(f)??0))&&[...y].some(([f,n])=>(x.get(f)??0)<n)
}
export const rotation=sessions=>sessions.filter(a=>!sessions.some(b=>shortOf(a,b)))
export const shorts=sessions=>sessions.filter(a=>sessions.some(b=>shortOf(a,b)))
// El tiempo declarado ya incluye los descansos. Un ensayo o una clase dentro de ese tramo se resta una sola vez.
const time=d=>Math.max(0,d.available-(d.inside??0))

// Cada día lleva la sesión que llevó ese día la semana pasada (F1.2). Un día nuevo toma la que falta; si no falta ninguna, la siguiente.
// Si así una sesión de la rutina iba a faltar dos semanas seguidas, la rueda sigue por donde iba.
export function sessionsFor(days,main,last=[]){
 const open=days.filter(d=>time(d)>0),n=main.length,at=t=>main.findIndex(s=>s.title===t),was=last.map(x=>at(x.session)).filter(i=>i>=0),out=new Map()
 for(const d of open){const i=at(last.find(x=>x.day===d.day)?.session);if(i>=0)out.set(d.date,i)}
 const missing=()=>main.map((_,i)=>i).filter(i=>![...out.values()].includes(i))
 open.forEach((d,k)=>{if(!out.has(d.date))out.set(d.date,missing()[0]??((k?out.get(open[k-1].date):-1)+1)%n)})
 if(was.length&&missing().some(i=>!was.includes(i)))open.forEach((d,k)=>out.set(d.date,(was.at(-1)+1+k)%n))
 return new Map([...out].map(([date,i])=>[date,main[i]]))
}

// Una decisión aceptada es contenido para una función: ocupa su hueco, con su mismo papel («en-lugar»), o se añade donde sobra tiempo («añadir»).
// En un día en que no cabe la sesión entera, lo añadido espera.
// Se aplican siempre en el mismo orden: da igual en cuál las acepte Juan.
const canonical=xs=>[...xs].sort((a,b)=>(a.mode==='en-lugar'?0:1)-(b.mode==='en-lugar'?0:1)||(a.by==='profesor'?0:1)-(b.by==='profesor'?0:1)||a.id.localeCompare(b.id))
const closed=(d,session,T,extra={})=>({...d,T,session:session?.title??null,how:null,slots:[],total:0,free:T,base:[],functions:[],out:[],less:[],added:[],lost:[],complete:true,...extra})

// Un día: su sesión, las decisiones que tiene asignadas y su tiempo. Nada más puede cambiarlo.
export function buildDay(session,d,decisions=[],own=[]){
 const T=time(d),mine=canonical(decisions)
 if(!session||T===0)return closed(d,session,T,{lost:mine.map(t=>t.id)})
 const s={...session,slots:session.slots.map(x=>({...x}))},taken=new Set()
 for(const t of mine)if(t.mode==='en-lugar'&&!taken.has(t.fn)){ // un cambio por función y día
  const x=s.slots.find(x=>x.fn===t.fn)
  if(x){taken.add(t.fn);Object.assign(x,{key:x.key+' ⇒ '+t.id,decided:t.id,...(t.min?{min:t.min,used:t.used??[t.min]}:{})})}
 }
 s.total=s.slots.some((x,i)=>x.min!==session.slots[i].min)?pack(s.slots,s).total:session.total
 const {options,recommended,complete}=dayOptions(s,T,own),o=options.find(x=>x.id===recommended)
 // Menos tiempo que el ejercicio más corto: no se planifica nada, y se dice.
 if(!o)return closed(d,session,T,{how:'no-cabe',complete:false,lost:mine.map(t=>t.id)})
 const slots=o.slots.slice(),added=[];let used=o.total
 if(o.id==='mantener')for(const t of mine)if(t.mode==='añadir'&&used+session.pause+t.min<=T){
  slots.push({key:t.id,fn:t.fn,role:'complemento',min:t.min,pos:1000+added.length,group:'+'+t.id,decided:t.id})
  added.push(t.id);used+=session.pause+t.min
 }
 const kept=new Set(slots.map(x=>x.decided).filter(Boolean))
 return {...d,T,session:session.title,how:o.id,slots,total:used,free:T-used,base:functionsOf(slots,true),functions:functionsOf(slots),
  out:o.out,less:o.less,added,lost:mine.map(t=>t.id).filter(id=>!kept.has(id)),complete}
}

// En cuántos días se propone. Es reparto, no dosis: los minutos son los del hueco o los que Juan ya usa, y los días se cambian con un toque.
const span=t=>t.by==='profesor'||t.action==='ajustar'?Infinity:t.action==='comprobar'||t.action==='recuperar'?1:2
// Primero, no juntar dos novedades el mismo día; después, no en días seguidos; después, donde sobra más tiempo; a igualdad, antes.
// Lo ya aceptado (`dates`) se queda en sus días.
export function assign(base,decisions,pause){
 const days=base.filter(d=>d.slots.length).map((d,i)=>({date:d.date,i,free:d.free,fresh:0,taken:new Set(),d})),out=new Map()
 for(const t of canonical(decisions)){
  const all=!t.dates&&(t.times??span(t))===Infinity,want=t.dates?.length??Math.min(t.times??span(t),days.length),chosen=[]
  const can=x=>(!t.dates||t.dates.includes(x.date))&&(t.mode==='en-lugar'?x.d.functions.includes(t.fn)&&!x.taken.has(t.fn):x.d.how==='mantener'&&x.free>=pause+t.min)
  const near=x=>Number(chosen.some(y=>Math.abs(y.i-x.i)===1))
  while(chosen.length<want){
   const x=days.filter(x=>!chosen.includes(x)&&can(x)).sort((a,b)=>(all?0:a.fresh-b.fresh)||near(a)-near(b)||b.free-a.free||a.i-b.i)[0]
   if(!x)break
   chosen.push(x);if(t.mode==='en-lugar')x.taken.add(t.fn);else x.free-=pause+t.min;if(!all)x.fresh++
  }
  out.set(t.id,chosen.sort((a,b)=>a.i-b.i).map(x=>x.date))
 }
 return out
}
const on=(decisions,plan,date)=>decisions.filter(t=>plan.get(t.id)?.includes(date))

// `last`: la semana anterior. `edits`: días que Juan ha rehecho a mano; no se tocan.
export function buildWeek({sessions,days,last=[],decisions=[],edits={}}){
 const main=rotation(sessions),own=shorts(sessions),session=sessionsFor(days,main,last)
 const plain=days.map(d=>buildDay(session.get(d.date),d,[],own)),plan=assign(plain.filter(d=>!edits[d.date]),decisions,main[0].pause)
 return {plan,week:days.map((d,i)=>edits[d.date]?{...plain[i],...edits[d.date],free:time(d)-edits[d.date].total,edited:true}:buildDay(session.get(d.date),d,on(decisions,plan,d.date),own))}
}
// Cambiar la disponibilidad recalcula solo los días tocados, con lo que ya tenían decidido. Lo hecho no se toca; lo editado no se pisa
// y avisa si no cabe. Lo decidido que se queda fuera sale en `lost`: Juan elige si pasa a otro día.
export function changeAvailability({week,plan},{sessions,decisions=[]},patch){
 const own=shorts(sessions),main=rotation(sessions),open=week.map(d=>({...d,...(d.date in patch?{available:patch[d.date]}:{})}))
 const fresh=sessionsFor(open,main,week.filter(d=>d.session).map(d=>({day:d.day,session:d.session})))
 return {plan,week:week.map((d,i)=>{
  if(!(d.date in patch)||d.done)return d
  const T=time(open[i])
  if(d.edited){const next={...open[i],T,free:T-d.total};delete next.notice;return d.total>T?{...next,notice:'Tu edición pasa '+(d.total-T)+' min del tiempo nuevo.'}:next}
  return buildDay(sessions.find(s=>s.title===d.session)??fresh.get(d.date),{date:d.date,day:d.day,available:patch[d.date],inside:d.inside},on(decisions,plan,d.date),own)
 })}
}
// La otra opción de F1.4, solo si Juan la pide: rehacer lo que queda. Lo hecho y lo editado a mano se quedan; lo decidido puede cambiar de día.
export function rebuildRest({week},{sessions,last=[],decisions=[]},patch={}){
 const fixed=week.filter(d=>d.done||d.edited),placed=id=>fixed.flatMap(d=>d.slots).filter(s=>s.decided===id).length,want=t=>t.dates?.length??span(t)
 const rest=decisions.map(t=>({...t,left:want(t)-placed(t.id)})).filter(t=>t.left>0).map(t=>({...t,dates:undefined,times:t.left}))
 const days=week.map(d=>({date:d.date,day:d.day,available:!d.done&&d.date in patch?patch[d.date]:d.available,inside:d.inside}))
 const next=buildWeek({sessions,days,last,decisions:rest,edits:Object.fromEntries(fixed.map(d=>[d.date,d]))})
 return {...next,week:next.week.map((d,i)=>week[i].done?week[i]:d)}
}
// Semana corta: ningún día cabe la sesión entera y la semana anterior sí cabía. Lo nuevo espera, sin deuda, salvo que Juan diga otra cosa.
// Si se repite, ya no es una excepción: se pregunta si es su nuevo ritmo.
const tight=week=>week.some(d=>d.slots.length)&&week.every(d=>!d.slots.length||d.how!=='mantener')
export const shortWeek=(week,before)=>!!before&&tight(week)&&!tight(before)

// Varias semanas: por función, cuántos días aparece y qué decisión cambia algo. La rotación normal de la rutina no es una novedad.
export function matrix(weeks){
 return [...new Set(weeks.flatMap(w=>w.flatMap(d=>d.functions)))].map(fn=>{
  const seen=new Set();let present=true,ever=false
  return {fn,cells:weeks.map((w,i)=>{
   const days=w.filter(d=>d.functions.includes(fn)),now=[...new Set(days.flatMap(d=>d.slots.filter(s=>s.fn===fn&&s.decided).map(s=>s.decided)))]
   if(!days.length){present=false;return {days:0,state:'no está'}}
   const fresh=now.filter(x=>!seen.has(x)),back=!present&&i>0?(ever?'vuelve':'nuevo'):null
   const state=[back,fresh.length?'cambia: '+fresh.join(', '):now.length?'sigue: '+now.join(', '):back?null:'como siempre'].filter(Boolean).join(' · ')
   present=ever=true;for(const x of now)seen.add(x)
   return {days:days.length,state}
  })}
 })
}
// El mismo eje cambia a la vez en varias funciones: se dice, no se impide.
export const coincidences=decisions=>[...new Set(decisions.map(t=>t.axis).filter(Boolean))].map(axis=>({axis,fns:[...new Set(decisions.filter(t=>t.axis===axis).map(t=>t.fn))]})).filter(x=>x.fns.length>1)
