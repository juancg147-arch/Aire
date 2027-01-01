// @ts-nocheck
'use client'
import {Identity} from './ExerciseIdentity'
import {TechIcon} from './TechIcon'
import {Breath} from './Trazo'
import {parts,sectionName} from './blocks.mjs'

// Con una sola tanda sin nombre no hay nada que separar: el rótulo sobra.
export function GroupHeading({body,index,spans,resting=false}){
 if(body.groups.length<2&&!body.groups[0]?.title)return null
 const pause=index>0?spans[2*index-1]:0,work=spans[2*index]
 return <div className="trackHead">{pause>0&&<span className={resting?'now205':undefined} aria-current={resting?'step':undefined}><Breath on={resting}/>Descanso · {pause} min</span>}<small>{sectionName(body,index)}{work!=null?' · '+work+' min':''}</small></div>
}
// Portada: qué se va a tocar, en orden y sin abrir nada.
export function SessionList({body}){
 const spans=parts(body)
 return <div className="today202">{body.groups.map((g,i)=>{
  const rows=body.items.map((b,j)=>({b,j,r:body.results?.[j]})).filter(x=>x.b.group===i)
  return !!rows.length&&<div key={i}><GroupHeading body={body} index={i} spans={spans}/>
  <ol start={rows[0].j+1}>{rows.map(({b,j,r})=><li key={j} aria-current={body.focus===j&&!r?.done?'step':undefined}><TechIcon c={b.c} done={!!r?.done}/><Identity b={b} r={r} meta={false}/><span className="min202">{r?.done?'Hecho':b.min+' min'}</span></li>)}</ol></div>
 })}</div>
}
export function SessionOutline({body}){
 const spans=parts(body)
 return <details className="outline744"><summary>Ver ejercicios · {body.items.length}</summary>
 {body.items.map((b,i)=>{
  const result=body.results?.[i],current=body.focus===i&&!result?.done
  return <div key={i}>
   {body.items[i-1]?.group!==b.group&&<GroupHeading body={body} index={b.group} spans={spans}/>}
   <div className="agendaExerciseB2" aria-current={current?'step':undefined}>
    <Identity b={b} r={result}/>
    <div><b>{b.min} min</b>{(result?.done||current)&&<small>{result?.done?'Hecho':'Actual'}</small>}</div>
   </div>
  </div>
 })}
 </details>
}
