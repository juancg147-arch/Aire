// @ts-nocheck
'use client'
import {routineGoal} from './week-words.mjs'
import {useState,useRef} from 'react'
import {ExerciseEdit} from './Plan'
import {ChevronLeft,Plus,X,ChevronUp,ChevronDown,Copy,GripVertical,SlidersHorizontal,Undo2} from 'lucide-react'
import {dateText,addDays} from './agenda.mjs'
import {names,minimumMinutes} from './week.mjs'
import {technicalLabel} from './week-technical.mjs'
import {metric} from './engine.mjs'
import {isLong} from './identity.mjs'
import {maxRoutineMinutes,routineBalance,orderedRoutine,moveRoutineRow,routineEdit,routineExercise,proposeRoutine,reviewRoutine,routineContext,saveRoutineDraft} from './routine-draft.mjs'

const date=d=>dateText(d,{day:'numeric',month:'short'})
const parameterText=b=>[technicalLabel(b),!isLong(b)&&metric(b)&&b.bpm&&b.bpm+' BPM'].filter(Boolean).join(' · ')
const number=v=>v===''?'':Number(v)
export function AddRoutineExercise({rows,add,fixed=false,empty=false}){
 const [category,pick]=useState(''),[id,choose]=useState('')
 const r=fixed?rows[0]:rows.find(r=>String(r.c)===category)
 const selected=r?.options.find(x=>x.id===id)
 const root=useRef(null)
 function accept(){
  if(!selected)return
  add(r,selected);choose('');pick('')
  if(root.current)root.current.open=false
 }
 return <details className="more731" ref={root} open={empty||undefined}>
 <summary>{fixed?'Añadir ejercicio de la misma técnica':'Añadir ejercicio'}</summary>
 {!fixed&&<label>Técnica<select value={category} onChange={e=>{pick(e.target.value);choose('')}}>
 <option value="">Elige una técnica</option>
 {rows.map(x=><option key={x.c} value={x.c}>{names[x.c]}</option>)}</select></label>}
 {r&&<><label>Ejercicio de Biblioteca<select value={id} onChange={e=>choose(e.target.value)}>
 <option value="">Elige un ejercicio</option>
 {r.options.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
 {selected&&<><p>{selected.name} · Mínimo {selected.minimum} min</p>
 {selected.pending&&<small className="warn731">Referencia pendiente de verificación</small>}</>}
 <button className="wide soft" disabled={!selected} onClick={accept}><Plus size={16}/>Añadir a la rutina</button></>}
 </details>
}
export function RoutineDraft({d,initial,day,back,finish,fields}){
 const [ctx,context]=useState(initial),[draft,set]=useState(()=>orderedRoutine(proposeRoutine(initial)))
 const [title,name]=useState('Mi rutina'),[budget,limit]=useState(15),[error,fail]=useState(''),[edited,edit]=useState(false)
 const lock=useRef(false),drag=useRef(null),counter=useRef(100)
 const [editing,configure]=useState(null),[undo,remember]=useState(null)
 const extra=useRef(null)
 const balance=routineBalance(ctx,draft,budget)
 const invalidBudget=!Number.isInteger(budget)||budget<1||budget>maxRoutineMinutes
 function chooseExtra(){
  const panel=extra.current?.querySelector('details')
  if(!panel)return
  panel.open=true
  panel.querySelector('select')?.focus({preventScroll:true})
  panel.scrollIntoView({block:'center'})
 }
 const active=draft.slots,more=ctx.rows.filter(r=>r.options.length)
 const sum=c=>active.filter(x=>x.c===c).reduce((n,x)=>n+(Number(x.min)||0),0)
 const current=active.find(x=>x.key===editing)
 let result,problem=''
 try{result=reviewRoutine(ctx,draft,budget,title)}catch(e){problem=e.message}
 function change(next,label){
  if(next===draft)return
  remember(label?{draft,label}:null);set(next);edit(true);fail('')
 }
 function patch(key,values,label){
  change({slots:active.map(s=>s.key===key?{...s,...values}:s)},label)
 }
 function replace(s,id){
  if(id===s.id)return
  patch(s.key,{id,params:undefined},'Ejercicio sustituido')
 }
 function move(from,to){change(moveRoutineRow(draft,from,to),'Orden actualizado')}
 function insert(r,at,source=null,o=null){
  const available=r.remaining==null?5:r.remaining-sum(r.c)
  const row=source?structuredClone(source):{c:r.c,id:o.id,min:Math.max(o.minimum,Math.min(5,available>0?available:5))}
  row.key=counter.current++
  const slots=[...active];slots.splice(at,0,row)
  change({slots},source?'Ejercicio duplicado':'Ejercicio añadido')
 }
 function reset(){
  if(edited&&!confirm('¿Sustituir tu selección de ejercicios y minutos por una propuesta nueva?'))return
  try{
   const next=routineContext(d,day)
   set(orderedRoutine(proposeRoutine(next,budget)));remember(null);context(next);edit(false);fail('')
  }catch(e){fail(e.message)}
 }
 function save(){
  if(!result||lock.current)return
  try{
   lock.current=true
   const plan=saveRoutineDraft(d,ctx,draft,budget,title,{approved:true})
   finish(plan)
  }catch(e){lock.current=false;fail(e.message)}
 }
 return <div className="draft731">
 <button className="flat" onClick={back}><ChevronLeft size={17}/>Volver a rutinas</button>
 <h3>Rutina personalizada</h3>
 <p>{ctx.stored?'Objetivos del '+date(ctx.start)+' al '+date(addDays(ctx.start,6)):'Metas personales y repasos recientes'} · Tandas de hasta {ctx.block} min</p>
 {ctx.alert&&<p className="warn731">Aviso de fatiga activo. Guardar la rutina no añade tiempo a la agenda.</p>}
 <label>Nombre de la rutina<input type="text" maxLength={100} value={title} onChange={e=>{name(e.target.value);fail('')}}/></label>
 <div className="budget731"><label>Límite en minutos<input aria-label="Límite en minutos" aria-invalid={invalidBudget} aria-describedby={invalidBudget?"routine-budget-hint":undefined} type="number" inputMode="numeric" min="1" max={maxRoutineMinutes} step="1" value={budget} onChange={e=>{limit(number(e.target.value));fail('')}}/></label>
 <button className="soft" onClick={reset}>Actualizar propuesta</button></div>
 {invalidBudget&&<p id="routine-budget-hint" role="status">Indica entre 1 y {maxRoutineMinutes} minutos.</p>}
 {balance&&<div className="routineBalance">
  <p role="status" aria-atomic="true"><b>{balance.minutes} de {budget} min</b> con pausas · {balance.free<0?'Sobran '+(-balance.free)+' min':balance.free?balance.free+' min libres':'Tiempo ajustado'}</p>
  {balance.free>0&&active.length>0&&more.length>0&&<button className="soft wide" type="button" onClick={chooseExtra}><Plus size={16}/>Elegir otro ejercicio</button>}
  <small>Cambiar el límite conserva tu selección. «Actualizar propuesta» vuelve a calcular ejercicios y minutos.</small>
 </div>}
 {!active.length&&<p>No hay ejercicios que encajen automáticamente. Elige una técnica o aumenta el tiempo.</p>}
 {active.map((s,index)=>{
  const c=s.c,r=ctx.rows[c],o=r.options.find(x=>x.id===s.id),other=r.options.find(x=>x.review&&x.id!==s.id)
  const b=routineExercise(ctx,s),group=result?.plan.items[index].group
  const label=names[c]+' '+(index+1)
  return <div className="row731" key={s.key} data-row={s.key}
   onDragOver={e=>{if(drag.current!==null)e.preventDefault()}}
   onDrop={e=>{if(drag.current===null)return;e.preventDefault();move(active.findIndex(v=>v.key===drag.current),index);drag.current=null}}>
   {result?.groups>1&&(index===0||result.plan.items[index-1].group!==group)&&<div className="group731">{group>0&&ctx.pause>0?'Pausa de '+ctx.pause+' min · ':''}Tanda {group+1}</div>}
   <div className="head731"><strong>{index+1}. {names[c]}</strong>
   <label><input aria-label={'Minutos de '+label} type="number" inputMode="numeric" min="1" max={ctx.block} value={s.min} onChange={e=>patch(s.key,{min:number(e.target.value)})}/> min</label>
   <button className="flat" aria-label={'Quitar '+label} onClick={()=>change({slots:active.filter(x=>x.key!==s.key)},'Ejercicio retirado')}><X size={17}/></button></div>
   <b>{o.name}</b>
   <p>{parameterText(b)}</p>
   <small>{s.params?'Ajustes propios · ':''}{o.reason}{routineGoal(r)&&' · '+routineGoal(r)}</small>
   {o.review&&<small>Repaso del {date(o.review.date)} · {o.review.why}</small>}
   {o.pending&&<small className="warn731">Referencia pendiente de verificación</small>}
   <div className="order732">
   <span className="grip732" title="Arrastrar para ordenar" draggable onDragStart={e=>{drag.current=s.key;e.dataTransfer.setData('text/plain',String(s.key));e.dataTransfer.effectAllowed='move'}} onDragEnd={()=>drag.current=null}><GripVertical size={18}/></span>
   <button className="flat" aria-label={'Subir '+label} disabled={!index} onClick={()=>move(index,index-1)}><ChevronUp size={19}/></button>
   <button className="flat" aria-label={'Bajar '+label} disabled={index===active.length-1} onClick={()=>move(index,index+1)}><ChevronDown size={19}/></button>
   <button className="flat" aria-label={'Duplicar '+label} title="Duplicar ejercicio" onClick={()=>insert(r,index+1,s)}><Copy size={17}/></button>
   <button className="soft" aria-label={'Ajustar '+label} onClick={()=>configure(s.key)}><SlidersHorizontal size={16}/>Ajustar</button>
   </div>
   <details><summary>Ejercicio y motivos</summary>
   {r.goal&&<p>Objetivo · {r.goal}</p>}
   {r.target!=null&&<p>Meta de {r.target} min · {Number((r.done/60).toFixed(1)).toLocaleString('es-ES')} registrados · {r.planned} previstos · {sum(c)} en esta rutina</p>}
   <p>{s.params?'Ajustes de esta entrada.':o.weekly?'Parámetros de la semana guardada.':'Parámetros de Biblioteca.'} Serie mínima de {minimumMinutes(b)} min.</p>
   {s.params&&<button className="flat" onClick={()=>patch(s.key,{params:undefined},'Ajustes restablecidos')}>Restablecer parámetros</button>}
   <label>Cambiar ejercicio<select aria-label={'Ejercicio de '+label} value={s.id} onChange={e=>replace(s,e.target.value)}>
   {r.options.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
   {other&&<div><p>{other.name} · {other.review.why}</p><button className="wide soft" onClick={()=>replace(s,other.id)}>Usar para repasar</button></div>}
   </details>
   <AddRoutineExercise fixed rows={[r]} add={(row,o)=>insert(row,index+1,null,o)}/>
  </div>
 })}
 {more.length>0&&<div ref={extra}><AddRoutineExercise rows={more} empty={!active.length} add={(row,o)=>insert(row,active.length,null,o)}/></div>}
 {current&&<ExerciseEdit d={d} fields={fields} routine locked allowReplace={false} original={routineExercise(ctx,current)}
   actionLabel="Aplicar a este ejercicio" close={()=>configure(null)}
   save={b=>{patch(current.key,routineEdit(b),'Parámetros actualizados');configure(null)}}/>}
 {undo&&<div className="undo732" role="status"><span>{undo.label}</span><button className="flat" onClick={()=>{set(undo.draft);remember(null);fail('')}}><Undo2 size={16}/>Deshacer</button></div>}
 <div className="bottom731">
 {result&&<div role="status"><b>{result.minutes} min en total</b><p>{result.work} min de ejercicios · {result.minutes-result.work} min de pausas entre tandas</p></div>}
 {!!result?.over.length&&<p className="warn731">Con esta rutina pasas del objetivo semanal en {result.over.join(', ')}.</p>}
 {(error||problem)&&<p role="alert">{error||problem}</p>}
 <button className="wide dark" disabled={!result} onClick={save}>Guardar como rutina</button>
 <small>La sesión se programa por separado.</small></div>
 </div>
}
