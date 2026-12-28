import {offInstrument} from './practice-mode.mjs'
import {addDays,validDay,weekDays,createAgendaProjection,dateText} from './agenda.mjs'
import {exerciseId} from './identity.mjs'
import {verificationFor} from './catalogue.mjs'
import {exerciseName} from './personal-goal.mjs'
import {exerciseAlerts} from './fatigue.mjs'
import {loadCaution} from './goal-quality.mjs'
import {reviewReason} from './session-review.mjs'
import {conditionsFor,compareRevisit,changeCondition} from './revisit-conditions.mjs'
import {proposeWeek,minimumMinutes,weekExercise} from './week.mjs'

const date=d=>dateText(d,{day:'numeric',month:'short'})
export function recentExercises(d,now){
 const since=addDays(now,-6),seen=new Set(),rows=[]
 const closed=d.sessions.filter(s=>s.done&&validDay(s.date)&&s.date>=since&&s.date<=now)
 closed.reverse().sort((a,b)=>b.date.localeCompare(a.date))
 for(const s of closed){
  for(let i=s.items.length-1;i>=0;i--){
   if(offInstrument(s.items[i]))continue
   const b=s.items[i],id=exerciseId(b),key=JSON.stringify([b.c,id])
   if(seen.has(key))continue
   seen.add(key)
   const pending=!s.results[i].done,flag=reviewReason(s.results[i])
   if(!pending&&!flag)continue
   rows.push({c:b.c,id,condition:conditionsFor(b,s.results[i]),caution:!!loadCaution(s.results[i]),name:exerciseName(b),source:s.title,sessionId:s.sessionId,date:s.date,pending,why:flag||'Sin completar'})
  }
 }
 return rows
}

function sameDistribution(a,b){
 return a.goals.every((y,i)=>y.added===b.goals[i].added)&&a.slots.every((y,i)=>y.minutes===b.slots[i].minutes&&y.chunks.every((v,c)=>v===b.slots[i].chunks[c]))
}

export function revisitOptions(d,w,opts,plan,chosen,offers){
 const {now,choices}=opts
 if(w.start<weekDays(now)[0])return []
 const recent=recentExercises(d,now)
 if(!recent.length)return []
 const alerts=exerciseAlerts(d,now)
 const agenda=createAgendaProjection(d),scheduled=new Map()
 for(const day of weekDays(w.start)){
  for(const entry of agenda.entries(day,now)){
   if(entry.state!=='scheduled'&&entry.state!=='active')continue
   for(const b of (entry.session||entry.p).items){
    const key=exerciseId(b)
    if(!scheduled.has(key))scheduled.set(key,{day,b})
   }
  }
 }
 return recent.map(x=>{
  const {c,id}=x,g=plan.goals[c],entry=choices[c].find(e=>e.id===id)
  const name=entry?exerciseName(entry.b):x.name
  const info={...x,name}
  const note=status=>({...info,status})
  if(scheduled.has(id)){
   const {day,b}=scheduled.get(id)
   return note(['Ya está en la agenda · '+date(day),...compareRevisit(b,x.condition).lines].join(' · '))
  }
  if(!entry)return note('Ejercicio no disponible en Biblioteca.')
  if(!g.target)return note('Esta técnica no tiene minutos asignados.')
  if(!g.added)return note('No hay minutos nuevos para esta técnica.')
  if(w.exercises[c]===id){
   const {lines,options}=compareRevisit(weekExercise(w,choices,c),x.condition)
   const status=lines.length?lines.join(' · '):'Incluido en el reparto · '+g.added+' min'
   if(!options.length||chosen.some(y=>y.c===c))return note(status)
   if(plan.fatigue?.alert||x.caution||alerts.has(c))return note(status+' · Revisa el aviso de carga antes de cambiar las condiciones.')
   const alternatives=[]
   for(const option of options){
    const changed=changeCondition(w,c,option)
    if(!changed||minimumMinutes(weekExercise(changed,choices,c))>w.block)continue
    const simulation=proposeWeek(d,changed,opts)
    if(!sameDistribution(simulation,plan))continue
    const action={id:JSON.stringify(['condition',c,id,option.kind]),c,title:option.title,
     reason:status+' · Solo en sesiones nuevas de esta técnica.'}
    offers.set(action.id,{action,next:changed});alternatives.push(action)
   }
   return {...note(status),alternatives,unavailable:alternatives.length<options.length}
  }
  if(chosen.some(y=>y.c===c))return note('Ya elegiste otra opción para esta técnica.')
  if(minimumMinutes(entry.b)>w.block)return note('La serie no cabe en la tanda.')
  const next=structuredClone(w)
  next.exercises[c]=id
  if(next.settings)next.settings[c]=null
  if(next.tempi)next.tempi[c]=null
  const trial=proposeWeek(d,next,opts)
  if(!sameDistribution(trial,plan))
   return note('No cabe sin cambiar el reparto. Revisa las tandas y la disponibilidad.')
  const old=choices[c].find(e=>e.id===w.exercises[c])
  const action={id:JSON.stringify(['revisit',c,id]),c,title:'Retomar '+name,
   reason:[date(x.date)+' · '+x.source+' · '+x.why+'.',
    'Sustituye a '+(old?exerciseName(old.b):'la selección anterior')+' en las sesiones nuevas de esta semana ('+g.added+' min).',
    'Se usarán los parámetros de Biblioteca.',w.settings?.[c]||w.tempi?.[c]!=null?'Se restablecen los ajustes y el tempo de esta técnica.':'',
    ...compareRevisit(entry.b,x.condition).lines,
    verificationFor(d,entry)==='pending'?'Referencia pendiente de verificación.':''].filter(Boolean).join(' ')}
  offers.set(action.id,{action,next})
  return {...info,action}
 })
}
