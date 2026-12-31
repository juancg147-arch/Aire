'use client'
import {ArrowDownToLine,AudioLines,AudioWaveform,BookOpen,Check,Hand,Mountain,Spline,Sunrise,Waves,Wind} from 'lucide-react'
// Un icono por técnica, en el orden de `categories`. El nombre del ejercicio va siempre al lado.
const icons=[Sunrise,AudioWaveform,Spline,Wind,Waves,Hand,AudioLines,BookOpen,Mountain,ArrowDownToLine]
export function TechIcon({c,done=false}:{c:number|string;done?:boolean}){
 const I=done?Check:icons[+c]||AudioWaveform
 return <span className={'tech203 tone203-'+(+c%4||0)+(done?' done203':'')} aria-hidden="true"><I size={20}/></span>
}
