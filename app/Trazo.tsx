'use client'
import {useId,useMemo,useState,type CSSProperties,type RefObject} from 'react'
import {breath,miniRing,ringPath,sessionLine,sessionScore} from './trazo.mjs'
import {opening,useJourney} from './Paso'

// Los dibujos de Aire: un trazo por técnica. Todos son decorativos; quien los usa dice al lado, con palabras, lo que representan.
type Item={c:number|string;min:number|string;group:number}
type Part={i:number;x:number;y:number;scale:number;rest?:boolean;d:string}
type Row={width:number;parts:Part[]}
// `now` es el ejercicio en marcha, `done` lo ya hecho y `resting` el ejercicio al que lleva el descanso.
type Progress={items:Item[];now?:number|null;done?:boolean[]|null}
const LINE=360,SCORE=340
type LineProps=Progress&{resting?:number|null;high?:number;ink?:number}

const icons=new Map<number,string>()
function icon(c:number){let d=icons.get(c);if(d==null){d=String(miniRing(c));icons.set(c,d)}return d}
export function StrokeIcon({c}:{c:number|string}){return <svg viewBox="0 0 44 44" aria-hidden="true"><path fillRule="evenodd" d={icon(+c)}/></svg>}

// Hecho, ahora o por venir. Sin `now` ni `done`, la sesión no ha empezado o ya terminó: todo con tinta plena.
const state=(i:number,now?:number|null,done?:boolean[]|null)=>now==null&&!done?'ink205':done?.[i]?'done205':i===now?'now205':'next205'
const shape=(items:Item[])=>JSON.stringify(items.map(({c,min,group})=>({c,min,group})))

// La sesión en una línea: cada ejercicio ocupa sus minutos y entre tandas va la coma de respirar.
export function SessionLine({items,now=null,done=null,resting=null,high=36,ink=1,svgRef}:LineProps&{svgRef?:RefObject<SVGSVGElement|null>}){
 const key=shape(items),parts=useMemo(()=>sessionLine(JSON.parse(key),{width:LINE,high,ink}) as Part[],[key,high,ink])
 return <svg ref={svgRef} className="line205" viewBox={`0 0 ${LINE} ${high}`} aria-hidden="true">{parts.map((p,k)=>p.rest
  ?<path key={k} className={'rest205'+(resting===p.i?' now205':'')} transform={`translate(${p.x-2.2*p.scale} ${p.y}) scale(${p.scale})`} d={breath}/>
  :<path key={k} data-i={p.i} className={resting!=null&&!done?.[p.i]?'next205':state(p.i,now,done)} fillRule="evenodd" d={p.d}/>)}</svg>
}
// La misma línea, enlazada con la portada.
export function TravelLine(props:LineProps){const ref=useJourney(shape(props.items));return <SessionLine {...props} svgRef={ref}/>}
// La sesión en grande: una línea por tanda. Con `write`, se escribe sola una vez, al abrir Aire.
export function SessionScore({items,now=null,done=null,high=42,gap=4,ink=.92,write=false}:Progress&{high?:number;gap?:number;ink?:number;write?:boolean}){
 const key=shape(items),rows=useMemo(()=>sessionScore(JSON.parse(key),{width:SCORE-12,high,ink}) as Row[],[key,high,ink])
 const [writing,W]=useState(()=>write&&opening()),ref=useJourney(key)
 return <svg ref={ref} className={'score205'+(writing?' draw205':'')} onAnimationEnd={()=>W(false)} viewBox={`0 0 ${SCORE} ${rows.length*high+(rows.length-1)*gap}`} aria-hidden="true">{rows.map((row,r)=><g key={r} transform={`translate(0 ${r*(high+gap)})`}>
 {row.parts.map((p,k)=><path key={k} data-i={p.i} className={state(p.i,now,done)} fillRule="evenodd" d={p.d}/>)}
 {r<rows.length-1&&<path className="rest205" transform={`translate(${row.width+4} ${high*.1}) scale(${high/40})`} d={breath}/>}</g>)}</svg>
}
// Varias técnicas seguidas, cada una con su trazo y todas igual de anchas: qué se trabaja, no cuánto.
export function StrokeRow({cs}:{cs:number[]}){
 const key=cs.join(),parts=useMemo(()=>key?sessionLine(key.split(',').map(c=>({c,min:1,group:0})),{width:key.split(',').length*46-10,high:22,inner:10,ink:.95}) as Part[]:[],[key])
 return parts.length?<svg className="row205" style={{'--n':cs.length} as CSSProperties} viewBox={`0 0 ${cs.length*46-10} 22`} aria-hidden="true">{parts.map(p=><path key={p.i} fillRule="evenodd" d={p.d}/>)}</svg>:null
}
// El reloj de un ejercicio: su trazo en redondo, que se llena con el tiempo. Sin técnica, un círculo que descansa.
export function StrokeDial({c=null,progress=0}:{c?:number|string|null;progress?:number}){
 const id='dial'+useId().replace(/:/g,''),d=useMemo(()=>c==null?null:String(ringPath(c)),[c]),part=Math.max(0,Math.min(1,progress))*100+' 500'
 return <svg viewBox="0 0 164 164" aria-hidden="true">{d==null?<><circle className="base205 calm205" cx="82" cy="82" r="68"/><circle className="fill205 calm205" cx="82" cy="82" r="68" pathLength="100" strokeDasharray={part} transform="rotate(-90 82 82)"/></>:<>
 <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="164" height="164"><circle cx="82" cy="82" r="68" pathLength="100" fill="none" stroke="white" strokeWidth="44" strokeDasharray={part} transform="rotate(-90 82 82)"/></mask>
 <path className="base205" fillRule="evenodd" d={d}/><path className="fill205" fillRule="evenodd" d={d} mask={progress<1?`url(#${id})`:undefined}/></>}</svg>
}
