// @ts-nocheck
'use client'
import {many,sessionCount} from './words.mjs'
import {running} from './engine.mjs'
import {nextPending,canResumeClock} from './quick-study.mjs'
import {ReviewNextWeek,WeeklyPlanner,WeekProgress} from './WeekPlanner'
import {syncMarker} from './entities/local-query.mjs'
import {sessionTimes} from './clock.mjs'
import {useState} from 'react'
import {ChevronLeft,ChevronRight,CalendarDays,Clock3,Plus,Play,Tag,ListMusic,Check} from 'lucide-react'
import {Sheet,Tabs} from './Plan'
import {planWeek} from './plan-week.mjs'
import {SessionOutline,SessionList} from './SessionOutline'
import {SessionLine,SessionScore} from './Trazo'
import {Title,widest} from './Title'
import {minutes} from './practice.mjs'
import {total,ready} from './blocks.mjs'
import {today} from './model'
import {routineSources,routineSummary} from './routines.mjs'
import {RoutinePicker} from './RoutinePicker'
import {addDays,weekDays,monthDays,stepMonth,dateText,createAgendaProjection,calendarFlags,planEntries,planLabel,occurrenceFor,occurrenceStatus,statusText,entriesOn,schedule,canSchedule,setOccurrenceState,addScheduledPlan,setDayLabel,dayLabel,loadLabels,validDay,validTime,findPlan} from './agenda.mjs'
const stateClass=s=>'stateB2 state-'+s
export function State({state}){return <span className={stateClass(state)}>{statusText[state]||state}</span>}
const DayDots=({f})=><span className="dotsB2">{(f.pending||f.ongoing)&&<i/>}{f.done&&<i className="doneDot"/>}{(f.events||f.label)&&<i className="otherDot"/>}{f.inactive&&<i className="inactiveDot"/>}</span>
const dayAria=(date,f)=>dateText(date)+(f.pending?', estudio planificado':'')+(f.ongoing?', estudio en curso':'')+(f.done?', estudio registrado':'')+(f.inactive?', cancelada o no realizada':'')+((f.events||f.label)?', cita o etiqueta':'')
export function WeekStrip({d,day,setDay,agenda=createAgendaProjection(d)}){
 return <section className="calendarB2 weekB2">
 <div className="row calendarHeadB2"><div><h2>{dateText(day,{weekday:'long',day:'numeric'})}</h2><small>{day===today()?'Hoy':<>{dateText(day,{month:'long'})}{day.slice(0,4)!==today().slice(0,4)&&<i> de {day.slice(0,4)}</i>}</>}</small></div><div className="calendarActionsB2">{day!==today()&&<button className="flat" onClick={()=>setDay(today())}>Hoy</button>}<button aria-label="Semana anterior" onClick={()=>setDay(addDays(day,-7))}><ChevronLeft size={18}/></button><button aria-label="Semana siguiente" onClick={()=>setDay(addDays(day,7))}><ChevronRight size={18}/></button></div></div>
 <div className="weekDaysB2">{weekDays(day).map(date=>{const x=agenda.flags(date);return <button key={date} className={date===day?'chosen':date===today()?'todayB2':''} aria-label={dayAria(date,x)} aria-pressed={date===day} onClick={()=>setDay(date)}><small>{dateText(date,{weekday:'short'}).replace('.','')}</small><b>{Number(date.slice(8))}</b><DayDots f={x}/></button>})}</div>
 </section>
}
export function MonthGrid({day,setDay,flags,pick=setDay}){
 const days=monthDays(day),month=day.slice(0,7)
 return <section className="calendarB2"><div className="row calendarHeadB2"><h2>{dateText(day,{month:'long',year:'numeric'})}</h2><div className="calendarActionsB2"><button aria-label="Mes anterior" onClick={()=>setDay(stepMonth(day,-1))}><ChevronLeft size={18}/></button><button className="flat" onClick={()=>pick(today())}>Hoy</button><button aria-label="Mes siguiente" onClick={()=>setDay(stepMonth(day,1))}><ChevronRight size={18}/></button></div></div>
 <div className="monthGridB2">{['L','M','X','J','V','S','D'].map((x,i)=><small key={i}>{x}</small>)}{days.map(date=>{const f=flags(date);return <button key={date} className={(date===day?'chosen ':date===today()?'todayB2 ':'')+(date.slice(0,7)!==month?'outsideB2':'')} aria-label={dayAria(date,f)} aria-pressed={date===day} onClick={()=>pick(date)}><b>{Number(date.slice(8))}</b><DayDots f={f}/></button>})}</div>
 <div className="calendarLegendB2"><span><i/> Planificado / en curso</span><span><i className="doneDot"/> Registrado</span><span><i className="otherDot"/> Cita o etiqueta</span><span><i className="inactiveDot"/> Cancelada / no realizada</span></div></section>
}
export function ScheduleSheet({d,p,initialDay,close,update,after}){
 const o=occurrenceFor(d,p.id),[day,Y]=useState(o?.date||initialDay||today()),[time,T]=useState(o?.time||'')
 const save=()=>{try{schedule(d,p.id,day,time);update();after?.(day);close()}catch(e){alert(e.message)}}
 return <Sheet title={o?'Reprogramar sesión':'Programar sesión'} close={close}><h3><Title text={p.title}/></h3>
 <div className="grid"><label>Fecha<input aria-label="Fecha programada" type="date" value={day} onChange={e=>Y(e.target.value)}/></label><label>Hora (opcional)<input aria-label="Hora programada" type="time" value={time} onChange={e=>T(e.target.value)}/></label></div>
 <button className="wide dark" disabled={!validDay(day)||!validTime(time)} onClick={save}>{o?'Guardar nueva fecha':'Programar'}</button>
 {o&&<><div className="dividerB2"/>{o.state==='scheduled'?<div className="grid"><button onClick={()=>{if(confirm('¿Cancelar esta sesión? Se conserva en la agenda.')){setOccurrenceState(d,o.id,'cancelled');update();close()}}}>Cancelar sesión</button><button disabled={o.date>today()} onClick={()=>{setOccurrenceState(d,o.id,'missed');update();close()}}>No realizada</button></div>:<button className="wide" onClick={()=>{setOccurrenceState(d,o.id,'scheduled');update();close()}}>Reactivar en su fecha</button>}
 {!!o.changes.length&&<details><summary>Historial de programación</summary>{o.changes.slice().reverse().map((h,i)=><p key={i}>{dateText(h.date)}{h.time?' · '+h.time:''} · {statusText[h.state]} · {h.action}</p>)}</details>}</>}
 </Sheet>
}
export function NewSessionSheet({d,fields,initialDay,initialCycle=null,initialSource='',close,update,onCreated}){
 const routines=routineSources(d),initial=routines.find(x=>x.key===initialSource)
 const [mode,M]=useState(initial?'routine':'blank'),[source,A]=useState(initial?.key||''),[title,T]=useState(initial?.p.title||'Nueva sesión'),[cycle,C]=useState(initialCycle||''),[day,Y]=useState(initialDay||''),[time,H]=useState(''),[picking,PICK]=useState(!initial)
 const entries=planEntries(d),existing=entries.filter(({p})=>canSchedule(d,p.id)&&!occurrenceFor(d,p.id))
 const selected=(mode==='existing'?existing:mode==='copy'?entries:[]).find(x=>x.p.id===source)?.p||(mode==='routine'?routines.find(x=>x.key===source)?.p:null)
 const selectSource=(value,created)=>{A(value);const p=created||(mode==='routine'?routines.find(x=>x.key===value)?.p:entries.find(x=>x.p.id===value)?.p);if(p)T(p.title);PICK(false)}
 function setMode(value){M(value);A('');T('Nueva sesión');PICK(true);if(value==='existing'&&!day)Y(today())}
 function create(){
  try{
   let e
   if(mode==='existing'){schedule(d,selected.id,day,time);e=findPlan(d,selected.id)}
   else e=addScheduledPlan(d,selected||undefined,cycle||null,title.trim(),day||null,time)
   update();onCreated(e,day,mode==='existing');close()
  }catch(e){alert(e.message)}
 }
 return <Sheet title={initialDay?'Planificar sesión':'Nueva sesión'} close={close}>
 <div className="sessionOrigins75" role="group" aria-label="Origen de la sesión">
 {[[ 'blank','Desde cero'],['routine','Desde rutina o tanda'],['copy','Duplicar sesión'],['existing','Programar existente']].map(([value,label])=><button key={value} aria-pressed={mode===value} className={mode===value?'soft':''} onClick={()=>setMode(value)}>{label}</button>)}
 </div>
 {mode==='routine'&&(picking||!selected?<RoutinePicker d={d} fields={fields} update={update} day={day} selected={source} onSelect={selectSource}/>:<div className="routineSelected75"><div><b>{selected.title}</b><span>{routineSummary(selected)}</span></div><button className="flat" onClick={()=>PICK(true)}>Cambiar</button></div>)}
 {(mode==='existing'||mode==='copy')&&<label>Sesión<select value={source} onChange={e=>selectSource(e.target.value)}><option value="">Elegir</option>{(mode==='existing'?existing:entries).map(({p,c})=><option key={p.id} value={p.id}>{planLabel(d,p,c)} · {p.title}</option>)}</select>{mode==='existing'&&!existing.length&&<p className="note">No hay sesiones pendientes de fecha.</p>}</label>}
 {!(mode==='routine'&&(picking||!selected))&&<>
 {mode!=='existing'&&<label>Nombre<input value={title} onChange={e=>T(e.target.value)}/></label>}
 <div className="grid"><label>Fecha{mode!=='existing'?' (opcional)':''}<input aria-label="Fecha programada" type="date" value={day} onChange={e=>Y(e.target.value)}/></label><label>Hora (opcional)<input aria-label="Hora programada" type="time" value={time} disabled={!day} onChange={e=>H(e.target.value)}/></label></div>
 {mode!=='existing'&&<details><summary>Microciclo · {d.cycles.find(c=>c.id===cycle)?.title||'Sin ciclo'}</summary><label>Microciclo (opcional)<select value={cycle} onChange={e=>C(e.target.value)}><option value="">Sin ciclo</option>{d.cycles.map((c,i)=><option key={c.id} value={c.id}>MC {i+1} · {c.title}</option>)}</select></label></details>}
 <button className="wide dark" disabled={mode==='existing'&&(!selected||!validDay(day))||mode!=='blank'&&!selected||mode!=='existing'&&!title.trim()||!!day&&!validDay(day)||!!day&&!validTime(time)} onClick={create}>{mode==='existing'?'Programar sesión':day?'Crear y programar':'Crear sesión'}</button>
 </>}
 </Sheet>
}
function DayLabelSheet({d,day,update,close}){
 const v=dayLabel(d,day),[label,L]=useState(v?.label||''),[target,T]=useState(v?.target??'')
 return <Sheet title={dateText(day)} close={close}><label>Tipo de día<select value={label} onChange={e=>L(e.target.value)}><option value="">Sin etiqueta</option>{loadLabels.map(x=><option key={x}>{x}</option>)}</select></label><label>Objetivo de estudio (min, opcional)<input type="number" min="0" max="1440" value={target} onChange={e=>T(e.target.value)}/></label><button className="dark wide" disabled={target!==''&&(!Number.isInteger(+target)||+target<0||+target>1440)} onClick={()=>{setDayLabel(d,day,label,target);update();close()}}>Guardar</button></Sheet>
}
export function Appointment({resumeNow,update,planDay,startNow,d,entry,openPlan,start,history,scheduleEdit,hero=false,brief=false,compact=false,syncMarks=null}){
 const {p,c,o,state,session,actual}=entry,open=['scheduled','overdue'].includes(state),closed=['done','partial'].includes(state)
 const marks=[syncMarker(syncMarks,'session',session?.sessionId),syncMarker(syncMarks,'occurrence',o?.id)]
 const mark=marks.includes('Por revisar')?'Por revisar':marks.find(Boolean)
 const measured=session?sessionTimes(session).total/60:0
 const hasMeasured=session?sessionTimes(session).measured:false
 const body=session||p,pid=session?.pid||p.id,source=findPlan(d,pid),readyToPlay=state==='active'||!closed&&ready(p)
 const directStart=state==='scheduled'&&o?.date===today()&&readyToPlay&&startNow
 const resume=state==='active'&&resumeNow&&canResumeClock(session)
 const clockText=actual?'Registro':o?.time,plain=state==='scheduled',cycle=source?planLabel(d,source.p,source.c):session?.cid?'Ciclo archivado':''
 const context=[cycle!=='Sin ciclo'&&cycle,o&&session&&session.date!==o.date&&(actual?'Programada '+dateText(o.date,{day:'numeric',month:'short'}):(session.done?'Realizada ':'Iniciada ')+dateText(session.date,{day:'numeric',month:'short'}))].filter(Boolean).join(' · ')
 if(hero){
  // Portada: qué toca hoy, su dibujo y una sola acción grande. Lo ya estudiado es la misma portada, impresa.
  const live=state==='active',rest=!!(live&&session.timer?.pos%2),at=live&&!rest?session.focus||0:-1,past=closed&&!!session
  const main=directStart?['Empezar ahora',()=>startNow(pid)]
   :resume?[rest?'Reanudar descanso':'Reanudar reloj',()=>resumeNow(session.sessionId)]
   :live?[session.results.every(r=>r.done)?'Revisar cierre':'Continuar estudio',()=>start(pid)]
   :open&&(readyToPlay||!source)?['Preparar estudio',()=>start(pid),!readyToPlay]
   :!closed&&source&&!readyToPlay?['Completar sesión',()=>openPlan(pid)]:null
  const second=directStart?['Preparar',()=>start(pid)]:resume?['Abrir en pausa',()=>start(pid)]:past&&['Ver registro',()=>history(session)]
  const look=!past&&source&&readyToPlay&&<button className="flat" onClick={()=>openPlan(pid)}>Ver sesión</button>
  return <section className="appointmentB2 heroAppointmentB2"><div className="field cover"><i className="fieldBg" data-glide="field"/>
  {(clockText||!plain&&!live||mark)&&<div className="appointmentTopB2">{clockText&&<span className="appointmentTimeB2"><Clock3 size={15}/>{clockText}</span>}{!plain&&!live&&<State state={state}/>}{mark&&<small className="syncMark42">{mark}</small>}</div>}
  <h2 style={{'--long':widest(session?.title||p.title)}}><Title text={session?.title||p.title}/></h2>{context&&<small className="coverContext">{context}</small>}
  {past?<p className="appointmentMetaB2"><b>{session.results.filter(r=>r.done).length} de {many(session.items.length,'ejercicio')}</b><span>{hasMeasured?Math.round(measured*10)/10+' min registrados':'Sin tiempo registrado'}</span></p>
   :live?<div className="appointmentMetaB2"><b>{rest?'Descanso entre tandas':session.timer?.at?'En curso':'En pausa'}</b><span>Ejercicio {1+(session.focus||0)} de {session.items.length}</span></div>
   :<div className="appointmentMetaB2"><b>{total(body)} min previstos</b><span className="count205">{body.groups.length>1&&many(body.groups.length,'tanda')+' · '}{many(body.items.length,'ejercicio')}</span></div>}
  {!!body.items.length&&<SessionScore write={!brief&&!session} high={(body.groups?.length||0)>3?32:42} body={body} at={at} part={at<0?0:(session.results[at]?.elapsed||0)/60/(+body.items[at]?.min||1)} resting={rest?(session.timer.pos-1)/2:-1}/>}
  {(main||second)&&<div className="coverGo">{main&&<button className="go" disabled={!!main[2]} onClick={main[1]}><span className="disc" data-glide="dot">{main[0]==='Completar sesión'?<ChevronRight/>:<Play fill="currentColor"/>}</span><span>{main[0]}</span></button>}{second&&<button className="also205" onClick={second[1]}>{second[0]}</button>}</div>}</div>
  {!closed&&brief&&!!body.items.length?<div className="plain202 coverList205"><details><summary><ListMusic size={18}/>Qué vas a tocar<small>{many(body.items.length,'ejercicio')}</small></summary><SessionList body={body}/>{look}</details></div>:!closed&&!!body.items.length?<><div className="row todayHead205"><h3 className="todayTitle202">{session?'Toda la sesión':'Qué vas a tocar'}</h3>{look}</div><SessionList body={body}/></>:look}
  {o&&!session&&scheduleEdit&&<button className="flat" onClick={()=>scheduleEdit(p)} aria-label={'Reprogramar '+p.title}><CalendarDays size={18}/>Cambiar fecha</button>}
  {closed&&<ReviewNextWeek d={d} session={session} update={update} planDay={planDay}/>}
  </section>
 }
 return <section className="appointmentB2">{(clockText||!plain)&&<div className="row appointmentTopB2">{clockText&&<span className="appointmentTimeB2"><Clock3 size={15}/>{clockText}</span>}{!plain&&<State state={state}/>}</div>}{mark&&<small className="syncMark42">{mark}</small>}
 <h2><Title text={session?.title||p.title}/></h2>{context&&<small>{context}</small>}
 {closed&&session?<p className="appointmentMetaB2">{session.results.filter(r=>r.done).length}/{many(session.items.length,'ejercicio')}<span className="time205"> · {hasMeasured?Math.round(measured*10)/10+' min registrados':'Sin tiempo registrado'}</span></p>:<div className="appointmentMetaB2"><b>{total(body)} min previstos</b><span>{many(body.groups.length,'tanda')} · {many(body.items.length,'ejercicio')}</span></div>}
 {directStart?<div className="direct717">
 <button className="dark wide" onClick={()=>startNow(pid)}><Play size={17}/>Empezar ahora</button>
 <button className="soft" onClick={()=>start(pid)}>Preparar</button>
 {source&&<button className="flat" onClick={()=>openPlan(pid)}>Ver sesión</button>}</div>:null}
 {resume&&<div className="resume725">
 <button className="dark" onClick={()=>resumeNow(session.sessionId)}><Play size={17}/>{session.timer.pos%2?'Reanudar descanso':'Reanudar reloj'}</button>
 <button onClick={()=>start(pid)}>Abrir en pausa</button></div>}
 {!closed&&!!body.items.length&&<SessionOutline body={body}/>}
 <div className="appointmentActionsB2">{((open&&!directStart&&(readyToPlay||!source))||(!resume&&state==='active'))&&<button className="dark" disabled={!readyToPlay} onClick={()=>start(pid)}><Play size={16}/>{state==='active'?'Continuar estudio':'Preparar estudio'}</button>}
 {closed&&session?<button className="soft" onClick={()=>history(session)}>Ver registro<ChevronRight size={16}/></button>:source&&!directStart&&<button className={readyToPlay?undefined:'dark'} onClick={()=>openPlan(pid)}>{readyToPlay?'Ver sesión':'Completar sesión'}<ChevronRight size={16}/></button>}</div>
 {o&&!session&&scheduleEdit&&<div className="appointmentActionsB2"><button className="flat" onClick={()=>scheduleEdit(p)} aria-label={'Reprogramar '+p.title}><CalendarDays size={18}/>Cambiar fecha</button></div>}
 </section>
}
export function ActivityList({d,day,manage,agenda=null,syncMarks=null}){
 const items=agenda?agenda.events(day):d.ensayos.filter(x=>x.date===day)
 if(!items.length)return null
 return <section className="dayActivitiesB2"><div className="row"><h3>Otras actividades</h3><button className="flat" onClick={()=>manage(day)}>Ver agenda<ChevronRight size={16}/></button></div>{items.map((x,i)=><div key={x.id||i} className="activityRowB2"><CalendarDays size={17}/><div><b>{x.title||x.type}</b><small>{x.type} · {x.future?'Prevista':'Registrada'}{syncMarker(syncMarks,'activity',x.id)?' · '+syncMarker(syncMarks,'activity',x.id):''}</small></div></div>)}</section>
}
export function DayTag({d,day,agenda=null,syncMarks=null}){
 const x=agenda?agenda.label(day):dayLabel(d,day)
 return x?<span className="dayTagB2">{[x.label,x.target!==''?'Objetivo '+x.target+' min':'',syncMarker(syncMarks,'day',x.date)].filter(Boolean).join(' · ')}</span>:null
}
export function NextToday({d,record,startNow,start,openPlan}){
 const day=today()
 if(!record?.done||record.date!==day||running(d))return null
 const next=nextPending(entriesOn(d,day),day)
 if(!next)return null
 const {p,time}=next
 return <aside className="next745">
 <small>Siguiente sesión de hoy{time?' · '+time:''}</small>
 <strong>{p.title}</strong>
 {ready(p)?<><span>{total(p)} min previstos</span>
 <div>{startNow&&<button className="dark" onClick={()=>startNow(p.id)}><Play size={16}/>Empezar ahora</button>}
 <button onClick={()=>start(p.id)}>Preparar</button></div></>:<button onClick={()=>openPlan(p.id)}>Completar sesión</button>}
 </aside>
}
const round=n=>Math.round(n*10)/10
const weekTitle=(a,b)=>dateText(a,a.slice(0,7)===b.slice(0,7)?{day:'numeric'}:{day:'numeric',month:'short'})+' – '+dateText(b,{day:'numeric',month:'short',year:'numeric'})
function sessionText(x){
 const minutes=x.moved?'realizada el '+dateText(x.moved,{day:'numeric',month:'short'}):x.recorded!==null?round(x.recorded)+' min registrados':['done','partial'].includes(x.state)?'sin tiempo registrado':x.planned?x.planned+' min previstos':''
 return [x.time,statusText[x.state]||x.state,minutes].filter(Boolean).join(' · ')
}
// En el iPhone, un día pasado cabe en una línea: hecha y cuánto, o lo que quedó por hacer. El día elegido lo dice entero.
function briefText(x){
 if(x.moved)return sessionText({...x,time:'',state:'done'}).replace(/^.* · /,'')
 if(x.state==='done'&&x.recorded!==null)return <><Check size={15}/>{round(x.recorded)+' min'}</>
 return x.state==='overdue'?'Por revisar':statusText[x.state]||x.state
}
function dayNotes(x){
 return [x.label,x.events?many(x.events,'cita o actividad','citas o actividades'):'',x.available>0?x.available+' min disponibles':x.available===0&&!x.rows.length?'Día libre':''].filter(Boolean).join(' · ')
}
// El día elegido se abre justo debajo de su fila. Al cambiar de día, la fila tocada no se mueve de debajo del dedo.
function stay(row,change){
 const top=row?.getBoundingClientRect?.().top
 change()
 if(top!=null)requestAnimationFrame(()=>{scrollBy(0,row.getBoundingClientRect().top-top);reveal()})
}
// Si lo que acaba de salir queda por debajo de la pantalla, sube lo justo para verlo, sin perder de vista su principio.
export function bring(e,from=e?.getBoundingClientRect().top){
 if(!e)return
 const low=innerHeight-(parseFloat(getComputedStyle(e).scrollMarginBottom)||0),by=Math.min(e.getBoundingClientRect().bottom-low,from-12)
 if(by>1)scrollBy({top:by,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})
}
// En Plan, lo primero que no se puede perder de vista es el día tocado.
export function reveal(){
 const row=document.querySelector('.weekDay192.chosen,.monthGridB2 .chosen'),pane=document.querySelector('.dayPaneB2')
 if(row&&pane&&pane.getBoundingClientRect().top>row.getBoundingClientRect().top)bring(pane,row.getBoundingClientRect().top)
}
export function WeekPlan({d,day,setDay,agenda,children=null}){
 const w=planWeek(d,day,agenda)
 return <section className="calendarB2 weekPlan192"><div className="row calendarHeadB2"><div><h2>{weekTitle(w.start,w.end)}</h2>{w.end>=today()&&<small>{w.ahead?w.ahead+' min por estudiar':'Nada por estudiar'}</small>}</div><div className="calendarActionsB2"><button aria-label="Semana anterior" onClick={()=>setDay(addDays(day,-7))}><ChevronLeft size={18}/></button><button className="flat" onClick={()=>{setDay(today());globalThis.requestAnimationFrame?.(reveal)}}>Hoy</button><button aria-label="Semana siguiente" onClick={()=>setDay(addDays(day,7))}><ChevronRight size={18}/></button></div></div>
 {w.days.map(x=>{const notes=dayNotes(x),past=x.date<today(),rest=x.date===day&&x.label?dayNotes({...x,label:''}):'';return [<button key={x.date} className={'weekDay192'+(past?' past205':'')+(x.date===day?' chosen':x.date===today()?' todayB2':'')} aria-label={dateText(x.date)+(x.date===today()?', hoy':'')+': '+[...x.rows.map(r=>r.title+', '+sessionText(r)),x.rows.length?'':'sin sesiones',notes].filter(Boolean).join('; ')} aria-pressed={x.date===day} onClick={e=>stay(e?.currentTarget,()=>setDay(x.date))}>
 <span className="weekDate192"><small>{dateText(x.date,{weekday:'short'}).replace('.','')}</small><b>{Number(x.date.slice(8))}</b></span>
 <span className="weekBody192">{x.date===day&&x.rows.length>1&&<b className="many205">{sessionCount(x.rows.length)}</b>}{x.rows.map(r=><span key={r.key}><b><Title text={r.title}/></b><small>{sessionText(r)}</small>{past&&<small className="brief205">{briefText(r)}</small>}</span>)}{!x.rows.length&&!notes&&<small>Sin sesiones</small>}{notes&&<small className={x.label?'tagged205':undefined}>{notes}</small>}{rest&&<small className="brief205">{rest}</small>}</span></button>,x.date===day&&children]})}
 </section>
}
// Lo que queda por tocar lleva la funda oscura de la portada; lo ya tocado, papel.
export const toPlay=['scheduled','overdue','active']
// Semana al abrir Aire. Si se elige Mes, se conserva al ir a una sesión y volver; no se guarda en el diario.
let calendarView=0
export function PlanningCalendar({d,startNow,resumeNow,day,setDay:move,openPlan,start,history,update,create,manage,syncMarks=null}){
 const [scheduleEdit,S]=useState(null),[tag,T]=useState(false),[weekOpen,WO]=useState(false),[view,V]=useState(calendarView),[swap,W]=useState(false)
 // Al pasar de Semana a Mes solo cambia el calendario; el día elegido sigue puesto.
 const setDay=x=>{if(x!==day)W(false);move(x)}
 const direct=day===today()&&!running(d)?startNow:null
 const agenda=createAgendaProjection(d),entries=agenda.entries(day),unassigned=agenda.unassigned()
 const pending=agenda.pending()
 // Con una sola sesión, en el iPhone su título ya está en la fila del día.
 const pane=<div key={'day'+day} className={'dayPaneB2'+(entries.length===1?' one205':'')+(entries.some(e=>toPlay.includes(e.state))?' sleeve205':'')}><div className="row dayTitleB2"><div><h2>{day===today()?'Hoy':dateText(day)}</h2><DayTag d={d} day={day} agenda={agenda} syncMarks={syncMarks}/></div></div>
 {!entries.length&&<section className="emptyDayB2"><h3>Sin sesiones planificadas</h3>{day>=today()&&<button className="dark" onClick={()=>create(day,null)}><Plus size={18}/>Planificar sesión</button>}</section>}
 {entries.map(e=>{const body=e.session||e.p;return <div key={e.key} className="daySession205">{!!body.items.length&&<SessionLine body={body} at={e.state==='active'?body.focus||0:-1}/>}<Appointment d={d} entry={e} startNow={direct} resumeNow={resumeNow} syncMarks={syncMarks} {...{openPlan,start,history,scheduleEdit:S}} compact/></div>})}
 <ActivityList d={d} day={day} manage={manage} agenda={agenda} syncMarks={syncMarks}/>
 <button className="flat dayTag205" aria-label="Etiqueta y objetivo del día" onClick={()=>T(true)}><Tag size={18}/>Etiqueta del día</button></div>
 return <><div className="planBar202"><Tabs values={['Semana','Mes']} index={view} set={i=>{calendarView=i;V(i);W(true)}}/><button className="soft" aria-label="Nueva sesión" onClick={()=>create(day,null)}><Plus size={18}/>Sesión</button><div><WeeklyPlanner d={d} day={day} setDay={setDay} update={update} externalOpen={weekOpen} closeExternal={()=>WO(false)} disabled={d.sessions.some(s=>!s.done)}/></div></div>{d.sessions.some(s=>!s.done)&&<p className="note">Termina el estudio abierto para planificar la semana.</p>}<div className={'scheduleGridB2'+(view===0?' week205':'')+(swap?' swap205':'')}>
 {view===0?<WeekPlan d={d} day={day} setDay={setDay} agenda={agenda}>{pane}</WeekPlan>:<><div><MonthGrid day={day} setDay={setDay} pick={date=>{setDay(date);globalThis.requestAnimationFrame?.(reveal)}} flags={date=>agenda.flags(date)}/></div>{pane}</>}
 <div className="planMore202 plain202"><WeekProgress d={d} day={day} next={date=>{setDay(date);if(!d.sessions.some(s=>!s.done))WO(true)}}/>
 {!!pending.length&&<details className="calendarPendingB2"><summary>{sessionCount(pending.length)} por revisar</summary>{pending.map(o=>{const e=agenda.findPlan(o.pid);return e&&<div key={o.id} className="agendaExerciseB2"><div><b>{e.p.title}</b><small>{dateText(o.date)}</small></div><button onClick={()=>S(e.p)}>Revisar</button></div>})}</details>}
 <details className="calendarPendingB2"><summary>Sesiones sin fecha · {unassigned.length}</summary>{unassigned.map(({p,c})=><div key={p.id} className="agendaExerciseB2"><button className="flat" onClick={()=>openPlan(p.id)}><div><b>{p.title}</b><small>{planLabel(d,p,c)} · {minutes(p)} min</small></div></button><button onClick={()=>S(p)} aria-label={'Programar '+p.title}><CalendarDays size={17}/></button></div>)}</details></div>
 {scheduleEdit&&<ScheduleSheet d={d} p={scheduleEdit} initialDay={day} close={()=>S(null)} update={update} after={setDay}/>}
 {tag&&<DayLabelSheet d={d} day={day} close={()=>T(false)} update={update}/>}
 </div></>
}
