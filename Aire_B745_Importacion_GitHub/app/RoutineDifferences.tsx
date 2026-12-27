// @ts-nocheck
'use client'
import {useState,useRef} from 'react'
import {ArrowRight,ArrowLeftRight,Check,Undo2} from 'lucide-react'
import {Sheet} from './Plan'
import {dateText} from './agenda.mjs'
import {total} from './blocks.mjs'
import {linked} from './saved-routines.mjs'
import {compareRoutine,previewRestore,restoreRoutine,undoRestore} from './routine-versions.mjs'
import {exerciseParameters,prescriptionText} from './parameters.mjs'

const when=o=>dateText(o.date,{weekday:'short',day:'numeric',month:'short',year:'numeric'})+(o.time?' · '+o.time:'')
function Version({title,plan}){
 return <details><summary>{title} · {total(plan)} min</summary>
 {plan.groups.map((g,i)=><div key={i}>
 <h4>{g.title||'Tanda '+(i+1)}</h4>
 <ol>{plan.items.filter(b=>b.group===i).map((b,j)=><li key={j}>
 <b>{b.name}</b> · {b.min} min
 <small>{[b.method,b.ref,b.variant,b.priority].filter(Boolean).join(' · ')}</small>
 <small>{exerciseParameters(b).compact}</small>
 <details><summary>Parámetros</summary>{prescriptionText(b)}</details>
 </li>)}</ol>
 {i<plan.groups.length-1&&<p>Pausa de {g.pause} min</p>}</div>)}
 </details>
}
export function RoutineDifferences({d,template,plan,update}){
 const [active,open]=useState(false),[model,set]=useState(null),[keys,pick]=useState([])
 const [review,show]=useState(false),[receipt,remember]=useState(null),[error,fail]=useState('')
 const lock=useRef(false),top=useRef(null)
 const t=template||d.templates?.find(x=>x.id===plan?.routineId)
 if(!t||!update)return null
 const {protectedPlans,targets}=linked(d,t)
 const options=protectedPlans.filter(row=>!plan||row.p.id===plan.id)
 if(!active&&!options.length)return plan&&targets.some(row=>row.p.id===plan.id)?<p className="hint">Coincide con «{t.title}».</p>:null
 const full=keys==='full'
 let preview,problem=''
 if(model&&keys.length&&!receipt){
  try{preview=previewRestore(model,keys)}catch(e){problem=e.message}
 }
 function step(value){
  show(value);fail('');top.current?.scrollIntoView({block:'start'})
 }
 function reset(){
  open(false);set(null);pick([]);remember(null);step(false);lock.current=false
 }
 function select(id){
  set(null);pick([]);step(false)
  if(id)try{set(compareRoutine(d,id))}catch(e){fail(e.message)}
 }
 function launch(){
  open(true);select(options.length===1?options[0].p.id:null)
 }
 function save(){
  if(!preview||lock.current)return
  lock.current=true
  try{
   const result=restoreRoutine(d,model,keys,{approved:true})
   remember(result);step(false);update()
  }catch(e){lock.current=false;fail(e.message)}
 }
 function undo(){
  if(!receipt||!lock.current)return
  try{
   undoRestore(d,receipt);lock.current=false;remember(null);select(receipt.after.id);update()
  }catch(e){fail(e.message)}
 }
 return <>
 <button className="flat launch734" onClick={launch}><ArrowLeftRight size={16}/>{plan?'Comparar con rutina':'Comparar sesiones · '+options.length}</button>
 {active&&<Sheet title={receipt?'Sesión actualizada':review?'Confirmar cambios':'Comparar con rutina'} close={reset}>
 <div className="compare734" ref={top}>
 {receipt?<><div className="done734" role="status"><Check size={20}/><b>{receipt.after.title} · {total(receipt.after)} min</b></div>
 <p>{when(receipt.o)}</p>
 <p>{receipt.matches?'Los ejercicios y las tandas coinciden con la rutina actual.':'Has conservado los demás ajustes de esta sesión.'}</p>
 <button className="wide soft" onClick={undo}><Undo2 size={17}/>Deshacer</button>
 <button className="wide dark" onClick={reset}>Listo</button></>:<>
 {!review&&options.length>1&&<label>Sesión que quieres comparar<select value={model?.p.id||''} onChange={e=>select(e.target.value)}>
 <option value="">Elige una fecha</option>
 {options.map(({p,o})=><option key={p.id} value={p.id}>{when(o)} · {p.title}</option>)}</select></label>}
 {model&&<>
 <small>{when(model.o)}</small>
 <h3>{model.p.title}</h3>
 <p>Rutina guardada · <b>{model.t.title}</b></p>
 <div className="times734"><span>Sesión <b>{total(model.p)} min</b></span><ArrowRight size={17}/><span>{review?'Tras el cambio':'Rutina'} <b>{review?preview?.after:total(model.t)} min</b></span></div>
 {!review&&<><p>Marca los valores que quieras recuperar de la rutina.</p>
 <button className={'wide '+(full?'soft':'')} aria-pressed={full} onClick={()=>{pick(full?[]:'full');fail('')}}>{full&&<Check size={18}/>}Usar rutina completa</button></>}
 {full&&<p className="warn734">Se sustituirán todos los ejercicios, su orden, las tandas y las pausas de esta sesión.</p>}
 {model.rows.map(({i,j,differences})=>{
  const data=differences.filter(f=>!review||full||keys.includes(f.token))
  if(!data.length)return null
  return <section key={i}><h4>{i+1}. {model.p.items[i].name}</h4>
  {data.map(f=><div key={f.token}><label className="field734">
  {!review&&<input type="checkbox" checked={full||keys.includes(f.token)} disabled={full}
   onChange={e=>{pick(e.target.checked?[...keys,f.token]:keys.filter(x=>x!==f.token));fail('')}}/>}
  <span><small>{f.label}</small><span className="values734"><span>{f.from}</span><ArrowRight size={16}/><b>{f.to}</b></span></span></label>
  {f.key==='noteRoute'&&<details><summary>Ver notas y dinámicas</summary>
   <b>Sesión</b><p>{prescriptionText(model.p.items[i])}</p>
   <b>Rutina</b><p>{prescriptionText(model.t.items[j])}</p></details>}
  </div>)}</section>
 })}
 {model.structure&&(!review||full)&&<section><h4>Otros cambios</h4>
 <ul>{model.notes.map(note=><li key={note}>{note}</li>)}</ul>
 {!full&&<p className="warn734">Estos cambios solo se recuperan con la rutina completa.</p>}</section>}
 <Version title="Sesión actual" plan={model.p}/>
 <Version title={review?'Resultado':'Rutina guardada'} plan={review&&preview?preview.next:model.t}/>
 {review?<><p>Solo cambiará esta sesión. Se conservan el nombre, la fecha, la hora y los objetivos.</p>
 <button className="wide dark" onClick={save} disabled={!preview}>Aplicar a esta sesión</button>
 <button className="wide flat" onClick={()=>step(false)}>Seguir comparando</button></>:<>
 {preview&&<p role="status">La sesión quedará en {preview.after} min.</p>}
 {problem&&<p role="alert">{problem}</p>}
 <button className="wide dark" disabled={!preview} onClick={()=>step(true)}>Revisar selección</button></>}
 </>}
 <button className="wide flat" onClick={reset}>Cancelar</button></>}
 {error&&<p role="alert">{error}</p>}
 </div></Sheet>}
 </>
}
