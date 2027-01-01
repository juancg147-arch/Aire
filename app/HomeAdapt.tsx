// @ts-nocheck
'use client'
import {useMemo,useState} from 'react'
import {CalendarDays,ChevronRight,Undo2,X} from 'lucide-react'
import {today} from './model.js'
import {dateText} from './agenda.mjs'
import {Sheet} from './Plan'
import {WeekAdapt} from './WeekAdapt'
import {adaptWeek,undoAdaptation,undoQuestion} from './week-adapt.mjs'
import {bring} from './AgendaViews'
import {homeSuggestion,changeLabel} from './home-adapt.mjs'

export function HomeAdapt({d,day,agenda,setDay,planDay,update,disabled}){
 const [view,show]=useState(null),[receipt,record]=useState(null),[error,fail]=useState('')
 const now=today()
 const suggestion=useMemo(()=>!receipt&&!view?homeSuggestion(d,day,{now,agenda}):null,[d,day,now,agenda,receipt,view])
 function close(){show(null)}
 function open(){
  fail('')
  if(suggestion.kind==='calendar'){planDay(suggestion.date);return}
  try{show(adaptWeek(d))}catch(e){fail(e.message)}
 }
 function save(_,result){
  update();record(result);close()
  globalThis.requestAnimationFrame?.(()=>bring(document.querySelector('.result730')))
 }
 function undo(){
  if(disabled||!receipt||!confirm(undoQuestion(receipt)))return
  try{
   undoAdaptation(d,receipt)
   update();record(null);fail('');setDay(today())
  }catch(e){record(null);fail(e.message)}
 }
 if(view)return <Sheet title="Adaptar lo que queda de semana" page close={close}><WeekAdapt titled d={d} view={view} disabled={disabled} onSave={save} close={close}/></Sheet>
 if(receipt){
  if(day!==now&&day!==receipt.first)return null
  return <div className="result730">
   <div><strong role="status">{changeLabel(receipt)}</strong>
   <button className="flat" onClick={()=>record(null)} aria-label="Cerrar confirmación"><X size={17}/></button></div>
   <div>{receipt.first!==now&&<button className="flat" onClick={()=>setDay(day===now?receipt.first:now)}><CalendarDays size={16}/>{day===now?'Ver '+dateText(receipt.first,{weekday:'long'}):'Volver a hoy'}</button>}
   <button className="flat" disabled={disabled} onClick={undo}><Undo2 size={16}/>Deshacer</button></div>
  </div>
 }
 if(day!==now)return null
 return <>
 {error&&<div className="result730"><div><span role="alert">{error}</span><button className="flat" aria-label="Cerrar aviso" onClick={()=>fail('')}><X size={17}/></button></div></div>}
 {suggestion&&<button className="suggest730" onClick={open} disabled={disabled} aria-haspopup={suggestion.kind==='calendar'?undefined:'dialog'}>
 <CalendarDays size={20}/><span><b>{suggestion.title}</b><small>{suggestion.detail.replace(/ (?=\d+$)/,'\u00a0')}</small>
 <span>{suggestion.kind==='calendar'?'Ver en calendario':'Revisar propuesta'}</span></span><ChevronRight size={17}/>
 </button>}
 </>
}
