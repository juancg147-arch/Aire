// @ts-nocheck
'use client'
import {ChevronRight} from 'lucide-react'
import {weekComparison} from './week-comparison.mjs'
import {exerciseName} from './personal-goal.mjs'
import {names} from './week.mjs'
import {SessionReview} from './SessionReview'

function Planned({b}){
 const params=[b.min!==''&&b.min!=null&&b.min+' min',+b.bpm>0&&b.bpm+' BPM',b.sub,b.reg,
  b.attempt&&b.attempt+' rep.',b.play!==''&&b.play!=null&&b.play+' s por repetición',
  b.rest!==''&&b.rest!=null&&b.rest+' s de pausa',b.articulation,b.dynamic]
 return <>{params.filter(Boolean).join(' · ')||'Sin parámetros conservados'}</>
}

function Execution({record:x}){
 if(!x.present)return <p>Sin registro</p>
 const {r,b,times:t,coverage:v}=x
 const seconds=(k,n)=>v[k]?Number(n.toFixed(2))+' s':'—'
 return <>
 <p><b>Realizado</b> · {x.tempos.length?x.tempos.join(' / ')+' BPM':'Sin tempo registrado'}
 {r.reg&&' · '+r.reg}{x.attempts!=null&&' · Intentos '+x.attempts}{x.corrected>0&&' · Corregido ('+x.corrected+')'}</p>
 {x.changed&&<p>Condiciones distintas {[r.reg||b.reg,r.sub||b.sub,r.variant||b.variant,b.articulation,b.dynamic].filter(Boolean).join(' · ')}</p>}
 <p>Total {seconds('total',t.total)} · Efectivo {seconds('play',t.play)} · Pausas {seconds('rest',t.shortRest)} · Otros {seconds('other',t.other)}
 {t.unknown>0&&' · Sin clasificar '+seconds('total',t.unknown)}</p>
 <p><b>{x.favorable?'Favorable':!r.rating?'Sin valoración':'Sin evidencia favorable'}</b>
 {r.rating?' · '+r.rating+'/5':''}{x.warning&&' · '+x.warning}
 {x.tempos.length>1&&' · Sin comparación entre tempos'}</p>
 </>
}

export function WeekComparison({d,period}){
 const v=weekComparison(d,period)
 if(!v.groups.length&&!v.labels.length)return null
 return <details className="row715" style={{overflowWrap:'anywhere'}}>
 <summary><span><b>Semana anterior · Por ejercicio</b>
 <small>{v.count} registros · {v.timed} con tiempo · {v.favorable} favorables</small></span><ChevronRight size={18}/></summary>
 <p>El total incluye pausas internas y excluye las pausas entre tandas. El tiempo efectivo mide solo la ejecución. El guion indica que falta el dato.</p>
 <small>Los registros abiertos son provisionales. Solo se valora como favorable un ejercicio completado en una sesión completa.</small>
 {v.labels.map(x=><p key={x.date}>{x.date} · {x.label}</p>)}
 {v.groups.map(([c,rows])=><details key={c}>
 <summary style={{paddingBlock:12,cursor:"pointer"}}><b>{names[c]} · {rows.length}</b></summary>
 {rows.map(({p,current,record,s,planned,title,status,reason},i)=><article key={i} style={{borderTop:'1px solid var(--line)',paddingBlock:10}}>
 <b>{exerciseName(p||current||record.b)}</b>
 <p>{title} · {status}</p>
 <small>{planned?'Prevista '+planned:'Sin agenda'}{s&&' · Sesión '+s.date}</small>
 {p&&<p><b>Original</b> · <Planned b={p}/></p>}
 {current&&<p>Plan vigente, sin instantánea original · <Planned b={current}/></p>}
 {reason&&<p>{reason}</p>}
 {record&&!record.r.done&&record.present&&<small>Ejercicio incompleto</small>}
 {record&&<><Execution record={record}/>
 <details><summary>Sesión de origen · Ejercicio {record.j+1}</summary>
 <SessionReview d={d} s={s}/></details></>}
 </article>)}
 </details>)}
 </details>
}
