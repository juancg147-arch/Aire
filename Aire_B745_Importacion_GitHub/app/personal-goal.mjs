import {today} from './model.js'
import {names,weekOptions,proposeWeek} from './week.mjs'
import {exerciseAlerts} from './fatigue.mjs'
import {recommendLoad} from './load-trend.mjs'
import {verificationFor} from './catalogue.mjs'
export const intentions={focus:'Dar prioridad',hold:'Consolidar',progress:'Progresar si hay datos'}
export const goalTitle=g=>g.title?.trim()||g.task?.trim()||'Objetivo sin título'
export const activeGoals=d=>(d.goals||[]).filter(g=>!g.closed&&Number.isInteger(g.focusCategory)&&!!names[g.focusCategory])
export const exerciseName=b=>[b.method,b.name,b.ref,b.variant].filter(Boolean).join(' · ')
export const differentGoal=(w,g)=>g.focusMode==='progress'&&g.focusMinutes!=null&&g.focusMinutes!==w.targets[g.focusCategory]
export function goalProposal(d,w,g,{now=today(),minute,choices=weekOptions(d),usePersonal=false}={}){
 const c=g.focusCategory,mode=g.focusMode||'focus'
 if(!activeGoals(d).includes(g)||!Object.hasOwn(intentions,mode))throw Error('Revisa el objetivo en Ciclos.')
 const opts={now,minute,choices}
 const before=proposeWeek(d,w,opts)
 const next=structuredClone(w)
 const wanted=g.focusMinutes??w.targets[c]
 if(!Number.isInteger(wanted)||wanted<1||wanted>10080)throw Error('Indica minutos para esta técnica en el objetivo o en la semana.')
 // Never combine a change of baseline with a progression in one proposal.
 const differs=differentGoal(w,g),resetMinutes=differs&&usePersonal
 const current=w.targets[c]
 if(differs&&!resetMinutes&&!current)throw Error('Esta técnica está a 0 min. Si quieres activarla, elige los minutos de tu meta en Mis objetivos técnicos.')
 const id=g.focusExercise||w.exercises[c]
 const entry=choices[c].find(e=>e.id===id)
 if(!entry)throw Error('El ejercicio ya no está disponible. Elige otro en Ciclos.')
 const changed=id!==w.exercises[c]
 const reset=changed&&(w.settings?.[c]!=null||w.tempi?.[c]!=null)
 if(changed){
  next.exercises[c]=id
  if(next.settings)next.settings[c]=null
  if(next.tempi)next.tempi[c]=null
 }
 next.targets[c]=differs&&!resetMinutes?current:wanted
 if(mode!=='hold'&&!exerciseAlerts(d,now).has(c)){
  next.priorities??=w.targets.map(()=>false)
  next.priorities[c]=true
 }
 const step=mode==='progress'?(g.focusStep??1):1
 const advice=recommendLoad(d,next,c,{...opts,step})
 // A personal exercise preference does not transfer mastery from another exercise.
 const progress=mode==='progress'&&!resetMinutes&&advice.kind==='Progresión'&&!changed&&advice.to>current
 const reduce=mode==='progress'&&!resetMinutes&&advice.kind==='Descarga'&&advice.to<current
 if(progress||reduce)next.targets[c]=advice.to
 const after=proposeWeek(d,next,opts)
 const goal=after.goals[c]
 if(goal.missing||goal.minimum>next.block)throw Error('La serie completa no cabe en la tanda. Revisa su duración.')
 if(goal.remaining&&!goal.added)throw Error('La agenda no deja espacio para esta técnica. Revisa los días disponibles y las series.')
 const caution=advice.recent.alerts||advice.weeks.at(-1).alerts||advice.recent.rows[c].caution||advice.weeks.at(-1).rows[c].caution
 if(caution&&(goal.added>before.goals[c].added||next.targets[c]>current))throw Error('Hay avisos de carga. Revisa los minutos antes de aumentar el trabajo de esta técnica.')
 const base=differs&&!resetMinutes?'Se parte de los '+current+' min del borrador. Tu meta personal sigue en '+wanted+' min. ':''
 const label=resetMinutes?'Usar meta personal':reduce?'Descarga':progress?'Progresión':mode==='focus'?'Prioridad':'Consolidación'
 return {next,c,label,usePersonal:resetMinutes,quality:mode==='progress'&&!resetMinutes?advice.quality:null,actual:goal.actual,planned:goal.planned,history:advice.weeks.slice(-2).map(x=>({start:x.start,seconds:x.rows[c].seconds,days:x.rows[c].good,target:x.targets?.[c]??null,missing:x.rows[c].missing})),reason:resetMinutes?'Se usan los minutos de tu meta sin sumar un paso de progresión.':base+(reduce||progress?advice.reason:mode==='progress'&&changed?'Se cambia de ejercicio sin progresar en minutos.':mode==='progress'?advice.reason:mode==='hold'?'Se respetan las prioridades actuales.':'Esta técnica tendrá prioridad al repartir los minutos.'),
  title:goalTitle(g),exercise:exerciseName(entry.b),previous:changed?exerciseName(choices[c].find(e=>e.id===w.exercises[c])?.b||{}):'',reset:!!reset,
  pending:verificationFor(d,entry)==='pending',from:w.targets[c],to:next.targets[c],remaining:goal.remaining-goal.added,
  changes:after.goals.map((x,i)=>({c:i,from:before.goals[i].added,to:x.added})).filter(x=>x.from!==x.to),
  days:after.slots.filter(s=>s.chunks[c]).map(s=>({date:s.date,min:s.chunks[c]})),
  protected:after.goals.some((x,i)=>i!==c&&w.priorities?.[i]&&x.added<before.goals[i].added)}
}
