import {offInstrument} from './practice-mode.mjs'
import {today} from './model.js'
import {createAgendaProjection,weekDays,validDay,canSchedule,findPlan,occurrenceFor} from './agenda.mjs'
import {weekOptions,weekEvidence,weekExercise,minimumMinutes} from './week.mjs'
import {validWeek} from './week-config.mjs'
import {weekBasis} from './week-basis.mjs'
import {hasResult,resultTimes} from './clock.mjs'
import {fatigueWindow,exerciseAlerts} from './fatigue.mjs'
import {total,ready} from './blocks.mjs'
import {freshId} from './notes.mjs'
import {cleanCatalogueExercise} from './catalogue.mjs'
import {priority} from './engine.mjs'
import {identify} from './identity.mjs'
import {currentDiary} from './persistence.mjs'

const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const check=(ok,message)=>{if(!ok)throw Error(message)}
const stale='Ha cambiado la semana. Vuelve a revisar el reparto antes de confirmar.'
export function transferBalance(w,evidence){
 return w.targets.map((target,c)=>{
  const seconds=evidence.done[c],planned=evidence.planned[c],delta=seconds+60*(planned-target)
  return {c,target,seconds,planned,priority:!!w.priorities?.[c],spare:target?Math.max(0,Math.floor(delta/60)):0,need:Math.max(0,Math.floor(-delta/60-evidence.agreed[c]))}
 })
}
export const hasTransfer=rows=>rows.some(r=>r.spare>0)&&rows.some(r=>r.need>0)

// One user-approved transfer at a time, always inside a single existing block.
export function transferOptions(d,start,now=today()){
 const w=d.weeklyPlans?.find(x=>x.start===start)
 check(validDay(now)&&validWeek(w)&&start>=weekDays(now)[0],'Abre una semana guardada en curso o futura.')
 const agenda=createAgendaProjection(d),evidence=weekEvidence(d,start,now,agenda)
 const rows=transferBalance(w,evidence)
 const view={start,now,config:structuredClone(w),basis:weekBasis(d,now),rows,offers:[],reason:''}
 const stop=reason=>({...view,reason})
 if(d.sessions.some(s=>!s.done))return stop('Termina el estudio en curso antes de redistribuir.')
 if(fatigueWindow(d,now)?.alert)return stop('Aviso de fatiga activo. Revisa la carga antes de redistribuir.')
 if(!hasTransfer(rows))return stop('No hay minutos enteros para redistribuir entre objetivos.')
 const choices=weekOptions(d),unknown=new Set()
 for(const day of evidence.days)for(const {session:s} of agenda.entries(day.date,now)){
  if(s?.date===day.date)s.items.forEach((b,i)=>{
   if(offInstrument(b))return
   const r=s.results[i]
   if((r.done||hasResult(r))&&!resultTimes(r).measured)unknown.add(b.c)
  })
 }
 for(const r of rows)r.unknown=unknown.has(r.c)
 const alerts=exerciseAlerts(d,now)
 for(const row of rows)row.alert=alerts.has(row.c)
 const needs=rows.filter(r=>r.need&&!r.unknown&&!r.alert).sort((a,b)=>Number(b.priority)-Number(a.priority)||b.need/b.target-a.need/a.target)
 for(const [index,day] of evidence.days.entries()){
  if(day.date<=now||day.locked||day.label||day.events.length||day.used+day.actual/60>w.budgets[index])continue
  for(const {p,c,o,state} of agenda.entries(day.date,now)){
   if(state!=='scheduled'||!o||!ready(p)||!canSchedule(d,p.id))continue
   for(const [i,b] of p.items.entries()){
    if(offInstrument(b))continue
    const donor=rows[b.c]
    if(!donor.spare||donor.priority||donor.unknown||priority(b)==='Prioritario')continue
    const available=Math.min(donor.spare,+b.min-minimumMinutes(b))
    if(available<1)continue
    const block=p.items.filter(x=>x.group===b.group)
    if(block.reduce((a,x)=>a+Number(x.min),0)>w.block)continue
    for(const goal of needs){
     const existing=block.filter(x=>x.c===goal.c&&!offInstrument(x))
     // Do not guess which of several repeated exercises the player meant.
     if(existing.length>1)continue
     const j=existing.length?p.items.indexOf(existing[0]):-1
     const ref=j>=0?p.items[j]:weekExercise(w,choices,goal.c)
     if(!ref)continue
     const prior=j>=0?Number(ref.min):0
     const min=Math.max(1,minimumMinutes(ref)-prior),max=Math.min(available,goal.need,120-prior)
     if(max<min)continue
     const entry=j>=0?ref:identify({...cleanCatalogueExercise(ref),group:b.group,min:0})
     view.offers.push({pid:p.id,i,j,entry,from:b.c,to:goal.c,min,max,prior,cycle:c?.id??null,
      o,minutes:total(p),p})
    }
   }
  }
 }
 if(!view.offers.length)return stop('No hay una tanda futura compatible. Revisa las prioridades, los tiempos sin registrar y la disponibilidad.')
 view.offers.sort((a,b)=>Number(rows[b.to].priority)-Number(rows[a.to].priority)||b.max-a.max||a.o.date.localeCompare(b.o.date))
 return structuredClone(view)
}
export function previewTransfer(view,index,amount){
 const offer=view.offers[index]
 check(Number.isInteger(index)&&offer,'Elige un cambio disponible.')
 const {p,i,j,entry,min,max,prior}=offer
 check(Number.isInteger(amount)&&amount>=min&&amount<=max,'Indica entre '+min+' y '+max+' minutos.')
 const next=structuredClone(p)
 const donor=next.items[i]
 donor.min=Number(donor.min)-amount;donor.revision++
 if(j>=0){
  next.items[j].min=prior+amount;next.items[j].revision++
 }else next.items.splice(i+1,0,{...structuredClone(entry),min:amount,slotId:freshId(),revision:1})
 check(total(next)===total(p)&&ready(next),'La duración de la sesión ha cambiado.')
 return next
}
function commit(d,p,next){
 const replace=x=>x===p?next:x
 const draft={...d,standalone:d.standalone.map(replace),cycles:d.cycles.map(c=>({...c,plans:c.plans.map(replace)}))}
 check(currentDiary(draft),'No se pudo validar el diario. Se conserva el reparto anterior.')
 p.items=structuredClone(next.items)
}
export function applyTransfer(d,view,index,amount,{approved=false,now=today()}={}){
 check(approved===true,'Confirma el nuevo reparto.')
 const fresh=transferOptions(d,view.start,now)
 check(same(view,fresh),stale)
 const after=previewTransfer(fresh,index,amount)
 const {p,cycle,o}=fresh.offers[index]
 const receipt={first:o.date,transfer:{before:p,after,cycle,o}}
 commit(d,findPlan(d,p.id).p,after)
 return receipt
}
export function undoTransfer(d,receipt,now=today()){
 const {before,after,cycle,o}=receipt.transfer
 const entry=findPlan(d,after.id)
 check(validDay(now)&&o.date>now&&entry&&(entry.c?.id??null)===cycle&&same(entry.p,after)&&same(o,occurrenceFor(d,after.id))&&canSchedule(d,after.id),'Ha cambiado la sesión o ya no es futura. Se conserva el reparto actual.')
 commit(d,entry.p,before)
}
