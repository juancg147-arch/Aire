// @ts-nocheck
'use client'
import {dateText} from './agenda.mjs'
import {names} from './week.mjs'
const num=n=>Number(n.toFixed(1)).toLocaleString('es-ES')
const short=d=>dateText(d,{day:'numeric',month:'short'})
const rating=n=>n==null?'—':num(n)
export function WeekProgression({d,row}){
 const report=row.progress
 if(!report||!report.periods.some(p=>p.sessions.length||p.target))return null
 const {periods,alert,global}=report
 const notes=periods.flatMap(p=>p.sessions).filter(x=>x.id).map(x=>d.sessions.find(s=>s.sessionId===x.id)).filter(s=>s?.feel?.trim?.()).sort((a,b)=>b.date.localeCompare(a.date))
 return <div className="progress736">
 {alert&&<p className="w72warn">Fatiga tras el ejercicio · {num(alert.value)}/10 el {short(alert.date)}. Tu aviso está en {num(alert.limit)}/10.</p>}
 {global&&<p className="w72warn">Se alcanzó el aviso de fatiga al cerrar una sesión.</p>}
 <details><summary>Comparar semanas y sensaciones</summary>
 <p className="note">Minutos de {names[row.c]} frente a tu objetivo. La semana en curso se muestra por separado.</p>
 {periods.map(p=>{
  const ratio=p.target>0?p.seconds/(60*p.target):null
  return <section key={p.start} className="period736">
  <div><strong>{p.provisional?'En curso · ':''}{short(p.start)} – {short(p.end)}</strong>
  <b>{num(p.seconds/60)}{p.target>0?' / '+p.target:''} min</b></div>
  {ratio!==null?<progress max="1" value={Math.min(1,ratio)} aria-label={'Cumplimiento de '+names[row.c]+' · '+short(p.start)} aria-valuetext={num(ratio*100)+' %'}/>:<small>Sin objetivo positivo guardado</small>}
  {!!p.sessions.length&&<small>{p.good} {p.good===1?'día satisfactorio':'días satisfactorios'}{p.peak!=null?' · Fatiga máxima tras el ejercicio '+num(p.peak)+'/10':''}</small>}
  {p.stats.length>0&&<small>{p.stats.map(x=>x.text+' ('+x.count+')').join(' · ')}</small>}
  {!p.sessions.length&&<small>Sin registros cerrados de esta técnica.</small>}
  {(p.missing>0||p.partial||p.open)&&<small className="w72warn">{[p.open&&'Sesión abierta',p.partial&&'Resultado parcial',p.missing>0&&'Faltan tiempos'].filter(Boolean).join(' · ')}</small>}
  {p.sessions.some(s=>s.before!=null||s.after!=null)&&<details><summary>Fatiga de las sesiones</summary>
  {p.sessions.map((s,i)=>(s.before!=null||s.after!=null)&&<small key={i}>{short(s.date)} · Inicio {rating(s.before)} · Final {rating(s.after)} /10</small>)}</details>}
  </section>
 })}
 <small>Las valoraciones muestran la media y el número de registros entre paréntesis. Los minutos incluyen las pausas de cada ejercicio.</small>
 {notes.length>0&&<details><summary>Sensaciones de las sesiones · {notes.length}</summary>
 {notes.map(s=><p key={s.sessionId}><b>{short(s.date)} · {s.title}</b><br/>{s.feel}</p>)}</details>}
 </details></div>
}
