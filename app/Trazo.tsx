// @ts-nocheck
'use client'
import {useId,useLayoutEffect,useMemo,useRef,useState} from 'react'
import {breath,miniRing,ringPath,sessionLine,sessionScore} from './trazo.mjs'

const icons=new Map()
const icon=c=>{if(!icons.has(+c))icons.set(+c,miniRing(c));return icons.get(+c)}
export function StrokeIcon({c}){return <svg viewBox="0 0 44 44" aria-hidden="true"><path fillRule="evenodd" d={icon(c)}/></svg>}

// hecho · ahora · por venir. Sin `now`, la sesión no ha empezado o ya ha terminado: todo con tinta plena.
const state=(i,now,done)=>now==null&&!done?'ink205':done?.[i]?'done205':i===now?'now205':'next205'
const Rest=({p,on})=><path className={'rest205'+(on?' now205':'')} transform={`translate(${p.x-2.2*p.scale} ${p.y}) scale(${p.scale})`} d={breath}/>

// Al pasar de la portada a Estudio, o al volver, los trazos viajan de un sitio al otro: es la misma sesión.
let last=null,opened=false
const still=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches
const sign=items=>items.map(x=>[x.c,x.min,x.group]).join()
// La portada oscura se recoge hacia la línea en lugar de desaparecer de golpe.
const coverOf=svg=>{
 const card=svg.closest('.sessionCover')?.firstElementChild,button=card?.querySelector('button.dark')
 if(!button)return null
 const a=card.getBoundingClientRect(),b=button.getBoundingClientRect()
 return {top:a.top,left:a.left,right:a.right,bottom:b.bottom+b.left-a.left}
}
function fold(svg,a,b){
 const host=svg.closest('.study81');if(!host)return
 const w=window.innerWidth,h=window.innerHeight,cut=(r,round)=>`inset(${Math.max(0,r.top)}px ${w-r.right}px ${Math.max(0,h-r.bottom)}px ${r.left}px round ${round}px)`
 const ghost=document.createElement('i');ghost.className='ghost205';ghost.setAttribute('aria-hidden','true');host.append(ghost)
 const move=ghost.animate([{clipPath:cut(a,26),opacity:1},{clipPath:cut({top:b.top-8,left:b.left-8,right:b.right+8,bottom:b.bottom+8},16),opacity:0}],{duration:480,easing:'cubic-bezier(.3,.7,.2,1)'})
 move.onfinish=move.oncancel=()=>ghost.remove()
}
function useJourney(key){
 const ref=useRef(null)
 useLayoutEffect(()=>{
  opened=true
  const svg=ref.current,marks=()=>[...svg.querySelectorAll('[data-i]')],from=last;last=null
  if(from&&from.key===key&&performance.now()-from.at<700&&svg.animate&&!still()){
   const box=svg.getBoundingClientRect(),unit=svg.viewBox.baseVal.width/box.width
   const host=svg.closest('.study81')
   if(host){host.classList.add('enter205');setTimeout(()=>host.classList.remove('enter205'),700)}
   if(from.cover)fold(svg,from.cover,box)
   for(const el of marks()){
    const a=from.marks[+el.dataset.i],b=el.getBoundingClientRect()
    if(!a||!b.width||!b.height)continue
    el.animate([{transform:`translate(${(a.x-b.x)*unit}px,${(a.y-b.y)*unit}px) scale(${a.width/b.width},${a.height/b.height})`,fill:a.fill},{transform:'none',fill:getComputedStyle(el).fill}],{duration:620,easing:'cubic-bezier(.3,.75,.15,1)',delay:16*+el.dataset.i,fill:'backwards'})
   }
  }
  return ()=>{last={key,at:performance.now(),marks:[],cover:coverOf(svg)};for(const el of marks()){const r=el.getBoundingClientRect();last.marks[+el.dataset.i]={x:r.x,y:r.y,width:r.width,height:r.height,fill:getComputedStyle(el).fill}}}
 },[key])
 return ref
}
// La sesión en una línea. Decorativa: quien la usa dice al lado, con palabras, lo que representa.
export function SessionLine({items,now=null,done=null,resting=null,high=36,ink=1,svgRef}){
 const width=360,key=sign(items),parts=useMemo(()=>sessionLine(items.map(x=>({c:x.c,min:x.min,group:x.group})),{width,high,ink}),[key,high,ink])
 return <svg ref={svgRef} className="line205" viewBox={`0 0 ${width} ${high}`} aria-hidden="true">{parts.map((p,k)=>p.rest?<Rest key={k} p={p} on={resting===p.i}/>:<path key={k} data-i={p.i} className={resting!=null&&!done?.[p.i]?'next205':state(p.i,now,done)} style={{'--k':p.i}} fillRule="evenodd" d={p.d}/>)}</svg>
}
// La sesión en grande: una línea por tanda. Con `write`, se escribe una sola vez, al abrir Aire.
export function SessionScore({items,now=null,done=null,high=42,gap=4,ink=.92,write=false}){
 const [writing,W]=useState(()=>write&&!opened)
 const width=340,key=sign(items),rows=useMemo(()=>sessionScore(items.map(x=>({c:x.c,min:x.min,group:x.group})),{width:width-12,high,ink}),[key,high,ink]),ref=useJourney(key)
 return <svg ref={ref} className={'score205'+(writing?' draw205':'')} onAnimationEnd={()=>W(false)} viewBox={`0 0 ${width} ${rows.length*high+(rows.length-1)*gap}`} aria-hidden="true">{rows.map((row,r)=><g key={r} transform={`translate(0 ${r*(high+gap)})`}>
 {row.parts.map((p,k)=><path key={k} data-i={p.i} className={state(p.i,now,done)} style={{'--k':p.i}} fillRule="evenodd" d={p.d}/>)}
 {r<rows.length-1&&<path className="rest205" transform={`translate(${row.width+4} ${high*.1}) scale(${high/40})`} d={breath}/>}</g>)}</svg>
}
// La misma línea, enlazada con la portada.
export function TravelLine(props){const ref=useJourney(sign(props.items));return <SessionLine {...props} svgRef={ref}/>}
// El reloj de un ejercicio: su trazo en redondo, que se llena con el tiempo. Sin técnica, un círculo que descansa.
export function StrokeDial({c=null,progress=0}){
 const id='dial'+useId().replace(/:/g,''),d=useMemo(()=>c==null?null:ringPath(c),[c]),part=Math.max(0,Math.min(1,progress))*100
 return <svg viewBox="0 0 164 164" aria-hidden="true">{d==null?<><circle className="base205 calm205" cx="82" cy="82" r="68"/><circle className="fill205 calm205" cx="82" cy="82" r="68" pathLength="100" strokeDasharray={part+' 500'} transform="rotate(-90 82 82)"/></>:<>
 <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="164" height="164"><circle cx="82" cy="82" r="68" pathLength="100" fill="none" stroke="white" strokeWidth="44" strokeDasharray={part+' 500'} transform="rotate(-90 82 82)"/></mask>
 <path className="base205" fillRule="evenodd" d={d}/><path className="fill205" fillRule="evenodd" d={d} mask={'url(#'+id+')'}/></>}</svg>
}
// Entre Guiado y Foco el reloj no desaparece y vuelve a aparecer: se queda, crece o encoge, y cambia la luz.
const places=new Map(),tones=el=>[...el.querySelectorAll('b,small,span,.base205,.fill205')].map(x=>{const c=getComputedStyle(x);return {color:c.color,fill:c.fill,stroke:c.stroke}})
export function Glide({name,scale=true,children,...rest}){
 const ref=useRef(null)
 useLayoutEffect(()=>{
  const el=ref.current,from=places.get(name),player=el.closest('.player');places.delete(name)
  if(from&&performance.now()-from.at<300&&el.animate&&!still()){
   const b=el.getBoundingClientRect(),k=scale&&b.width?from.width/b.width:1,done=()=>player?.classList.remove('held205')
   player?.classList.add('held205')
   const move=el.animate([{transformOrigin:'0 0',transform:`translate(${from.x-b.x}px,${from.y-b.y}px) scale(${k})`},{transformOrigin:'0 0',transform:'none'}],{duration:480,easing:'cubic-bezier(.3,.75,.15,1)'})
   move.onfinish=move.oncancel=done
   const now=tones(el);if(now.length===from.tones.length)[...el.querySelectorAll('b,small,span,.base205,.fill205')].forEach((x,i)=>x.animate([from.tones[i],now[i]],{duration:360,easing:'ease'}))
  }
  return ()=>{const r=el.getBoundingClientRect();places.set(name,{x:r.x,y:r.y,width:r.width,at:performance.now(),tones:tones(el)})}
 },[name])
 return <div ref={ref} {...rest}>{children}</div>
}
// Al salir de Foco, la oscuridad se retira en lugar de cortarse.
export function Dusk({dark}){
 const mark=useRef(null),was=useRef(false)
 useLayoutEffect(()=>{
  const host=mark.current.parentElement
  if(dark){was.current=getComputedStyle(host).getPropertyValue('--focus-bg').trim()||'#202d2a';return}
  const color=was.current;was.current=false
  if(!color||!host.animate||still())return
  const ghost=document.createElement('i');ghost.className='ghost205';ghost.setAttribute('aria-hidden','true');ghost.style.background=color;host.append(ghost)
  const out=ghost.animate([{opacity:1},{opacity:0}],{duration:420,easing:'ease-out'})
  out.onfinish=out.oncancel=()=>ghost.remove()
 },[dark])
 return <i ref={mark} hidden/>
}
