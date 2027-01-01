// @ts-nocheck
'use client'
import {RoutineDifferences} from './RoutineDifferences'
import {useState} from 'react'
import {SavedRoutineEditor} from './SavedRoutineEditor'
import {openRoutine} from './saved-routines.mjs'
import {Pencil,Copy} from 'lucide-react'
import {RoutineDraft} from './RoutineDraft'
import {routineContext} from './routine-draft.mjs'
import {Check,Play,CalendarDays,Search,Plus} from 'lucide-react'
import {routineSources,routineKinds,routineMatches,routineSummary} from './routines.mjs'
import {routineDistinction} from './library-view.mjs'
import {categories} from './model'
import {SessionLine,StrokeRow} from './Trazo'
import {minutes} from './practice.mjs'
import {many} from './words.mjs'

// Qué se trabaja, de un vistazo: la línea de la sesión o, si son pocos ejercicios, sus trazos. El lector de pantalla dice las técnicas.
export function SessionMark({body}){
 const cs=body.items.map(b=>+b.c)
 return <><span className="srOnly203">{[...new Set(cs)].map(c=>categories[c]).filter(Boolean).join(', ')}</span>{cs.length>3?<SessionLine body={body} high={28}/>:<StrokeRow cs={cs}/>}</>
}
export function RoutinePicker({d,fields,selected,onSelect,onStudy,onPlan,update,day}){
 const [query,Q]=useState('')
 const [draft,open]=useState(null),[saved,notice]=useState(''),[error,fail]=useState('')
 const [manager,manage]=useState(null)
 function prepare(p,duplicate){
  try{
   const model=openRoutine(d,p,duplicate)
   const rows=routineContext(d,day||undefined).rows.filter(r=>r.options.length)
   manage({model,rows});notice('');fail('')
  }catch(e){fail(e.message)}
 }
 function begin(){
  try{open(routineContext(d,day||undefined));notice('');fail('')}catch(e){fail(e.message)}
 }
 function finish(p){
  const key='template:'+p.id
  update();open(null);Q('');notice(key)
  if(onSelect)onSelect(key,p)
  // La página conserva su altura: el aviso y la rutina guardada, debajo, quedan a la vista.
  globalThis.requestAnimationFrame?.(()=>document.querySelector('.told205')?.scrollIntoView({block:'center'}))
 }
 if(manager)return <SavedRoutineEditor d={d} fields={fields} {...manager} back={()=>manage(null)} finish={p=>{manage(null);finish(p)}}/>
 if(draft)return <RoutineDraft d={d} fields={fields} initial={draft} day={day||undefined} back={()=>open(null)} finish={finish}/>
 const entries=routineSources(d),visible=entries.filter(x=>routineMatches(x,query)).sort((a,b)=>Number(b.key===saved)-Number(a.key===saved))
 const twin=x=>routineDistinction(x,entries)?.replaceAll(' · ','\u00a0· ')
 const chosen=entries.find(x=>x.key===selected)
 return <div className="routinePicker75">
 <div className="routineTop205"><label className="routineSearch75"><Search size={18}/><input type="search" aria-label="Buscar rutina o tanda" placeholder="Buscar rutina o tanda" value={query} onChange={e=>Q(e.target.value)}/></label>
 {update&&!query&&<button className="wide soft" onClick={begin}><Plus size={17}/>Crear rutina personalizada</button>}</div>
 {error&&<p role="alert">{error}</p>}
 {saved&&!query&&<p className="told205" role="status"><Check size={18}/>Rutina guardada en «Mis rutinas».</p>}
 {onSelect&&chosen&&<div className="routineSelected75"><Check size={18}/><div><b>{chosen.p.title}</b><span>{routineSummary(chosen.p)}</span></div></div>}
 {!visible.length&&<p>No hay resultados.</p>}
 {Object.entries(routineKinds).map(([kind,label])=>{
  const rows=visible.filter(x=>x.kind===kind)
  if(!rows.length)return null
  return <div className="routineKind75" key={kind}><h3>{label}</h3>
   {rows.map(x=>onSelect?<button key={x.key} className={'routineChoose75 '+(selected===x.key?'soft':'')} aria-pressed={selected===x.key} onClick={()=>onSelect(x.key)}><span><b>{x.p.title}</b><span>{x.ordinal?'N.º '+x.ordinal+' · ':''}{routineSummary(x.p)}</span>{twin(x)&&<span>Con {twin(x)}</span>}</span>{selected===x.key&&<Check size={19}/>}</button>:<div className="routineItem75 routine204" key={x.key}><details><summary><span className="about204"><b>{x.p.title}</b><small>{minutes(x.p)} min · {many(x.p.items.length,'ejercicio')}</small>{twin(x)&&<small>Con {twin(x)}</small>}<SessionMark body={x.p}/></span></summary>
    {update&&kind==="session"&&<RoutineDifferences d={d} template={x.p} update={update}/>}
    <div className="routineActions75">{onPlan&&<button className="soft" onClick={()=>onPlan(x.key)}><CalendarDays size={16}/>Planificar</button>}
    {update&&kind==='session'&&<><button aria-label={'Editar '+x.p.title} onClick={()=>prepare(x.p,false)}><Pencil size={15}/>Editar</button>
    <button aria-label={'Duplicar '+x.p.title} onClick={()=>prepare(x.p,true)}><Copy size={15}/>Duplicar</button></>}
   </div></details>{onStudy&&<button className="play204" aria-label={'Estudiar '+x.p.title} onClick={()=>onStudy(x.p)}><Play size={19}/></button>}</div>)}
  </div>
 })}
 </div>
}
