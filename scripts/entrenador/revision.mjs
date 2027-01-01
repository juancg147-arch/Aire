// Diseño del entrenador (#178): la revisión de la semana. Une lo que se sabe de cada ejercicio (§4–5) con la semana (§6) y las anteriores (§7).
// No cambia el diario. Tres tarjetas como mucho, una por situación, y debajo siempre tres cuentas que se abren: en marcha, todavía no salen, ya salen.
// Sin contestar, la semana sigue igual. La aplicación no lo importa.
import {addDays} from '../../app/agenda.mjs'
import {exerciseId} from '../../app/identity.mjs'
import {followUps} from '../../app/learning.mjs'
import {minimumMinutes} from '../../app/week.mjs'
import {baseOf,changes,condition,readWeek,sessionsIn} from './encaje.mjs'
import {contexto,estado} from './estado.mjs'
import {progresion} from './progresion.mjs'
import {fnOf} from './datos.mjs'
import {buildWeek,clash,lessTime} from './semana.mjs'

// De arriba abajo: lo que dijo el profesor, lo que cansa o no sale, lo que Juan ya empezó y, al final, lo nuevo.
export const order=Object.freeze(['profesor','exigente','se-repite','cierre','en-espera','lo-que-tocas','avanzar','conseguido','ya-salen','tiempo-libre'])
// Con menos tiempo que la semana anterior, estas esperan a la siguiente.
const fresh=new Set(['en-espera','avanzar','conseguido','ya-salen','tiempo-libre'])
export const MAX=3
const WEEKS=8,closable=code=>['estable','conseguido','se-repite','exigente'].includes(code)

// Las semanas guardadas con algo previsto, de la última hacia atrás.
export function history(d,start){
 const out=[]
 for(const s of (d.weeklyPlans??[]).map(w=>w.start).filter(s=>s<start).sort().reverse().slice(0,WEEKS)){const w=readWeek(d,s);if(w.days.some(x=>x.slots.length))out.push(w)}
 return out
}
export const lastOf=w=>w?w.days.filter(x=>x.slots.length).map(x=>({day:new Date(x.date+'T12:00:00Z').getUTCDay(),session:x.session})):[]
const spare=(days,pause)=>Math.max(0,...days.filter(x=>x.how==='mantener').map(x=>x.free-pause))

