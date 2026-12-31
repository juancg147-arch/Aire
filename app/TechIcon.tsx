'use client'
import {useLayoutEffect,useRef} from 'react'
import {categories} from './model'
import {Check} from 'lucide-react'
import {StrokeIcon,StrokeRow} from './Trazo'
// El trazo de cada técnica, en pequeño. El nombre del ejercicio va siempre al lado.
export function TechIcon({c,done=false,glide}:{c:number|string;done?:boolean;glide?:string}){
 return <span data-glide={glide} className={'tech203'+(done?' done203':'')} aria-hidden="true">{done?<Check size={20}/>:<StrokeIcon c={c}/>}</span>
}
// Las técnicas de una sesión o de un método, de un vistazo. El lector de pantalla dice sus nombres.
export function TechStrip({cs,names}:{cs:(number|string)[];names?:string}){
 const all=[...new Set(cs.map(Number))]
 return <span className="mini203">{all.slice(0,8).map(c=><TechIcon key={c} c={c}/>)}<span className="srOnly203">{names??all.map(c=>categories[c]).filter(Boolean).join(', ')}</span></span>
}
// Un método, dibujado con lo que trabaja: un trazo por técnica, siempre en el mismo orden para poder comparar.
export function TechLine({cs,names,glide}:{cs:(number|string)[];names:string;glide?:string}){
 return <span className="techLine205"><StrokeRow glide={glide} cs={[...new Set(cs.map(Number))].sort((a,b)=>a-b)}/><span className="srOnly203">{names}</span></span>
}
// Elegir técnica tocando su trazo. Volver a tocarla quita el filtro. La elegida queda siempre a la vista.
export function TechRail({label,names,value,choose}:{label:string;names:string[];value:string|number;choose:(c:string)=>void}){
 const ref=useRef<HTMLDivElement>(null)
 useLayoutEffect(()=>{
  const rail=ref.current,on=rail?.querySelector<HTMLElement>('[aria-pressed=true]')
  if(rail&&on)rail.scrollLeft=on.offsetLeft-rail.offsetLeft-(rail.clientWidth-on.clientWidth)/2
 },[value])
 return <div ref={ref} className="rail205" role="group" aria-label={label}>{names.map((x,i)=>{const on=value!==''&&+value===i;return <button key={i} aria-pressed={on} aria-label={x} onClick={()=>choose(on?'':String(i))}><TechIcon c={i}/><span>{x.split(',')[0]}</span></button>})}</div>
}
