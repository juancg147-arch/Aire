'use client'
import {useState,type CSSProperties,type RefObject} from 'react'
import {breath,miniRing,penAt,sessionLine,sessionScore} from './trazo.mjs'
import {opening,useJourney} from './Paso'

// Los dibujos de Aire: un trazo por técnica. La sesión se ve entera en la portada, se entinta mientras se toca
// y queda impresa en el diario. Son decorativos: los textos de al lado ya dicen lo mismo con palabras.
type Item={c?:number|string;min?:number|string;group?:number|string}
type Body={items:Item[];results?:({done?:boolean}|undefined)[]}
type Part={i:number;x:number;y:number;length:number;own:number;count:number;c:number;scale:number;rest?:boolean;d:string}
type Row={width:number;parts:Part[]}
// `at` es el ejercicio en marcha, `part` lo que lleva (0 a 1) y `resting` la tanda que acaba de terminar.
type Progress={body:Body;at?:number;part?:number;resting?:number}
const LINE=360,SCORE=340

const icons=new Map<number,string>()
function icon(c:number){let d=icons.get(c);if(d==null){d=String(miniRing(c));icons.set(c,d)}return d}
export function StrokeIcon({c}:{c:number|string}){return <svg viewBox="0 0 44 44" aria-hidden="true"><path fillRule="evenodd" d={icon(+c)}/></svg>}
// La coma de respirar. Con `on`, es ahora.
export function Breath({on=false}:{on?:boolean}){return <svg className={'breath'+(on?' breathNow':'')} viewBox="-.4 -.4 5.300 9.700" aria-hidden="true"><path d={breath}/></svg>}

// Lo ya dibujado se guarda: la misma sesión sale en la portada, en Estudio y en el diario, y el reloj repinta cada segundo.
const drawn=new Map<string,Part[]|Row[]>()
function draw<T extends Part[]|Row[]>(make:(items:Item[],size:object)=>unknown,key:string,size:object){
 const id=[make.name,key,JSON.stringify(size)].join('|');let lines=drawn.get(id)
 if(!lines){if(drawn.size>200)drawn.clear();drawn.set(id,lines=make(JSON.parse(key),size) as T)}
 return lines as T
}
const shape=(items:Item[])=>JSON.stringify(items.map(({c,min,group})=>({c:+(c??1),min:+(min??1)||1,group:+(group??0)||0})))
// Sin nada empezado, la sesión se ve entera; después, lo hecho lleva tinta y lo que falta queda en claro.
const tone=(j:number,{body,at=-1,resting=-1}:Progress)=>body.results?.[j]?.done?'done205':at>=0||resting>=0||body.results?'next205':'ink205'
// El punto: aquí estás.
function Here({x,y,width,high,glide}:{x:number;y:number;width:number;high:number;glide?:string}){
 return <i className="here205" data-glide={glide} style={{left:x/width*100+'%',top:y/high*100+'%'}}/>
}
// Lo que ya se ha tocado del ejercicio en marcha, encima de su trazo.
function Wet({stroke,part,width,high,y=0}:{stroke:Part;part:number;width:number;high:number;y?:number}){
 const pen=penAt(stroke,part,high) as {x:number}
 return <svg className="wet205" viewBox={`0 0 ${width} ${high}`} style={{clipPath:`inset(-20% ${100-pen.x/width*100}% -20% 0)`}} aria-hidden="true"><path transform={y?`translate(0 ${y})`:undefined} fillRule="evenodd" d={stroke.d}/></svg>
}

