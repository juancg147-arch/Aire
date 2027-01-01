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
// Elegir técnica tocando su trazo. Volver a tocarla quita el filtro.
// Al abrir, la elegida sale centrada; después la tira solo se mueve si no se ve entera, hasta el primer trazo que la deja ver.
// Elegir puede cambiar lo que hay encima (al sustituir un ejercicio): la tira sigue a la misma altura.
export function TechRail({label,names,value,choose}:{label:string;names:string[];value:string|number;choose:(c:string)=>void}){
 const ref=useRef<HTMLDivElement>(null),placed=useRef(false),held=useRef<number|null>(null)
 useLayoutEffect(()=>{
  const rail=ref.current,on=rail?.querySelector<HTMLElement>('[aria-pressed=true]'),opening=!placed.current
  placed.current=true
  if(rail&&held.current!=null)(rail.closest('dialog')||document.scrollingElement)?.scrollBy({top:rail.getBoundingClientRect().top-held.current,behavior:'instant'})
  held.current=null;if(!rail||!on)return
  const r=rail.getBoundingClientRect(),a=on.getBoundingClientRect(),pad=parseFloat(getComputedStyle(rail).paddingLeft),from=(x:Element)=>x.getBoundingClientRect().left-r.left-pad
  const over=a.right-r.right+pad,by=a.left<r.left-1?from(on):a.right>r.right+1?[...rail.children].map(from).find(x=>x>=over)??over:0
  if(by)rail.scrollBy({left:opening?a.left+a.width/2-r.left-r.width/2:by,behavior:opening?'instant':'auto'})
 },[value])
 return <div ref={ref} className="rail205" role="group" aria-label={label}>{names.map((x,i)=>{const on=value!==''&&+value===i;return <button key={i} aria-pressed={on} aria-label={x} onClick={()=>{held.current=ref.current?.getBoundingClientRect().top??null;choose(on?'':String(i))}}><TechIcon c={i}/><span data-label={x.split(',')[0]}>{x.split(',')[0]}</span></button>})}</div>
}
