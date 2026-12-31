'use client'
import {categories} from './model'
import {ArrowDownToLine,AudioLines,AudioWaveform,BookOpen,Check,Hand,Mountain,Spline,Sunrise,Waves,Wind} from 'lucide-react'
// Un icono por técnica, en el orden de `categories`. El nombre del ejercicio va siempre al lado.
const icons=[Sunrise,AudioWaveform,Spline,Wind,Waves,Hand,AudioLines,BookOpen,Mountain,ArrowDownToLine]
export function TechGlyph({c,size=20}:{c:number|string;size?:number}){
 const I=icons[Number(c)]||AudioWaveform
 return <I size={size} aria-hidden="true"/>
}
export function TechIcon({c,done=false}:{c:number|string;done?:boolean}){
 return <span className={'tech203'+(done?' done203':'')} aria-hidden="true">{done?<Check size={20}/>:<TechGlyph c={c}/>}</span>
}
// Las técnicas de una sesión o de un método, de un vistazo. El lector de pantalla dice sus nombres.
export function TechStrip({cs,names}:{cs:(number|string)[];names?:string}){
 const all=[...new Set(cs.map(Number))]
 return <span className="mini203">{all.slice(0,8).map(c=><TechIcon key={c} c={c}/>)}<span className="srOnly203">{names??all.map(c=>categories[c]).filter(Boolean).join(', ')}</span></span>
}
