// @ts-nocheck
'use client'
import {Identity} from './ExerciseIdentity'
import {parts,sectionName} from './blocks.mjs'

export function GroupHeading({body,index,spans}){
 const pause=index>0?spans[2*index-1]:0,work=spans[2*index]
 return <div className="trackHead">{pause>0&&<span>Descanso · {pause} min</span>}<small>{sectionName(body,index)}{work!=null?' · '+work+' min':''}</small></div>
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
