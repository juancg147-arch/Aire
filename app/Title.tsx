import {Fragment} from 'react'
// Lo que se lee de una vez y no se parte entre dos líneas: «8–10 s», «60 BPM», «p – mf – p».
const unit='\\d+(?:–\\d+)? (?:s|min|BPM|rep\\.)(?![\\wáéíóúñ])|\\d+–\\d+|\\b[pmf]{1,3}(?: – [pmf]{1,3})+',inside=new RegExp('('+unit+')'),last=new RegExp('(?:'+unit+'|\\S*)$')
const solid=(text:string)=>text.split(inside).map((x,i)=>i%2?<span key={i} className="glue">{x}</span>:x)
// Un nombre con partes («Notas largas · 3 notas»): el punto va con la palabra de antes y nunca empieza línea.
export function Title({text,children}:{text?:string,children?:string}){
 const parts=String(text||children||'').split(' · ')
 return <>{parts.map((x,i)=>{
  const cut=x.search(last),body=i<parts.length-1?<>{solid(x.slice(0,cut))}<span className="glue">{x.slice(cut)}<i> ·</i></span></>:solid(x)
  return i?<Fragment key={i}>{' '}<span className="rest">{body}</span></Fragment>:<Fragment key={i}>{body}</Fragment>
 })}</>
}
// Lo que ocupa, en emes, la palabra más larga: con eso el titular elige un cuerpo en el que cabe sin partirla.
const em=(c:string)=>/[ijlíI.,:·]/.test(c)?.25:/[ftr]/.test(c)?.38:/[mM]/.test(c)?.9:/[wW]/.test(c)?.79:/[A-ZÁÉÍÓÚÑ]/.test(c)?.7:.58
export const widest=(text='')=>Math.max(3,...String(text).split(/\s+/).map(w=>[...w].reduce((n,c)=>n+em(c),0)))
