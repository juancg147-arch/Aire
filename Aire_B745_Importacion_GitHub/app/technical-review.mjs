import {measurements,measuredValue} from './result-data.mjs'
import {reliable} from './goal-quality.mjs'
import {key,metric} from './engine.mjs'
import {isLong,exerciseId} from './identity.mjs'
import {noteRoute,routeSignature} from './notes.mjs'
import {cleanPlannedRoute} from './week-technical.mjs'

const weak=r=>[1,2].includes(+r.rating)||(measurements(r).peak>=7||+r.effort>=7&&+r.effort<=10)
const pulseMatches=(b,r)=>!metric(b)||!+b.bpm||+b.bpm===+measuredValue(r,'bpm')
const comparable=(b,x)=>x.r.done&&exerciseId(x.b)===exerciseId(b)&&x.b.c===b.c&&isLong(x.b)===isLong(b)&&pulseMatches(b,x.r)
const byDate=rows=>rows.filter((x,i)=>rows.findIndex(y=>y.date===x.date)===i).slice(0,2)
const completeRoute=(b,r)=>Array.isArray(r.noteRoute)&&noteRoute(b,r).every(x=>x.actualOn>=x.on&&x.mark==='Bien')
export function technicalReview(b,rows,fatigue){
 if(!b)return null
 const c=b.c,base=rows.filter(x=>comparable(b,x))
 const pair=byDate(base.filter(x=>key(x.b,x.r)===key(b)))
 const offer=(title,reason,fields,used=pair)=>({c,id:exerciseId(b),title,reason,fields,days:used.map(x=>x.date)})
 if(isLong(b)){
  const xs=cleanPlannedRoute(noteRoute(b))
  // Reuse a performed dynamic profile only when all other route conditions
  // match. Preserve the target note IDs, durations, rests and order.
  if(!fatigue&&!pair.length){
   const performances=byDate(base.filter(x=>x.r.noteRoute?.length&&key(b)===key(x.b,{...x.r,noteRoute:xs})))
   if(performances.length===2&&performances.every(x=>reliable(x)&&completeRoute(x.b,x.r))){
    const [a,z]=performances.map(x=>noteRoute(x.b,x.r))
    if(a.length===xs.length&&routeSignature(a)===routeSignature(z)){
     const changed=cleanPlannedRoute(xs.map((n,i)=>({...n,dynamic:a[i].dynamic,profile:a[i].profile})))
     if(routeSignature(changed)===routeSignature(a)&&routeSignature(xs)!==routeSignature(a)){
      return offer('Recuperar la dinámica anterior','El mismo perfil se realizó satisfactoriamente dos días con las mismas notas y tiempos. Se conserva el resto del recorrido.',{noteRoute:changed},performances)
     }
    }
   }
  }
  if(!pair.length)return null
  const recorded=pair.filter(x=>x.r.noteRoute?.length&&routeSignature(noteRoute(x.b,x.r))===routeSignature(xs))
  const difficult=recorded.some(({r})=>weak(r)||r.noteRoute.some(n=>n.mark==='Revisar'))
  if(difficult&&xs.every(n=>n.off<=997)){
   return offer('Añadir 2 s de descanso por nota','Hay una valoración baja, esfuerzo alto o una nota marcada para revisar. Se conserva la duración de cada nota.',{noteRoute:xs.map(n=>({...n,off:n.off+2}))},recorded)
  }
  if(!fatigue&&recorded.length===2&&xs.every(n=>!n.beats&&n.on<999)&&recorded.every(x=>reliable(x)&&completeRoute(x.b,x.r))){
   return offer('Probar 1 s más por nota','Dos días con el recorrido completo, las notas valoradas como bien y el ejercicio con 4 o 5. Se mantienen las pausas y las dinámicas.',{noteRoute:xs.map(n=>({...n,on:n.on+1}))})
  }
  return offer('Mantener el recorrido','Para alargarlo se requieren dos días comparables, tiempos suficientes y notas valoradas como bien. Los recorridos en compases se editan a mano.',null)
 }
 if([4,8].includes(c)){
  const refs=byDate(base.filter(x=>{
   const reg=x.r.reg
   return typeof reg==='string'&&reg.trim()&&reg.length<=160&&key({...b,reg})===key(x.b,x.r)&&reliable(x)
  }))
  if(refs.length===2&&refs[0].r.reg===refs[1].r.reg&&refs[0].r.reg!==(b.reg||'')&&!fatigue){
   return offer('Repetir registro · '+refs[0].r.reg,'Declaraste el mismo registro satisfactorio en dos días. El cambio actualiza la indicación escrita.',{reg:refs[0].r.reg},refs)
  }
 }
 if(!pair.length||![4,5,6,7].includes(c))return null
 const count=+b.attempt
 if(!Number.isInteger(count)||count<=0||count>999)return null
 if(pair.some(x=>weak(x.r))&&count>1)return offer('Reducir de '+count+' a '+(count-1)+' repeticiones','Se registró esfuerzo alto o una valoración de 1–2. Mantén el tempo si eliges ajustar las repeticiones.',{attempt:count-1})
 if(!fatigue&&pair.length===2&&count<999&&pair.every(({r})=>reliable({r})&&+measuredValue(r,'attempt')===count&&+measuredValue(r,'ok')===count&&(!r.roundAttempts?.length||new Set(r.roundAttempts.filter(a=>a.complete&&a.mark!=='discarded').map(a=>a.round)).size>=count))){
  return offer('Probar '+(count+1)+' repeticiones en lugar de '+count,'Dos días con todos los intentos correctos al mismo nivel. Es una alternativa a subir el tempo.',{attempt:count+1})
 }
 return null
}
