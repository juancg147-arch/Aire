// Diseño del entrenador (#178), partes D y E: la semana. Prototipo aislado con datos ficticios.
// La semana es una función pura de la base, el tiempo, lo decidido y lo editado a mano: recalcular sin cambios no cambia nada.
import {dayOptions,functionsOf} from './dia.mjs'
import {effectOf} from './efectos.mjs'
import {exerciseId} from '../../app/identity.mjs'
import {minimumMinutes} from '../../app/week.mjs'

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
export const time=d=>Math.max(0,d.available-(d.inside??0))

// Cada día lleva la sesión que llevó ese día la semana pasada (F1.2). Un día nuevo toma la que falta; si no falta ninguna, la siguiente.
// Si así una sesión de la rutina iba a faltar dos semanas seguidas, la rueda sigue por donde iba.
// `waits`: cuántas semanas lleva cada sesión sin caber entera.
export function sessionsFor(days,main,last=[],waits=new Map()){
 const open=days.filter(d=>time(d)>0),n=main.length,at=t=>main.findIndex(s=>s.title===t),was=last.map(x=>at(x.session)).filter(i=>i>=0),out=new Map()
 for(const d of open){const i=at(last.find(x=>x.day===d.day)?.session);if(i>=0)out.set(d.date,i)}
 const missing=()=>main.map((_,i)=>i).filter(i=>![...out.values()].includes(i))
 open.forEach((d,k)=>{if(!out.has(d.date))out.set(d.date,missing()[0]??((k?out.get(open[k-1].date):-1)+1)%n)})
 if(was.length&&missing().some(i=>!was.includes(i)))open.forEach((d,k)=>out.set(d.date,(was.at(-1)+1+k)%n))
 // A la que más lleva sin caber entera le toca un día en que quepa (o el más largo, si no cabe en ninguno), cambiándose con una que lleva menos. No se estudia más: se turnan.
 const longest=Math.max(...open.map(time)),late=i=>waits.get(main[i].title)??0,fits=(i,d)=>time(d)>=Math.min(main[i].total,longest),where=i=>open.findIndex(d=>out.get(d.date)===i)
 for(const i of main.map((_,i)=>i).filter(i=>late(i)&&where(i)>=0).sort((a,b)=>late(b)-late(a)||where(a)-where(b))){
  const here=open[where(i)];if(fits(i,here))continue
  const there=open.filter(d=>fits(i,d)&&late(out.get(d.date))<late(i)).sort((a,b)=>late(out.get(a.date))-late(out.get(b.date))||Math.abs(open.indexOf(a)-open.indexOf(here))-Math.abs(open.indexOf(b)-open.indexOf(here)))[0]
  if(there){out.set(here.date,out.get(there.date));out.set(there.date,i)}
 }
 return new Map([...out].map(([date,i])=>[date,main[i]]))
}

// Una decisión aceptada es contenido para una función: ocupa su hueco, con su mismo papel («en-lugar»), o se añade donde sobra tiempo («añadir»).
// En un día en que no cabe la sesión entera, lo añadido espera.
// Se aplican siempre en el mismo orden: da igual en cuál las acepte Juan.
// El orden sale de lo que se guarda (función, a quién sustituye, qué entra), no del nombre de la decisión: al leer la semana tiene que salir el mismo.
const stored=t=>[t.fn,t.target??'',t.item?exerciseId(t.item):''].join('|')
const canonical=xs=>[...xs].sort((a,b)=>(a.mode==='en-lugar'?0:1)-(b.mode==='en-lugar'?0:1)||(a.by==='profesor'?0:1)-(b.by==='profesor'?0:1)||stored(a).localeCompare(stored(b))||a.id.localeCompare(b.id))
const closed=(d,session,T,extra={})=>({...d,T,session:session?.title??null,how:null,slots:[],total:0,free:T,base:[],functions:[],out:[],less:[],added:[],lost:[],complete:true,...extra})

