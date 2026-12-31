'use client'
import {Fragment,type CSSProperties} from 'react'
import {TechGlyph} from './TechIcon'
// La sesión en un trazo: un tramo por ejercicio, tan largo como sus minutos, y una coma de respiración en cada descanso.
// Repite lo que ya dicen los textos de al lado, así que el lector de pantalla no la lee.
type Piece={min?:number|string;group?:number|string;c?:number|string}
type Body={groups?:unknown[];items:Piece[];results?:({done?:boolean}|undefined)[]}
const length=(b:Piece)=>Math.max(.5,Number(b.min)||0),group=(b:Piece)=>Number(b.group)||0
const within=(x:number)=>Math.min(1,Math.max(0,Number(x)||0))
export function Breath({on=false}:{on?:boolean}){
 return <svg className={'breath'+(on?' breathNow':'')} viewBox="0 0 10 16" aria-hidden="true"><path d="M5 1C3 1 1.700 2.500 1.700 4.400S3 7.700 4.900 7.700c.4 0 .7 0 1-.2-.4 2.300-1.900 4.300-4 5.800 3.900-1.200 6.500-4.500 6.500-8.400C8.400 2.600 7.100 1 5 1Z"/></svg>
}
export function Phrase({body,at=-1,part=0,resting=-1,icons=false,glide}:{body:Body;at?:number;part?:number;resting?:number;icons?:boolean;glide?:string}){
 const all=body.items.map((b,j)=>({b,j})),sum=all.reduce((a,x)=>a+length(x.b),0)
 const groups=[...new Set(all.map(x=>group(x.b)))].sort((a,b)=>a-b).map(g=>({g,rows:all.filter(x=>group(x.b)===g)}))
 if(!all.length)return null
 return <span className={'phrase'+(icons?' phraseIcons':'')} data-glide={glide} aria-hidden="true">{groups.map(({g,rows},i)=><Fragment key={g}>
 {i>0&&<Breath on={resting===groups[i-1].g}/>}
 <span className="phraseGroup" style={{flexGrow:rows.reduce((a,x)=>a+length(x.b),0)}}>{rows.map(({b,j})=>{
  const done=!!body.results?.[j]?.done,now=j===at
  return <i key={j} className={(done?'done':'')+(now?' now':'')||undefined} style={{flexGrow:length(b)}}>{icons&&length(b)/sum>=.085&&<TechGlyph c={b.c??''} size={19}/>}{now&&!done&&<em style={{width:within(part)*100+'%'}}/>}</i>
 })}</span></Fragment>)}</span>
}
// El mismo trazo, visto de cerca: el tramo que se está tocando.
export function Stroke({part,live=false}:{part:number;live?:boolean}){
 return <span className={'stroke'+(live?' strokeLive':'')} data-glide="stroke" style={{'--part':within(part)} as CSSProperties} aria-hidden="true"><i/></span>
}
