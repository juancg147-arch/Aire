// @ts-nocheck
'use client'
import {useState,useRef} from 'react'
import {ArrowRight} from 'lucide-react'
import {dateText} from './agenda.mjs'
import {names} from './week.mjs'
import {technicalLabel} from './week-technical.mjs'
import {isLong} from './identity.mjs'
import {metric} from './engine.mjs'
import {adaptGoal} from './week-words.mjs'
import {applyAdaptation} from './week-adapt.mjs'

const when=(date,time='')=>dateText(date,{weekday:'short',day:'numeric',month:'short'})+(time?' · '+time:'')
const exercise=b=>[names[b.c],b.method,b.name,b.variant,b.ref,technicalLabel(b),!isLong(b)&&metric(b)&&b.bpm&&b.bpm+'\u00a0BPM',b.min+'\u00a0min'].filter(Boolean).join('\u00a0· ')
// El día en grande y la hora debajo; «Sin hora» solo se dice si el otro día la tiene.
const Day=({label,x,other})=><p className="day729"><small>{label}</small> <b>{when(x.date)}</b>{(x.time||other.time)&&<span> {x.time||'Sin hora'}</span>}</p>
const minutes=v=>Number(v.toFixed(1)).toLocaleString('es-ES')
// Dejarla es la opción inicial y no guarda nada.
function Missed({m,disabled,confirm}){
 const [what,setWhat]=useState(''),[date,setDate]=useState('')
 const days=what===''?[]:what==='all'?m.days:m.items.find(x=>String(x.index)===what)?.days||[]
 const day=days.find(x=>x.date===date)||days[0]
 return <div className="line729"><div><strong>{m.p.title}</strong><span>{when(m.before.date)}</span></div>
 <label>Qué hacer<select value={what} onChange={e=>{setWhat(e.target.value);setDate('')}}>
 <option value="">Dejarla como no realizada</option>
 {m.days.length>0&&<option value="all">Pasarla a otro día · {m.minutes} min</option>}
 {m.items.map(x=><option key={x.index} value={String(x.index)}>Solo {m.p.items[x.index].name||names[m.p.items[x.index].c]} · {m.p.items[x.index].min} min</option>)}</select></label>
 {day&&<><label>Día<select value={day.date} onChange={e=>setDate(e.target.value)}>{days.map(x=><option key={x.date} value={x.date}>{when(x.date,x.time)}</option>)}</select></label>
 <button className="wide dark" disabled={disabled} onClick={()=>confirm({missed:m.id,date:day.date,...(what==='all'?{}:{item:Number(what)})})}>{what==='all'?'Pasar la sesión':'Añadir el ejercicio'} al {when(day.date)}</button></>}
 {!m.days.length&&<small>{m.alert?'Aviso de fatiga tras el ejercicio en alguna de sus técnicas. No se propone pasarla entera.':m.items.length?'La sesión entera no cabe en los días libres que quedan.':'No queda un día libre con tiempo suficiente esta semana.'}</small>}
 </div>
}
export function WeekAdapt({d,view,disabled,onSave,close,titled}){
 const slots=view.plan?.slots.filter(s=>s.plan)||[]
 const [dates,select]=useState(()=>slots.map(s=>s.date)),[id,choose]=useState(view.moves[0]?.id||''),[error,fail]=useState('')
 const lock=useRef(false)
 const picked=slots.filter(s=>dates.includes(s.date))
 const extra=c=>picked.reduce((n,s)=>n+s.chunks[c],0)
 const move=view.moves.find(x=>x.id===id)
 function confirmChange(selection){
  if(disabled||lock.current||error)return
  try{
   lock.current=true
   const receipt=applyAdaptation(d,view,selection,{approved:true})
   onSave(view.config,receipt)
  }catch(e){lock.current=false;fail(e.message)}
 }
 return <div className="w71 adapt729">
 {!titled&&<h3 className="lead729">Adaptar lo que queda de semana</h3>}
 {view.alert?<><p>Has alcanzado tu aviso de fatiga. Puedes mover una sesión a un día libre de esta semana sin añadir minutos.</p>
 {view.moves.length>0?<>{view.moves.length>1&&<label>Sesión y nueva fecha<select value={id} onChange={e=>choose(e.target.value)}>
 {view.moves.map(x=><option key={x.id} value={x.id}>{x.p.title} · {when(x.before.date)} → {when(x.date,x.time)}</option>)}</select></label>}
 <div className="move729"><strong>{move.p.title}</strong><small>{move.minutes} min</small>
 <div><Day label="Ahora" x={move.before} other={move}/><ArrowRight size={24}/><Day label="Propuesta" x={move} other={move.before}/></div></div>
 <details><summary>Ejercicios que se trasladan</summary>{move.p.items.map((b,i)=><p key={i}>{exercise(b)}</p>)}</details>
 <p>Se conservan los ejercicios y las tandas. Se usará la hora del nuevo día si la has indicado.</p></>:<p role="status">No hay una sesión que se pueda aplazar a un día libre con tiempo suficiente esta semana.</p>}
 </>:<>
 {view.missed.length>0&&<><h3>Sesiones no realizadas</h3><p>Sus minutos no se suman a la semana. Tú decides qué hacer con cada una.</p>
 {view.missed.map(m=><Missed key={m.id} m={m} disabled={disabled||!!error} confirm={confirmChange}/>)}</>}
 {view.rows.length>0&&<h3>Minutos que faltan</h3>}
 {view.rows.map(r=><div key={r.c} className="line729">
 <div><strong>{names[r.c]}</strong><b>{extra(r.c)>0?'+'+extra(r.c)+' min':'Sin añadir'}</b></div>
 <p>{[r.short>0&&minutes(r.short)+' min menos de lo previsto',r.planned>0&&r.planned+' min en agenda'].filter(Boolean).join(' · ')}</p>
 <p>{minutes(r.done/60)} min registrados · Objetivo {r.target} min</p>
 {r.exerciseAlert?<small>Aviso de fatiga tras el ejercicio. Se mantiene la carga programada.</small>:r.unknown?<small>Hay registros sin duración. Revisa los tiempos antes de añadir minutos.</small>:
 adaptGoal(r)?<small>{adaptGoal(r)}</small>:
 r.limit>extra(r.c)&&<small>Quedan {r.limit-extra(r.c)} min fuera de la selección.</small>}
 </div>)}
 {!view.rows.length&&!view.missed.length&&<p role="status">No hay sesiones incompletas ni no realizadas.</p>}
 {slots.length>0?<><h3>Sesiones nuevas</h3>
 {slots.map(s=><div className="line729" key={s.date}>
 <label className="check"><input type="checkbox" checked={dates.includes(s.date)} onChange={e=>select(e.target.checked?[...dates,s.date]:dates.filter(x=>x!==s.date))}/>{when(s.date,s.time)} · {s.minutes} min</label>
 {s.plan.items.map(b=><p key={b.c}>{exercise(b)}</p>)}
 {s.minutes>s.work&&<small>{s.minutes-s.work} min de pausas entre tandas</small>}</div>)}
 <p>Se usan los ejercicios de la semana guardada. Tus objetivos y sesiones anteriores se conservan.</p></>:
 view.rows.some(r=>r.limit>0)&&<p role="status">No cabe una serie completa en los días libres. Revisa la disponibilidad, las tandas y los ejercicios de la semana.</p>}
 </>}
 {!!(view.incidents.length||view.overdue.length)&&<details><summary>Ver sesiones de origen</summary>
 {view.incidents.map((s,i)=><p key={i}>{when(s.date)} · {s.title} · {s.kind}</p>)}
 {view.overdue.map((s,i)=><p key={'o'+i}>{when(s.date)} · {s.title} · Pendiente de revisar</p>)}</details>}
 {!!view.overdue.length&&<p>Hay sesiones pasadas sin confirmar. Revísalas en el calendario. No se cuentan como no realizadas.</p>}
 <details><summary>{view.alert?'Cómo se eligen los días':'Cómo se calcula'}</summary>{!view.alert&&<p>Solo se proponen minutos de sesiones incompletas o más cortas de lo acordado. Se descuentan la práctica de días posteriores y lo que ya está en la agenda.</p>}<p>Se usan días con disponibilidad guardada, sin sesiones, registros, etiquetas ni citas. Se respetan las pausas, la hora y el final de la semana.</p></details>
 {error&&<p role="alert">{error}</p>}
 <div className="w71footer w75footer">
 {(move||slots.length>0)&&<button className="wide dark" disabled={disabled||!!error||(!move&&!picked.length)} onClick={()=>confirmChange(view.alert?id:dates)}>{move?'Confirmar cambio de fecha':'Añadir '+picked.reduce((a,s)=>a+s.minutes,0)+' min al calendario'}</button>}
 <button className="flat wide" onClick={close}>Volver sin aplicar</button>
 </div></div>
}
