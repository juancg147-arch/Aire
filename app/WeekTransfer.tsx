// @ts-nocheck
'use client'
import {useRef,useState} from 'react'
import {ArrowRight} from 'lucide-react'
import {names} from './week.mjs'
import {dateText,addDays} from './agenda.mjs'
import {exerciseParameters} from './parameters.mjs'
import {previewTransfer,applyTransfer} from './week-transfer.mjs'

const mins=n=>Number(n.toFixed(1)).toLocaleString('es-ES')
const day=date=>dateText(date,{weekday:'short',day:'numeric',month:'short'})
function Exercise({b,old,value}){
 return <div className="work735"><div><strong>{names[b.c]}</strong><b>{old?old+' → '+value:'Nuevo · '+value} min</b></div>
 <p>{[b.method,b.name,b.variant,b.ref].filter(Boolean).join(' · ')}</p>
 <small>{exerciseParameters(b).compact}</small></div>
}
export function WeekTransfer({d,view,disabled,onSave,close}){
 const [index,choose]=useState(0),[amount,change]=useState(view.offers[0]?.max)
 const [confirm,review]=useState(false),[error,fail]=useState('')
 const lock=useRef(false),top=useRef(null)
 const o=view.offers[index],a=o?.p.items[o.i],rows=view.rows
 let preview,problem=''
 if(o)try{preview=previewTransfer(view,index,amount)}catch(e){problem=e.message}
 function step(value){
  review(value);top.current?.scrollIntoView({block:'start'})
 }
 function save(){
  if(disabled||!confirm||!preview||lock.current||error)return
  try{
   lock.current=true
   const receipt=applyTransfer(d,view,index,amount,{approved:true})
   onSave(view.config,receipt)
  }catch(e){lock.current=false;fail(e.message)}
 }
 return <div className="w71 transfer735" ref={top}>
 <small>{day(view.start)} – {day(addDays(view.start,6))}</small>
 <h3>{confirm?'Confirmar reparto':'Redistribuir minutos'}</h3>
 {view.reason&&<p role="status">{view.reason}</p>}
 {o&&<>
 {!confirm&&<><p>Elige una alternativa. Se mantiene la duración de la sesión.</p>
 <label>Sesión y técnicas<select value={index} onChange={e=>{const i=Number(e.target.value);choose(i);change(view.offers[i].max)}}>
 {view.offers.map((x,i)=><option key={i} value={i}>{day(x.o.date)} {x.o.time} · {names[x.from]} → {names[x.to]} · hasta {x.max} min · Tanda {x.p.items[x.i].group+1} · Ej. {x.i+1}</option>)}
 </select></label>
 <div className="amount735"><label>Minutos a mover<input type="number" inputMode="numeric" min={o.min} max={o.max} value={amount} onChange={e=>change(e.target.value===''?'':Number(e.target.value))}/></label>
 <small>{o.min===o.max?o.max+' min disponibles':'De '+o.min+' a '+o.max+' min'}</small></div></>}
 <section className="change735"><strong>{o.p.title} · {o.minutes} min</strong>
 <small>{day(o.o.date)} {o.o.time} · Tanda {a.group+1}</small>
 {preview&&<>
 <Exercise b={a} old={+a.min} value={+a.min-amount}/>
 <Exercise b={o.entry} old={o.prior} value={o.prior+amount}/>
 </>}
 </section>
 {problem&&<p role="alert">{problem}</p>}
 {o.p.routineId&&<p className="note">Solo cambia esta fecha. La rutina guardada se conserva.</p>}
 </>}
 <h3>Balance semanal</h3>
 {rows.filter(r=>r.target&&(r.spare||r.need||r.unknown)).map(r=>{
  const before=r.seconds/60+r.planned
  const delta=preview?(r.c===o.from?-amount:r.c===o.to?amount:0):0
  const after=before+delta
  return <div key={r.c} className="work735">
  <div><strong>{names[r.c]}{r.priority?' · Prioridad':''}</strong>
  <span>{mins(before)}{!!delta&&<><ArrowRight size={14}/><b>{mins(after)}</b></>} / {r.target} min</span></div>
  <small>{mins(r.seconds/60)} registrados · {r.planned} en agenda{delta?' · '+(delta>0?'+':'')+delta+' propuestos':''}</small>
  {r.alert&&<small>Aviso de fatiga tras el ejercicio. No se proponen minutos adicionales.</small>}
  <small>{r.unknown?'Faltan tiempos por registrar':after===r.target?'Objetivo cubierto':after<r.target?mins(r.target-after)+' min por debajo del objetivo':mins(after-r.target)+' min sobre el objetivo'}</small>
  </div>
 })}
 <details><summary>Cómo se calcula</summary>
 <p>Se suman el tiempo registrado y los minutos en agenda. Se mueven minutos enteros de una técnica por encima de su objetivo a otra que no llega al suyo. Se mantienen los minutos de los ejercicios y técnicas prioritarios, salvo que decidas aumentarlos.</p>
 <p>Solo se proponen sesiones desde mañana que caben en el día, sin etiquetas ni citas. Se conserva al menos una serie en cada ejercicio y se mantienen las pausas entre tandas. Cada propuesta se confirma por separado.</p></details>
 {error&&<p role="alert">{error}</p>}
 <div className="w71footer w75footer">
 {o&&<button className="wide dark" disabled={disabled||!!error||!preview} onClick={confirm?save:()=>step(true)}>{confirm?'Confirmar cambio de '+amount+' min':'Revisar cambio'}</button>}
 {confirm&&!error&&<button className="wide soft" onClick={()=>step(false)}>Ajustar propuesta</button>}
 <button className="wide flat" onClick={close}>Volver sin aplicar</button>
 </div></div>
}
