import {Fragment} from 'react'
// Un nombre con partes («Notas largas · 3 notas»): el punto va con la palabra de antes y nunca empieza línea.
export function Title({text,children}:{text?:string,children?:string}){
 const parts=String(text||children||'').split(' · ')
 return <>{parts.map((x,i)=>{
  const cut=x.lastIndexOf(' ')+1,body=i<parts.length-1?<>{x.slice(0,cut)}<span className="glue">{x.slice(cut)}<i> ·</i></span></>:x
  return i?<Fragment key={i}>{' '}<span className="rest">{body}</span></Fragment>:<Fragment key={i}>{body}</Fragment>
 })}</>
}
// Lo que ocupa, en emes, la palabra más larga: con eso el titular elige un cuerpo en el que cabe sin partirla.
const em=(c:string)=>/[ijlíI.,:·]/.test(c)?.25:/[ftr]/.test(c)?.38:/[mM]/.test(c)?.9:/[wW]/.test(c)?.79:/[A-ZÁÉÍÓÚÑ]/.test(c)?.7:.58
export const widest=(text='')=>Math.max(3,...String(text).split(/\s+/).map(w=>[...w].reduce((n,c)=>n+em(c),0)))
