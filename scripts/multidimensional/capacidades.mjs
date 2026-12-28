// AIRE-010 · Prototipo de la lectura por capacidad, pendiente de aprobar. La aplicación
// no lo importa: solo comparte con ella el campo «También trabaja» (app/capacities.mjs).
import {offInstrument} from '../../app/practice-mode.mjs'
import {hasResult,timeCoverage} from '../../app/clock.mjs'
import {itemTimes,projection,filterDefaults} from '../../app/evolution.mjs'
import {names} from '../../app/week.mjs'

import {capacities,allowed,alsoOf} from '../../app/capacities.mjs'
export * from '../../app/capacities.mjs'

// Lectura por capacidad. Los minutos salen de la proyección de Evolución y pertenecen
// a la técnica principal. Lo integrado son ocasiones: no se estima ningún reparto.
export function capacityView(d,now,filter={}){
 const p=projection(d,{...filterDefaults(),...filter},now)
 const own=names.map((name,c)=>({c,name,play:0,off:0,sessions:new Set()}))
 const integrated=Object.fromEntries(Object.keys(capacities).map(k=>[k,[]])),unknown=[]
 for(const x of p.rows){
  if(!hasResult(x.r))continue
  const t=itemTimes(x),off=offInstrument(x.b),row=own[x.b.c]
  row.play+=t.play;row.off+=t.off
  // Un cero registrado no es trabajo; un tiempo sin medir sigue siendo desconocido.
  const known=timeCoverage(x.r).play,worked=known?t.play+t.off>0:x.r.done
  if(!worked)continue
  row.sessions.add(x.id)
  for(const k of alsoOf(x.b)){
   const occasion={date:x.date,id:x.id,j:x.j,exercise:x.label.name,main:names[x.b.c],off,known}
   if(!allowed(x.b,k)){unknown.push({...occasion,code:k});continue}
   integrated[k].push(occasion)
  }
 }
 return {times:p.times,own:own.map(x=>({...x,sessions:x.sessions.size})),integrated,unknown}
}
// Plan y ejecución: una capacidad prevista solo consta si su ejercicio se hizo.
export function planned(session){
 return (session.prescription||[]).map((b,i)=>{
  const j=session.items.findIndex(x=>x.planIndex===i),r=session.results[j]
  return {exercise:b.name,main:b.c,also:alsoOf(b),done:!!r&&hasResult(r),kept:j>=0?alsoOf(session.items[j]):[]}
 })
}