export function review(d,{start,now=addDays(start,-1),days=null,next=null}={}){
 const weeks=history(d,start),sessions=sessionsIn(d),pause=sessions[0]?.pause??0,before=weeks[0]?.start??null
 // ¿Cuándo se propuso algo nuevo por última vez? En la última semana que no tenía menos tiempo que su anterior.
 const less=!!days&&lessTime(days,weeks[0]?.days),proposed=weeks.find((w,i)=>!lessTime(w.days,weeks[i+1]?.days))?.start??null
 const focus=new Set((d.goals??[]).filter(g=>!g.closed&&g.focusExercise).map(g=>g.focusExercise))
 // El último periodo en que tocaba, que no siempre es la semana pasada.
 const window=(id,upto='9999')=>{const w=weeks.find(w=>w.start<upto&&w.days.some(x=>x.due.has(id)));return w?{from:w.start,to:addDays(w.start,6)}:null}
 const read=({item,routine=null,siblings=[],want=null,...x},at=now)=>{
  const id=exerciseId(item),w=window(id,at);if(!w)return null
  const e=estado(d,{planned:item,siblings,routine},{now:at,window:w}),p=progresion(e,{want,next:next?.(item)??null})
  return {...x,item,routine,e,exerciseId:id,situation:p.situation,options:p.options,recommended:p.recommended,question:p.question,limits:p.limits}
 }
 // Nuevo: empezó después de la última revisión. Lo que ya sale o ya se consiguió, solo la primera vez: un fallo suelto y un día bueno no lo estrenan.
 const isNew=(x,from)=>{
  if(!from)return true
  if(x.situation.code==='conseguido'&&x.e.objective.days.some(y=>y.value==='si'&&y.date<from))return false
  const past=x.e.conditions.find(c=>c.id===x.e.focus)?.days.filter(y=>y.value&&y.date<from)??[]
  return !(x.situation.code==='estable'&&past.some((y,i)=>i&&y.value==='si'&&past[i-1].value==='si'))&&x.situation.since>=from
 }

 // — Lo que está en marcha: lo aceptado que llevaba la última semana. Lo que no cupo vuelve como pregunta, si no se quitó ni se cerró —
 const live=w=>w.decisions.filter(x=>x.moment!=='afianzar'),going=weeks[0]?live(weeks[0]):[],waiting=[]
 const asItem=g=>({fn:g.fn,item:g.item,routine:g.was,siblings:g.was&&g.mode==='en-lugar'?[g.was]:[],going:g})
 const fitted=(w,x)=>w.decisions.some(y=>y.id===x.id)||(x.target?w.days.some(y=>y.due.has(x.target)):w.days.some(y=>y.how==='mantener'&&y.free>=pause+x.min))
 for(let i=1;i<weeks.length;i++)for(const x of live(weeks[i])){
  if([...going,...waiting].some(y=>y.id===x.id)||weeks.slice(0,i).some(w=>fitted(w,x)))continue
  if(!closable(read(asItem(x),addDays(weeks[i-1].start,-1))?.situation.code))waiting.push(x)
 }

 const cards=new Map(),entries=new Map(),add=(kind,x)=>{const id=x.going?.id??x.id??x.exerciseId,entry={id,...x};entries.set(id,entry);if(kind)(cards.get(kind)??cards.set(kind,{kind,items:[]}).get(kind)).items.push(entry);return entry}
 const counts={going:[],failing:[],stable:[],unknown:[]},busy=new Set([...going,...waiting].map(x=>x.fn))
 // Se cierra cuando sale otro día. Mientras falte algo por saber, sigue sin preguntar; si nadie lo anotó en dos días, se pregunta cómo fue.
 for(const g of going){
  const x=read(asItem(g));if(!x)continue
  const {code}=x.situation,done=code==='estable'||code==='conseguido'&&x.e.objective.dates.length>1,silent=code==='sin-evidencia'&&x.question&&x.e.exposure.each.length>1
  if(silent)x.options=[...x.options.filter(o=>o.code!=='a-la-rutina'),{code:'a-la-rutina',kind:'rutina',change:null,because:[]}]
  counts.going.push(add(done||silent?'cierre':closable(code)&&code!=='conseguido'?code:null,x))
 }
 for(const g of waiting)add('en-espera',{...asItem(g),exerciseId:exerciseId(g.item),options:[{code:'retomar'},{code:'dejarlo'}],recommended:'retomar'})

 // — Lo de siempre —
 const replaced=new Set(going.filter(x=>x.target).map(x=>x.target)),seen=new Set(),sale=[]
 for(const b of baseOf(d).flatMap(t=>t.items)){
  const k=exerciseId(b)+condition(b);if(seen.has(k)||replaced.has(exerciseId(b)))continue
  seen.add(k)
  const wanted=focus.has(exerciseId(b)),x=read({fn:fnOf(b),item:b,want:wanted?'desarrollar':null});if(!x)continue
  const {code}=x.situation,out=['estable','conseguido','dominado'].includes(code)
  const kind=x.recommended==='poner-lo-que-tocas'&&isNew(x,before)?'lo-que-tocas':['exigente','se-repite'].includes(code)&&isNew(x,before)?code:code==='conseguido'&&isNew(x,proposed)?code:null
  const entry=add(kind,x);counts[out?'stable':['exigente','se-repite','en-curso'].includes(code)?'failing':'unknown'].push(entry)
  if(kind)busy.add(x.fn)
  if(code==='estable')sale.push([entry,wanted])
 }
 // El foco lo ha puesto Juan: mientras salga, se le ofrece avanzar. Lo demás que sale se cuenta una vez, todo junto.
 for(const [x,wanted] of sale)if(wanted&&x.recommended!=='mantener'&&!busy.has(x.fn)){add('avanzar',x);busy.add(x.fn)}
 const out=sale.map(([x])=>x).filter(x=>!busy.has(x.fn)&&isNew(x,proposed))
 if(out.length)cards.set('ya-salen',{kind:'ya-salen',items:out,options:[{code:'mantener'},{code:'avanzar-en-uno'}],recommended:'mantener'})
 // — Lo que dijo el profesor desde la última revisión. A qué ejercicio le toca lo dice Juan —
 for(const t of contexto(d,{now,window:{from:before??'0000-01-01',to:now}}).teacher.filter(t=>t.date&&(!before||t.date>=before)))
  add('profesor',{id:'profesor '+t.date+' '+(t.task||t.correction),fn:null,text:[t.correction,t.task].filter(Boolean).join(' · '),options:[{code:'mantener'},{code:'a-un-ejercicio'}],recommended:null})
 // — Tiempo que antes no había y en el que cabe algo más —
 const room=days&&sessions.length?spare(buildWeek({sessions,days,last:lastOf(weeks[0]),decisions:going}).week,pause):0
 if(room>=5&&room>(weeks[0]?spare(weeks[0].days,pause):0))add('tiempo-libre',{id:'tiempo-libre',fn:null,minutes:room,options:[{code:'mantener'},{code:'siguiente-contenido'},{code:'complemento'},{code:'recuperar'}],recommended:'mantener'})

 const sorted=[...cards.values()].filter(c=>!less||!fresh.has(c.kind)).sort((a,b)=>order.indexOf(a.kind)-order.indexOf(b.kind))
 return {start,less,room,cards:sorted.slice(0,MAX),more:sorted.slice(MAX),counts,going,waiting,entries}
}