// La sesión en una línea: cada ejercicio ocupa sus minutos y entre tandas va la coma de respirar.
type LineProps=Progress&{high?:number;ink?:number;glide?:string}
export function SessionLine({high=36,ink=1,glide,svgRef,...now}:LineProps&{svgRef?:RefObject<SVGSVGElement|null>}){
 const {body,at=-1,part=0,resting=-1}=now,parts=draw<Part[]>(sessionLine,shape(body.items),{width:LINE,high,ink})
 const stroke=at<0||body.results?.[at]?.done?undefined:parts.find(p=>p.i===at&&!p.rest),pen=stroke&&penAt(stroke,part,high) as {x:number;y:number}
 return <span className="line205" aria-hidden="true"><svg ref={svgRef} viewBox={`0 0 ${LINE} ${high}`}>{parts.map((p,k)=>p.rest
  ?<path key={k} className={'rest205'+(resting>=0&&+(body.items[p.i-1].group??0)===resting?' now205':'')} transform={`translate(${p.x-2.2*p.scale} ${p.y}) scale(${p.scale})`} d={breath}/>
  :<path key={k} data-i={p.i} className={tone(p.i,now)} fillRule="evenodd" d={p.d}/>)}</svg>
 {stroke&&pen&&<><Wet {...{stroke,part,high}} width={LINE}/><Here {...pen} {...{high,glide}} width={LINE}/></>}</span>
}
// La misma línea, enlazada con la portada: al cambiar de pantalla, cada trazo va a su sitio.
export function TravelLine(props:LineProps){const ref=useJourney(shape(props.body.items));return <SessionLine {...props} svgRef={ref}/>}
// La sesión en grande: una línea por tanda. Con `write`, se escribe sola una vez, al abrir Aire.
export function SessionScore({high=42,gap=4,ink=.92,write=false,...now}:Progress&{high?:number;gap?:number;ink?:number;write?:boolean}){
 const {body,at=-1,part=0,resting=-1}=now,key=shape(body.items),rows=draw<Row[]>(sessionScore,key,{width:SCORE-12,high,ink})
 const [writing,W]=useState(()=>write&&opening()),ref=useJourney(key),all=rows.length*high+(rows.length-1)*gap
 const r=at<0||body.results?.[at]?.done?-1:rows.findIndex(row=>row.parts.some(p=>p.i===at&&!p.rest)),stroke=rows[r]?.parts.find(p=>p.i===at&&!p.rest),y=r*(high+gap),pen=stroke&&penAt(stroke,part,high) as {x:number;y:number}
 return <span className="score205" style={{'--wide':SCORE/all} as CSSProperties} aria-hidden="true"><svg ref={ref} className={writing?'draw205':undefined} onAnimationEnd={()=>W(false)} viewBox={`0 0 ${SCORE} ${all}`}>{rows.map((row,k)=><g key={k} transform={`translate(0 ${k*(high+gap)})`}>
 {row.parts.map((p,n)=><path key={n} data-i={p.i} className={tone(p.i,now)} fillRule="evenodd" d={p.d}/>)}
 {k<rows.length-1&&<path className={'rest205'+(resting>=0&&+(body.items[row.parts[0].i].group??0)===resting?' now205':'')} transform={`translate(${row.width+4} ${high*.1}) scale(${high/40})`} d={breath}/>}</g>)}</svg>
 {stroke&&pen&&<><Wet {...{stroke,part,y}} width={SCORE} high={all}/><Here x={pen.x} y={y+pen.y} width={SCORE} high={all}/></>}</span>
}
// Varias técnicas seguidas, cada una con su trazo y todas igual de anchas: qué se trabaja, no cuánto.
export function StrokeRow({cs,glide}:{cs:number[];glide?:string}){
 const parts=cs.length?draw<Part[]>(sessionLine,shape(cs.map(c=>({c}))),{width:cs.length*46-10,high:22,inner:10,ink:.95}):[]
 return parts.length?<svg data-glide={glide} className="row205" style={{'--n':cs.length} as CSSProperties} viewBox={`0 0 ${cs.length*46-10} 22`} aria-hidden="true">{parts.map(p=><path key={p.i} fillRule="evenodd" d={p.d}/>)}</svg>:null
}
// El reloj, visto de cerca: el trazo de la técnica se entinta mientras se toca. Sin técnica, es un descanso: una línea en calma.
export function ClockLine({c=null,part=0,live=false,high=46}:{c?:number|string|null;part?:number;live?:boolean;high?:number}){
 const on=Math.max(0,Math.min(1,part)),stroke=c==null?null:draw<Part[]>(sessionLine,shape([{c}]),{width:LINE,high,ink:.95})[0]
 const pen=stroke?penAt(stroke,on,high) as {x:number;y:number}:{x:on*LINE,y:high/2}
 return <span className={'line205 clock205'+(live?' live205':'')+(stroke?'':' calm205')} aria-hidden="true">{stroke?<><svg viewBox={`0 0 ${LINE} ${high}`}><path className="next205" fillRule="evenodd" d={stroke.d}/></svg><Wet {...{stroke,high}} part={on} width={LINE}/></>:<i style={{'--part':on} as CSSProperties}/>}<Here {...pen} high={high} width={LINE} glide="dot"/></span>
}
