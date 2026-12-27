// @ts-nocheck
'use client'
import {WeekReplacement} from './WeekReplacement'
import {canSearch,replacementMenu} from './week-replacement.mjs'
import {exerciseDescription} from './week-trace.mjs'
import {WeeklyDemand} from './Demand'
import {useState,useRef,useMemo} from 'react'
import {ChevronRight} from 'lucide-react'
import {addDays,dateText} from './agenda.mjs'
import {names,weekOptions,weekExercise} from './week.mjs'
import {axes,axisChoices,axisText} from './series-axis.mjs'
import {seriesDraft,previewSeries,reviseSeries,saveSeries,cycleWeeks,weekLine} from './week-series.mjs'

const date=x=>dateText(x,{day:'numeric',month:'short'})
const week=x=>date(x)+' – '+date(addDays(x,6))
const total=w=>w.targets.reduce((n,x)=>n+x,0)
const number=v=>Number(v.toFixed(1)).toLocaleString('es-ES')
const targets=w=>w.targets.map((n,c)=>n?names[c]+' '+n:null).filter(Boolean).join(' · ')
const heading=x=>week(x.start)+' · '+x.phase+' · '+x.total+' min'

export function CycleWeeks({d,c,open}){
 const rows=cycleWeeks(d,c.id)
 if(!rows.length)return null
 return <details className="series737"><summary>Objetivos semanales · {rows.length}</summary>
 {rows.map(x=><div key={x.start} className="week737"><strong>{heading(x)}</strong>
 <small>{targets(x)}</small>
 {(x.changes.length?x.changes:x.parameters).map(change=><small key={change}>{change}</small>)}
 {open&&<button className="flat" onClick={()=>open(x.start)}>Ver calendario<ChevronRight size={16}/></button>}</div>)}
 <small>Los objetivos incluyen todo el estudio de la semana. El microciclo es el destino de las sesiones nuevas.</small>
 </details>
}
export function WeekSeries({d,setup,initial,disabled,onSave,close,go}){
 const {base,max,cycles}=setup
 const [draft,set]=useState(initial),[review,show]=useState(null),[error,fail]=useState('')
 const [picker,openPicker]=useState(null),[repeatBase,repeat]=useState(false)
 const lock=useRef(false),top=useRef(null)
 const jump=()=>top.current?.closest('dialog')?.scrollTo({top:0})
 function change(patch){set({...draft,...patch});fail('')}
 function patch(i,delta){change({weeks:draft.weeks.map((x,j)=>i===j?{...x,...delta}:x)})}
 function reset(c,axis="minutes"){
  try{const next=seriesDraft(d,setup,c,undefined,axis);set({...next,count:draft.count,weeks:next.weeks.map((x,i)=>({...x,cycle:draft.weeks[i].cycle}))});fail('')}
  catch(e){fail(e.message)}
 }
 function calculate(){
  try{repeat(false);show(previewSeries(d,setup,draft));fail('');jump()}catch(e){fail(e.message)}
 }
 function save(){
  if(disabled||!review||lock.current)return
  try{
   lock.current=true
   const receipt=saveSeries(d,review,{approved:true,repeatBase})
   onSave(review.rows[0].cfg,receipt)
  }catch(e){lock.current=false;fail(e.message)}
 }
 const {c,count,step,weeks,info,axis='minutes'}=draft||{}
 const choices=useMemo(()=>weekOptions(d),[d])
 const options=useMemo(()=>c==null?[]:axisChoices(base,choices,c),[base,choices,c])
 const only=!!draft?.onlyExercises
 const entry=choices[c]?.find(x=>x.id===base.exercises[c])
 const alternatives=entry&&canSearch(choices[c],entry)
 const axisDef=axes[axis]
 const summary=w=>weekLine(d,w)
 const rows=review?.rows||[]
 const values=review?[base,...rows.map(x=>x.cfg)]:[]
 const series=values.map((w,i)=>info?(i?rows[i-1].parameter:info.initial):[w.targets[c]])
 const high=Math.max(1,...series.flat().filter(Number.isFinite))
 function openAlternative(index){
  try{
   const w=rows[index].cfg
   openPicker({index,menu:replacementMenu(d,w,c),c});fail('');jump()
  }catch(e){fail(e.message)}
 }
 function back(){openPicker(null);jump()}
 function adjust(index,decision){
  const next=reviseSeries(d,review,index,decision)
  repeat(false);show(next);fail('');back()
 }
 function returnToForm(){
  if(rows.some(r=>r.replaced)&&!confirm('¿Volver a los ajustes iniciales y descartar las sustituciones de esta revisión?'))return
  show(null);fail('');jump()
 }
 if(picker)return <div ref={top}><WeekReplacement d={d} w={rows[picker.index].cfg} view={picker} disabled={disabled} close={back}
 confirm={(offer,keepGoal,samePurpose)=>adjust(picker.index,{offer,approved:true,keepGoal,samePurpose})}/></div>
 const saved=[...(d.weeklyPlans||[])].filter(w=>w.start>base.start&&w.start<=addDays(base.start,35)).sort((a,b)=>a.start.localeCompare(b.start))
 return <div className="w71 series737" ref={top}>
 <small>{week(base.start)} · {total(base)} min de objetivo</small>
 <h3>{review?'Revisar objetivos':'Planificar varias semanas'}</h3>
 {!review&&!!saved.length&&<details open={!max}><summary>Semanas ya guardadas · {saved.length}</summary>
 {saved.map(w=>{
  const line=summary(w)
  return <button key={w.start} className="wide flat" onClick={()=>go(w.start)}><span>{heading(line)}{line.parameters.map(x=><small key={x}>{x}</small>)}</span><ChevronRight size={16}/></button>
 })}</details>}
 {!max?<p>La semana siguiente ya tiene objetivos. Ábrela para seguir desde allí sin sustituir sus ajustes.</p>:!review?<>
 <label>Técnica que quieres ajustar<select value={c} onChange={e=>reset(Number(e.target.value))}>
 {base.targets.map((n,i)=>n>0&&<option key={i} value={i}>{names[i]} · {n} min de base</option>)}</select></label>
 <label>Qué quieres variar<select aria-label="Qué quieres variar" value={only?'exercise':axis} onChange={e=>reset(c,e.target.value)}>
 {options.map(a=><option key={a} value={a}>{axes[a].label}</option>)}{alternatives&&<option value="exercise">Ejercicio</option>}</select></label>
 <WeeklyDemand xs={choices[c]} w={base} c={c} series/>
 {info&&<div className="axis738"><b>{info.name}</b>
 <small>{axisText(info.initial,axis)}{info.sub?' · '+info.sub:''} · {base.targets[c]} min por semana</small>
 {axis==='bpm'&&<small>El tempo cambia sin modificar el tiempo de ejecución ni el descanso.</small>}
 {axis==='rest'&&<small>El paso se aplica a cada pausa. Se conservan las diferencias entre notas.</small>}
 {info.block&&<small className="w72warn">{info.block}</small>}</div>}
 {only&&<p className="note">En la revisión podrás cambiar el ejercicio de una semana y mantener los minutos.</p>}
 {options.length===1&&!alternatives&&<small>Este ejercicio solo admite minutos. Configura primero el tempo o las series en Ejercicios si corresponde.</small>}
 <div className="grid">
 <label>Semanas en total<select value={count} onChange={e=>change({count:Number(e.target.value)})}>{Array.from({length:max},(_,i)=><option key={i} value={i+1}>{i+2} con la base</option>)}</select></label>
 {!only&&<label>{axis==='minutes'?'Paso en minutos':'Paso en '+axisDef.unit}<input aria-label="Tamaño del paso" type="number" inputMode="numeric" min="1" max={axisDef.max} disabled={axisDef.max===1} value={step} onChange={e=>change({step:e.target.value===''?'':Number(e.target.value)})}/></label>}
 </div>
 {!only&&<details><summary>Motivo de la propuesta inicial</summary><p>{draft.reason}</p>
 {info?<><p>El paso se aplica al valor de la semana anterior. Ir más despacio no indica por sí solo que el ejercicio sea más suave.</p>
 {info.evidence.length>0&&<small>Registros comparables · {info.evidence.map(date).join(' y ')}</small>}
 {info.different>0&&<small>Otras condiciones excluidas · {info.different}</small>}</>:<p>La progresión suma un paso y la descarga lo resta. La consolidación mantiene el objetivo anterior. Antes de volver a subir, revisa los resultados.</p>}</details>}
 <p className="base737">1 · {week(base.start)} · Base guardada · {base.targets[c]} min de {names[c]}</p>
 {weeks.slice(0,count).map((x,i)=><div className="week737" key={i}>
 <strong>{i+2} · {week(addDays(base.start,7*(i+1)))}</strong>
 <div className="grid">{!only&&<label>Fase<select aria-label={'Fase de la semana '+(i+2)} value={x.phase} onChange={e=>patch(i,{phase:Number(e.target.value)})}>
 {axisDef.phases.map((p,j)=><option key={j} value={j}>{p}</option>)}</select></label>}
 <label>Microciclo<select aria-label={'Microciclo de la semana '+(i+2)} value={x.cycle} onChange={e=>patch(i,{cycle:e.target.value})}>
 <option value="">Sin ciclo</option>
 {cycles.map(a=><option key={a.id} value={a.id} disabled={!a.capacity}>{a.title}{!a.capacity?' · Completo':''}</option>)}</select></label></div>
 </div>)}
 <small>Se copian los demás objetivos, ejercicios y horarios de la base. Los días con citas o etiquetas quedan sin disponibilidad nueva.</small>
 </>:<>
 <p>{names[c]} · {only?'Ejercicio':axisDef.label} · {values.length} semanas</p>
 <WeeklyDemand xs={choices[c]} w={base} c={c} series/>
 {info&&<div className="axis738"><b>{info.name}</b>
 <small>{base.targets[c]} min por semana{info.sub?' · '+info.sub:''}. Se conserva el resto de parámetros.</small>
 <small>Los cambios afectan a las sesiones nuevas de cada semana. Las ya programadas se conservan.</small></div>}
 {alternatives&&<p className="note">Una sustitución afecta solo a la semana elegida. Las siguientes siguen el plan base.</p>}
 {values.map((w,i)=><div key={w.start} className="week737">
 <div className="line737"><b>{i+1} · {week(w.start)}</b><span>{i?rows[i-1].phase:'Base'}</span></div>
 <small className="caption741">{i?rows[i-1].label:exerciseDescription(weekExercise(base,choices,c))}</small>
 {series[i]&&<div className="line737"><div className="rail737"><span style={{width:100*Math.max(...series[i])/high+'%'}}/></div><b>{axisText(series[i],axis)}</b></div>}
 {axis==='rest'&&series[i]?.length>1&&<details><summary>Pausas por nota</summary>
 {series[i].map((v,j)=><small key={j}>{j+1} · {info.notes[j]||'Nota'} · {v} s</small>)}</details>}
 <small>Objetivo total · {total(w)} min{i?' · '+rows[i-1].cycle:''}</small>
 {i>0&&<>
 {rows[i-1].replaced?<button className="flat" onClick={()=>{try{adjust(i-1,null)}catch(e){fail(e.message)}}}>Deshacer sustitución</button>:
 alternatives&&<button className="soft wide" aria-label={'Buscar alternativa para la semana '+(i+1)} disabled={disabled} onClick={()=>openAlternative(i-1)}>Buscar alternativa</button>}
 {rows[i-1].left>0&&<p className="w72warn">{number(rows[i-1].left)} min del objetivo sin repartir.</p>}
 <details><summary>Ver reparto estimado</summary>
 <p>{targets(w)}</p><p>{rows[i-1].work} min de ejercicios nuevos · {rows[i-1].minutes-rows[i-1].work} min de pausas entre tandas</p>
 {rows[i-1].days.map(x=><small key={x.date}>{date(x.date)} · {x.minutes} min nuevos{x.used?' · '+x.used+' min en agenda':''}{x.label?' · '+x.label:x.events?' · Con cita':''}</small>)}</details>
 </>}
 </div>)}
 {!!review.carry?.length&&<div className="goal740"><b>Ejercicios que se repetirán desde la base</b>
 {review.carry.map(x=><small key={x}>{x}</small>)}
 <label><input type="checkbox" checked={repeatBase} onChange={ev=>repeat(ev.target.checked)}/>Mantener estas elecciones en las semanas indicadas</label></div>}
 <p>Se guardarán los objetivos y ajustes de {count===1?'una semana nueva':count+' semanas nuevas'}. Las sesiones se confirman después, semana a semana.</p>
 </>}
 {error&&<p role="alert">{error}</p>}
 <div className="w71footer w75footer">
 {!!max&&<button className="wide dark" disabled={disabled||!!(review&&error)||!!review?.carry?.length&&!repeatBase} onClick={review?save:calculate}>{review?'Guardar objetivos de '+count+(count===1?' semana':' semanas'):'Revisar objetivos'}</button>}
 {review&&<button className="wide soft" onClick={returnToForm}>Volver a ajustar</button>}
 <button className="wide flat" onClick={close}>Volver sin guardar</button></div>
 </div>
}
