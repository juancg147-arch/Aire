// @ts-nocheck
'use client'
import {useMemo} from 'react'
import {breath,miniRing,ringPath,sessionLine,sessionScore} from './trazo.mjs'

const icons=new Map()
const icon=c=>{if(!icons.has(+c))icons.set(+c,miniRing(c));return icons.get(+c)}
export function StrokeIcon({c}){return <svg viewBox="0 0 44 44" aria-hidden="true"><path fillRule="evenodd" d={icon(c)}/></svg>}

// hecho · ahora · por venir. Sin `now`, la sesión no ha empezado o ya ha terminado: todo con tinta plena.
const state=(i,now,done)=>now==null&&!done?'ink205':done?.[i]?'done205':i===now?'now205':'next205'
const Rest=({p,on})=><path className={'rest205'+(on?' now205':'')} transform={`translate(${p.x-2.2*p.scale} ${p.y}) scale(${p.scale})`} d={breath}/>

// La sesión en una línea. Decorativa: quien la usa dice al lado, con palabras, lo que representa.
export function SessionLine({items,now=null,done=null,resting=null,high=36,ink=1,className=''}){
 const width=360,parts=useMemo(()=>sessionLine(items.map(x=>({c:x.c,min:x.min,group:x.group})),{width,high,ink}),[items.map(x=>[x.c,x.min,x.group]).join(),high,ink])
 return <svg className={'line205 '+className} viewBox={`0 0 ${width} ${high}`} aria-hidden="true">{parts.map((p,k)=>p.rest?<Rest key={k} p={p} on={resting===p.i}/>:<path key={k} className={resting!=null&&!done?.[p.i]?'next205':state(p.i,now,done)} style={{'--k':p.i}} fillRule="evenodd" d={p.d}/>)}</svg>
}
// La sesión en grande: una línea por tanda.
export function SessionScore({items,now=null,done=null,high=40,gap=9,ink=.92}){
 const width=340,rows=useMemo(()=>sessionScore(items.map(x=>({c:x.c,min:x.min,group:x.group})),{width:width-12,high,ink}),[items.map(x=>[x.c,x.min,x.group]).join(),high,ink])
 return <svg className="score205" viewBox={`0 0 ${width} ${rows.length*high+(rows.length-1)*gap}`} aria-hidden="true">{rows.map((row,r)=><g key={r} transform={`translate(0 ${r*(high+gap)})`}>
 {row.parts.map((p,k)=><path key={k} className={state(p.i,now,done)} style={{'--k':p.i}} fillRule="evenodd" d={p.d}/>)}
 {r<rows.length-1&&<path className="rest205" transform={`translate(${row.width+4} ${high*.1}) scale(${high/40})`} d={breath}/>}</g>)}</svg>
}
// El reloj de un ejercicio: su trazo en redondo, que se llena con el tiempo. Sin técnica, un círculo que descansa.
export function StrokeDial({c=null,progress=0}){
 const d=useMemo(()=>c==null?null:ringPath(c),[c]),turn=Math.max(0,Math.min(1,progress))*360
 return <svg viewBox="0 0 164 164" aria-hidden="true">{d==null?<><circle className="base205" cx="82" cy="82" r="68"/><circle className="fill205" cx="82" cy="82" r="68" pathLength="100" strokeDasharray={turn/3.6+' 500'}/></>:<><path className="base205" fillRule="evenodd" d={d}/><path className="fill205" fillRule="evenodd" d={d} style={{'--turn':turn+'deg'}}/></>}</svg>
}
