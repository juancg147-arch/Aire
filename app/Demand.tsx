// @ts-nocheck
'use client'
import {useState} from 'react'
import {compareDemand,dimensions,grades,gradeValues,demandText,parameterChanges,relatives} from './demand.mjs'
import {weekExercise} from './week.mjs'

export function DemandFilters({v,put}){
 return <div className="grid">{dimensions.map(([key,label],i)=><label key={key}>{label}
 <select value={v[key]??''} onChange={ev=>put({[key]:ev.target.value,exercise:'',limit:24,trail:[]})}>
 <option value="">Cualquiera</option>{grades[i].map((x,g)=><option key={g} value={g}>{x}</option>)}
 </select></label>)}</div>
}
export function DemandEditor({e,commit}){
 const saved=gradeValues(e),[pending,set]=useState(null),[done,mark]=useState(false)
 const draft=pending??saved
 const dirty=draft.some((n,i)=>n!==saved[i])
 return <details className="demand739"><summary>Mi valoración{demandText(e)&&<small>{demandText(e)}</small>}</summary>
 <p className="note">Valora esta versión tal como está en Biblioteca. Puedes dejar cualquier campo sin valorar.</p>
 {dimensions.map(([key,label],i)=><label key={key}>{label}
 <select value={draft[i]} onChange={ev=>{mark(false);set(draft.map((x,j)=>i===j?Number(ev.target.value):x))}}>
 {grades[i].map((x,g)=><option key={g} value={g}>{x}</option>)}</select></label>)}
 {dirty?<div className="actions739"><button className="soft" onClick={()=>{mark(false);set(null)}}>Cancelar</button>
 <button className="dark" onClick={()=>{if(commit('exercise',e.id,{technicalDemand:draft[0],physicalDemand:draft[1]})){set(null);mark(true)}}}>Guardar valoración</button></div>:done&&<small role="status">Valoración actualizada</small>}
 </details>
}
const title=e=>e.b.variant?[e.b.variant,e.b.name].join(' · '):[e.b.name,e.b.ref].filter(Boolean).join(' · ')
function Pair({a,b}){
 const diff=parameterChanges(a.b,b.b),levels=compareDemand(a,b)
 return <>
 <div className="compare739">
 <div><small>Actual</small><b>{title(a)}</b></div><div><small>Comparar con</small><b>{title(b)}</b></div>
 {levels.map(x=><div key={x.key} className="pair739"><small>{x.label}</small>
 <span>{x.left}</span><strong>{x.right}{x.change!==null&&<span aria-label={x.change===0?'igual':x.change<0?'menor':'mayor'}>{x.change===0?' =':x.change<0?' ↓':' ↑'}</span>}</strong></div>)}
 </div>
 {levels.some(x=>x.change===null)&&<small>Falta alguna valoración. Solo se comparan los campos valorados en ambas fichas.</small>}
 {diff.length?<details><summary>Parámetros distintos · {diff.length}</summary>{diff.map(x=><div className="pair739" key={x.label}><small>{x.label}</small><span>{x.left}</span><span>{x.right}</span></div>)}</details>:<small>Los parámetros visibles coinciden.</small>}
 </>
}
export function FamilyComparison({entries,e,open}){
 const [id,pick]=useState('')
 const family=relatives(entries,e)
 if(!family.length)return null
 const other=family.find(x=>x.id===id)||family[0]
 return <details className="demand739"><summary>Comparar variantes · {family.length}</summary>
 <label>Versión de Biblioteca<select value={other.id} onChange={ev=>pick(ev.target.value)}>
 {family.map((x,i)=><option key={x.id} value={x.id}>{i+1}. {title(x)}</option>)}</select></label>
 <Pair a={e} b={other}/>
 {open&&<button className="wide flat" onClick={()=>open(other.id)}>Abrir ficha comparada</button>}
 </details>
}
export function WeeklyDemand({xs,c,w,series=false}){
 const e=xs?.find(x=>x.id===w.exercises[c])
 if(!e)return null
 let changed=false
 try{changed=parameterChanges(e.b,weekExercise(w,{[c]:xs},c)).length>0}catch{changed=true}
 const summary=demandText(e)
 return <div className="weekly739">
 {summary&&<small>{('Mi valoración en Biblioteca · '+summary).replaceAll(' · ','\u00a0· ')}</small>}
 {(series||changed)&&(summary||relatives(xs,e).length>0)&&<small>{series?'Las valoraciones corresponden a Biblioteca y no se recalculan al variar la serie.':'La semana usa otros parámetros. Las valoraciones se refieren a las versiones de Biblioteca.'}</small>}
 <FamilyComparison key={e.id} entries={xs} e={e}/>
 </div>
}
