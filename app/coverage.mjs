// Cuánto de lo previsto en un ejercicio se registró. Solo lee: no cambia resultados ni decide el progreso.
// Terminar a mano sigue siendo posible; esto lo acompaña, no lo sustituye.
import {noteRoute,allAttempts} from './notes.mjs'
import {setup,long} from './engine.mjs'
import {resultTimes} from './clock.mjs'
const MARGIN=5
const clock=s=>Math.floor(s/60)+':'+String(Math.round(s%60)).padStart(2,'0')
const of=(done,total,state,detail)=>({state:state||(done>=total?'completo':'parcial'),detail})
export function exerciseContent(b,r){
 // Nota a nota: hecha si algún intento llegó a la duración prevista.
 if(long(b)){
  const notes=noteRoute(b,r),sounded=notes.filter(x=>allAttempts(x).some(a=>+a.actualOn>0))
  if(sounded.length){
   const done=notes.filter(x=>allAttempts(x).some(a=>+a.actualOn>=x.on)).length
   return of(done,notes.length,null,done+' de '+notes.length+' notas con la duración prevista')
  }
 }else if(r.roundAttempts?.length){
  const count=+(r.q?.count??setup(b).count),done=new Set(r.roundAttempts.filter(a=>+a.on>=+a.plannedOn).map(a=>a.round)).size
  return of(Math.min(done,count),count,null,Math.min(done,count)+' de '+count+' vueltas tocadas')
 }
 // Sin detalle por nota o vuelta, solo puede compararse el tiempo del ejercicio.
 const seconds=resultTimes(r).total,planned=(+b.min||0)*60
 if(!(seconds>0))return of(0,0,'sin-medicion','Sin duración registrada')
 if(!planned)return of(0,0,'sin-medicion','Sin duración prevista')
 return of(seconds>=planned-MARGIN?1:0,1,null,clock(seconds)+' de '+clock(planned)+' previstos')
}
// Solo sesiones terminadas con esta distinción: las anteriores se muestran como estaban.
export function sessionContent(s){
 if(!s.done||s.coverage!==1)return null
 const rows=s.items.map((b,j)=>({j,done:!!s.results[j].done,...exerciseContent(b,s.results[j])}))
  // Un ejercicio sin terminar y sin nada registrado ya figura como «sin completar».
  .filter(x=>x.done||x.state!=='sin-medicion')
 const count=state=>rows.filter(x=>x.state===state).length
 return {rows,completo:count('completo'),parcial:count('parcial'),sinMedicion:count('sin-medicion')}
}
