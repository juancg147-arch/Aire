// @ts-nocheck
'use client'
import {useMemo,useState} from 'react'
import {dateText} from './agenda.mjs'
import {names} from './week.mjs'
import {Title} from './Title'
import {aims,previewReplacement} from './week-replacement.mjs'

const date=x=>dateText(x,{weekday:'short',day:'numeric',month:'short'})
const days=rows=>rows.map(([day,n])=>date(day)+' · '+n+' min').join(' / ')||'Sin reparto'
function Preview({offer:v,confirm,disabled}){
 const [checked,mark]=useState(false),[error,fail]=useState('')
 const linked=v.goalLinks.length>0
 const [purpose,confirmPurpose]=useState(false)
 return <>
 <div className="swap740" aria-live="polite">
 <div className="compare739">
 <div><small>Esta semana</small><b><Title>{v.left}</Title></b></div>
 <div><small>Propuesta</small><b><Title>{v.right}</Title></b></div>
 {v.diff.map(x=><div key={x.label} className="pair739"><small>{x.label==='Duración'?'Duración en Biblioteca':x.label}</small>
 <span>{x.left}</span><strong>{x.right}</strong></div>)}
 {!v.changed&&v.ratings.filter(x=>x.change!==null).map(x=><div key={x.key} className="pair739">
 <small>{x.label} · mi valoración</small><span>{x.left}</span><strong>{x.right}</strong></div>)}
 </div>
 {v.reset&&<p className="hint">Se quitarán los ajustes de este ejercicio para la semana. El nuevo ejercicio usará sus parámetros de Biblioteca.</p>}
 {v.aim==='slower'&&<small>Se conserva la subdivisión. Un tempo menor por sí solo no indica menor esfuerzo.</small>}
 <p><b>{v.target} min de objetivo · {v.added} min en sesiones nuevas</b></p>
 {!!v.planned&&<small>Se conservan {v.planned} min ya programados con la configuración anterior.</small>}
 <small>{v.redistributed?'Nuevo reparto · ':''}{days(v.after)}</small>
 {v.redistributed&&<small>Reparto anterior · {days(v.before)}. Revisa las fechas de todas las técnicas al confirmar las sesiones.</small>}
 {v.minimum[0]!==v.minimum[1]&&<small>Mínimo por tanda · {v.minimum[0]} → {v.minimum[1]} min</small>}
 <p className="note">Solo cambia el borrador de esta semana. Se mantienen los minutos objetivo, la rutina original y las sesiones ya programadas.</p>
 </div>
 {v.independent&&<div className="goal740"><b>Ejercicio de otra familia</b>
 <label><input type="checkbox" checked={purpose} onChange={ev=>confirmPurpose(ev.target.checked)}/>Confirmo que sirve para el mismo objetivo técnico</label></div>}
 {linked&&<div className="goal740"><b>Objetivo vinculado · {v.goalLinks.join(' · ')}</b>
 <p>El nuevo ejercicio tendrá su propio historial. No acreditará progreso en el ejercicio de tu objetivo.</p>
 <label><input type="checkbox" checked={checked} onChange={ev=>mark(ev.target.checked)}/>Mantener mi objetivo y usar la alternativa solo esta semana</label></div>}
 {error&&<p role="alert">{error}</p>}
 <button className="wide dark" disabled={disabled||linked&&!checked||v.independent&&!purpose} onClick={()=>{
  try{confirm(v,checked,purpose)}catch(e){fail(e.message)}
 }}>Usar en el borrador</button>
 </>
}
export function WeekReplacement({d,w,view,confirm,close,disabled}){
 const {menu,c}=view
 const [other,include]=useState(false)
 const options=menu.options.filter(x=>x.independent===other)
 const available=Object.keys(aims).filter(k=>options.some(x=>x.reasons.includes(k)))
 const [selected,select]=useState(null),[pick,choose]=useState('')
 const reason=available.includes(selected)?selected:available[0]
 const xs=options.filter(x=>x.reasons.includes(reason))
 const id=xs.find(x=>x.id===pick)?.id||xs[0]?.id
 const data=useMemo(()=>{
  if(!id)return null
  try{return {offer:previewReplacement(d,w,c,id,reason)}}catch(e){return {error:e.message}}
 },[d,w,c,id,reason])
 return <div className="w71 series737">
 <button className="flat" onClick={close}>Volver a ejercicios</button>
 <small>{names[c]} · Semana del {date(w.start)}</small><h3>Buscar alternativa</h3>
 {menu.options.some(x=>x.independent)&&<label>Buscar entre<select value={other?'other':'family'} onChange={ev=>{include(ev.target.value==='other');choose('');select(null)}}>
 <option value="family">Variantes vinculadas</option><option value="other">Otros ejercicios valorados de {names[c].toLowerCase()}</option></select></label>}
 {menu.alert&&<p className="hint">Hay un aviso de fatiga. Solo se ofrecen alternativas de menor esfuerzo valorado o con pausas más largas.</p>}
 {menu.changed&&<p className="note">Has modificado la versión de Biblioteca. Se comparan los parámetros de esta semana sin trasladar las valoraciones.</p>}
 {id?<><label>Qué buscas<select value={reason} onChange={ev=>{select(ev.target.value);choose('')}}>
 {available.map(k=><option key={k} value={k}>{aims[k]}</option>)}</select></label>
 {xs.length>1&&<label>Alternativa<select value={id} onChange={ev=>choose(ev.target.value)}>
 {xs.map((x,i)=><option key={x.id} value={x.id}>{i+1}. {x.title}</option>)}</select></label>}
 {data?.error?<p role="alert">{data.error}</p>:<Preview key={JSON.stringify([id,reason,data.offer.goalLinks,data.offer.ratings,data.offer.diff,data.offer.after])} offer={data.offer} {...{confirm,disabled}}/>}
 </>:<p>No hay una variante vinculada que cumpla estos criterios. {menu.options.some(x=>x.independent)?'Puedes consultar otros ejercicios valorados de la misma técnica.':'Revisa las valoraciones en Biblioteca o crea una variante con más descanso.'}</p>}
 <button className="wide flat" onClick={close}>Cancelar</button>
 </div>
}
