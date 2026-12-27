import {today} from './model.js'
import {weekDays} from './agenda.mjs'
import {weekOptions,proposeWeek,names} from './week.mjs'
import {replacementMenu,previewReplacement,acceptReplacement,exerciseSelection as selection} from './week-replacement.mjs'
import {activeGoals} from './personal-goal.mjs'
import {weeklySummary} from './weekly-summary.mjs'

const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const check=(x,msg)=>{if(!x)throw Error(msg)}
// Every change is evaluated against the current simulation. Protect all other techniques.
export function personalReview(d,w,request={}, {now=today(),minute}={}){
 check(w.start>=weekDays(now)[0],'Elige una semana actual o futura.')
 const choices=weekOptions(d),opts={now,minute,choices}
 const initial=proposeWeek(d,w,opts),goals=activeGoals(d)
 const priority=request.priority??w.targets.map((_,c)=>!!w.priorities?.[c])
 check(Array.isArray(priority)&&priority.length===w.targets.length&&priority.every(x=>typeof x==='boolean'),'Revisa las prioridades.')
 let next=structuredClone(w)
 const rows=[],changes=[],guards=[]
 for(const g of initial.goals){
  if(!g.target)continue
  const c=g.c,ctx=initial.personal[c]
  const row={c,priority:priority[c],goal:ctx?.goal,exercise:w.exercises[c],target:g.target}
  rows.push(row)
  if(g.priority!==priority[c]){
   next.priorities??=w.targets.map(()=>false)
   next.priorities[c]=priority[c]
   changes.push({c,title:priority[c]?'Dar prioridad':'Quitar prioridad'})
  }
 }
 const base=proposeWeek(d,next,opts)
 const available=base.goals.filter(g=>g.added<initial.goals[g.c].added)
 const alerts=rows.filter(r=>base.personal[r.c]?.alert||base.fatigue?.alert)
 const summary=alerts.length?weeklySummary(d,next,[],opts):null
 for(const row of rows){
  const c=row.c,g=base.goals[c],ctx=base.personal[c]
  if(!ctx||!g.remaining||!g.added){row.note=g.remaining?'Sin hueco para sesiones nuevas.':'Objetivo cubierto.';continue}
  const signal=ctx.alert||base.fatigue?.alert&&base.fatigue.peak
  row.reason=signal?'Fatiga '+signal.value+'/10 · '+(ctx.alert?'ejercicio':'sesión'):ctx.high?'Esfuerzo alto en Biblioteca':''
  if(!row.reason)continue
  const menu=replacementMenu(d,next,c,opts)
  const options=[]
  // A shared category is insufficient. Only explicitly linked family members are eligible.
  for(const aim of ['rest','physical']){
   for(const x of menu.options){
    if(x.independent||!x.reasons.includes(aim)||options.some(o=>o.id===x.id))continue
    try{
     const offer=previewReplacement(d,next,c,x.id,aim,opts)
     options.push({id:x.id,aim,offer})
     break
    }catch{continue}
   }
  }
  const action=summary?.rows.find(x=>x.c===c)?.options.find(x=>x.step?.kind==='Descarga'&&x.step.to<g.target)
  // Never apply a personal goal which also replaces the exercise behind the scenes.
  if(action&&goals.filter(x=>x.focusCategory===c).every(x=>!x.focusExercise||x.focusExercise===next.exercises[c])){
   const targets=next.targets.slice();targets[c]=action.step.to
   const reduced=proposeWeek(d,{...next,targets},opts),prior=proposeWeek(d,next,opts)
   if(reduced.goals[c].added<prior.goals[c].added&&reduced.goals.every((x,j)=>j===c||x.added===prior.goals[j].added))
    options.push({id:'reduce',to:targets[c]})
  }
  row.options=options
  if(!options.length){row.note='Revisa esta técnica. No hay un ajuste compatible con el reparto.';continue}
  const requested=request.picks?.[c]??options[0].id
  row.pick=options.find(o=>o.id===requested)||null
  if(!row.pick)continue
  const {id,offer,to}=row.pick
  if(id==='reduce'){
   next.targets[c]=to
   changes.push({c,title:g.target+' → '+to+' min'})
  }else{
   // Simulate only. The linked goal exception is confirmed separately at acceptance.
   next={...next,...selection(next,c,id)}
   guards.push(offer.guard)
   changes.push({c,title:offer.right,goalLinks:offer.goalLinks})
  }
 }
 const end=proposeWeek(d,next,opts)
 const days=end.slots.map((s,i)=>({date:s.date,from:initial.slots[i].minutes,to:s.minutes,chunks:s.chunks}))
 return {request:structuredClone(request),now,source:structuredClone(w),basis:initial.basis,stored:initial.stored,rows,changes,guards,next,days,
  losses:available.map(g=>names[g.c]+' · '+initial.goals[g.c].added+' → '+g.added+' min'),
  before:initial.goals.reduce((n,g)=>n+g.added,0),after:end.goals.reduce((n,g)=>n+g.added,0)}
}
export function confirmPersonal(d,w,view,{approved=false,keepGoals=false,now=today(),minute}={}){
 check(approved===true,'Confirma la propuesta.')
 const fresh=personalReview(d,w,view.request,{now,minute})
 check(same(view,fresh),'Los datos han cambiado. Vuelve a preparar la propuesta.')
 check(!fresh.changes.some(x=>x.goalLinks?.length)||keepGoals===true,'Confirma que quieres conservar los objetivos vinculados.')
 for(const row of fresh.rows)if(row.pick?.offer){
  const o=row.pick.offer
  acceptReplacement(d,o.source,o,{approved:true,keepGoal:keepGoals,now,minute})
 }
 return fresh
}
