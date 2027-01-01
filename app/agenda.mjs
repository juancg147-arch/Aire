import {configuredExercise} from './clock.mjs'
// A scheduled occurrence is independent of its reusable prescription and actual execution.
// One occurrence per plan instance; reuse makes a new plan instance with a fresh identity.
import {freshId,cleanNote} from './notes.mjs'
import {attachSlots} from './identity.mjs'
import {groupPlan,ready} from './blocks.mjs'
import {today} from './model.js'
export const SCHEMA_VERSION=8
export const validDay=value=>typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&Number.isFinite(Date.parse(value+'T12:00:00Z'))&&new Date(value+'T12:00:00Z').toISOString().slice(0,10)===value
export const validTime=value=>value===''||typeof value==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(value)
export const localDay=date=>{const x=new Date(+date);return new Date(+x-x.getTimezoneOffset()*60000).toISOString().slice(0,10)}
export const addDays=(day,n)=>{const date=new Date(day+'T12:00:00');date.setDate(date.getDate()+n);return localDay(date)}
export const weekDays=day=>{const date=new Date(day+'T12:00:00');return Array.from({length:7},(_,i)=>addDays(day,i-(date.getDay()+6)%7))}
export const monthDays=day=>{const first=day.slice(0,7)+'-01',date=new Date(first+'T12:00:00'),offset=(date.getDay()+6)%7;return Array.from({length:Math.ceil((offset+new Date(date.getFullYear(),date.getMonth()+1,0).getDate())/7)*7},(_,i)=>addDays(first,i-offset))}
export function stepMonth(day,delta){
 const date=new Date(day.slice(0,7)+'-01T12:00:00')
 date.setMonth(date.getMonth()+delta)
 return localDay(date)
}
export const dateText=(day,options={weekday:'long',day:'numeric',month:'long'})=>new Date(day+'T12:00:00').toLocaleDateString('es-ES',options)
export function upgradeAgenda(d){
 if(d.version>=SCHEMA_VERSION)return d
 // No guessed schedule or inferred date for historical sessions.
 d.agenda=[];d.standalone=[];d.dayLabels=[];d.macros=[]
 d.version=SCHEMA_VERSION
 return d
}
export const planEntries=d=>[...d.cycles.flatMap(c=>c.plans.map(p=>({p,c}))),...(d.standalone||[]).map(p=>({p,c:null}))]
export const findPlan=(d,pid)=>planEntries(d).find(x=>x.p.id===pid)
export const planLabel=(d,p,c)=>c?'MC '+(d.cycles.indexOf(c)+1)+' · S'+(c.plans.indexOf(p)+1):'Sin ciclo'
export const occurrenceFor=(d,pid)=>(d.agenda||[]).find(x=>x.pid===pid)
export const occurrenceSession=(d,o)=>d.sessions.find(s=>s.oid===o?.id&&!!o?.id)
export function occurrenceStatus(d,o,day=today()){
 const s=occurrenceSession(d,o)
 if(s)return s.done?s.partial?'partial':'done':'active'
 if(o.state!=='scheduled')return o.state
 return o.date<day?'overdue':'scheduled'
}
export const statusText={scheduled:'Planificada',overdue:'Pendiente de revisar',cancelled:'Cancelada',missed:'No realizada',active:'En curso',partial:'Incompleta',done:'Completada'}
export const canStartOccurrence=(d,o)=>!o||['scheduled','overdue','active'].includes(occurrenceStatus(d,o))
export const planSessions=(d,pid)=>d.sessions.filter(s=>s.pid===pid)
export function canSchedule(d,pid){return !!findPlan(d,pid)&&!planSessions(d,pid).length}
export function schedule(d,pid,date,time=''){
 if(!validDay(date)||!validTime(time)||!canSchedule(d,pid))throw Error('Solo se puede programar una sesión sin registros, con fecha y hora válidas.')
 let o=occurrenceFor(d,pid)
 if(!o){o={id:freshId(),pid,date,time,state:'scheduled',changes:[]};d.agenda.push(o);return o}
 if(o.date===date&&o.time===time&&o.state==='scheduled')return o
 rememberOccurrence(o,o.state==='scheduled'?'reprogramada':'reactivada')
 Object.assign(o,{date,time,state:'scheduled'})
 return o
}
function rememberOccurrence(o,action){
 o.changes.push({at:new Date().toISOString(),date:o.date,time:o.time,state:o.state,action})
}
export function setOccurrenceState(d,id,state){
 const o=d.agenda.find(x=>x.id===id)
 if(!o||occurrenceSession(d,o)||!['cancelled','missed','scheduled'].includes(state))throw Error('Esta programación ya tiene un registro o no está disponible.')
 if(o.state===state)return o
 rememberOccurrence(o,state==='scheduled'?'reactivada':state==='cancelled'?'cancelada':'no realizada')
 o.state=state;return o
}
export function copyPlan(source={title:'Nueva sesión',items:[]},title=source.title){
 // Only plan content; agenda/history/clock never follow a reusable copy.
 const {items,groups,pattern,task,goal,target}=structuredClone(source)
 const plan={id:freshId(),title,items:items.map(x=>{
  const {slotId,revision,index,planIndex,adaptIndex,sourceRev,sourceKey,original,...b}=x
  if(b.noteRoute)b.noteRoute=b.noteRoute.map(cleanNote)
  return {...b,slotId:freshId(),revision:1}
 }),...(groups?{groups}:{}),...(pattern?{pattern}:{}),...(task?{task}:{}),...(goal?{goal}:{}),...(target?{target}:{})}
 plan.lineage=plan.id
 return attachSlots(groupPlan(plan))
}
export function addPlan(d,source,cycleId=null,title){
 const c=cycleId?d.cycles.find(x=>x.id===cycleId):null
 if(cycleId&&!c)throw Error('El microciclo no existe.')
 const p=copyPlan(source,title)
 // Link only a direct choice from Mis rutinas. A copy of another plan stays independent.
 if(source?.id && d.templates?.includes(source) && d.templates.filter(t=>t.id===source.id).length===1)p.routineId=source.id
 ;(c?c.plans:d.standalone).push(p)
 return {p,c}
}
export function addScheduledPlan(d,source,cycleId,title,date,time=''){
 if(date&&(!validDay(date)||!validTime(time)))throw Error('Fecha u hora no válida.')
 const entry=addPlan(d,source,cycleId,title)
 if(date)schedule(d,entry.p.id,date,time)
 return entry
}
export function movePlan(d,pid,cycleId=null){
 const entry=findPlan(d,pid),to=cycleId?d.cycles.find(x=>x.id===cycleId):null
 if(!entry||cycleId&&!to||planSessions(d,pid).length)throw Error('No se puede cambiar de ciclo una sesión que ya tiene registros.')
 if(entry.c===to)return entry
 const from=entry.c?entry.c.plans:d.standalone
 if(entry.c&&from.length<=1)throw Error('Conserva al menos una sesión en el microciclo o crea primero otra.')
 from.splice(from.indexOf(entry.p),1)
 ;(to?to.plans:d.standalone).push(entry.p)
 // A manual relocation is not a request to propagate future edits across old cycles.
 entry.p.lineage=entry.p.id
 return {p:entry.p,c:to}
}
export function removePlan(d,pid){
 const e=findPlan(d,pid)
 if(!e||occurrenceFor(d,pid)||planSessions(d,pid).length)return false
 const list=e.c?e.c.plans:d.standalone
 if(e.c&&list.length<=1)return false
 list.splice(list.indexOf(e.p),1);if(d.chosen===pid)delete d.chosen;return true
}
export function startInfo(d,pid){
 const entry=findPlan(d,pid),o=occurrenceFor(d,pid),active=d.sessions.find(s=>!s.done)
 if(!entry)return {entry,error:'La sesión no está disponible.'}
 if(active&&active.pid===pid)return {entry,o}
 if(active)return {entry,o,error:'Ya hay un estudio en curso.'}
 if(!ready(entry.p))return {entry,o,error:'Completa las tandas antes de estudiar.'}
 if(planSessions(d,pid).some(s=>s.done&&!s.partial)||o&&occurrenceSession(d,o))return {entry,o,error:'Esta sesión ya está registrada. Crea una copia para volver a estudiarla.'}
 if(!canStartOccurrence(d,o))return {entry,o,error:'La sesión está cancelada o no realizada. Reprograma para estudiarla.'}
 return {entry,o}
}
export function sessionsOn(d,day){
 return d.sessions.filter(s=>s.date===day)
}
// Shared one-render read model. Build the indexes once for a week/month,
// preserving original references for the existing mutable editing callbacks.
export function createAgendaProjection(d){
 const first=(xs,key)=>{const map=new Map();for(const x of xs){const k=key(x);if(!map.has(k))map.set(k,x)}return map}
 const by=(xs,key)=>{const map=new Map();for(const x of xs){const k=key(x);if(!map.has(k))map.set(k,[]);map.get(k).push(x)}return map}
 const plans=planEntries(d),planById=first(plans,x=>x.p.id),cycles=first(d.cycles,x=>x.id)
 const occurrenceById=first(d.agenda,x=>x.id),occurrenceByPlan=first(d.agenda,x=>x.pid)
 const sessionByOccurrence=first(d.sessions.filter(x=>!!x.oid),x=>x.oid),sessionPlans=new Set(d.sessions.map(x=>x.pid))
 const occurrenceDates=by(d.agenda,x=>x.date),sessionDates=by(d.sessions,x=>x.date),activities=by(d.ensayos,x=>x.date),labels=first(d.dayLabels,x=>x.date)
 const sessionOrder=new Map(d.sessions.map((x,i)=>[x,i])),occurrenceOrder=new Map(d.agenda.map((x,i)=>[x,i]))
 const status=(o,now)=>{const s=sessionByOccurrence.get(o.id);return s?s.done?s.partial?'partial':'done':'active':o.state!=='scheduled'?o.state:o.date<now?'overdue':'scheduled'}
 function entries(day,now=today()){
  const planned=(occurrenceDates.get(day)||[]).map(o=>{
   const entry=planById.get(o.pid)
   return entry?{...entry,o,state:status(o,now),session:sessionByOccurrence.get(o.id),key:o.id,time:o.time}:null
  }).filter(Boolean).sort((a,b)=>(a.time||'24:00').localeCompare(b.time||'24:00')||occurrenceOrder.get(a.o)-occurrenceOrder.get(b.o))
  const linked=new Set(planned.map(x=>x.session))
  const actual=(sessionDates.get(day)||[]).filter(s=>!linked.has(s)).map(s=>({p:s,c:cycles.get(s.cid)||null,session:s,o:s.oid?occurrenceById.get(s.oid):undefined,key:s.sessionId||'legacy-'+sessionOrder.get(s),time:'',state:s.done?s.partial?'partial':'done':'active',actual:true}))
  return [...planned,...actual]
 }
 const events=day=>activities.get(day)||[]
 const label=day=>labels.get(day)
 function flags(date,now=today()){
  const rows=entries(date,now)
  return {done:rows.some(x=>x.session?.done&&x.session.date===date),ongoing:rows.some(x=>x.session&&!x.session.done&&x.session.date===date),pending:rows.some(x=>!x.actual&&(['scheduled','overdue','active'].includes(x.state)||['done','partial'].includes(x.state)&&x.session?.date!==date)),inactive:rows.some(x=>['cancelled','missed'].includes(x.state)),events:events(date).length,label:label(date)}
 }
 return {entries,flags,events,label,findPlan:pid=>planById.get(pid),pending:(now=today())=>d.agenda.filter(o=>status(o,now)==='overdue'),unassigned:()=>plans.filter(({p})=>!occurrenceByPlan.has(p.id)&&!sessionPlans.has(p.id))}
}
export function entriesOn(d,day,now=today()){
 const planned=d.agenda.filter(o=>o.date===day).map(o=>{
 const entry=findPlan(d,o.pid)
 return entry?{...entry,o,state:occurrenceStatus(d,o,now),session:occurrenceSession(d,o),key:o.id,time:o.time}:null
 }).filter(Boolean).sort((a,b)=>(a.time||'24:00').localeCompare(b.time||'24:00')||d.agenda.indexOf(a.o)-d.agenda.indexOf(b.o))
 const actual=sessionsOn(d,day).filter(s=>!planned.some(x=>x.session===s)).map(s=>({p:s,c:d.cycles.find(c=>c.id===s.cid)||null,session:s,o:s.oid?d.agenda.find(o=>o.id===s.oid):undefined,key:s.sessionId||'legacy-'+d.sessions.indexOf(s),time:'',state:s.done?s.partial?'partial':'done':'active',actual:true}))
 return [...planned,...actual]
}
// The dot for a record belongs only to its actual date. A distinct planned day
// remains visible, even after execution, without inflating the registered days.
export function calendarFlags(d,date,now=today()){
 const rows=entriesOn(d,date,now),label=dayLabel(d,date),events=d.ensayos.filter(x=>x.date===date)
 return {done:rows.some(x=>x.session?.done&&x.session.date===date),ongoing:rows.some(x=>x.session&&!x.session.done&&x.session.date===date),pending:rows.some(x=>!x.actual&&(['scheduled','overdue','active'].includes(x.state)||['done','partial'].includes(x.state)&&x.session?.date!==date)),inactive:rows.some(x=>['cancelled','missed'].includes(x.state)),events:events.length,label}
}
export const dayLabel=(d,day)=>d.dayLabels.find(x=>x.date===day)
export const loadLabels=['Descanso','Recuperación','Descarga']
export function setDayLabel(d,date,label,target=''){
 if(!validDay(date)||label&&!loadLabels.includes(label)||target!==''&&(!Number.isInteger(+target)||+target<0||+target>1440))throw Error('Etiqueta o objetivo no válido.')
 const prior=dayLabel(d,date)
 if(!label&&target===''){if(prior)d.dayLabels.splice(d.dayLabels.indexOf(prior),1);return}
 const item={date,label,target:target===''?'':+target}
 if(prior)Object.assign(prior,item);else d.dayLabels.push(item)
}
// Ejercicio tal como quedó configurado al estudiarlo, sin medidas ni marcas.
export function finalExercise(b,r){
 const configured=configuredExercise(b,r)
 return r?.noteRoute?{...configured,noteRoute:r.noteRoute.map(cleanNote)}:configured
}
// Build a reusable template from what was prescribed or finally configured;
// measured seconds, ratings and other results are never used as instructions.
export function routineFromSession(s,which='original'){
 const original=which==='original'&&Array.isArray(s.prescription)
 const items=original?s.prescription:s.items.map((b,i)=>finalExercise(b,s.results[i]))
 return copyPlan({title:s.title+' · rutina',items,groups:original?s.originalGroups:s.groups,task:s.task,goal:s.goal})
}
// Un ensayo anotado ese día, previsto o ya hecho. Las actividades antiguas sin tipo eran ensayos.
export const rehearsalOn=(d,day)=>d.ensayos.some(x=>x.date===day&&(x.type||'Ensayo')==='Ensayo')
