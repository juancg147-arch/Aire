// Cuánto de lo previsto en un ejercicio consta. Solo lee: no cambia resultados, no juzga la calidad ni decide el progreso.
// Terminar a mano sigue siendo posible; esto lo acompaña, no lo sustituye.
// Solo el registro por nota o vuelta dice qué contenido se hizo. El tiempo total, medido o escrito, no lo demuestra.
import {noteRoute,allAttempts} from './notes.mjs'
import {setup,long} from './engine.mjs'
import {resultTimes,timeSources} from './clock.mjs'
export const contentText={completo:'Completo',parcial:'Parcial','solo-tiempo':'Solo tiempo','sin-medicion':'Sin medición'}
const clock=s=>Math.floor(Math.round(s)/60)+':'+String(Math.round(s)%60).padStart(2,'0')
const many=(n,one,more)=>n?' · '+n+' '+(n===1?one:more):''
const observed=(done,total,unit,out)=>({state:done>=total?'completo':'parcial',detail:done+' de '+total+' '+unit+out})
export function exerciseContent(b,r){
 let omitted=''
 if(long(b)){
  // Hecha si algún intento no descartado llegó a la duración prevista. Los descartados se conservan y se indican aparte.
  const reached=(x,a)=>+a.actualOn>=x.on,valid=a=>!['Descartada','Omitida'].includes(a.mark)
  const notes=noteRoute(b,r).map(x=>{const all=allAttempts(x),done=all.some(a=>reached(x,a)&&valid(a))
   return {sounded:all.some(a=>+a.actualOn>0),done,discarded:!done&&all.some(a=>reached(x,a)&&a.mark==='Descartada'),omitted:!done&&x.mark==='Omitida'}})
  const count=k=>notes.filter(x=>x[k]).length
  omitted=many(count('omitted'),'omitida','omitidas')
  if(count('sounded'))return observed(count('done'),notes.length,'notas con la duración prevista',many(count('discarded'),'solo en intentos descartados','solo en intentos descartados')+omitted)
 }else if(r.roundAttempts?.length){
  const count=+(r.q?.count??setup(b).count),rounds=f=>new Set(r.roundAttempts.filter(a=>a.round<=count&&+a.on>=+a.plannedOn&&f(a)).map(a=>a.round))
  const done=rounds(a=>a.mark!=='discarded'),discarded=[...rounds(a=>a.mark==='discarded')].filter(x=>!done.has(x)).length
  return observed(done.size,count,'vueltas tocadas',many(discarded,'solo en intentos descartados','solo en intentos descartados'))
 }
 // Sin detalle por nota o vuelta: se muestra el tiempo que consta y de dónde sale, sin afirmar qué contenido se hizo.
 const from=timeSources(r),t=resultTimes(r),planned=(+b.min||0)*60
 if(from.total==='ausente')return {state:'sin-medicion',detail:'Sin duración registrada'+omitted}
 return {state:'solo-tiempo',detail:clock(t.total)+(planned?' de '+clock(planned)+' previstos':' · sin duración prevista')+' · '+{medido:'reloj',declarado:'escrito a mano',mixto:'reloj y escrito a mano'}[from.total]
  +(from.play!=='ausente'&&!t.play&&t.total>0?' · sin ejecución registrada':'')+omitted}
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
