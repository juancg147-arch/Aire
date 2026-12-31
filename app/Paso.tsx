'use client'
import {useLayoutEffect,useRef} from 'react'

// Cómo se pasa de una pantalla a otra: lo que sigue siendo lo mismo se mueve; no desaparece y vuelve a aparecer.
// Nada de esto cambia datos. Con «reducir movimiento», todo cambia sin animación.
type Box={x:number;y:number;width:number;height:number}
type Mark=Box&{fill:string}
const ease='cubic-bezier(.3,.75,.15,1)'
const still=()=>typeof Element.prototype.animate!=='function'||window.matchMedia('(prefers-reduced-motion: reduce)').matches
const boxOf=(el:Element):Box=>{const {x,y,width,height}=el.getBoundingClientRect();return {x,y,width,height}}
// Las pantallas entran deslizándose: lo que está de paso no cuenta para saber dónde queda cada trazo.
const slide=(el:Element)=>{const page=el.closest('.shell81>div>*');return page?new DOMMatrixReadOnly(getComputedStyle(page).transform).m41:0}

// Entre la portada, Estudio y Foco, los trazos viajan de un sitio al otro: son la misma sesión. El campo, el reloj y el punto los mueve glide.mjs.
// Cada toque anota dónde están, antes de que cambie nada; la pantalla que llega parte de ahí.
const seen=new Map<string,{at:number;marks:Mark[]}>()
let opened=false
export const opening=()=>!opened
export function useJourney(key:string){
 const ref=useRef<SVGSVGElement>(null)
 useLayoutEffect(()=>{
  const svg=ref.current,from=seen.get(key);seen.delete(key);opened=true
  if(!svg)return
  const marks=()=>[...svg.querySelectorAll<SVGPathElement>('[data-i]')]
  if(from&&performance.now()-from.at<1200&&!still()){
   const unit=svg.viewBox.baseVal.width/svg.getBoundingClientRect().width,off=slide(svg)
   for(const el of marks()){
    const i=Number(el.dataset.i),a=from.marks[i],b=boxOf(el)
    if(!a?.width||!b.width||!b.height)continue
    el.animate([{transform:`translate(${(a.x-b.x+off)*unit}px,${(a.y-b.y)*unit}px) scale(${a.width/b.width},${a.height/b.height})`,fill:a.fill},{transform:'none',fill:getComputedStyle(el).fill}],{duration:620,easing:ease,delay:16*i,fill:'backwards'})
   }
  }
  const note=()=>{
   const spots:Mark[]=[]
   for(const el of marks())spots[Number(el.dataset.i)]={...boxOf(el),fill:getComputedStyle(el).fill}
   if(spots.some(x=>x?.width))seen.set(key,{at:performance.now(),marks:spots})
  }
  document.addEventListener('click',note,true)
  return ()=>document.removeEventListener('click',note,true)
 },[key])
 return ref
}