// Con `target`, la decisión es de ese ejercicio; sin él, ocupa el primer hueco de su función.
// Cambiar cómo se toca un ejercicio vale para todos sus huecos del día; comprobarlo o probar otro en su lugar, para uno (`efectos.mjs`).
export const aims=(t,x)=>t.target?x.ex===t.target:x.fn===t.fn
// Un día: dos cambios no van a la vez en el mismo hueco, y cada función lleva una sola novedad. Aliviar varias cosas de una función sí se puede.
export const novel=t=>['avanzar','renovar'].includes(effectOf(t).moment)&&effectOf(t).days!==Infinity
export const clash=(a,b)=>a.fn===b.fn&&(!a.target||!b.target||a.target===b.target||novel(a)&&novel(b))
// Una semana: solo chocan dos novedades de la misma función, o dos cambios del mismo ejercicio para todos los días. Lo que va en días sueltos coge los suyos y lo demás, el resto.
export const rival=(a,b)=>clash(a,b)&&(novel(a)&&novel(b)||everyDay(a)&&everyDay(b))
// Una nota de 18 s en vez de 16 pide más minutos: se cuentan. Lo que se está probando no se acorta: si no cabe entero, ese día espera.
const longer=(x,t)=>{const need=x.b&&!t.min?minimumMinutes({...x.b,...t.patch}):0;return need?{min:Math.max(x.min,need),used:(x.used??[x.min]).map(u=>Math.max(u,need)),floor:Math.max(x.floor??1,need)}:{}}
const withDecisions=(session,xs)=>{
 const s={...session,usual:session.slots,slots:session.slots.map(x=>({...x}))},work=xs=>xs.reduce((n,x)=>n+x.min,0)
 for(const t of xs){const mine=s.slots.filter(x=>!x.decided&&aims(t,x));for(const x of t.target&&effectOf(t).all?mine:mine.slice(0,1))Object.assign(x,{key:x.key+' ⇒ '+t.id,decided:t.id,...longer(x,t),...(t.min?{min:t.min,used:t.used??[t.min]}:{})})}
 s.total=session.total+work(s.slots)-work(session.slots) // con su tiempo, sus descansos no se tocan
 return s
}
// Un día: su sesión, las decisiones que tiene asignadas y su tiempo. Nada más puede cambiarlo.
export function buildDay(session,d,decisions=[],own=[]){
 const T=time(d),mine=canonical(decisions)
 if(!session||T===0)return closed(d,session,T,{lost:mine.map(t=>t.id)})
 // Cada decisión ocupa su hueco solo si cabe y no deja fuera una función de la base que cabía con lo de siempre. Si no, ese día espera.
 const pick=xs=>{const s=withDecisions(session,xs),r=dayOptions(s,T,own);return {...r,o:r.options.find(x=>x.id===r.recommended)}}
 let now=pick([])
 const swaps=[]
 for(const t of mine)if(t.mode==='en-lugar'&&!swaps.some(x=>clash(x,t))){
  const next=pick([...swaps,t])
  if([...swaps,t].every(x=>next.o?.slots.some(s=>s.decided===x.id))&&(next.complete||!now.complete)){swaps.push(t);now=next}
 }
 const {o,complete}=now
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

// El momento de una función no se elige ni se guarda: sale de lo que Juan ha aceptado. Sin nada aceptado, se sostiene.
export const momentOf=t=>effectOf(t).moment
export const span=t=>effectOf(t).days
// Todos los días en que toca, o solo algunos.
export const everyDay=t=>(t.times??span(t))===Infinity
// Primero, no juntar dos novedades el mismo día; después, no en días seguidos; después, donde sobra más tiempo; a igualdad, antes.
// Lo que ya tiene fecha (`dates`) va primero y en su día; después, lo de días sueltos; al final, lo de todos los días, que se queda con los que quedan.
export function assign(base,decisions,pause){
 const days=base.filter(d=>d.slots.length).map((d,i)=>({date:d.date,i,free:d.free,fresh:0,taken:[],d})),out=new Map()
 const turn=t=>t.dates?0:everyDay(t)?2:1
 for(const t of canonical(decisions).sort((a,b)=>turn(a)-turn(b))){
  const all=!t.dates&&everyDay(t),want=t.dates?.length??Math.min(t.times??span(t),days.length),chosen=[]
  const can=x=>(!t.dates||t.dates.includes(x.date))&&(t.mode==='en-lugar'?x.d.slots.some(s=>aims(t,s))&&!x.taken.some(y=>clash(y,t)):x.d.how==='mantener'&&x.free>=pause+t.min)
  const near=x=>Number(chosen.some(y=>Math.abs(y.i-x.i)===1))
  while(chosen.length<want){
   const x=days.filter(x=>!chosen.includes(x)&&can(x)).sort((a,b)=>(all?0:a.fresh-b.fresh)||near(a)-near(b)||b.free-a.free||a.i-b.i)[0]
   if(!x)break
   chosen.push(x);if(t.mode==='en-lugar')x.taken.push(t);else x.free-=pause+t.min;if(!all)x.fresh++
  }
  out.set(t.id,chosen.sort((a,b)=>a.i-b.i).map(x=>x.date))
 }
 return out
}
const on=(decisions,plan,date)=>decisions.filter(t=>plan.get(t.id)?.includes(date))

// `last`: la semana anterior. `edits`: días que Juan ha rehecho a mano; no se tocan.
export function buildWeek({sessions,days,last=[],waits,decisions=[],edits={}}){
 const main=rotation(sessions),own=shorts(sessions),session=sessionsFor(days,main,last,waits)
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
// Con menos tiempo que la semana anterior, Aire no propone nada nuevo; lo que ya estaba en marcha sigue en su hueco. Sin umbral.
// Si se repite, ya no es menos: es su ritmo, y las propuestas vuelven.
const minutes=days=>days.reduce((n,d)=>n+(d.T??time(d)),0)
export const lessTime=(days,before)=>!!before&&minutes(days)<minutes(before)

// Varias semanas: por función, cuántos días aparece, en qué momento está y qué ejes cambian. La rotación normal de la rutina no es una novedad.
// `decisions`: las de cada semana, porque lo mismo puede cambiar de momento de una a otra.
export function matrix(weeks,decisions=[]){
 const at=weeks.map((_,i)=>new Map((decisions[i]??[]).map(t=>[t.id,t])))
 return [...new Set(weeks.flatMap(w=>w.flatMap(d=>d.functions)))].map(fn=>{
  let present=true,ever=false
  return {fn,cells:weeks.map((w,i)=>{
   const days=w.filter(d=>d.functions.includes(fn)),now=[...new Set(days.flatMap(d=>d.slots.filter(s=>s.fn===fn&&s.decided).map(s=>s.decided)))]
   const back=!present&&i>0?(ever?'vuelve':'nueva'):null
   present=days.length>0;ever||=present
   return {days:days.length,back:present?back:null,moments:present?now.length?[...new Set(now.map(x=>momentOf(at[i].get(x)??{})))]:['sostener']:[],what:now,axes:[...new Set(now.map(x=>at[i].get(x)?.axis).filter(Boolean))]}
  })}
 })
}
// Ejes que pueden subir la exposición física, con mucha variación entre personas (Investigación 16; corte 3 de #178). Los demás cambian la dificultad.
// Bajar el tempo no es aligerar: puede alargar la frase. Por eso el tempo no está.
export const exposure=new Set(['registro','dinámica','duración','repeticiones','pausas','minutos'])
// Lo mismo cambia a la vez en varias funciones, o varias suben la exposición: se dice, no se impide ni se suma.
export function coincidences(decisions){
 const up=decisions.filter(t=>['avanzar','renovar'].includes(momentOf(t))&&t.axis),fns=xs=>[...new Set(xs.map(t=>t.fn))]
 return [...[...new Set(up.map(t=>t.axis))].map(axis=>({axis,fns:fns(up.filter(t=>t.axis===axis))})),{axis:'exposición física',fns:fns(up.filter(t=>exposure.has(t.axis)))}]
  .filter((x,i,all)=>x.fns.length>1&&all.findIndex(y=>y.fns.join()===x.fns.join())===i)
}
