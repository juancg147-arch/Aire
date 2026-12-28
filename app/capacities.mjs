// «También trabaja»: capacidades que un ejercicio desarrolla además de la principal.
// La técnica principal `c` recibe todos los minutos y toda la carga. `also` es un texto
// opcional con códigos separados por comas: informa, no suma y no cambia ninguna regla.
// Sin él (todos los registros anteriores) el ejercicio es exactamente el de siempre.

// [nombre, técnica de Aire]. Escalas, arpegios e intervalos comparten técnica: 7.
export const capacities=Object.freeze({
 largas:['Notas largas',1],bending:['Bending',2],flujo:['Cichowicz / Friedrich',3],flexibilidad:['Flexibilidad',4],
 dedos:['Clarke · dedos',5],articulacion:['Articulación',6],escalas:['Escalas',7],arpegios:['Arpegios',7],intervalos:['Intervalos',7],
 registro:['Registro',8],pedales:['Pedales',9]})
export const knownCapacity=k=>Object.hasOwn(capacities,k)
export const capacityName=k=>knownCapacity(k)?capacities[k][0]:'Capacidad no reconocida'
// La principal ya se cuenta por sí misma, así que no puede repetirse. La 7 es la
// excepción: reúne tres capacidades y una escala puede trabajar también arpegios.
export const allowed=(b,k)=>knownCapacity(k)&&(capacities[k][1]!==b.c||b.c===7)
export const alsoOf=b=>typeof b?.also==='string'?[...new Set(b.also.split(',').map(x=>x.trim()).filter(Boolean))]:[]
export const alsoText=b=>alsoOf(b).map(capacityName).join(', ')
const put=(b,list)=>{if(list.length)b.also=list.join(',');else delete b.also;return b}
export function setAlso(b,list){
 const next=[...new Set(list)]
 if(next.some(k=>!allowed(b,k)))throw Error('Elige capacidades distintas de la principal.')
 return put(b,next)
}
// Un código de una versión posterior se conserva aunque aquí no se reconozca.
export function toggleAlso(b,k){
 const list=alsoOf(b)
 if(list.includes(k))return put(b,list.filter(x=>x!==k))
 if(!allowed(b,k))throw Error('Elige capacidades distintas de la principal.')
 return put(b,[...list,k])
}
// Las etiquetas de la ficha describen el material, no lo que se trabajó: solo sugieren.
const fromTag={sonido:'largas',aire:'flujo',cambio:'flexibilidad',dedos:'dedos',picado:'articulacion',multiple:'articulacion',bend:'bending',saltos:'intervalos',registro:'registro',pedal:'pedales'}
export const suggest=entry=>[...new Set((entry.tags||[]).map(t=>fromTag[t]).filter(k=>k&&capacities[k][1]!==entry.b.c))]
