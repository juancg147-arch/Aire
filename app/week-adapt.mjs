import {offInstrument} from './practice-mode.mjs'
import {today} from './model.js'
import {createAgendaProjection,weekDays,schedule,findPlan,canSchedule,setOccurrenceState,addScheduledPlan} from './agenda.mjs'
import {hasResult,resultTimes} from './clock.mjs'
import {total} from './blocks.mjs'
import {weekBasis} from './week-basis.mjs'
import {fatigueWindow,exerciseAlerts} from './fatigue.mjs'
import {validWeek} from './week-config.mjs'
import {weekEvidence,capacity,proposeWeek,applyWeek,undoWeek} from './week.mjs'
import {currentDiary} from './persistence.mjs'

const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const check=(v,m)=>{if(!v)throw Error(m)}
const fresh='La semana ha cambiado. Vuelve a calcular la adaptación.'
const sumBy=(items,c)=>items.reduce((n,b)=>n+(b.c===c&&!offInstrument(b)?Number(b.min):0),0)

// Only closed work with a known prescription can create a deficit. A missed
// session is offered on its own (missedOffers), never as minutes to recover. Later work and scheduled minutes get first credit.
function observations(d,base,now,agenda){
 const rows=base.goals.map(g=>({c:g.c,target:g.target,done:g.actual,planned:g.planned,agreed:g.agreed,missed:0,short:0,debt:0,unknown:false}))
 const incidents=[],overdue=[],upcoming=[]
 for(const day of base.slots){
  const losses=rows.map(()=>0),recorded=rows.map(()=>0)
  for(const x of agenda.entries(day.date,now)){
   if(x.state==='overdue'){overdue.push({date:day.date,title:x.p.title});continue}
   if(x.state==='scheduled'){
    if(canSchedule(d,x.p.id))upcoming.push({o:x.o,p:x.p})
    continue
   }
   if(day.date>now)continue
   if(x.state==='missed'){
    incidents.push({date:day.date,title:x.p.title,kind:'No realizada'})
    for(const b of x.p.items)if(!offInstrument(b))rows[b.c].missed+=+b.min
    continue
   }
   const s=x.session
   if(!s?.done||s.date!==day.date)continue
   const actual=rows.map(()=>0)
   s.items.forEach((b,j)=>{
    if(offInstrument(b))return
    const r=s.results[j],t=resultTimes(r)
    if(hasResult(r)&&!t.measured)rows[b.c].unknown=true
    actual[b.c]+=t.total
    recorded[b.c]+=t.total/60
   })
   if(!s.oid||!s.prescription?.length)continue
   // Lo que Juan acortó al preparar la sesión es un acuerdo, no tiempo que falte. Nunca se espera más que el plan original.
   const expected=c=>Math.min(sumBy(s.prescription,c),s.adaptation?sumBy(s.adaptation,c):Infinity)
   let short=false
   for(const r of rows){
    const c=r.c,n=Math.max(0,expected(c)-actual[c]/60)
    if(n>0&&!r.unknown){r.short+=n;losses[c]+=n;short=true}
   }
   if(short)incidents.push({date:day.date,title:s.title,kind:s.partial?'Incompleta':'Menos tiempo'})
  }
  for(const r of rows)r.debt=Math.max(0,r.debt-recorded[r.c])+losses[r.c]
 }
 for(const r of rows){
  r.pending=Math.max(0,Math.floor(r.target-r.done/60-r.planned-r.agreed+1e-8))
  r.limit=r.unknown?0:Math.min(r.pending,Math.max(0,Math.floor(r.debt-r.planned+1e-8)))
 }
 return {rows,incidents,overdue,upcoming}
}
const free=s=>!s.locked&&!s.label&&!s.events.length&&!s.hasSession&&!s.existing&&s.available>0
// Tras una sesión no realizada Juan decide: dejarla, pasarla entera a un día libre o elegir un ejercicio. Nada se suma solo.
function missedOffers(d,slots,now,agenda,alerts){
 const days=(minutes,items)=>items.some(b=>alerts.has(b.c))?[]:slots.filter(s=>s.date>=now&&free(s)&&s.available>=minutes).map(s=>({date:s.date,time:s.time}))
 return slots.filter(s=>s.date<=now).flatMap(s=>agenda.entries(s.date,now)).filter(x=>x.state==='missed'&&canSchedule(d,x.p.id)).map(({o,p})=>({
  id:o.id,before:structuredClone(o),p:structuredClone(p),minutes:total(p),alert:p.items.some(b=>alerts.has(b.c)),days:days(total(p),p.items),
  items:p.items.map((b,index)=>({index,days:days(Number(b.min),[b])})).filter(x=>p.items.length>1&&x.days.length)}))
}
export function adaptWeek(d,{now=today(),minute,agenda=createAgendaProjection(d)}={}){
 const start=weekDays(now)[0],w=d.weeklyPlans?.find(w=>w.start===start)
 check(w,'Guarda antes los objetivos de esta semana.')
 check(!d.sessions.some(s=>!s.done),'Cierra el estudio en curso antes de adaptar la semana.')
 check(validWeek(w),'Revisa los ajustes de la semana.')
 check(!w.cycle||d.cycles.some(c=>c.id===w.cycle),'El microciclo ya no está disponible.')
 // Assess existing work first. Build exercises only when there is time to recover.
 const {days,done,planned,agreed}=weekEvidence(d,start,now,agenda)
 const slots=days.map((s,i)=>({...s,time:w.times[i],available:capacity(s,w,i,now,minute)}))
 const goals=w.targets.map((target,c)=>({c,target,actual:done[c],planned:planned[c],agreed:agreed[c]}))
 const {rows,incidents,overdue,upcoming}=observations(d,{slots,goals},now,agenda)
 const alert=!!fatigueWindow(d,now)?.alert
 const alerts=exerciseAlerts(d,now)
 for(const r of rows)if(alerts.has(r.c)){r.limit=0;r.exerciseAlert=true}
 const view={start,now,config:structuredClone(w),basis:weekBasis(d,now),incidents,overdue,alert,rows:rows.filter(r=>r.short||r.unknown),moves:[],missed:alert?[]:missedOffers(d,slots,now,agenda,alerts),plan:null}
 if(alert){
  for(const {o,p} of upcoming){
   const minutes=total(p)
   for(const s of slots){
    if(s.date<=o.date||!free(s)||s.available<minutes)continue
    view.moves.push({id:o.id+'@'+s.date,before:structuredClone(o),p:structuredClone(p),date:s.date,time:s.time,minutes})
   }
  }
 }else if(rows.some(r=>r.limit>0)){
  // Temporary limits only. applyAdaptation never writes them to the diary.
  const budgets=slots.map((s,i)=>free(s)?w.budgets[i]:0)
  const targets=rows.map(r=>r.limit?Math.ceil(r.done/60+r.agreed)+r.planned+r.limit:0)
  view.plan=proposeWeek(d,{...w,budgets,targets},{now,minute})
 }
 return view
}

