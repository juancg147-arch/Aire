// @ts-nocheck
'use client'
import {many} from './words.mjs'
import {ChevronLeft,Play} from 'lucide-react'
import {sectionLabel} from './journey.mjs'
import {dateText,validDay} from './agenda.mjs'

export function ContextBack({route,onBack,label}){
 return <button className="flat contextBack76" onClick={onBack}><ChevronLeft size={20}/>{label||'Volver a '+sectionLabel(route?.tab??5,route?.view)}</button>
}
export function ResumeStudy({s,resume}){
 if(!s||s.done)return null
 const done=s.results.filter(r=>r.done).length
 return <div className="activeReturnB2 resume76"><div><small>{s.timer?.at?'Estudio en curso':'Estudio en pausa'} · {done}/{many(s.items.length,'ejercicio')}{validDay(s.date)?' · '+dateText(s.date,{day:'numeric',month:'short'}):''}</small><b>{s.title}</b><progress aria-label="Ejercicios completados" value={done} max={Math.max(1,s.items.length)}/></div><button className="dark" onClick={()=>resume(s.pid)}><Play size={16}/>Continuar estudio</button></div>
}
