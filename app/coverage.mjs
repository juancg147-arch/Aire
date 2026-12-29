// Cuánto de lo previsto en un ejercicio consta. Solo lee: no cambia resultados, no juzga la calidad ni decide el progreso.
// Terminar a mano sigue siendo posible; esto lo acompaña, no lo sustituye.
// Solo el registro por nota o vuelta dice qué contenido se hizo. El tiempo total, medido o escrito, no lo demuestra.
import {noteRoute,allAttempts} from './notes.mjs'
import {setup,long} from './engine.mjs'
import {resultTimes,timeSources} from './clock.mjs'
export const contentText={completo:'Completo',parcial:'Parcial','solo-tiempo':'Solo tiempo','sin-medicion':'Sin medición'}
const clock=s=>Math.floor(Math.round(s)/60)+':'+String(Math.round(s)%60).padStart(2,'0')
const many=(n,one,more)=>n?' · '+n+' '+(n===1?one:more):''
// Los mismos datos sin texto, para quien los consulte sin pantalla. `null` es «no consta», nunca cero.
export function contentCounts(b,r){
 let omitted=null
 const observed=(unit,done,total,discarded)=>({state:done>=total?'completo':'parcial',unit,done,total,discarded,omitted})
 if(long(b)){
  // Hecha si algún intento no descartado llegó a la duración prevista. Los descartados se conservan y se indican aparte.
  const reached=(x,a)=>+a.actualOn>=x.on,valid=a=>!['Descartada','Omitida'].includes(a.mark)
  const notes=noteRoute(b,r).map(x=>{const all=allAttempts(x),done=all.some(a=>reached(x,a)&&valid(a))
   return {sounded:all.some(a=>+a.actualOn>0),done,discarded:!done&&all.some(a=>reached(x,a)&&a.mark==='Descartada'),omitted:!done&&x.mark==='Omitida'}})
  const count=k=>notes.filter(x=>x[k]).length
  omitted=count('omitted')
  if(count('sounded'))return observed('notas',count('done'),notes.length,count('discarded'))
 }else if(r.roundAttempts?.length){
  const count=+(r.q?.count??setup(b).count),rounds=f=>new Set(r.roundAttempts.filter(a=>a.round<=count&&+a.on>=+a.plannedOn&&f(a)).map(a=>a.round))
  const done=rounds(a=>a.mark!=='discarded'),discarded=[...rounds(a=>a.mark==='discarded')].filter(x=>!done.has(x)).length
  return observed('vueltas',done.size,count,discarded)
 }
 // Sin detalle por nota o vuelta solo consta el tiempo, sin afirmar qué contenido se hizo.
 return {state:timeSources(r).total==='ausente'?'sin-medicion':'solo-tiempo',unit:null,done:null,total:null,discarded:null,omitted}
}
const unitText={notas:'notas con la duración prevista',vueltas:'vueltas tocadas'}
export function exerciseContent(b,r){
 const {state,unit,done,total,discarded,omitted}=contentCounts(b,r),skipped=many(omitted,'omitida','omitidas')
 if(unit)return {state,detail:done+' de '+total+' '+unitText[unit]+many(discarded,'solo en intentos descartados','solo en intentos descartados')+skipped}
 if(state==='sin-medicion')return {state,detail:'Sin duración registrada'+skipped}
 const from=timeSources(r),t=resultTimes(r),planned=(+b.min||0)*60
 return {state,detail:clock(t.total)+(planned?' de '+clock(planned)+' previstos':' · sin duración prevista')+' · '+{medido:'reloj',declarado:'escrito a mano',mixto:'reloj y escrito a mano'}[from.total]
  +(from.play!=='ausente'&&!t.play&&t.total>0?' · sin ejecución registrada':'')+skipped}
}
// Solo sesiones terminadas con esta distinción: las anteriores se muestran como estaban.
export function sessionContent(s){
 if(!s.done||s.coverage!==1)return null
 const rows=s.items.map((b,j)=>({j,done:!!s.results[j].done,...exerciseContent(b,s.results[j])}))
  // Un ejercicio sin terminar y sin nada registrado ya figura como «sin completar».
  .filter(x=>x.done||x.state!=='sin-medicion')
 const count=state=>rows.filter(x=>x.state===state).length
 return {rows,completo:count('completo'),parcial:count('parcial'),soloTiempo:count('solo-tiempo'),sinMedicion:count('sin-medicion')}
}
