// @ts-nocheck
'use client'
import {Title} from './Title'
import {useState} from 'react'
import {dateText} from './agenda.mjs'
import {names} from './week.mjs'
import {personalReview,confirmPersonal} from './personal-review.mjs'
import {aims} from './week-replacement.mjs'

export function PersonalReview({d,w,initial,accept,close,disabled}){
 const [view,set]=useState(initial),[checked,mark]=useState(false),[error,fail]=useState('')
 const links=[...new Set(view.changes.flatMap(x=>x.goalLinks||[]))]
 function change(patch){
  try{set(personalReview(d,w,{...view.request,...patch}));mark(false);fail('')}
  catch(e){fail(e.message)}
 }
 function flag(c){
  const flags=view.next.priorities||w.targets.map(()=>false)
  change({priority:flags.map((x,i)=>i===c?!x:x)})
 }
 function apply(){
  try{accept(confirmPersonal(d,w,view,{approved:true,keepGoals:checked}))}catch(e){fail(e.message)}
 }
 return <div className="w71 series737 review743">
 <small>Semana del {dateText(w.start)}</small><h3>Propuesta personal</h3>
 <p className="note">Marca tus prioridades para repartir el tiempo disponible. Los cambios solo afectarán a las sesiones nuevas.</p>
 {view.rows.map(r=><div key={r.c} className="week737">
 <div className="line737"><b><Title>{names[r.c]+' · '+(r.pick?.to??r.target)+' min'}</Title></b>
 <button className={r.priority?'chosen':'soft'} aria-label={'Priorizar '+names[r.c]} aria-pressed={r.priority} onClick={()=>flag(r.c)}>{r.priority?'✓ Prioridad':'Priorizar'}</button></div>
 {r.goal&&<small>Objetivo personal</small>}
 {r.reason&&<b className="reason743">{r.reason}</b>}
 {r.note&&<small>{r.note}</small>}
 {!!r.options?.length&&<label>Ajuste para {names[r.c].toLowerCase()}
 <select value={r.pick?.id||''} onChange={ev=>change({picks:{...view.request.picks,[r.c]:ev.target.value}})}>
 <option value="">Mantener el plan</option>
 {r.options.map(x=><option key={x.id} value={x.id}>{x.aim?aims[x.aim]:'Reducir de '+r.target+' a '+x.to+' min'}</option>)}
 </select></label>}
 {r.pick?.offer&&<div className="choice743">
 <small>{r.pick.offer.left}</small><b>→ {r.pick.offer.right}</b>
 {r.pick.offer.diff.map(x=><small key={x.label}>{x.label} · {x.left} → {x.right}</small>)}
 {r.pick.offer.reset&&<small>Se retiran los ajustes semanales del ejercicio sustituido.</small>}
 <small>Se conserva el objetivo de minutos.</small></div>}
 </div>)}
 <h3>{view.before===view.after?view.after:view.before+' → '+view.after} min de ejercicios nuevos</h3>
 {view.losses.map(x=><p className="hint" key={x}>Menos tiempo por el cambio de prioridad · {x}</p>)}
 <details><summary>Ver reparto por día</summary>
 {view.days.map(s=><div key={s.date} className="week737">
 <b>{dateText(s.date,{weekday:'short',day:'numeric'})} · {s.from!==s.to?s.from+' → ':''}{s.to} min</b>
 <small>{s.chunks.map((n,c)=>n?names[c]+' '+n:null).filter(Boolean).join(' · ')||'Sin sesión nueva'}</small>
 </div>)}</details>
 {!!links.length&&<div className="goal740"><b>{links.join(' · ')}</b>
 <label><input type="checkbox" checked={checked} onChange={ev=>mark(ev.target.checked)}/>Mantener mis metas y usar las variantes solo esta semana</label>
 <small>Los ejercicios nuevos tendrán su propio historial.</small></div>}
 {error&&<p role="alert">{error}</p>}
 <button className="wide dark" disabled={disabled||!!links.length&&!checked} onClick={apply}>{view.changes.length?'Usar propuesta y revisar sesiones':'Revisar sesiones sin cambios'}</button>
 <button className="wide flat" onClick={close}>Volver sin aplicar</button>
 </div>
}
