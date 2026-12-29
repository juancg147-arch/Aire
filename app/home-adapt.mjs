import {today} from './model.js'
import {dateText,weekDays,createAgendaProjection,localDay} from './agenda.mjs'
import {adaptWeek} from './week-adapt.mjs'
import {names} from './week.mjs'

const date=d=>dateText(d,{weekday:'long',day:'numeric'})
const short=xs=>xs.length>2?xs.slice(0,2).join(', ')+' y '+(xs.length-2)+' más':xs.join(' y ')

// Return one useful action for today. This view never writes or stores a recommendation.
export function homeSuggestion(d,day,{now=today(),minute,agenda}={}){
 if(day!==now||d.sessions.some(s=>!s.done))return null
 const start=weekDays(now)[0]
 if(!d.weeklyPlans?.some(w=>w.start===start))return null
 const calendar=agenda||createAgendaProjection(d)
 const recent=weekDays(now).filter(day=>day<=now)
 const pending=calendar.pending(now).find(o=>o.date>=start)
 // Don't make an incomplete calendar entry look like a missed session.
 const overdue=pending?{kind:'calendar',date:pending.date,title:'Sesión pendiente de revisar',detail:date(pending.date)+' · '+calendar.findPlan(pending.pid)?.p.title}:null
 if(!recent.some(day=>calendar.entries(day,now).some(e=>e.state==='missed'||e.session?.done))&&!d.sessions.some(s=>s.done&&s.after!=null))return overdue
 let view
 try{view=adaptWeek(d,{now,minute,agenda:calendar})}
 catch{return {kind:'calendar',date:now,title:'Revisar la planificación',detail:'Comprueba los ajustes de esta semana en el calendario.'}}
 if(view.alert){
  const first=view.moves[0]
  if(first)return {kind:'move',title:'Aviso de fatiga',detail:'Puedes aplazar «'+first.p.title+'» al '+date(first.date)+'.'}
  if(calendar.entries(now,now).some(e=>e.state==='scheduled'))return {kind:'calendar',date:now,title:'Aviso de fatiga',detail:'Revisa la sesión de hoy. No hay un día libre para aplazarla esta semana.'}
  return overdue
 }
 const slots=view.plan?.slots.filter(s=>s.plan)||[]
 if(!slots.length){
  // Se ofrece el día en que se marca como no realizada. Después sigue en «Adaptar lo que queda de semana», sin insistir en Inicio.
  // Una copia antigua puede no traer la fecha del cambio: entonces no se ofrece aquí.
  const marked=m=>{const at=Date.parse(m.before.changes.at(-1)?.at);return Number.isFinite(at)&&localDay(at)===now}
  const m=view.missed.find(m=>(m.days.length||m.items.length)&&marked(m))
  return m?{kind:'missed',title:'Sesión no realizada',detail:'«'+m.p.title+'»: puedes dejarla, pasarla a otro día o elegir un ejercicio.'}:overdue
 }
 const total=slots.reduce((n,s)=>n+s.minutes,0)
 const techniques=view.plan.goals.filter(g=>g.added).map(g=>names[g.c])
 const when=slots.length===1?(slots[0].date===now?'hoy':date(slots[0].date)):slots.length+' días'
 return {kind:'add',title:'Completar la semana',detail:short(techniques)+' · '+total+' min · '+when}
}

export function changeLabel(receipt){
 if(receipt.move)return 'Sesión aplazada al '+date(receipt.first)
 if(receipt.added.length===1)return 'Sesión añadida para el '+date(receipt.first)
 return receipt.added.length+' sesiones añadidas esta semana'
}
