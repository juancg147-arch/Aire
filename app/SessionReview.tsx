// @ts-nocheck
'use client'
import {TimeSummary} from './TimeSummary'
import {sessionReview} from './session-review.mjs'
import {sessionTimes} from './clock.mjs'
import {clock} from './engine.mjs'
import {Identity} from './ExerciseIdentity'
import {sessionContent,contentText} from './coverage.mjs'
import {many} from './words.mjs'
export function SessionReview({d,s,record,brief=false}){
 const {completed,pending,review,missing,plan,before,after}=sessionReview(d,s)
 const changes=plan&&[plan.added&&plan.added+' añadidos',plan.substituted&&plan.substituted+' sustituidos',plan.omitted&&plan.omitted+' retirados'].filter(Boolean)
 const times=brief&&sessionTimes(s)
 const content=sessionContent(s),short=content?.rows.filter(x=>x.state!=='completo')
 const detail=<>
 {content&&<p>Contenido previsto · {content.completo} {content.completo===1?'completo':'completos'} · {content.parcial} {content.parcial===1?'parcial':'parciales'} {content.soloTiempo>0&&' · '+content.soloTiempo+' solo con tiempo'} · {content.sinMedicion} sin medición</p>}
 {short?.length>0&&<details><summary>Sin contenido completo registrado · {short.length}</summary>{short.map(x=><div className="pending719" key={x.j}><Identity b={s.items[x.j]} r={s.results[x.j]} meta={false}/><small>{contentText[x.state]} · {x.detail}</small></div>)}</details>}
 {plan&&<p>Plan original · {plan.done} de {plan.total} {content?'terminados':'completados'}{'\u00a0· '}{plan.minutes} min de ejercicios previstos</p>}
 {changes?.length>0&&<p>{changes.join(' · ')}</p>}
 <TimeSummary s={s} recordedOnly/></>
 const unfinished=!!pending.length&&<details><summary>Sin completar · {pending.length}</summary>{pending.map(j=><div className="pending719" key={j}><Identity b={s.items[j]} r={s.results[j]} meta={false}/></div>)}</details>
 return <div className="recap719">
 <div className="totals719"><b><strong>{completed} de {s.items.length}</strong> ejercicios {content?'terminados':'completados'}</b>{!brief&&!!pending.length&&<span>{pending.length} {pending.length===1?"pendiente":"pendientes"}</span>}</div>
 {brief?<p className="time719">{times.measured?<><strong>{clock(times.total)}</strong> registrados</>:'Sin tiempo registrado'}</p>:detail}
 {missing.length>0&&(!brief||times.measured)&&<p>{many(missing.length,'ejercicio')} sin tiempo registrado</p>}
 {(before!==null||after!==null)&&<p>Fatiga · Antes {before==null?'—':before+'/10'} · Después {after==null?'—':after+'/10'}</p>}
 {s.done&&s.feel&&<p>{s.feel}</p>}
 {review.length>0&&<div className="review719"><h3>Para repasar · {review.length}</h3>
 {review.map(({j,why,stats})=><details key={j}><summary><span><Identity b={s.items[j]} r={s.results[j]} meta={false}/><small>{why}</small></span></summary>
 <p>Ejercicio {j+1} · {s.results[j].done?(content?'Terminado':'Completado'):'Parcial'}</p>
 {!!stats.length&&<p>{stats.join(' · ')}</p>}
 {s.results[j].note&&<p>{s.results[j].note}</p>}
 {record&&<button className="wide soft" onClick={()=>record(j)}>Ver registro del ejercicio</button>}
 </details>)}</div>}
 {brief?<div className="plain202"><details><summary>Detalle de la sesión</summary>{detail}</details>{unfinished}</div>:unfinished}
 </div>
}
