// @ts-nocheck
'use client'
import {QualityEvidence} from './QualityEvidence'
import {useState} from 'react'
import {cycleLoad,recommendLoad} from './load-trend.mjs'
import {names} from './week.mjs'
import {dateText} from './agenda.mjs'
const num=x=>x==null?'—':Number(x.toFixed(1)).toLocaleString('es-ES')
const min=x=>x==null?'—':num(x)+' min'
const date=x=>dateText(x,{day:'numeric',month:'short'})
export function CycleCompare({d,c}){
 const [id,pick]=useState('')
 const options=d.cycles.filter(x=>x.id!==c.id)
 if(!options.length)return null
 const other=options.find(x=>x.id===id)||options[0]
 const data=[c,other].map(x=>cycleLoad(d,x))
 return <details className="trend710"><summary>Comparar microciclos</summary>
 <label>Comparar con<select value={other.id} onChange={e=>pick(e.target.value)}>{options.map(x=><option key={x.id} value={x.id}>{x.title}</option>)}</select></label>
 <div className="compare710"><b>Microciclo</b><b>{c.title}</b><b>{other.title}</b></div>
 {[
 ['Semanas previstas',x=>x.length],['Plan por semana prevista',x=>min(x.perWeek)],['Registro por semana prevista',x=>x.seconds?min(x.recordedPerWeek):'—'],['Sesiones cerradas',x=>x.sessions],['Ejecución conocida',x=>min(x.play==null?null:x.play/60)],['Fatiga final /10',x=>num(x.fatigue)]
 ].map(([label,read])=><div key={label} className="compare710"><span>{label}</span>{data.map((x,i)=><b key={i}>{read(x)}</b>)}</div>)}
 <p className="note">La comparación usa la duración prevista de cada ciclo (una semana si no se ha indicado). Los registros de ciclos en curso pueden ser parciales. Los minutos de ejercicio incluyen las pausas internas.</p>
 {names.map((name,i)=>data.some(x=>x.rows[i].seconds>0)&&<div className="compare710" key={i}><span>{name} · total</span>{data.map((x,j)=><span key={j}>{x.rows[i].seconds?min(x.rows[i].seconds/60):'—'}</span>)}</div>)}
 </details>
}
export function LoadTrend({d,w,valid,apply}){
 const [choice,C]=useState(''),[step,S]=useState(1),[result,R]=useState(null),[error,E]=useState('')
 const c=choice!==''&&w.targets[+choice]>0?+choice:w.targets.findIndex(x=>x>0)
 const r=result?.w===w&&result.d===d?result.value:null
 function calculate(commit){
  try{
   const next=recommendLoad(d,w,c,{step})
   R({d,w,value:next});E('')
   if(commit){
    if(JSON.stringify(r)!==JSON.stringify(next))return E('Los datos han cambiado. Revisa la propuesta actualizada.')
    if(next.to!==next.from)apply(c,next.to)
   }
  }catch(e){R(null);E(e.message)}
 }
 return <details className="trend710"><summary>Carga de las últimas cuatro semanas</summary>
 <div className="grid"><label>Técnica<select value={c} onChange={e=>{C(e.target.value);R(null)}}>{names.map((x,i)=>w.targets[i]>0&&<option key={i} value={i}>{x}</option>)}</select></label>
 <label>Ajuste en minutos<input type="number" min="1" max="15" step="1" value={step} onChange={e=>{S(e.target.value===''?'':+e.target.value);R(null)}}/></label></div>
 <button className="wide soft" disabled={!valid||c<0} onClick={()=>calculate(false)}>Comparar semanas</button>
 {error&&<p role="alert">{error}</p>}
 {r&&<><h3>{r.kind} · {names[c]}</h3><p>{r.reason}</p><QualityEvidence quality={r.quality}/>
 <div className="compare710"><b>Desde</b><b>Registro / objetivo</b><b>Fatiga final</b></div>
 {r.weeks.map(x=><div className="compare710" key={x.start}><span>{date(x.start)}{x.open?' *':''}</span><b>{x.rows[c].seconds?num(x.rows[c].seconds/60):'—'} / {x.targets?.[c]??'—'} min</b><span>{num(x.fatigue)}{x.fatigue!=null?'/10':''}</span></div>)}
 <p className="note">Semanas completas anteriores al borrador y a la semana en curso. Fatiga media de todas las sesiones cerradas con valoración. * Sesión abierta.</p>
 {r.from!==r.to&&<div className="offer710"><b>Objetivo · {r.from} → {r.to} min</b><p>Minutos nuevos · {r.before} → {r.after}</p><button className="wide dark" onClick={()=>calculate(true)}>Probar en el borrador</button></div>}
 <details><summary>Tiempo, esfuerzo y resultados</summary>{r.weeks.map(x=><div key={x.start} className="w72choice"><b>{date(x.start)} · {x.sessions} sesiones cerradas</b><p>Semana completa · {x.seconds?min(x.seconds/60):'—'} de ejercicio · {min(x.goal)} previstos</p><p>Ejecución conocida · {min(x.play==null?null:x.play/60)} ({x.known}/{x.entries} registros)</p><p>{names[c]} · {x.rows[c].good} días satisfactorios · esfuerzo medio {num(x.rows[c].effort)} / 10</p>{!!x.rows[c].missing&&<p>Faltan tiempos de esta técnica.</p>}</div>)}</details></>}
 </details>
}
