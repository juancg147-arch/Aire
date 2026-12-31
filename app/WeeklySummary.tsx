// @ts-nocheck
'use client'
import {useState} from 'react'
import {ChevronRight,Undo2} from 'lucide-react'
import {weeklySummary,checkSummary} from './weekly-summary.mjs'
import {focusRows,withoutChoice} from './week-focus.mjs'
import {WeekProgression} from './WeekProgression'
import {WeekComparison} from './WeekComparison'
import {WeekStates} from './WeekStates'
import {QualityEvidence} from './QualityEvidence'
import {dateText} from './agenda.mjs'
import {names} from './week.mjs'
import {Title} from './Title'
const num=n=>Number(n.toFixed(1)).toLocaleString('es-ES')
const short=d=>dateText(d,{day:'numeric',month:'short'})
const day=d=>dateText(d,{weekday:'short',day:'numeric'})
const timing=x=>x.seconds?num(x.seconds/60)+' min':x.missing?'Sin tiempo':'Sin registro'
function Reason({item}){
 return <><b>{item.title}</b><p>{item.reason}</p>
 {!!item.impact?.length&&<small>Reparto de minutos nuevos · {item.impact.join(' / ')}</small>}
 <QualityEvidence quality={item.quality}/></>
}
export function WeeklySummary({d,w,valid,accept,mode,initial,focusSession}){
 const [state,set]=useState(()=>initial?.w===w&&initial?.d===d?initial:null),[error,fail]=useState(initial?.error||'')
 const [only,filter]=useState(false),[removalError,removalFail]=useState('')
 const view=state?.w===w&&state.d===d?state.data:null
 const ids=view?.chosen.map(x=>x.id)||[]
 function run(action,id){
  try{
   fail('');removalFail('')
   if(action==='remove'){
    try{set({d,w,data:withoutChoice(d,w,view,id)})}catch(e){removalFail(e.message)}
    return
   }
   if(action==='close'){filter(false);set(null);mode(false);return}
   if(action==='apply'){const next=checkSummary(d,w,view);accept(next,view.chosen);return}
   if(action==='add')checkSummary(d,w,view)
   const selected=action==='add'?[...ids,id]:action==='undo'?ids.slice(0,-1):[]
   set({d,w,data:weeklySummary(d,w,selected)});mode(true)
  }catch(e){fail(e.message);set(null);mode(false)}
 }
 const prev=view?.previous,week=view?.week
 const rows=view?focusRows(view,focusSession):[]
 const attention=rows.filter(x=>x.attention).length
 const visible=only?rows.filter(x=>x.attention||x.chosen||x.focus):rows
 return <div className="summary715">
 {!view&&<button className="wide soft" disabled={!valid} onClick={()=>run('open')}>Revisión semanal<ChevronRight size={18}/></button>}
 {error&&<p role="alert">{error}</p>}
 {view&&<div className="body715">
 <div className="columns715">
 <div><h3>Semana anterior</h3><small>{short(prev.start)} – {short(prev.end)} · {prev.closed?'Cerrada':'Provisional'}</small>
 <strong>{num(prev.work/60)} min {prev.goal!=null?'de '+prev.goal+' previstos':''}</strong>
 <p>{prev.done} {prev.done===1?'sesión completa':'sesiones completas'} · {prev.partial} {prev.partial===1?'parcial':'parciales'}</p>
 {!prev.available&&<p>Sin planificación ni registros anteriores.</p>}
 {!prev.closed&&<p>El periodo sigue abierto. Para valorar la carga se usan semanas completas anteriores y los resultados recientes.</p>}
 {!!prev.missing&&<p>Ejercicios sin duración · {prev.missing}</p>}
 {!!prev.fatigue&&<p className="w72warn">Avisos de fatiga · {prev.fatigue}</p>}</div>
 <div><h3>Semana en preparación</h3><small>{short(w.start)} – {short(week.days[6].date)}</small>
 <strong>{week.work} min nuevos</strong><p>{week.count} {week.count===1?'sesión':'sesiones'} · {week.pause} min de pausas entre tandas</p>
 <p>{week.left>0?num(week.left)+' min del objetivo sin repartir':'Objetivos de tiempo cubiertos'}</p>
 {ids.length>0&&<small>Antes de los cambios · {view.baseline.work} min nuevos</small>}</div>
 </div>
 <WeekComparison d={d} period={prev}/>
 <WeekStates d={d} period={prev}/>
 <div className="focus727">
 <h3>Revisión por técnica</h3>
 {rows.length>0&&<button className="flat" aria-pressed={only} onClick={()=>filter(!only)}>{only?'Ver todas · '+rows.length:'Por revisar · '+attention}</button>}
 </div>
 {view.revisit.length>0&&<p><b>Para retomar · {view.revisit.length}</b> · Sesiones cerradas en los últimos 7 días.</p>}
 {rows.length>0?<p>Prueba una alternativa por técnica. Los minutos de cada día corresponden a sesiones nuevas.</p>:<p>Sin objetivos ni registros para comparar. Añade minutos en Tiempo.</p>}
 {!visible.length&&only&&rows.length>0&&<p role="status">No hay técnicas pendientes de revisión.</p>}
 {visible.map(x=><details key={x.c} open={x.focus||undefined} className="row715 technique727" data-category={x.c}>
 <summary><span><b>{names[x.c]}</b>{x.priority&&<em>Prioridad</em>}<small className="reason727"><Title>{x.reason}</Title></small>
 {(x.chosen?.step||x.options.some(o=>o.step))&&<small className="step736">{(x.chosen?[x.chosen]:x.options).filter(o=>o.step).map(o=>o.step.kind+' · '+o.step.from+' → '+o.step.to+' min').join(' · ')}</small>}
 <small>{x.target?'Objetivo · '+x.target+' min':''}{x.actions>0?(x.target?' · ':'')+x.actions+(x.actions===1?' opción':' opciones'):''}</small></span>
 <span data-rank={x.rank}>{x.label}<ChevronRight size={15}/></span></summary>
 <WeekProgression d={d} row={x}/>
 <p>Semana anterior · {timing(x)}{x.previous!=null?' / '+x.previous+' min previstos':''}{!prev.closed?' · Provisional':''}</p>
 {x.slots.some(s=>s.minutes||s.old)&&<div className="days727" role="group" aria-label={'Minutos nuevos de '+names[x.c]}>
 {x.slots.map((s,i)=><div key={s.date} role="group" data-active={s.minutes>0} aria-label={dateText(s.date)+', '+s.minutes+' min'}>
 <span>{'LMXJVSD'[i]}</span><b>{s.minutes||'–'}</b>
 {s.old!==s.minutes&&<del aria-label={'Antes '+s.old+' min'}>{s.old}</del>}</div>)}
 </div>}
 {x.slots.some(s=>s.old!==s.minutes)&&<small>Los minutos tachados indican el reparto inicial.</small>}
 {x.recent.map(r=><div key={r.id} className="option715 revisit727">
 <b>{r.name}</b><small>{short(r.date)} · {r.source} · {r.why}</small>
 {r.action?<><p>{r.action.reason}</p><button className="soft wide" disabled={!valid} onClick={()=>run('add',r.action.id)}>Probar sustitución</button></>:<p>{r.status}</p>}
 {!!r.alternatives?.length&&<><small>Solo en las sesiones nuevas de esta técnica.</small>
 {r.alternatives.map(a=><button key={a.id} className="soft wide" disabled={!valid} onClick={()=>run('add',a.id)}>{a.title}</button>)}</>}
 {r.unavailable&&<small>Revisa las tandas o los parámetros en Ejercicios para ver otros ajustes.</small>}
 </div>)}
 {x.exercise&&x.target>0&&!x.recent.some(r=>r.name===x.exercise)&&<b>{x.exercise}</b>}
 <p><Title>{'Semana en preparación · '+num(x.actual/60)+' min registrados · '+num(x.planned)+' programados · '+x.added+(x.added===1?' nuevo':' nuevos')+(x.priority?' · Prioridad':'')}</Title></p>
 {x.missing&&x.rank!==3&&<p>Faltan tiempos anteriores de esta técnica.</p>}
 {prev.closed&&x.previous>0&&!x.missing&&x.seconds<x.previous*60&&x.rank!==3&&<p>{x.seconds>0?num(x.previous-x.seconds/60)+' min por debajo del objetivo anterior.':'Sin tiempo registrado la semana anterior.'}</p>}
 {x.left>0&&x.rank!==1&&<p className="w72warn">Quedan {num(x.left)} min sin repartir. Revisa la disponibilidad y las tandas.</p>}
 {x.chosen&&<div className="option715"><Reason item={x.chosen}/></div>}
 {x.options.map(o=><div className="option715" key={o.id}><Reason item={o}/>
 <button className="soft wide" aria-label={'Probar esta opción de '+names[x.c]+' · '+o.title} disabled={!valid} onClick={()=>run('add',o.id)}>Probar esta opción</button></div>)}
 {x.notes.map((item,i)=><div className="option715" key={i}><Reason item={item}/></div>)}
 </details>)}
 <div className="selected715" role="status">{ids.length>0?<><b>Simulación · {ids.length} {ids.length===1?'cambio':'cambios'}</b>
 {view.chosen.map((x,i)=><div className="change727" key={x.id}><small>{names[x.c]} · {x.title}</small>
 {i<ids.length-1&&<button className="flat" aria-label={'Quitar cambio de '+names[x.c]} onClick={()=>run('remove',x.id)}>Quitar</button>}</div>)}
 {removalError&&<p role="alert">{removalError}</p>}
 <button className="flat" onClick={()=>run('undo')}><Undo2 size={16}/>Quitar último cambio</button></>:<small>Sin cambios seleccionados</small>}</div>
 <h3>Reparto por día</h3>
 {week.days.map((x,i)=>{
 const old=view.baseline.days[i]
 return <div className="day715" key={x.date}><b>{day(x.date)}</b>
 <span>{x.label&&<small>{x.label}</small>}
 {!!(x.used||x.existing)&&<small>{x.used} min ya programados</small>}
 {!!x.actual&&<small>{num(x.actual/60)} min registrados</small>}
 {x.work>0?<>{x.chunks.map((n,c)=>n>0?names[c]+' '+n:null).filter(Boolean).join(' · ')}{x.minutes>x.work&&<small>Pausas entre tandas · {x.minutes-x.work} min</small>}</>:x.locked||'Sin sesión nueva'}</span>
 <b>{old.minutes!==x.minutes?old.minutes+' → ':''}{x.minutes} min</b></div>})}
 <p>Los minutos nuevos de cada día incluyen las pausas entre tandas. Al cerrar esta revisión se descartan las opciones sin aplicar.</p>
 <div className="w71footer w75footer"><button className="dark wide" disabled={!valid} onClick={()=>run('apply')}>{ids.length?'Usar cambios y ver reparto':'Ver reparto sin cambios'}</button>
 <small>La agenda solo cambia al confirmar las sesiones.</small>
 <button className="wide flat" onClick={()=>run('close')}>Volver sin aplicar</button></div>
 </div>}
 </div>
}
