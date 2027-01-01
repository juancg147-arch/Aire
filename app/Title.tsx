import {Fragment} from 'react'
// Lo que se lee de una vez y no se parte entre dos líneas: «8–10 s», «60 BPM», «p – mf – p».
const unit='\\d+(?:–\\d+)? (?:s|min|BPM|rep\\.)(?![\\wáéíóúñ])|\\d+–\\d+|\\b[pmf]{1,3}(?: – [pmf]{1,3})+',inside=new RegExp('('+unit+')'),last=new RegExp('(?:'+unit+'|\\S*)$')
const solid=(text:string)=>text.split(inside).map((x,i)=>i%2?<span key={i} className="glue">{x}</span>:x)
// «y», «o», «a»… van con la palabra siguiente y no se quedan solas al final de una línea. Si esa palabra es muy larga necesita la línea entera: va suelta.
const joined=(text?:string)=>String(text??'').replace(/(^|\s)([yeoua]) (?=\S{1,12}(?:\s|$))/g,'$1$2\u00a0')
// Un nombre con partes («Notas largas · 3 notas»): el punto va con la palabra de antes y nunca empieza línea.
export function Title({text,children}:{text?:string,children?:string}){
 const parts=joined(text||children).split(' · ')
 return <>{parts.map((x,i)=>{
  const cut=x.search(last),body=i<parts.length-1?<>{solid(x.slice(0,cut))}<span className="glue">{x.slice(cut)}<i> ·</i></span></>:solid(x)
  return i?<Fragment key={i}>{' '}<span className="rest">{body}</span></Fragment>:<Fragment key={i}>{body}</Fragment>
 })}</>
}
// Lo que ocupa, en emes, la palabra más larga, con la «y» que la acompañe: con eso el titular elige un cuerpo en el que cabe sin partirla.
const em=(c:string)=>/[ijlíI.,:·\u00a0]/.test(c)?.25:/[ftr]/.test(c)?.38:/[mM]/.test(c)?.9:/[wW]/.test(c)?.79:/[A-ZÁÉÍÓÚÑ]/.test(c)?.7:.58
export const widest=(text='')=>Math.max(3,...joined(text).split(/[^\S\u00a0]+/).map(w=>[...w].reduce((n,c)=>n+em(c),0)))