// — De lo que contesta Juan a la semana —
const field={tempo:'bpm',sub:'sub',register:'reg',articulation:'articulation',dynamic:'dynamic',play:'play',rest:'rest',ref:'ref',variant:'variant',fragment:'fragment',descanso:'rest',repeticiones:'attempt'}
// Qué campos del ejercicio cambian. En las notas largas, la duración y el descanso van nota por nota, y el descanso nunca baja de la nota (Juan, #178).
const times=v=>String(v).split(' · ').map(Number)
export function patchOf(b,change){
 const out={},timed=['play','rest'].includes(change.axis)&&b.c===1
 for(const c of [change,change.along].filter(Boolean)){
  if(b.noteRoute&&['play','rest'].includes(c.axis)){const k=c.axis==='play'?'on':'off',to=times(c.to);out.noteRoute=(out.noteRoute??structuredClone(b.noteRoute)).map((n,i)=>({...n,[k]:to[i]??to[0]}))}
  else out[field[c.axis]]=timed?String(Math.max(...times(c.to))):String(c.to)
 }
 if(timed&&out.noteRoute)out.noteRoute=out.noteRoute.map(n=>({...n,off:Math.max(n.off,n.on)}))
 else if(timed){const play=+(out.play??b.play)||16,rest=+(out.rest??b.rest)||play;if(rest<play||out.play)out.rest=String(Math.max(rest,play))}
 return out
}
const patched=(b,patch)=>{const x={...structuredClone(b),...patch};for(const k in patch)if(patch[k]==null)delete x[k];return x}
const textIn={'repetir-lo-que-ayudo':'cue'} // «Recordatorio personal»; lo demás es el objetivo escrito del ejercicio
// Lo que Juan ya dejó con fecha para comprobar esta semana. No se pregunta: va en su día, tal como lo tocó. Se lee después de cambiar la rutina,
// y no quita nada de lo ya decidido (`taken`): si ese ejercicio ahora va de otra forma, la pregunta la hace el propio registro.
export function checksIn(d,start,taken=[]){
 const base=new Map(baseOf(d).flatMap(t=>t.items).map(b=>[exerciseId(b),b])),end=addDays(start,6),decisions=[]
 for(const {row,on} of followUps(d,addDays(start,-1)).filter(x=>['pending','due'].includes(x.status)&&x.on>=start&&x.on<=end)){
  const id=exerciseId(row.b),was=base.get(id),key='comprobar '+on+' '+id
  if(decisions.some(t=>t.id===key)||was&&condition(was)!==condition(row.b,row.r))continue
  decisions.push({id:key,fn:fnOf(row.b),mode:'en-lugar',action:'comprobar',dates:[on],check:{sessionId:row.id,index:row.j},...(was?{target:id}:{item:{...structuredClone(row.b),group:0},min:Math.max(+row.b.min,minimumMinutes(row.b))})})
 }
 return decisions.filter(t=>!taken.some(x=>x.mode==='en-lugar'&&clash(x,t)))
}
// `answers`: por ejercicio, { code, change?, item?, min?, text?, by?, on? }. Lo que no contesta sigue igual. `on`: a qué ejercicio le toca una indicación.
// Con tiempo libre puede ser una lista: seguir con lo que trabaja y un complemento van juntos (Juan, #178 · 8253563420).
export function accept(r,answers=new Map()){
 const decisions=[],routine=[],refused=[]
 const put=t=>decisions.some(x=>x.mode==='en-lugar'&&t.mode==='en-lugar'?clash(x,t):x.id===t.id)?refused.push({id:t.id,why:'choca'}):decisions.push(t)
 // Un cambio se guarda como su diferencia con la rutina; otro ejercicio, entero.
 const diff=(was,item)=>Object.fromEntries(changes(was,item).map(([k,,to])=>[k,to]))
 const keep=({id,fn,mode,target,moment,times,all,since,min,item,patch})=>put({id,fn,mode,...(target?{target}:{}),moment,times,all,since,...(min?{min}:{}),...(patch?{patch}:{item})})
 // Lo que ya iba añadido no sustituye a nada: cambia en su sitio y sigue yendo los mismos días.
 const make=(x,a,was,added)=>{
  const t={id:a.code+' '+x.exerciseId,fn:x.fn,...(was?{target:exerciseId(was),mode:'en-lugar'}:{mode:'añadir',min:added.min,times:added.times}),action:a.code,...(a.by?{by:a.by}:{}),...(a.min?{min:a.min}:{})}
  if(a.item)return put({...t,item:a.item})
  const next=patched(x.item,a.text?{[textIn[a.code]??'aim']:a.text}:patchOf(x.item,a.change)),patch=diff(was??x.item,next)
  if(!Object.keys(patch).length)refused.push({id:t.id,why:'ya-esta-asi'})
  else put(was?{...t,patch}:{...t,item:next,min:Math.max(t.min,minimumMinutes(next))})
 }
 const changing=a=>a&&(a.change||a.item||a.text),of=g=>answers.get(g.id)
 for(const g of r.going){
  const a=of(g)
  if(a?.code==='a-la-rutina')routine.push(g)
  else if(a?.code==='volver-a-la-rutina')continue
  else if(changing(a))make(r.entries.get(g.id),a,g.was,g)
  else keep(g)
 }
 for(const g of r.waiting)if(of(g)?.code==='retomar')keep(g)
 for(const [id,a] of answers){
  const x=r.entries.get(id);if(!x||x.going)continue
  if(a.code==='poner-lo-que-tocas')routine.push({fn:x.fn,mode:'en-lugar',target:x.exerciseId,was:x.item,item:patched(x.item,patchOf(x.item,a.change)),all:true})
  else if(id==='tiempo-libre'){for(const y of [a].flat())if(y.item)put({id:y.code+' '+exerciseId(y.item),fn:fnOf(y.item),mode:'añadir',min:y.min,action:y.code,item:y.item})}
  else if(a.code==='comprobar'){const {sessionId,index}=(x.e.conditions.find(c=>c.id===x.e.focus)?.last?.refs??x.e.objective.refs).at(-1);put({id:'comprobar '+x.exerciseId,fn:x.fn,target:x.exerciseId,mode:'en-lugar',action:'comprobar',check:{sessionId,index}})}
  else if(a.on){const on=r.entries.get(a.on);make(on,{...a,by:'profesor',code:'simplificar-un-eje'},on.routine??on.item)}
  else if(x.item&&changing(a))make(x,a,x.item)
 }
 return {decisions,routine,refused}
}
