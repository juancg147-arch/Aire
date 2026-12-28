import {offInstrument} from './practice-mode.mjs'
import {revisitOptions} from './weekly-revisit.mjs'
import {resultTimes} from './clock.mjs'
import {today} from './model.js'
import {weekDays} from './agenda.mjs'
import {weekOptions,weekExercise,proposeWeek,selectedWeek,names} from './week.mjs'
import {reviewWeek} from './week-review.mjs'
import {weeklyBalance,balancePatch} from './week-balance.mjs'
import {recipe} from './week-technical.mjs'
import {goalProposal,goalTitle,activeGoals,exerciseName} from './personal-goal.mjs'
import {progressionReport} from './week-progression.mjs'
import {recommendLoad} from './load-trend.mjs'

const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const total=xs=>xs.reduce((a,b)=>a+b,0)
const withValue=(w,key,c,x)=>({...w,[key]:names.map((_,i)=>i===c?x:w[key]?.[i]??null)})
const minutes=(a,b)=>a+' → '+b+' min'
const all=p=>selectedWeek(p,p.slots.map(s=>s.date))
function snapshot(plan){
 const a=all(plan)
 return {work:a.work,pause:a.minutes-a.work,left:a.left,count:a.slots.length,
  days:plan.slots.map(s=>({date:s.date,work:s.work,minutes:s.minutes,chunks:s.chunks,used:s.used,actual:s.actual,locked:s.locked,label:s.label?.label,time:s.time,existing:s.existing}))}
}

// Each choice is replayed against the preceding simulation. No diary writes.
function calculate(d,w,opts,previousChoices){
 const review=reviewWeek(d,w,opts),balance=weeklyBalance(d,w,opts),plan=proposeWeek(d,w,opts)
 const goals=activeGoals(d),rows=[],offers=new Map()
 const future=w.start>=weekDays(opts.now)[0]
 const insufficient=new Set()
 for(const s of d.sessions){
  if(!s.done||s.date<review.previous||s.date>review.end||s.date>opts.now)continue
  s.items.forEach((b,j)=>{if(!offInstrument(b)&&s.results[j]?.done&&!resultTimes(s.results[j]).measured)insufficient.add(b.c)})
 }
 for(const g of plan.goals){
  const c=g.c,personal=goals.filter(x=>x.focusCategory===c)
  if(!g.target&&!review.targets?.[c]&&!review.actual[c]&&!personal.length&&!g.actual&&!g.planned)continue
  const b=weekExercise(w,opts.choices,c)
  const row={c,previous:review.targets?.[c]??null,seconds:review.actual[c],missing:insufficient.has(c),target:g.target,
   actual:g.actual,planned:g.planned,added:g.added,left:Math.max(0,g.target-g.actual/60-g.planned-g.added),
   exercise:b?exerciseName(b):'',priority:g.priority,options:[],notes:[],chosen:previousChoices.find(x=>x.c===c)}
  rows.push(row)
  if(row.chosen||!future)continue
  const offer=(id,title,reason,next,quality,kind)=>{
   if(!next){row.notes.push({title,reason,quality});return}
   const trial=proposeWeek(d,next,opts)
   const affected=trial.goals.filter(a=>a.added!==plan.goals[a.c].added)
   const blocked=affected.some(a=>a.c!==c&&a.added<plan.goals[a.c].added&&(plan.goals[a.c].priority||previousChoices.some(x=>x.c===a.c)))
   const loss=trial.goals[c].added<g.added&&next.targets[c]>=g.target&&!id.startsWith('goal')
   if(blocked||loss){row.notes.push({title,reason:blocked?'Restaría minutos a otra prioridad o a un cambio elegido.':'La serie no cabe sin perder minutos. Revisa las tandas.'});return}
   const action={id:c+'-'+id,c,title,reason,quality,impact:affected.map(a=>names[a.c]+' · '+minutes(plan.goals[a.c].added,a.added))}
   if(['Progresión','Descarga'].includes(kind)&&next.targets[c]!==g.target)action.step={kind,from:g.target,to:next.targets[c]}
   row.options.push(action);offers.set(action.id,{action,next})
  }
  for(const [i,obj] of personal.entries()){
   try{
    const p=goalProposal(d,w,obj,opts)
    const changes=[]
    if(p.from!==p.to)changes.push(minutes(p.from,p.to))
    if(!g.priority&&p.next.priorities?.[c])changes.push('dar prioridad')
    if(p.previous)changes.push('usar '+p.exercise)
    const label=goalTitle(obj)+' · '+p.label
    const reason=[p.reason,p.reset?'Se restablecen el tempo y los parámetros del ejercicio.':'',p.pending?'Referencia pendiente de verificación.':''].filter(Boolean).join(' ')
    offer('goal'+i,label+(changes.length?' · '+changes.join(' · '):''),p.protected?'Otra prioridad perdería minutos.':reason,!p.protected&&changes.length?p.next:null,p.quality,p.label)
   }catch(e){row.notes.push({title:goalTitle(obj),reason:e.message})}
  }
  if(!g.target)continue
  if(!personal.length){
   const load=recommendLoad(d,w,c,opts)
   offer('load',load.kind+(load.to===load.from?'':' · '+minutes(load.from,load.to)),load.reason,load.from===load.to?null:withValue(w,'targets',c,load.to),load.quality,load.kind)
  }
  const bal=balance.offers.find(x=>x.c===c)
  if(bal)offer('balance',bal.kind==='flag'?'Dar prioridad':'Limitar a '+bal.value+' min',balance.rows.find(x=>x.c===c).reason,{...w,...balancePatch(w,bal)})
  const tempo=review.tempi[c],technical=review.technical[c]
  if(tempo)offer('tempo',tempo.from===tempo.to?'Mantener '+tempo.from+' BPM':tempo.from+' → '+tempo.to+' BPM',tempo.reason,tempo.from===tempo.to?null:withValue(w,'tempi',c,tempo.to),tempo.quality)
  if(technical)offer('technical',technical.title,technical.reason,technical.fields?{...w,settings:recipe(w,c,technical.fields)}:null)
 }
 return {rows,offers,revisit:revisitOptions(d,w,opts,plan,previousChoices,offers),week:snapshot(plan),previous:{start:review.previous,end:review.end,closed:review.closed,work:review.work,goal:review.targets?total(review.targets):null,missing:review.missing,done:review.done,partial:review.partial,fatigue:review.fatigue,available:review.available}}
}

export function weeklySummary(d,w,ids=[],{now=today(),choices=weekOptions(d),minute}={}){
 const opts={now,choices,minute},chosen=[]
 let next=w,result=calculate(d,w,opts,chosen)
 const baseline=result.week
 for(const id of ids){
  const found=result.offers.get(id)
  if(!found)throw Error('Esta combinación ya no está disponible. Vuelve a revisar la semana.')
  chosen.push(found.action)
  next=found.next
  result=calculate(d,next,opts,chosen)
 }
 const report=progressionReport(d,w,now)
 for(const row of result.rows)if(report[row.c])row.progress=report[row.c]
 return {next,chosen,baseline,revisit:result.revisit,rows:result.rows,week:result.week,previous:result.previous}
}

export function checkSummary(d,w,view,opts){
 const fresh=weeklySummary(d,w,view.chosen.map(x=>x.id),opts)
 if(!equal(fresh,view))throw Error('Hay cambios en los datos o la disponibilidad. Actualiza la revisión antes de continuar.')
 return fresh.next
}
