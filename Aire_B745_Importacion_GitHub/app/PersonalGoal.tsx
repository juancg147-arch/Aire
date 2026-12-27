// @ts-nocheck
'use client'
import {QualityEvidence} from './QualityEvidence'
import {useState,useMemo} from 'react'
import {names,weekOptions} from './week.mjs'
import {dateText} from './agenda.mjs'
import {intentions,activeGoals,exerciseName,goalProposal,goalTitle,differentGoal} from './personal-goal.mjs'

export function GoalFields({d,g,update}){
 const c=g.focusCategory
 const choices=useMemo(()=>Number.isInteger(c)?weekOptions(d)[c]||[]:[],[d,c])
 function set(k,value){if(value==='')delete g[k];else g[k]=value;update()}
 return <><label>Técnica semanal<select value={c??''} onChange={e=>{delete g.focusExercise;set('focusCategory',e.target.value===''?'':+e.target.value)}}><option value="">Sin vincular</option>{names.map((n,i)=><option key={i} value={i}>{n}</option>)}</select></label>
 {Number.isInteger(c)&&<>
 <label>Enfoque<select value={g.focusMode||'focus'} onChange={e=>set('focusMode',e.target.value)}>{Object.entries(intentions).map(([v,n])=><option key={v} value={v}>{n}</option>)}</select></label>
 <label>Minutos semanales<input type="number" inputMode="numeric" min="1" max="10080" placeholder="Usar los de la semana" value={g.focusMinutes??''} onChange={e=>set('focusMinutes',e.target.value===''?'':+e.target.value)}/></label>
 <label>Ejercicio de Biblioteca<select value={g.focusExercise||''} onChange={e=>set('focusExercise',e.target.value)}><option value="">Mantener el de la semana</option>
 {g.focusExercise&&!choices.some(e=>e.id===g.focusExercise)&&<option value={g.focusExercise}>Ejercicio no disponible</option>}
 {choices.map(e=><option key={e.id} value={e.id}>{exerciseName(e.b)}</option>)}</select></label>
 {g.focusMode==='progress'&&<label>Paso de carga (1–15 min)<input type="number" min="1" max="15" value={g.focusStep??''} placeholder="1" onChange={e=>set('focusStep',e.target.value===''?'':+e.target.value)}/></label>}
 </>}</>
}
export function PersonalGoal({d,w,apply,valid}){
 const goals=activeGoals(d),[index,I]=useState(0),[result,R]=useState(null),[error,E]=useState('')
 const g=goals[index]||goals[0],r=result?.w===w&&result.d===d&&result.g===g?result.value:null
 function preview(commit,usePersonal=false){
  try{
   const next=goalProposal(d,w,g,{usePersonal:commit?r.usePersonal:usePersonal})
   E('');R({w,d,g,value:next})
   if(commit){
    if(JSON.stringify(r)!==JSON.stringify(next))return E('Hay cambios. Revisa la propuesta actualizada.')
    apply(next.next,next.c);R(null)
   }
  }catch(e){R(null);E(e.message)}
 }
 return <details className="personal711"><summary>Mis objetivos técnicos{goals.length?' · '+goals.length:''}</summary>
 {!g?<p className="note">En Planificación → Ciclos, abre Objetivos técnicos y revisión y elige una técnica semanal.</p>:<>
 <label>Objetivo<select value={goals.indexOf(g)} onChange={e=>{I(+e.target.value);R(null);E('')}}>{goals.map((x,i)=><option key={i} value={i}>{names[x.focusCategory]} · {goalTitle(x)}</option>)}</select></label>
 <p>{intentions[g.focusMode||'focus']} · {g.focusMinutes?g.focusMinutes+' min':'Minutos de la semana'}</p>
 {g.task&&g.title&&<p className="note">{g.task}</p>}
 {differentGoal(w,g)?<>
 <p className="note">Borrador · {w.targets[g.focusCategory]} min. Puedes revisar la carga desde el borrador o usar tu meta sin añadir otro incremento.</p>
 {w.targets[g.focusCategory]>0&&<button disabled={!valid} className="wide soft" onClick={()=>preview(false)}>Revisar desde {w.targets[g.focusCategory]} min</button>}
 <button disabled={!valid} className="wide soft" onClick={()=>preview(false,true)}>Ver propuesta con mi meta de {g.focusMinutes} min</button>
 </>:<button disabled={!valid} className="wide soft" onClick={()=>preview(false)}>Ver propuesta para mi objetivo</button>}
 {error&&<p role="alert">{error}</p>}
 {r&&<section><h3>{r.label} · {names[r.c]}</h3><p>{r.reason}</p><QualityEvidence quality={r.quality}/>
 <b>Objetivo semanal · {r.from} → {r.to} min</b>
 <p className="note">{Number((r.actual/60).toFixed(1)).toLocaleString('es-ES')} min registrados · {r.planned} min ya programados</p>
 <details><summary>Resultados previos de {names[r.c].toLowerCase()}</summary>{r.history.map(x=><p key={x.start}>Desde {dateText(x.start,{day:'numeric',month:'short'})} · {x.seconds?Number((x.seconds/60).toFixed(1)).toLocaleString('es-ES'):'—'} / {x.target??'—'} min · {x.days} días satisfactorios{x.missing?' · Faltan tiempos':''}</p>)}</details>
 {r.previous&&<p className="note">Sustituye a {r.previous}</p>}<p>{r.exercise}</p>
 {r.pending&&<p className="note">Referencia pendiente de verificación</p>}
 {r.reset&&<p className="w72warn">El cambio de ejercicio restablece los ajustes y el tempo de esta técnica en el borrador.</p>}
 <p>{r.days.map(x=>dateText(x.date,{weekday:'short',day:'numeric'})+' · '+x.min+' min').join(' / ')||'Sin sesiones nuevas de esta técnica.'}</p>
 {!!r.changes.length&&<small>Minutos nuevos por técnica</small>}
 {r.changes.map(x=><div key={x.c} className="w71task"><span>{names[x.c]}</span><b>{x.from} → {x.to} min</b></div>)}
 {!!r.remaining&&<p>Quedan {r.remaining} min enteros sin cubrir.</p>}
 {r.protected&&<p className="w72warn">Otra prioridad perdería minutos. Revisa la disponibilidad antes de continuar.</p>}
 <button className="wide dark" disabled={r.protected||!valid} onClick={()=>preview(true)}>Probar objetivo en el borrador</button></section>}
 </>}</details>
}
