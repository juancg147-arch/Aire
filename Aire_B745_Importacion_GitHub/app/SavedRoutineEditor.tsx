// @ts-nocheck
'use client'
import {useState,useRef} from 'react'
import {ChevronLeft,ChevronUp,ChevronDown,Copy,SlidersHorizontal,Undo2,X} from 'lucide-react'
import {ExerciseEdit} from './Plan'
import {AddRoutineExercise} from './RoutineDraft'
import {routineEdit} from './routine-draft.mjs'
import {reviewSaved,saveManagedRoutine} from './saved-routines.mjs'
import {dateText} from './agenda.mjs'
import {freshId} from './notes.mjs'
import {names} from './week.mjs'
import {exerciseParameters,prescriptionText} from './parameters.mjs'

const number=v=>v===''?'':Number(v)
const date=o=>dateText(o.date,{weekday:'short',day:'numeric',month:'short',year:'numeric'})+(o.time?' · '+o.time:'')
function Contents({plan}){
 return <>{plan.groups.map((g,i)=><div key={i}>
 <p>{g.title||'Tanda '+(i+1)}{i<plan.groups.length-1?' · Pausa posterior de '+g.pause+' min':''}</p>
 <ol>{plan.items.filter(b=>b.group===i).map(b=><li key={b.slotId}>
 <details><summary>{b.name} · {b.min} min</summary>
 <small>{[b.method,b.ref,b.variant,b.priority].filter(Boolean).join(' · ')}</small>
 <small>{prescriptionText(b)}</small></details>
 </li>)}</ol>
 </div>)}</>
}
export function SavedRoutineEditor({d,fields,model,rows,back,finish}){
 const {duplicate,source,targets,protectedPlans}=model
 const [draft,set]=useState(model.initial),[undo,remember]=useState(null),[editing,edit]=useState(null)
 const [review,show]=useState(false),[selected,select]=useState([]),[error,fail]=useState('')
 const lock=useRef(false),top=useRef(null)
 const {items,groups}=draft
 const current=items.find(b=>b.slotId===editing)
 function change(next,reversible=false){
  remember(reversible?draft:null);set(next);fail('')
 }
 function patch(i,delta){change({...draft,items:items.map((b,j)=>i===j?{...b,...delta}:b)},true)}
 function group(i,delta){change({...draft,groups:groups.map((g,j)=>i===j?{...g,...delta}:g)})}
 function splice(i,n,...insert){
  const next=items.slice();next.splice(i,n,...insert);change({...draft,items:next},true)
 }
 function move(i,j){splice(Math.min(i,j),2,items[Math.max(i,j)],items[Math.min(i,j)])}
 function step(value){
  show(value);select([]);fail('');top.current?.scrollIntoView({block:'start'})
 }
 let info,problem=''
 try{info=reviewSaved(d,model,draft)}catch(e){problem=e.message}
 const available=targets.filter(({p})=>info?.changed||p.title===source.title)
 function save(){
  if(!info||lock.current)return
  try{
   lock.current=true
   const plan=saveManagedRoutine(d,model,draft,selected,{approved:true})
   finish(plan)
  }catch(e){lock.current=false;fail(e.message)}
 }
 return <div className="draft731 saved733" ref={top}>
 <button className="flat" onClick={()=>review?step(false):back()}><ChevronLeft size={17}/>{review?'Seguir editando':'Volver a rutinas'}</button>
 <h3>{review?'Revisar cambios':duplicate?'Duplicar rutina':'Editar rutina'}</h3>
 {review?<><b>{draft.title}</b>
 {info&&<p>{duplicate?'Duración de la copia':info.previous+' min antes'} · <strong>{info.minutes} min{!duplicate?' ahora':''}</strong></p>}
 <details><summary>Ver ejercicios y parámetros</summary>
 {!duplicate&&<><h4>Antes · {source.title}</h4><Contents plan={model.initial}/><h4>Ahora</h4></>}
 <Contents plan={draft}/></details>
 {duplicate?<p>La copia será independiente. Conservarás la rutina original y su agenda.</p>:<>
 <h3>Sesiones futuras</h3>
 <p>{available.length?'Marca las que quieras actualizar. Las demás conservarán su versión.':'No hay sesiones futuras vinculadas a las que aplicar estos cambios.'}</p>
 {available.map(({p,o})=><label key={p.id} className="target733">
 <input type="checkbox" checked={selected.includes(p.id)} onChange={e=>{select(e.target.checked?[...selected,p.id]:selected.filter(id=>id!==p.id));fail('')}}/>
 <span><b>{date(o)}</b><small>{p.title}{p.title!==source.title?' · mantiene su nombre':''}</small></span></label>)}
 {!!protectedPlans.length&&<details><summary>Con otra versión · {protectedPlans.length}</summary>
 <p>Se conservan los ejercicios y los ajustes de estas sesiones.</p>
 {protectedPlans.map(({p,o})=><p key={p.id}>{date(o)} · {p.title}</p>)}</details>}
 <small>Solo se incluyen sesiones desde mañana. Se conservan las fechas, las horas y el historial.</small></>}
 </>:<>
 <label>Nombre de la rutina<input type="text" maxLength={100} value={draft.title} onChange={e=>change({...draft,title:e.target.value})}/></label>
 {groups.map((g,k)=>{
  const indices=items.map((b,i)=>b.group===k?i:-1).filter(i=>i>=0)
  const last=indices.at(-1)??items.filter(b=>b.group<k).length-1
  return <section key={k}>
   <details><summary>Tanda {k+1}{g.title?' · '+g.title:''}{k<groups.length-1?' · Pausa '+g.pause+' min':''}</summary>
   <label>Nombre de la tanda<input type="text" maxLength={100} value={g.title} onChange={e=>group(k,{title:e.target.value})}/></label>
   {k<groups.length-1&&<label>Pausa posterior en minutos<input type="number" inputMode="numeric" min="0" max="240" value={g.pause} onChange={e=>group(k,{pause:number(e.target.value)})}/></label>}</details>
   {indices.map(i=>{
    const b=items[i],label=b.name+' '+(i+1)
    return <div className="row731" key={b.slotId}>
     <div className="head731"><strong>{i+1}. {names[b.c]}</strong>
     <label><input aria-label={'Minutos de '+label} type="number" inputMode="numeric" value={b.min} min="1" max="120" onChange={e=>patch(i,{min:number(e.target.value)})}/> min</label>
     <button className="flat" aria-label={'Quitar '+label} disabled={indices.length===1} onClick={()=>splice(i,1)}><X size={17}/></button></div>
     <b>{b.name}</b><small>{[b.method,exerciseParameters(b).compact].filter(Boolean).join(' · ')}</small>
     <div className="order732">
      <button className="flat" aria-label={'Subir '+label} disabled={i===indices[0]} onClick={()=>move(i,i-1)}><ChevronUp size={19}/></button>
      <button className="flat" aria-label={'Bajar '+label} disabled={i===last} onClick={()=>move(i,i+1)}><ChevronDown size={19}/></button>
      <button className="flat" aria-label={'Duplicar '+label} onClick={()=>splice(i+1,0,{...structuredClone(b),slotId:freshId(),revision:1})}><Copy size={17}/></button>
      <button className="soft" aria-label={'Ajustar '+label} onClick={()=>edit(b.slotId)}><SlidersHorizontal size={16}/>Ajustar</button>
     </div>
    </div>
   })}
   <AddRoutineExercise rows={rows} empty={!indices.length} add={(_,o)=>splice(last+1,0,{...structuredClone(o.b),group:k,min:Math.max(o.minimum,5),slotId:freshId(),revision:1})}/>
  </section>
 })}
 {current&&<ExerciseEdit d={d} fields={fields} routine locked allowReplace={false} original={current} actionLabel="Aplicar a este ejercicio" close={()=>edit(null)}
 save={b=>{const {params,min}=routineEdit(b);patch(items.indexOf(current),{...params,min});edit(null)}}/>}
 {undo&&<div className="undo732"><span>Último cambio</span><button className="flat" onClick={()=>change(undo)}><Undo2 size={16}/>Deshacer</button></div>}
 </>}
 <div className="bottom731">
 {!review&&info&&<b>{info.minutes} min en total</b>}
 {problem&&!error&&problem.startsWith('Modifica ')?<small>{problem}</small>:(problem||error)&&<p role="alert">{error||problem}</p>}
 <button className="wide dark" disabled={!info} onClick={()=>review?save():step(true)}>{!review?'Revisar cambios':duplicate?'Guardar copia':!selected.length?'Guardar solo la rutina':'Guardar y actualizar '+selected.length+(selected.length===1?' sesión':' sesiones')}</button>
 <button className="wide flat" onClick={back}>Cancelar</button></div>
 </div>
}
