import {weekDays} from './agenda.mjs'
import {today} from './model.js'
import {total} from './blocks.mjs'
import {sessionTimes} from './clock.mjs'
import {weekEvidence} from './week.mjs'
// Lectura de la semana para Planificación. Solo cuenta lo que ya está en la agenda:
// no propone ni reparte, y no presenta el tiempo libre ni lo pasado como pendiente.
// El total registrado no se repite aquí: lo da «Objetivos de la semana», con sus propias exclusiones.
export function planWeek(d,day,agenda,now=today()){
 const dates=weekDays(day),prepared=d.weeklyPlans?.find(w=>w.start===dates[0])
 const evidence=prepared&&weekEvidence(d,day,now,agenda).days
 const days=dates.map((date,i)=>{
  const rows=agenda.entries(date,now).map(e=>{
   const session=e.session,moved=session&&session.date!==date?session.date:''
   const times=session&&!moved?sessionTimes(session):null
   return {key:e.key,title:session?.title||e.p.title,state:e.state,time:e.time,moved,
    planned:session?0:total(e.p),recorded:times?.measured?times.total/60:null}
  })
  return {date,rows,label:agenda.label(date)?.label||'',events:agenda.events(date).length,
   ahead:rows.reduce((a,x)=>a+(x.state==='scheduled'?x.planned:0),0),
   // Solo si Juan preparó esa semana, y con el mismo bloqueo que el reparto: día pasado, descanso o estudio en curso.
   available:prepared&&!evidence[i].locked?prepared.budgets[i]:null}
 })
 return {start:dates[0],end:dates[6],days,ahead:days.reduce((a,x)=>a+x.ahead,0)}
}
