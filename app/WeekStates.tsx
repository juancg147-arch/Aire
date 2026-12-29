'use client'
import {useMemo,useState} from 'react'
import {ChevronRight} from 'lucide-react'
import {hasWeekStates,weekStates} from './week-states.mjs'
import {exerciseName} from './personal-goal.mjs'
import {practiceLabel} from './practice-mode.mjs'
import {names} from './week.mjs'
import {today} from './model.js'
import {many} from './words.mjs'

// Plegado y de solo lectura. Se calcula al abrirlo.
type Week={start:string,end:string}
type Diary=Parameters<typeof weekStates>[0]
export function WeekStates({d,period}:{d:Diary,period:Week}){
 const [shown,S]=useState(false),now=today(),{start,end}=period
 // Abierto, no se repite al probar otros cambios de la revisión.
 const list=useMemo(()=>shown?weekStates(d,{start,end},now):null,[shown,d,start,end,now])
 if(!hasWeekStates(d,period,now))return null
 return <details className="row715" style={{overflowWrap:'anywhere'}} onToggle={e=>{if(e.target===e.currentTarget)S(e.currentTarget.open)}}>
 <summary><span><b>Semana anterior · Estado por ejercicio</b><small>Lo que consta de cada condición</small></span><ChevronRight size={18}/></summary>
 {list&&<States list={list}/>}
 </details>
}
export function States({list}:{list:ReturnType<typeof weekStates>}){
 return <><p>Describe lo anotado hasta el final de esa semana. Los recuentos son de todo el historial hasta ese día. No propone nada ni cambia el reparto. Un ejercicio puede tener varios estados a la vez.</p>
 {list.map(({b,common,conditions,earlier},i)=><article key={i} style={{borderTop:'1px solid var(--line)',paddingBlock:10}}>
 <b>{exerciseName(b)}</b><p>{[names[b.c],practiceLabel(b),common].filter(Boolean).join(' · ')}</p>
 <ul>{conditions.map((x:{key:number,title:string,label:string,detail:string})=><li key={x.key}>{x.title} · <b>{x.label}</b>{x.detail&&<><br/><small>{x.detail}</small></>}</li>)}</ul>
 {earlier>0&&<small>{many(earlier,'condición','condiciones')} de semanas anteriores, en Evolución.</small>}
 </article>)}</>
}