function relocate(d,before,date,time,state='scheduled'){
 const draft={...d,agenda:structuredClone(d.agenda)}
 const after=schedule(draft,before.pid,date,time)
 if(state!=='scheduled')setOccurrenceState(draft,after.id,state)
 check(after.id===before.id&&currentDiary(draft),'No se pudo verificar el cambio de fecha.')
 d.agenda=draft.agenda
 return structuredClone(after)
}

export function applyAdaptation(d,view,selection,{approved=false,now=today(),minute}={}){
 check(approved===true,'Confirma la adaptación.')
 const next=adaptWeek(d,{now,minute})
 check(same(view,next),fresh)
 if(selection?.missed){
  const m=next.missed.find(m=>m.id===selection.missed),whole=selection.item==null
  const day=(whole?m?.days:m?.items.find(x=>x.index===selection.item)?.days)?.find(x=>x.date===selection.date)
  check(day,'Elige un día disponible para esta sesión.')
  if(whole)return {first:day.date,move:{before:m.before,after:relocate(d,m.before,day.date,day.time),p:m.p}}
  const b=m.p.items[selection.item],draft={...d,agenda:[...d.agenda],standalone:[...d.standalone]}
  const {p}=addScheduledPlan(draft,{title:b.name||m.p.title,groups:[{title:'',pause:0}],items:[{...b,group:0}]},null,b.name||m.p.title,day.date,day.time)
  check(currentDiary(draft),'No se pudo verificar la sesión nueva.')
  d.agenda=draft.agenda;d.standalone=draft.standalone
  return {added:structuredClone([{p,o:d.agenda.at(-1),cycle:''}]),first:day.date}
 }
 if(next.alert){
  const move=next.moves.find(m=>m.id===selection)
  check(move,'Elige un cambio de fecha disponible.')
  const after=relocate(d,move.before,move.date,move.time)
  return {first:move.date,move:{before:move.before,after,p:move.p}}
 }
 check(next.plan,'No hay minutos para añadir.')
 const draft={...d,agenda:[...d.agenda],standalone:[...d.standalone],cycles:d.cycles.map(c=>({...c,plans:[...c.plans]}))}
 const receipt=applyWeek(draft,next.plan,selection,{approved:true,now,minute})
 draft.weeklyPlans=d.weeklyPlans
 check(currentDiary(draft),'No se pudo verificar el calendario adaptado.')
 d.agenda=draft.agenda;d.standalone=draft.standalone;d.cycles=draft.cycles
 return receipt
}
export function undoAdaptation(d,receipt){
 if(!receipt?.move)return undoWeek(d,receipt)
 const {before,after,p}=receipt.move
 check(same(d.agenda.find(o=>o.id===after.id),after)&&same(findPlan(d,after.pid)?.p,p)&&canSchedule(d,after.pid),'La sesión se ha editado o iniciado. Se conserva la fecha actual.')
 relocate(d,after,before.date,before.time,before.state)
}

export const undoQuestion=receipt=>receipt.move?'¿Devolver la sesión a su fecha anterior?'+(receipt.move.before.state==='missed'?' Volverá a constar como no realizada.':''):'¿Quitar solo las sesiones recién añadidas? Se conservarán los objetivos semanales.'
