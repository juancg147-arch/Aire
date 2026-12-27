import {metric} from './engine.mjs'
import {isLong} from './identity.mjs'
import {noteRoute,routeSignature} from './notes.mjs'
import {cleanPlannedRoute,recipe,validTechnical} from './week-technical.mjs'
import {measurements} from './result-data.mjs'
import {routeParameters,noteParameters} from './parameters.mjs'

const regText=v=>typeof v==='string'?v.trim():''
export function conditionsFor(b,r){
 if(isLong(b))return {route:cleanPlannedRoute(noteRoute(b,r))}
 const m=measurements(r)
 const bpm=metric(b)&&+m.values.bpm>0?+m.values.bpm:null
 return {bpm,mixed:m.mixed,reg:regText(r.reg)||regText(b.reg),explicitReg:!!regText(r.reg)}
}
function describe(xs){
 const p=routeParameters(xs)
 const name=xs.length<=6?p.routeText:xs[0].note+' … '+xs.at(-1).note
 return name+' · '+p.technique
}

// Each option changes one feature of new sessions only. All other settings survive.
export function compareRevisit(b,seen){
 const lines=[],options=[]
 const result={lines,options}
 if(!seen)return result
 if(isLong(b)){
  if(!seen.route)return result
  const planned=cleanPlannedRoute(noteRoute(b))
  if(routeSignature(planned)===routeSignature(seen.route))return result
  const current=describe(planned),previous=describe(seen.route)
  lines.push('Recorrido previsto · '+current,'Recorrido del registro · '+previous)
  if(current===previous){
   const i=planned.findIndex((x,j)=>routeSignature([x])!==routeSignature([seen.route[j]]))
   const detail=x=>[x.note,x.on+' s',x.off+' s de pausa',x.dynamic,x.bpm&&x.bpm+' BPM',x.beats&&x.beats+' pulsos',x.profile&&noteParameters(x).profile].filter(Boolean).join(' · ')
   if(i>=0)lines.push('Primera diferencia en la nota '+(i+1)+' · '+detail(planned[i])+' → '+detail(seen.route[i]))
  }
  options.push({kind:'route',title:'Probar el recorrido del registro',fields:{noteRoute:seen.route}})
  return result
 }
 if(seen.mixed)lines.push('Varios tempos en el registro. Elige el pulso en Ejercicios.')
 if(metric(b)&&seen.bpm&&+b.bpm!==seen.bpm){
  lines.push((+b.bpm?'Repaso a '+b.bpm+' BPM':'Repaso sin tempo fijado')+' · incidencia a '+seen.bpm+' BPM')
  if(Number.isInteger(seen.bpm)&&seen.bpm<=1000)options.push({kind:'tempo',title:'Probar '+seen.bpm+' BPM',tempo:seen.bpm})
 }
 if(seen.reg&&seen.reg!==regText(b.reg)){
  lines.push('Registro previsto · '+(regText(b.reg)||'sin especificar'),(seen.explicitReg?'Registro de la incidencia · ':'Registro previsto en aquella sesión · ')+seen.reg)
  options.push({kind:'register',title:'Probar el registro de la incidencia',fields:{reg:seen.reg}})
 }
 return result
}

export function changeCondition(base,c,option){
 const next=structuredClone(base)
 if(option.tempo){
  next.tempi??=next.targets.map(()=>null)
  next.tempi[c]=option.tempo
 }else{
  next.settings=recipe(next,c,option.fields)
  if(!validTechnical(next.settings[c],next.exercises[c]))return null
 }
 return next
}
