import {qualityWindow,qualityReason} from './week-quality.mjs'
import {exerciseAlerts,exerciseAlertReason,fatigueWindow,finalFatigue,reachesLimit,fatigueReason} from './fatigue.mjs'
import {technicalReview} from './technical-review.mjs'
import {addDays,validDay} from './agenda.mjs'
import {today} from './model.js'
import {logs} from './practice.mjs'
import {tempoAdvice,metric} from './engine.mjs'
import {isLong} from './identity.mjs'
import {weekOptions,weekEvidence,weekExercise,proposeWeek} from './week.mjs'
import {validWeek} from './week-config.mjs'
const sum=xs=>xs.reduce((a,b)=>a+b,0)
const check=(v,m)=>{if(!v)throw Error(m)}
export function reviewWeek(d,config,{now=today(),choices=weekOptions(d)}={}){
 const previous=addDays(config.start,-7),end=addDays(config.start,-1)
 const prior=d.weeklyPlans?.find(w=>w.start===previous)||null
 const evidence=weekEvidence(d,previous,now)
 const sessions=d.sessions.filter(s=>validDay(s.date)&&s.date>=previous&&s.date<=end&&s.date<=now)
 const closed=end<now&&!sessions.some(s=>!s.done)
 const closedSessions=sessions.filter(s=>s.done)
 const fatigue=closedSessions.filter(s=>reachesLimit(finalFatigue(s),d.fatigueLimit)).length
 const until=addDays(config.start,6)
 const warning=fatigueWindow(d,until<now?until:now)?.alert
 const localAlerts=exerciseAlerts(d,until<now?until:now)
 const rows=closed?logs(closedSessions.filter(s=>!s.partial)):[]
 const evidenceFor=(b)=>qualityWindow(sessions,b,previous,end,{progress:true})
 const blockIncrease=(c,q,b)=>{
  if(fatigue||warning)return fatigueReason
  if(localAlerts.has(c))return exerciseAlertReason
  if(prior?.targets?.[c]>0&&config.targets[c]>prior.targets[c])return 'Ya han subido los minutos. Consolida este cambio antes de subir la dificultad.'
  const recent=qualityWindow(d.sessions,b,config.start,now,{progress:true})
  if(recent.warning||recent.partial||recent.missingTempo||recent.days.some(x=>!x.good))return 'Revisa primero el resultado de esta semana antes de aumentar la dificultad.'
  return q.warning||q.partial||q.missingTempo?qualityReason(q):''
 }
 const tempi=config.exercises.map((id,c)=>{
  if(!closed||!config.targets[c]||!id)return null
  let b
  try{b=weekExercise(config,choices,c)}catch{return null}
  if(!b||isLong(b)||!metric(b)||!Number.isInteger(+b.bpm)||+b.bpm<1||+b.bpm>1000)return null
  const p=tempoAdvice(b,rows)
  if(!p||!p.days.length)return null
  const quality=evidenceFor(b)
  const blocked=p.delta>0&&(blockIncrease(c,quality,b)||qualityReason(quality))
  const next=blocked?+b.bpm:Math.min(1000,p.tempo)
  return {c,id,from:+b.bpm,to:next,days:p.days,quality,reason:blocked||p.reason}
 })
 const technical=config.exercises.map((id,c)=>{
  if(!closed||!config.targets[c]||!id||!validWeek(config))return null
  let b
  try{b=weekExercise(config,choices,c)}catch{return null}
  if(!b)return null
  return technicalReview(b,rows,!!blockIncrease(c,evidenceFor(b),b))
 })
 // Una sola subida a la vez: si caben dos, cada una dice cuál es la otra. Al usar una, el ejercicio ya no es el mismo y la otra deja de ofrecerse.
 tempi.forEach((t,c)=>{const q=technical[c];if(t&&t.to>t.from&&q?.fields?.attempt>+weekExercise(config,choices,c).attempt){t.or=q.title;q.or='Probar '+t.to+' bpm'}})
 const targets=prior?.targets??null
 const work=sum(evidence.done),missing=sum(evidence.days.map(s=>s.missing)),available=!!prior||sessions.length>0
 return {previous,end,closed,prior,available,work,missing,days:evidence.days.filter(s=>s.actual>0).length,
  done:closedSessions.filter(s=>!s.partial).length,partial:closedSessions.filter(s=>s.partial).length,
  fatigue,limit:d.fatigueLimit??null,targets,actual:evidence.done,tempi,technical}
}
// Copy only the previous prescription choices. The new week's availability,
// hours, destination and already existing plans are left in place.
export function carryReview(d,config){
 const prior=d.weeklyPlans?.find(w=>w.start===addDays(config.start,-7))
 check(prior,'No hay objetivos guardados de la semana anterior.')
 return {...config,targets:[...prior.targets],exercises:[...prior.exercises],priorities:[...(prior.priorities||prior.targets.map(()=>false))],settings:structuredClone(prior.settings||prior.targets.map(()=>null)),tempi:[...(prior.tempi||prior.targets.map(()=>null))]}
}
// Use the SAME planner as preview, including rest days, current commitments,
// minimum series lengths and pauses. A fit never increases an objective.
// This is an editable proposal; no state is written here.
export function fitReview(d,config,{now=today(),choices=weekOptions(d),minute}={}){
 check(validWeek(config),'Completa los objetivos, tiempos y tempos antes de ajustar.')
 const preview=proposeWeek(d,config,{now,choices,minute})
 // Lo acortado a propósito sigue dentro del objetivo: sin él, volver a calcular lo descontaría dos veces.
 const targets=preview.goals.map(g=>Math.min(g.target,Math.floor(g.actual/60+g.planned+g.agreed+g.added+1e-8)))
 const changed=targets.some((x,c)=>x!==config.targets[c])
 return {base:structuredClone(config),targets,changed,minutes:sum(config.targets)-sum(targets),rows:preview.goals.map(g=>({c:g.c,from:g.target,to:targets[g.c]})).filter(x=>x.from!==x.to)}
}
