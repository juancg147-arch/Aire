import {Fragment} from 'react'
// Un nombre con partes («Notas largas · 3 notas»): el punto va con la palabra de antes y nunca empieza línea.
export function Title({text}:{text?:string}){
 const parts=String(text||'').split(' · ')
 return <>{parts.map((x,i)=>{
  const cut=x.lastIndexOf(' ')+1,body=i<parts.length-1?<>{x.slice(0,cut)}<span className="glue">{x.slice(cut)}<i> ·</i></span>{' '}</>:x
  return i?<span className="rest" key={i}>{body}</span>:<Fragment key={i}>{body}</Fragment>
 })}</>
}
