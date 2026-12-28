// AIRE-010 · Prototipo aislado: un ejercicio que trabaja varias capacidades.
// La aplicación no lo importa. Usa los cálculos de Aire sin modificarlos.
//
// El ejercicio conserva su técnica principal `c`, que recibe todos los minutos. Las
// demás capacidades van en `also`, un texto opcional con códigos separados por comas.
// Sin `also` (todo lo anterior) el ejercicio es exactamente el de siempre.
import {offInstrument} from '../../app/practice-mode.mjs'
import {hasResult,timeCoverage} from '../../app/clock.mjs'
import {itemTimes,projection,filterDefaults} from '../../app/evolution.mjs'
import {names} from '../../app/week.mjs'

// [nombre, técnica de Aire]. Escalas, arpegios e intervalos comparten técnica: 7.
export const capacities=Object.freeze({
 largas:['Notas largas',1],bending:['Bending',2],flujo:['Cichowicz / Friedrich',3],flexibilidad:['Flexibilidad',4],
 dedos:['Clarke · dedos',5],articulacion:['Articulación',6],escalas:['Escalas',7],arpegios:['Arpegios',7],intervalos:['Intervalos',7],
 registro:['Registro',8],pedales:['Pedales',9]})
export const capacityName=k=>Object.hasOwn(capacities,k)?capacities[k][0]:'Capacidad no reconocida'
// La técnica principal ya se cuenta por sí misma, así que no puede repetirse. La 7 es
// la excepción: reúne tres capacidades y una escala puede trabajar también arpegios.
export const allowed=(b,k)=>Object.hasOwn(capacities,k)&&(capacities[k][1]!==b.c||b.c===7)
export const alsoOf=b=>typeof b?.also==='string'?[...new Set(b.also.split(',').map(x=>x.trim()).filter(Boolean))]:[]
export function setAlso(b,list){
 const next=[...new Set(list)]
 if(next.some(k=>!allowed(b,k)))throw Error('Elige capacidades distintas de la principal.')
 if(next.length)b.also=next.join(',');else delete b.also
 return b
}
// Las fichas de la Biblioteca ya tienen varias etiquetas. Sirven para sugerir; nunca
// se aplican solas, porque la etiqueta describe el material y no lo que se trabajó.
const fromTag={sonido:'largas',aire:'flujo',cambio:'flexibilidad',dedos:'dedos',picado:'articulacion',multiple:'articulacion',bend:'bending',saltos:'intervalos',registro:'registro',pedal:'pedales'}
export const suggest=entry=>[...new Set((entry.tags||[]).map(t=>fromTag[t]).filter(k=>k&&capacities[k][1]!==entry.b.c))]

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
