'use client'
import {useLayoutEffect,useRef,type HTMLAttributes} from 'react'

// Cómo se pasa de una pantalla a otra: lo que sigue siendo lo mismo se mueve; no desaparece y vuelve a aparecer.
// Nada de esto cambia datos. Con «reducir movimiento», todo cambia sin animación.
type Box={x:number;y:number;width:number;height:number}
type Mark=Box&{fill:string}
type Edge={top:number;left:number;right:number;bottom:number}
type Tone={color:string;fill:string;stroke:string}
const ease='cubic-bezier(.3,.75,.15,1)'
const still=()=>typeof Element.prototype.animate!=='function'||window.matchMedia('(prefers-reduced-motion: reduce)').matches
const boxOf=(el:Element):Box=>{const {x,y,width,height}=el.getBoundingClientRect();return {x,y,width,height}}

// Una capa que sale sola: la usan la portada al recogerse y Foco al terminar.
function shade(host:Element,color:string,frames:Keyframe[],duration:number){
 const layer=document.createElement('i');layer.className='ghost205';layer.setAttribute('aria-hidden','true');layer.style.background=color;host.appendChild(layer)
 const move=layer.animate(frames,{duration,easing:'cubic-bezier(.3,.7,.2,1)'})
 move.onfinish=move.oncancel=()=>layer.remove()
}

// 1. De la portada a Estudio, y al volver: los trazos viajan de un sitio al otro, porque son la misma sesión.
let last:{key:string;at:number;marks:Mark[];cover:Edge|null}|null=null,opened=false
export const opening=()=>!opened
function coverOf(svg:Element):Edge|null{
 const card=svg.closest('.sessionCover')?.firstElementChild,button=card?.querySelector('button.dark')
 if(!card||!button)return null
 const a=card.getBoundingClientRect(),b=button.getBoundingClientRect()
 return {top:a.top,left:a.left,right:a.right,bottom:b.bottom+b.left-a.left}
}
export function useJourney(key:string){
 const ref=useRef<SVGSVGElement>(null)
 useLayoutEffect(()=>{
  const svg=ref.current,from=last;last=null;opened=true
  if(!svg)return
  const marks=()=>[...svg.querySelectorAll<SVGPathElement>('[data-i]')]
  if(from&&from.key===key&&performance.now()-from.at<700&&!still()){
   const box=svg.getBoundingClientRect(),unit=svg.viewBox.baseVal.width/box.width,host=svg.closest('.study81')
   if(host){
    host.classList.add('enter205');setTimeout(()=>host.classList.remove('enter205'),700)
    if(from.cover){
     const w=window.innerWidth,h=window.innerHeight,cut=(r:Edge,round:number)=>`inset(${Math.max(0,r.top)}px ${w-r.right}px ${Math.max(0,h-r.bottom)}px ${r.left}px round ${round}px)`
     shade(host,'#0d3931',[{clipPath:cut(from.cover,26),opacity:1},{clipPath:cut({top:box.top-8,left:box.left-8,right:box.right+8,bottom:box.bottom+8},16),opacity:0}],480)
    }
   }
   for(const el of marks()){
    const i=Number(el.dataset.i),a=from.marks[i],b=boxOf(el)
    if(!a||!b.width||!b.height)continue
    el.animate([{transform:`translate(${(a.x-b.x)*unit}px,${(a.y-b.y)*unit}px) scale(${a.width/b.width},${a.height/b.height})`,fill:a.fill},{transform:'none',fill:getComputedStyle(el).fill}],{duration:620,easing:ease,delay:16*i,fill:'backwards'})
   }
  }
  return ()=>{
   const seen:Mark[]=[]
   for(const el of marks())seen[Number(el.dataset.i)]={...boxOf(el),fill:getComputedStyle(el).fill}
   last={key,at:performance.now(),marks:seen,cover:coverOf(svg)}
  }
 },[key])
 return ref
}

// 2. Entre Guiado y Foco, el reloj se queda: crece o vuelve a su sitio mientras cambia la luz.
const places=new Map<string,Box&{at:number;tones:Tone[]}>()
const inks=(el:Element)=>[...el.querySelectorAll('b,small,span,.base205,.fill205')]
const toneOf=(el:Element):Tone=>{const {color,fill,stroke}=getComputedStyle(el);return {color,fill,stroke}}
export function Glide({name,scale=true,children,...rest}:HTMLAttributes<HTMLDivElement>&{name:string;scale?:boolean}){
 const ref=useRef<HTMLDivElement>(null)
 useLayoutEffect(()=>{
  const el=ref.current,from=places.get(name);places.delete(name)
  if(!el)return
  const player=el.closest('.player')
  if(from&&performance.now()-from.at<300&&!still()){
   const b=boxOf(el),k=scale&&b.width?from.width/b.width:1
   player?.classList.add('held205')
   const move=el.animate([{transformOrigin:'0 0',transform:`translate(${from.x-b.x}px,${from.y-b.y}px) scale(${k})`},{transformOrigin:'0 0',transform:'none'}],{duration:480,easing:ease})
   move.onfinish=move.oncancel=()=>player?.classList.remove('held205')
   const all=inks(el);if(all.length===from.tones.length)all.forEach((x,i)=>x.animate([{...from.tones[i]},{...toneOf(x)}],{duration:360,easing:'ease'}))
  }
  return ()=>{places.set(name,{...boxOf(el),at:performance.now(),tones:inks(el).map(toneOf)})}
 },[name,scale])
 return <div ref={ref} {...rest}>{children}</div>
}
// Al salir de Foco, la oscuridad se retira en lugar de cortarse.
export function Dusk({dark}:{dark:boolean}){
 const mark=useRef<HTMLElement>(null),was=useRef('')
 useLayoutEffect(()=>{
  const host=mark.current?.parentElement
  if(!host)return
  if(dark){was.current=getComputedStyle(host).getPropertyValue('--focus-bg').trim()||'#202d2a';return}
  const color=was.current;was.current=''
  if(color&&!still())shade(host,color,[{opacity:1},{opacity:0}],420)
 },[dark])
 return <i ref={mark} hidden/>
}
