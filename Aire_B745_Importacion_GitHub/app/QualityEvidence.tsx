// @ts-nocheck
'use client'
import {dateText} from './agenda.mjs'
const short=d=>dateText(d,{day:'numeric',month:'short'})
export function QualityEvidence({quality:q}){
 if(!q)return null
 const windows=q.weeks?[...q.weeks,q.current]:[q]
 return <details className="quality714">
 <summary>Qué registros se han tenido en cuenta</summary>
 {q.name&&<b>{q.name}</b>}
 {windows.map(x=><div key={x.from}>
 <strong>{x===q.current?'Esta semana':short(x.from)+' – '+short(x.to)}{x.pulse?' · '+x.pulse+' BPM':''}</strong>
 {x.days.map(day=><div key={day.date}>
 <span>{short(day.date)} · {day.good?'Favorable':'Revisar'}</span>
 <small>{day.session}</small>
 <small>{day.stats.join(' · ')||'Sin valoración'}{!day.measured?' · Sin tiempo':''}</small>
 </div>)}
 {!x.days.length&&<small>Sin días completos comparables.</small>}
 {x.different?.map((e,i)=><small key={i}>{short(e.date)} · {e.reason} · Fuera de la comparación</small>)}
 {x.other>(x.different?.length||0)&&<small>Otros registros no comparables · {x.other-(x.different?.length||0)}</small>}
 {x.missingTempo&&<small>Falta un tempo único para comparar.</small>}
 {x.partial&&<small>Hay registros parciales.</small>}
 {x.warning&&<small>Aviso de la categoría · {x.warning}</small>}
 </div>)}
 <p className="note">Se revisan los dos últimos días comparables de cada semana. Cuenta la última ejecución completa de cada día. Para un resultado favorable se pide una valoración de 4 o 5, sonido y control de 4 o 5, esfuerzo de hasta 5 y todos los intentos limpios cuando se hayan anotado esos datos opcionales.</p>
 </details>
}
