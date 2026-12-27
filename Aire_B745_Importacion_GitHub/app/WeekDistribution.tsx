// @ts-nocheck
'use client'
import {distribution} from './week-spacing.mjs'
import {names} from './week.mjs'
import {dateText} from './agenda.mjs'
const short=d=>dateText(d,{weekday:'short',day:'numeric'})
const fmt=n=>Number(n.toFixed(1)).toLocaleString('es-ES')
const cellText=x=>[short(x.date),x.label,x.seconds>0&&fmt(x.seconds/60)+' min registrados',x.unknown&&'tiempo sin confirmar',x.planned>0&&x.planned+' min en agenda',x.added>0&&x.added+' min nuevos'].filter(Boolean).join(' · ')
export function WeekDistribution({preview,selected,toggle,baseline}){
 const rows=distribution(preview,selected),spaced=preview.spacing
 if(!rows.length)return null
 return <details className="distribution79"><summary>Reparto por días{spaced.length?' · '+spaced.length+' con separación':''}</summary>
 <p className="note">Marca una técnica para dejar al menos un día entre sesiones. Se omiten los días de recuperación y descarga para esa técnica. Solo afecta a esta propuesta.</p>
 <div className="days79" aria-hidden="true"><span>Técnica</span>{['L','M','X','J','V','S','D'].map(x=><b key={x}>{x}</b>)}</div>
 {rows.map(r=><div key={r.c} className="tech79">
 <div className="days79"><label><input type="checkbox" checked={spaced.includes(r.c)} disabled={!preview.goals[r.c].target} onChange={()=>toggle(r.c)}/>{names[r.c]}</label>
 {r.cells.slice(1,-1).map(x=><span className={x.added?'new79':x.active?'old79':''} key={x.date} title={cellText(x)} aria-label={cellText(x)}>{x.active?x.unknown?'?':fmt(x.seconds/60+x.planned+x.added):'–'}</span>)}</div>
 <details><summary>{r.added} min nuevos{r.adjacent?' · Días consecutivos':''}</summary>
 {r.cells.filter(x=>x.active||x.label).map(x=><p className="note" key={x.date}>{cellText(x)}</p>)}
 {!r.cells.some(x=>x.active||x.label)&&<p className="note">Sin actividad.</p>}
 </details></div>)}
 <p className="note">Minutos de ejercicio con pausas internas. Verde incluye la propuesta seleccionada. Gris indica actividad previa o en agenda. ? indica tiempo sin confirmar.</p>
 {spaced.length>0&&<div className="compare79"><b>Con todas las fechas seleccionadas</b>
 {preview.goals.map(g=>baseline[g.c]!==g.added&&<div className="w71task" key={g.c}><span>{names[g.c]}</span><b>{baseline[g.c]} → {g.added} min nuevos</b></div>)}
 {preview.goals.every(g=>baseline[g.c]===g.added)&&<p className="note">Se mantienen los minutos de cada técnica.</p>}
 <button className="flat" onClick={()=>toggle(null)}>Restablecer reparto inicial</button></div>}
 </details>
}
