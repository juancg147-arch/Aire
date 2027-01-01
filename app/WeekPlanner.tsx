// @ts-nocheck
'use client'
import {WeekReplacement} from './WeekReplacement'
import {canSearch,replacementMenu,acceptReplacement,checkReplacements,exerciseSelection} from './week-replacement.mjs'
import {WeeklyDemand} from './Demand'
import {weekOverview,repeatBudget} from './week-overview.mjs'
import {weekBasis,checkBasis} from './week-basis.mjs'
import {weeklySummary} from './weekly-summary.mjs'
import {recentExercises} from './weekly-revisit.mjs'
import {personalReview} from './personal-review.mjs'
import {PersonalReview} from './PersonalReview'
import {WeeklySummary} from './WeeklySummary'
import {Title} from './Title'
import {QualityEvidence} from './QualityEvidence'
import {PersonalGoal} from './PersonalGoal'
import {LoadTrend} from './LoadTrend'
import {useState,useMemo,useRef} from 'react'
import {WeekSeries} from './WeekSeries'
import {seriesSetup,seriesDraft,weekLine} from './week-series.mjs'
import {WeekTransfer} from './WeekTransfer'
import {transferBalance,hasTransfer,transferOptions,undoTransfer} from './week-transfer.mjs'
import {WeekAdapt} from './WeekAdapt'
import {adaptWeek,undoAdaptation,undoQuestion} from './week-adapt.mjs'
import {personalOption} from './personal-rhythm.mjs'
import {WeekRhythm} from './WeekRhythm'
import {rhythmOptions} from './week-rhythm.mjs'
import {exchangeWeek} from './week.mjs'
import {WeekDistribution} from './WeekDistribution'
import {WeekBalance} from './WeekBalance'
import {weeklyBalance,balancePatch} from './week-balance.mjs'
import {TechniqueEditor,TechniqueReview} from './WeeklyTechnique'
import {recipe,technicalLabel,validTechnical} from './week-technical.mjs'
import {Flag,CalendarRange,ChevronRight,ChevronLeft,Check,Undo2} from 'lucide-react'
import {Sheet} from './Plan'
import {TechIcon} from './TechIcon'
import {SessionLine} from './Trazo'
import {addDays,weekDays,dateText} from './agenda.mjs'
import {today} from './model.js'
import {names,weekOptions,weekEvidence,weekSettings,proposeWeek,selectedWeek,applyWeek,storeWeek} from './week.mjs'
import {adviceFor,recentPractice} from './week-advice.mjs'
import {reviewWeek,carryReview,fitReview} from './week-review.mjs'
import {metric} from './engine.mjs'
import {isLong} from './identity.mjs'
import {validWeek} from './week-config.mjs'
const n=x=>Number(x.toFixed(1)).toLocaleString('es-ES')
const dayText=d=>dateText(d,{weekday:'short',day:'numeric'})
const short=d=>dateText(d,{day:'numeric',month:'short'})
const weekText=start=>short(start)+' – '+short(addDays(start,6))
const name=b=>[b.method,b.name,b.variant,b.ref].filter(Boolean).join(' · ')
const number=(value,max,onChange,label,min=0)=><input type="number" aria-label={label} min={min} max={max} inputMode="numeric" step="1" value={value} onChange={e=>onChange(e.target.value===''?'':Number(e.target.value))}/>
function FatigueHint({fatigue:f}){
 if(!f)return null
 return <p className={f.alert?'w72warn':'note'}>Última fatiga final · {short(f.date)} · {f.value}/10{f.alert&&<>. Has alcanzado tu aviso de {f.limit}/10. Máximo desde el {short(f.from)} · {f.peak.value}/10 ({short(f.peak.date)}). Revisa la carga antes de subir minutos, tempo o repeticiones.</>}</p>
}
function CompareWeeks({context,w}){
 const rows=context.rows
 const haveData=rows.some(r=>r.seconds>0||r.priorTarget!==null||r.missing)
 if(!haveData)return null
 const total=xs=>xs.reduce((a,b)=>a+b,0)
 const prior=rows.map(x=>x.priorTarget)
 const full=w.targets.every(Number.isInteger)
 const delta=full&&prior[0]!=null?total(w.targets)-total(prior):null
 return <details className="w72compare"><summary>Comparar con la semana anterior</summary>
 <p className="note">{weekText(context.previous)} · {context.previousClosed?'Semana cerrada':'Semana aún sin cerrar'}</p>
 <div className="w72line"><span>Técnica</span><span>Objetivo anterior</span><span>Registro anterior</span><span>Objetivo actual</span></div>
 {rows.map((r,c)=>(r.priorTarget>0||r.seconds>0||r.missing>0||w.targets[c]>0)&&<div className="w72line" key={c}><b>{names[c]}</b><span>{r.priorTarget??'—'}</span><span>{r.seconds?n(r.seconds/60):'—'}{r.missing>0?'*':''}</span><b>{w.targets[c]===''?'—':w.targets[c]}</b></div>)}
 <div className="w72line"><b>Total</b><span>{prior[0]==null?'—':total(prior)}</span><span>{rows.some(r=>r.seconds)?n(total(rows.map(r=>r.seconds))/60):'—'}</span><b>{full?total(w.targets):'—'}</b></div>
 <p className="note">Minutos de ejercicio. El guion indica que no hay datos.{rows.some(r=>r.missing>0)&&' * Faltan tiempos de ejecución.'}</p>
 {delta!=null&&<p className="note">{delta===0?'Mismo objetivo total.':Math.abs(delta)+' min '+(delta>0?'más':'menos')+' que el objetivo anterior.'}</p>}
 </details>
}
// Cifras de un campo: el número manda y la unidad acompaña.
function figures(rows){
 return <div className="w71summary">{rows.map(([value,unit,label])=><div key={label}><strong>{value}{unit&&<small> {unit}</small>}</strong><span>{label}</span></div>)}</div>
}
// Los días seguidos sin sesión y por el mismo motivo ocupan una sola fila.
function slotRows(slots,reason){
 const rows=[]
 for(const s of slots){
  const why=s.plan?null:reason(s),last=rows.at(-1)
  if(why&&last?.why===why)last.to=s
  else rows.push({s,why,to:null})
 }
 return rows
}
const sourceLabel=x=>x?.source==='user'?'Referencia verificada por ti':x?.source==='pending'?'Referencia pendiente de verificar':'Ejercicio propio'
function facts(x){
 if(!x)return 'Elige un ejercicio disponible.'
 return [x.favorite&&'Ejercicio favorito',x.method&&'Método favorito',x.last&&('Último registro · '+short(x.last.date)+(x.last.rating!=null?' · '+x.last.rating+'/5':'')),sourceLabel(x)].filter(Boolean).join(' · ')
}
function Choice({xs,c,w,advice,change,edit,openReplacement,canReplace}){
 const entry=xs.find(e=>e.id===w.exercises[c])
 const linked=canSearch(xs,entry)
 const a=advice.options[c],selected=a.byId.get(w.exercises[c])
 const suggested=xs.find(e=>e.id===a.best?.id),base=xs.find(e=>e.id===selected?.id)?.b
 const tempoEditable=base&&!isLong(base)&&metric(base)
 return <details className="choice716">
 <summary><TechIcon c={c}/><span><b>{names[c]}</b><small>{base?<Title>{name(base)}</Title>:'Elige un ejercicio'}</small></span><span>{w.targets[c]} min{tempoEditable&&!!(w.tempi?.[c]??base.bpm)&&<small>{w.tempi?.[c]??base.bpm} BPM</small>}</span></summary>
 <div className="w72choice">
 <label>Ejercicio<select aria-label={'Ejercicio de '+names[c]} value={selected?.id||''} onChange={e=>change('exercises',c,e.target.value)}>
 {!selected&&<option value="">Elige un ejercicio</option>}
 {xs.map(e=><option key={e.id} value={e.id}>{e.pref.favorite?'★ ':''}{name(e.b)}</option>)}</select></label>
 <p className="note">{facts(selected)}</p>
 <WeeklyDemand {...{xs,c,w}}/>
 {linked&&w.start>=weekDays(today())[0]&&<button className="wide soft" disabled={!canReplace} onClick={()=>openReplacement(c)}>Buscar alternativa<ChevronRight size={17}/></button>}
 {tempoEditable&&<div className="w73tempo"><label>Tempo de esta semana (bpm)<input type="number" min={1} max={1000} step={1} inputMode="numeric" placeholder={base.bpm||'Sin fijar'} aria-label={'Tempo semanal '+names[c]} value={w.tempi?.[c]??''} onChange={e=>change('tempi',c,e.target.value===''?null:Number(e.target.value))}/></label>
 {w.tempi?.[c]!=null&&<button className="flat" onClick={()=>change('tempi',c,null)}>Usar tempo de Biblioteca</button>}</div>}
 <TechniqueEditor {...{base,w,c,edit}}/>
 {!linked&&suggested&&suggested.id!==selected?.id&&<div className="w72suggest">
 <b>Alternativa · {name(suggested.b)}</b><p className="note">{facts(a.best)}</p>
 <button className="soft" onClick={()=>change('exercises',c,suggested.id)}>Usar en {names[c].toLowerCase()}</button>
 </div>}</div></details>
}
function ReviewPanel({review:r,w,choices,onCarry,onTempo,onResetTempo,edit}){
 if(!r.available)return null
 const total=r.targets?.reduce((a,b)=>a+b,0)
 return <section className="w73review">
 <h3>Revisión de la semana anterior</h3>
 <p className="note">{weekText(r.previous)} · {r.closed?'Cerrada':'Provisional'}</p>
 <div className="w73stats"><div><strong>{n(r.work/60)} min</strong><small>Ejercicio registrado</small></div><div><strong>{total??'—'}{total!=null?' min':''}</strong><small>Objetivo anterior</small></div><div><strong>{r.days}</strong><small>Días con tiempo</small></div></div>
 <p className="note">{r.done} sesiones completas · {r.partial} parciales{r.missing>0?' · Faltan tiempos de '+r.missing+' ejercicios':''}</p>
 {r.fatigue>0&&<p className="w72warn">{r.fatigue} registros alcanzaron tu aviso de fatiga ({r.limit}/10). Revisa la disponibilidad y los descansos.</p>}
 {r.prior&&<button className="wide soft" onClick={onCarry}>Mantener objetivos y ejercicios anteriores</button>}
 {!r.closed&&<p className="note">Las propuestas de progresión estarán disponibles cuando termine la semana y se cierren sus sesiones.</p>}
 <TechniqueReview {...{r,w,edit,choices}}/>
 {r.closed&&r.tempi.some(Boolean)&&<details><summary>Revisar el tempo de los ejercicios</summary>
 {r.tempi.filter(Boolean).map(t=>{
  const e=choices[t.c].find(x=>x.id===t.id)
  return <div key={t.c} className="w72choice"><b>{names[t.c]} · {e?.b.name}</b>
   <div className="w73change"><strong>{t.from} bpm</strong>{t.to!==t.from&&<><ChevronRight size={17}/><strong>{t.to} bpm</strong></>}</div>
   <p className="note">{t.reason}</p><QualityEvidence quality={t.quality}/>
   <p className="note">{t.days.map(short).join(' · ')}</p>
   {t.or&&<p className="note">Elige una: esto o «{t.or}».</p>}
   {t.to!==t.from&&<button className="soft" onClick={()=>onTempo(t)}>Probar {t.to} bpm esta semana</button>}</div>
 })}</details>}
 {r.closed&&!r.tempi.some(Boolean)&&!w.tempi?.some(x=>x!=null)&&<p className="note">Sin registros de tempo comparables para los ejercicios seleccionados.</p>}
 {w.tempi?.some(x=>x!=null)&&<details><summary>Tempos elegidos para esta semana</summary>
 {w.tempi.map((bpm,c)=>bpm!=null&&<div className="w73fitrow" key={c}><span>{names[c]} · {bpm} bpm</span><button className="flat" onClick={()=>onResetTempo(c)}>Restablecer</button></div>)}</details>}
 </section>
}
function FitPanel({fit,onCalculate,onApply,valid}){
 return <details className="w73fit"><summary>Ajustar objetivos al tiempo disponible</summary>
 <p className="note">Aire calcula qué minutos caben con la disponibilidad, las pausas y los ejercicios elegidos. Puedes reducir los objetivos para adaptarlos a ese reparto o mantenerlos.</p>
 <button className="wide soft" disabled={!valid} onClick={onCalculate}>Calcular ajuste</button>
 {fit&&(fit.changed?<><p className="note">{fit.minutes} min menos de objetivo semanal.</p>
 {fit.rows.map(r=><div key={r.c} className="w73fitrow"><span>{names[r.c]}</span><b>{r.from} → {r.to} min</b></div>)}
 <button className="wide" onClick={onApply}>Usar objetivos ajustados</button><p className="note">Los minutos que queden a 0 se excluyen. Puedes editar de nuevo cualquier objetivo.</p></>:<p className="note">Los objetivos actuales caben en el reparto calculado.</p>)}
 </details>
}
function Why({rows,choices}){
 return <details className="w72why"><summary>¿Por qué este reparto?</summary>
 <p className="note">Aire compara la proporción que falta para cada objetivo y da más peso a tus prioridades. Los registros de los últimos 28 días y tus favoritos ayudan a elegir ejercicios. La fatiga solo genera avisos.</p>
 {rows.filter(g=>g.target>0).map(g=>{
  const e=choices[g.c].find(x=>x.id===g.reason?.id)
  const pending=Math.max(0,g.target-g.planned-g.actual/60-g.agreed)
  return <div key={g.c} className="w72choice">
   <b>{names[g.c]}{g.priority?' · Prioridad':''}</b>
   <p className="note">{pending>0?n(pending)+' min por cubrir · '+g.added+' min seleccionados':g.agreed>0&&g.target>g.planned+g.actual/60?g.dropped>0?'Nada más que añadir: el resto es de sesiones canceladas, no realizadas o acortadas.':'Nada más que añadir: el resto lo acortaste a propósito.':'Objetivo cubierto por lo registrado o previsto.'}
   {g.prior.gap>0&&pending>0&&' Recibe algo más de peso por el registro anterior de '+n(g.prior.seconds/60)+' de '+g.prior.priorTarget+' min.'}</p>
   {pending>0&&(e?<><span>{name(e.b)}</span><p className="note">{facts(g.reason)}</p></>:<p className="note">El ejercicio guardado ya no está disponible.</p>)}
  </div>
 })}</details>
}

function Meter({row}){
 const {actual,planned,added,target}=row
 const size=Math.max(1,target,actual/60+planned+added)
 return <div className="w71meter" aria-hidden="true">{[actual/60,planned,added].map((x,i)=><i key={i} style={{width:100*x/size+'%'}}/>)}</div>
}
function Balance({rows,review=false}){
 return <div className="w71balance">
 <div className="w71legend"><span>Registrado</span><span>Previsto</span>{review&&<span>Nuevo</span>}</div>
 {rows.filter(x=>x.target>0||x.actual>0||x.planned>0).map(g=><div key={g.c} className="w71stat">
  <div><b>{names[g.c]}{g.priority&&<Flag size={14} className="w72mark" aria-label="Prioridad" fill="currentColor"/>}</b><span>{n(g.actual/60)} + {g.planned}{review&&' + '+g.added} / {g.target||'—'} min</span></div>
  <Meter row={g}/>
  {g.agreed>0&&g.target>g.planned+g.actual/60&&<p className="note">{[g.agreed>g.dropped&&n(g.agreed-g.dropped)+' min acortados a propósito',g.dropped>0&&n(g.dropped)+' min de sesiones canceladas o no realizadas'].filter(Boolean).join(' y ')}. No se vuelven a pedir.</p>}
  {g.left>0&&<p className="note">{n(g.left)} min sin repartir{g.missing?' · elige un ejercicio':g.minimum>1?' · serie de '+g.minimum+' min como mínimo':''}</p>}
 </div>)}</div>
}
function Recorded({days}){
 const minutes=key=>days.reduce((a,s)=>a+s[key],0)/60
 const total=minutes('actual'),play=minutes('playing'),rest=minutes('rest'),unknown=minutes('unknown'),off=minutes('off')
 return total>0?<p className="note">Total registrado · {n(total)} min<br/>Tocando {n(play)}{off>0?' · Sin instrumento '+n(off):''} · Descanso {n(rest)} · Otros {n(Math.max(0,total-play-off-rest-unknown))}{unknown>0?' · Sin clasificar '+n(unknown):''}{'\u00a0'}min</p>:null
}
// La semana en una línea: cada técnica ocupa sus minutos, y la tinta es lo ya registrado. Los números van en «Objetivos de la semana».
export function WeekGlance({d,day}){
 const start=weekDays(day)[0],w=d.weeklyPlans?.find(w=>w.start===start),done=w?weekEvidence(d,day).done:[]
 const rows=(w?.targets||[]).flatMap((min,c)=>{const got=Math.min(min,Math.round(done[c]/60));return [{c,min:got,done:true},{c,min:min-got}]}).filter(r=>r.min>0)
 return <><small>{[start,addDays(start,6)].map(x=>dateText(x,{day:'numeric',month:'short'})).join(' – ')}</small>{rows.length>0&&<SessionLine body={{items:rows,results:rows}} high={42}/>}</>
}
export function WeekProgress({d,day,open,next}){
 const start=weekDays(day)[0],w=d.weeklyPlans?.find(w=>w.start===start)
 if(!w)return null
 const v=weekEvidence(d,day)
 const rows=w.targets.map((target,c)=>({target,c,priority:target>0&&!!w.priorities?.[c],actual:v.done[c],planned:v.planned[c],agreed:v.agreed[c],dropped:v.dropped[c],added:0}))
 return <details className="w71history"><summary>Objetivos de la semana <span className="w75progress">{n(v.done.reduce((a,b)=>a+b,0)/60)} / {w.targets.reduce((a,b)=>a+b,0)} min registrados</span></summary>
 <Recorded days={v.days}/><Balance rows={rows}/><CompareWeeks context={recentPractice(d,start,today())} w={w}/><p className="note">Tiempo de ejercicio registrado, incluidas las pausas internas. Las pausas entre tandas quedan fuera del objetivo técnico.</p>
 {open&&<button className="wide soft" onClick={()=>open(start)}>Revisar semana</button>}
 {(next||open)&&<button className="wide" onClick={()=>(next||open)(addDays(start,7))}>Preparar siguiente semana<ChevronRight size={16}/></button>}</details>
}
export function ReviewNextWeek({d,session,update,planDay}){
 const now=today()
 if(!session?.done||!session.sessionId||!update||d.sessions.some(x=>!x.done))return null
 const pending=recentExercises(d,now).filter(x=>x.sessionId===session.sessionId)
 if(!pending.length)return null
 const monday=addDays(weekDays(now)[0],7)
 return <WeeklyPlanner key={session.sessionId} d={d} day={monday} setDay={()=>{}} update={update} reviewSession={session.sessionId} planDay={planDay}/>
}
export function WeeklyPlanner({d,day,setDay,update,disabled=false,initialOpen=false,externalOpen=false,closeExternal,reviewSession,planDay,big=false}){
 const [open,O]=useState(initialOpen),[receipt,R]=useState(null),[notice,N]=useState('')
 function close(){O(false);closeExternal?.()}
 function undo(){
  if(!confirm(receipt.transfer?'¿Recuperar los minutos anteriores de esta sesión?':undoQuestion(receipt)))return
  try{
   if(receipt.transfer){undoTransfer(d,receipt);update();R(null);N('Reparto anterior recuperado.');return}
   undoAdaptation(d,receipt);update();if(receipt.move)setDay(receipt.move.before.date);R(null);N(receipt.move?'Fecha anterior recuperada.':'Se han quitado las sesiones nuevas.')}catch(e){N(e.message);R(null)}
 }
 return <>
 {!initialOpen&&big&&<button className="go w71entry" disabled={disabled} onClick={()=>O(true)}><span className="disc"><CalendarRange/></span><span>Planificar semana</span></button>}
 {!initialOpen&&!big&&<button className="wide soft w71entry" disabled={disabled} onClick={()=>O(true)}><CalendarRange size={19}/>{reviewSession?'Revisar próxima semana':<span>Planificar<span className="more202"> semana</span></span>}<ChevronRight size={17}/></button>}
 {notice&&<div className="w71notice" role="status"><span>{notice}</span>{receipt&&<button className="flat" disabled={disabled} onClick={undo}><Undo2 size={16}/>Deshacer</button>}</div>}
 {notice&&reviewSession&&planDay&&<button className="wide flat" onClick={()=>planDay(receipt?.first||day)}>Ver calendario</button>}
 {(open||externalOpen)&&<Sheet title={reviewSession?'Próxima semana':'Planificar semana'} close={close} page><WeekEditor reviewSession={reviewSession} d={d} day={day} disabled={disabled} onSave={(cfg,applied)=>{
   update()
   if(applied?.series){
    setDay(applied.first);R(null);N('Objetivos guardados · '+applied.series+(applied.series===1?' semana nueva.':' semanas nuevas.')+' Abre cada semana para confirmar sus sesiones.')
   }else if(applied){setDay(applied.first);R(applied);N(applied.transfer?'Minutos redistribuidos en una sesión.':applied.move?'Se ha cambiado la fecha de la sesión.':applied.added.length===1?'1 sesión añadida.':applied.added.length+' sesiones añadidas.')}
   else{setDay(cfg.start);R(null);N('Objetivos semanales guardados.')}
   close()
 }}/></Sheet>}
 </>
}
export function WeekEditor({d,day,onSave,disabled,reviewSession}){
 const choices=useMemo(()=>weekOptions(d),[d])
 const [w,W]=useState(()=>weekSettings(d,day,choices)),[preview,P]=useState(null),[selected,S]=useState([]),[error,E]=useState(''),[dirty,D]=useState(false),[fit,FIT]=useState(null),[other,OTHER]=useState(false)
 const [panel,pickPanel]=useState(0),[picked,pickDay]=useState(null)
 const [initialReview]=useState(()=>{
  if(!reviewSession||disabled||!validWeek(w))return null
  try{return {d,w,data:weeklySummary(d,w,[],{choices})}}catch(e){return {error:e.message}}
 })
 const [reviewing,reviewMode]=useState(!!initialReview?.data)
 const [balance,BAL]=useState(null),[trial,TRY]=useState(null)
 const [comparison,compare]=useState(null)
 const [adaptation,adapt]=useState(null)
 const [series,planSeries]=useState(null)
 const [personal,showPersonal]=useState(null)
 function preparePersonal(){
  try{verify();showPersonal(personalReview(d,w));E('');jump()}catch(e){E(e.message)}
 }
 const [replacement,swap]=useState(null)
 function openReplacement(c){
  try{verify();swap({c,menu:replacementMenu(d,w,c)});E('');jump()}catch(e){E(e.message)}
 }
 function backFromReplacement(){swap(null);pickPanel(1);jump()}
 function useReplacement(offer,keepGoal,samePurpose){
  if(disabled||offer.c!==replacement?.c)return
  const next=acceptReplacement(d,w,offer,{approved:true,keepGoal,samePurpose})
  const prior=origin.current;remember()
  const guards=(origin.current.guards||[]).filter(g=>g.c!==offer.c)
  origin.current={...origin.current,guards:[...guards,offer.guard]}
  set(next);TRY({original:w,prior,dirty,label:names[offer.c]+' · Sustitución en el borrador. Revisa el reparto antes de guardar.'})
  backFromReplacement()
 }
 function openSeries(){
  try{
   const setup=seriesSetup(d,w.start),b=setup.base
   const priority=b.targets.findIndex((v,i)=>v&&b.priorities?.[i])
   const c=priority>=0?priority:b.targets.findIndex(Boolean)
   planSeries({setup,initial:setup.max?seriesDraft(d,setup,c):null});E('');jump()
  }catch(e){E(e.message)}
 }
 const [transfer,redistribute]=useState(null)
 function openTransfer(){
  try{redistribute(transferOptions(d,w.start));E('');jump()}catch(e){E(e.message)}
 }
 function openAdapt(){
  try{const a=adaptWeek(d);if(a.start!==w.start)throw Error('Vuelve a abrir la semana en curso.');adapt(a);E('');jump()}catch(e){E(e.message)}
 }
 const original79=useRef([]),excluded79=useRef(new Set())
 const top=useRef(null),locked=useRef(false),origin=useRef(null)
 // Keep the original inputs across day selection, spacing and returning to the editor.
 function remember(){
  if(!origin.current)origin.current={basis:weekBasis(d,today()),original:w,dirty}
 }
 function verify(){
  if(!origin.current&&!preview)return
  try{checkBasis(origin.current?.basis??preview.basis,weekBasis(d,today()));checkReplacements(d,w,origin.current?.guards)}
  catch(e){
   if(origin.current){
    W(origin.current.original);D(origin.current.dirty)
    e.message+=' Se ha recuperado el borrador anterior a las propuestas.'
   }
   origin.current=null;TRY(null);P(null);S([]);BAL(null);FIT(null);reviewMode(false);jump()
   throw e
  }
 }
 const evidence=useMemo(()=>weekEvidence(d,w.start),[d,w.start])
 const advice=useMemo(()=>adviceFor(d,w.start,today(),choices),[d,w.start,choices])
 const review=useMemo(()=>reviewWeek(d,w,{choices}),[d,w.start,w.targets,w.exercises,w.tempi,w.settings,choices])
 const priorities=w.priorities||names.map(()=>false)
 function mark(c){set({priorities:priorities.map((v,i)=>c===i?!v:v)})}
 const current=selectedWeek(preview||{slots:[],goals:[]},selected)
 // Con cambios sin guardar no se ofrece ampliar la semana: su hueco queda al pie y lo que se está tocando no baja.
 const keep=e=>{const also=e.currentTarget.querySelector('.also205Week');if(also&&!dirty)also.style.minHeight=also.contains(e.target)?'':also.offsetHeight+'px'}
 const set=fields=>{BAL(null);TRY(null);W(prev=>({...prev,...fields}));D(true);E('');FIT(null)}
 const edit=(c,fields)=>set({settings:recipe(w,c,fields)})
 const change=(key,i,value)=>{
  if(key==='targets'&&value===0)OTHER(true)
  if(key==='exercises')return set(exerciseSelection(w,i,value))
  set({[key]:(w[key]||names.map(()=>null)).map((v,j)=>j===i?value:v)})
 }
 function carry(){
  if(!confirm('¿Usar los objetivos, ejercicios y tempos de la semana anterior en este borrador? Tu disponibilidad y los registros se conservan.'))return
  try{set(carryReview(d,w))}catch(e){E(e.message)}
 }
 function compareLoad(offer=null){
  try{
   const fresh=weeklyBalance(d,w,{choices:weekOptions(d)})
   if(!offer){BAL({fresh,d});E('');return}
   if(balance?.d!==d||JSON.stringify(balance.fresh)!==JSON.stringify(fresh)){
    BAL({fresh,d});E('El reparto ha cambiado. Revisa la nueva comparación.');return
   }
   const patch=balancePatch(w,offer)
   const prior=origin.current;remember();set(patch);TRY({original:w,c:offer.c,prior})
  }catch(e){BAL(null);E(e.message)}
 }
 function calculateFit(){
  try{FIT(fitReview(d,w,{choices}));E('')}catch(e){FIT(null);E(e.message)}
 }
 function applyFit(){
  if(!fit||JSON.stringify(fit.base)!==JSON.stringify(w))return FIT(null)
  try{
   const fresh=fitReview(d,w,{choices:weekOptions(d)})
   if(JSON.stringify(fresh.targets)!==JSON.stringify(fit.targets)){FIT(fresh);E('La agenda cambió. Revisa el nuevo ajuste.');return}
   set({targets:fresh.targets})
  }catch(e){FIT(null);E(e.message)}
 }
 function useTempo(t){
  if(w.exercises[t.c]===t.id){remember();change('tempi',t.c,t.to)}
 }
 function jump(){top.current?.closest('dialog')?.scrollTo({top:0})}
 function move(delta){
  if(dirty&&!confirm('¿Cambiar de semana y descartar los ajustes sin guardar?'))return
  pickDay(null);origin.current=null;reviewMode(false);BAL(null);TRY(null);W(weekSettings(d,addDays(w.start,delta),choices));OTHER(false);P(null);D(false);E('');FIT(null)
 }
 function generate(config=w,chosen=[],guards=[]){
  try{
   verify()
   const next=proposeWeek(d,config,{choices:weekOptions(d)})
   if(chosen.length){
    const prior=origin.current;remember()
    if(guards.length)origin.current={...origin.current,guards:[...(origin.current.guards||[]).filter(g=>!guards.some(x=>x.c===g.c)),...guards]}
    set(config);TRY({original:w,group:chosen.length,dirty,prior})
   }
   reviewMode(false)
   original79.current=next.goals.map(g=>g.added);excluded79.current=new Set()
   compare(null);P(next);S(next.slots.filter(s=>s.plan).map(s=>s.date));E('');jump()
  }catch(e){E(e.message)}
 }
 function checkPreview(){
  verify()
  const fresh=proposeWeek(d,w,{spacing:preview.spacing})
  if(JSON.stringify(fresh)!==JSON.stringify(preview))throw Error('La semana ha cambiado. Vuelve a ajustar y revisa el reparto.')
 }
 function compareDays(){
  try{
   checkPreview()
   compare({base:preview,personal:personalOption(preview,selected),options:rhythmOptions(preview,selected).slice(0,3)});E('')
  }catch(e){compare(null);E(e.message)}
 }
 function chooseDays(id){
  try{
   checkPreview()
   if(comparison?.base!==preview||!(comparison.personal?.id===id||comparison.options.some(x=>x.id===id)))throw Error('Vuelve a comparar los días de práctica.')
   P(exchangeWeek(preview,selected,id));E('')
  }catch(e){compare(null);E(e.message)}
 }
 function resetDays(){
  if(preview?.exchange&&comparison)P(comparison.base)
  compare(null);E('')
 }
 function selectDays(dates){
  resetDays();S(dates)
  if(preview?.exchange)E('Al cambiar las fechas se ha recuperado el reparto anterior.')
 }
 function toggleSpacing(c){
  try{
   verify()
   const spacing=c===null?[]:preview.spacing.includes(c)?preview.spacing.filter(i=>i!==c):[...preview.spacing,c]
   const next=proposeWeek(d,w,{choices,spacing})
   for(const s of preview.slots)if(s.plan){
    if(selected.includes(s.date))excluded79.current.delete(s.date)
    else excluded79.current.add(s.date)
   }
   const none=selected.length===0&&preview.slots.some(s=>s.plan)
   if(none)excluded79.current=new Set(next.slots.map(s=>s.date))
   compare(null);P(next);S(next.slots.filter(s=>s.plan&&!excluded79.current.has(s.date)).map(s=>s.date));E(preview.exchange?'Al cambiar la separación se ha recuperado el reparto anterior.':'')
  }catch(e){E(e.message)}
 }
 function save(apply){
  if(disabled||locked.current)return
  try{
   locked.current=true;verify()
   if(apply){
    const receipt=applyWeek(d,preview,selected,{approved:true})
    onSave(w,receipt)
   }else{storeWeek(d,w);onSave(w,null)}
  }catch(e){locked.current=false;E(e.message)}
 }
 const valid=validWeek(w)&&!w.settings?.some((v,c)=>{const b=choices[c].find(e=>e.id===w.exercises[c])?.b;return v&&b&&!!v.noteRoute!==isLong(b)})
 const days=evidence.days
 const preferred=days.findIndex(s=>s.date===(picked??day))
 const index=preferred>=0&&(picked!==null||!days[preferred].locked)?preferred:Math.max(0,days.findIndex(s=>!s.locked))
 const overview=preview||reviewing?null:weekOverview(w,evidence)
 const savedLine=useMemo(()=>!dirty&&!preview&&!reviewing&&d.weeklyPlans?.some(x=>x.start===w.start)?weekLine(d,w):null,[d,w,dirty,preview,reviewing])
 const repeat=repeatBudget(w,days,index)
 function copyMinutes(){
  if(!repeat.indices.length||disabled)return
  const prior=origin.current
  set({budgets:repeat.budgets})
  TRY({original:w,prior,dirty,label:'Minutos copiados en el borrador'})
 }
 const inactive=names.filter((_,c)=>w.targets[c]===0&&!priorities[c]).length
 
 const inRange=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max
 const issues=[w.budgets.some(v=>!inRange(v,0,1440))||w.targets.some(v=>!inRange(v,0,10080)),
  w.tempi?.some(v=>v!=null&&!inRange(v,1,1000))||w.settings?.some((v,c)=>v&&(!validTechnical(v,w.exercises[c])||!!v.noteRoute!==isLong(choices[c].find(e=>e.id===w.exercises[c])?.b||{}))),
  !inRange(w.block,5,120)||!inRange(w.pause,0,60)]
 const proposalCount=(review.technical||[]).filter(t=>t?.fields).length+(review.tempi||[]).filter(t=>t&&t.to!==t.from&&!t.or).length
 const notice=trial&&!reviewing&&<div className="w71notice" role="status"><span>{trial.label?trial.label:trial.group?'Revisión semanal · '+trial.group+(trial.group===1?' cambio':' cambios')+' en el borrador':names[trial.c]+' · Cambio en el borrador'}</span><button className="flat" onClick={()=>{origin.current=trial.prior||null;W(trial.original);if(trial.group||trial.label)D(trial.dirty);TRY(null);E('');FIT(null);BAL(null)}}>Deshacer</button></div>
 const allowSeries=!reviewing&&!dirty&&valid&&w.start>=weekDays(today())[0]&&w.targets.some(Boolean)&&d.weeklyPlans?.some(x=>x.start===w.start)
 const allowTransfer=!reviewing&&!dirty&&valid&&w.start>=weekDays(today())[0]&&d.weeklyPlans?.some(x=>x.start===w.start)&&hasTransfer(transferBalance(w,evidence))
 const allowAdapt=!reviewing&&!dirty&&w.start===weekDays(today())[0]&&d.weeklyPlans?.some(x=>x.start===w.start)
 const targetRow=c=><div key={c} className="w71day w72goal"><TechIcon c={c}/>
 <div><b>{names[c]}</b>{(evidence.done[c]>0||evidence.planned[c]>0)&&<span className="pair206"><i>{n(evidence.done[c]/60)} registrados</i> <i>{evidence.planned[c]} previstos</i></span>}</div>
 <button className="w72flag" aria-pressed={priorities[c]} aria-label={'Priorizar '+names[c]} disabled={!w.targets[c]&&!priorities[c]} onClick={()=>mark(c)}><Flag size={18} fill={priorities[c]?'currentColor':'none'}/></button>
 <label>{number(w.targets[c],10080,v=>change('targets',c,v),'Objetivo de '+names[c])} min</label></div>
 if(personal)return <div ref={top}><PersonalReview d={d} w={w} initial={personal} disabled={disabled} close={()=>{showPersonal(null);jump()}} accept={v=>{showPersonal(null);generate(v.next,v.changes,v.guards)}}/></div>
 if(replacement)return <div ref={top}><WeekReplacement d={d} w={w} view={replacement} confirm={useReplacement} close={backFromReplacement} disabled={disabled}/></div>
 if(series)return <div ref={top}><WeekSeries d={d} {...series} disabled={disabled} onSave={onSave} close={()=>{planSeries(null);jump()}} go={start=>{planSeries(null);move(Math.round((Date.parse(start)-Date.parse(w.start))/86400000));jump()}}/></div>
 if(transfer)return <div ref={top}><WeekTransfer d={d} view={transfer} disabled={disabled} onSave={onSave} close={()=>{redistribute(null);jump()}}/></div>
 if(adaptation)return <div ref={top}><WeekAdapt d={d} view={adaptation} disabled={disabled} onSave={onSave} close={()=>{adapt(null);jump()}}/></div>
 return <div className="w71" ref={top} onClickCapture={keep}>
 <div className="w71head">
 {!preview&&!reviewing&&<button aria-label="Semana anterior" onClick={()=>move(-7)}><ChevronLeft size={18}/></button>}
 <div className="weekHeading75"><small className={preview||reviewing?undefined:'srOnly203'}>{preview?'Confirmar sesiones':reviewing?'Revisión semanal':'Configurar semana'}</small><h3>{weekText(w.start)}</h3>{!preview&&!reviewing&&<small>{savedLine?savedLine.phase+' · Objetivos guardados':'Objetivos sin guardar'}</small>}</div>
 {!preview&&!reviewing&&<button aria-label="Semana siguiente" onClick={()=>move(7)}><ChevronRight size={18}/></button>}
 </div>
 {!preview?<>{!reviewing&&<div className="field week205Field"><i className="fieldBg"/>{overview?<div className="overview726" role="status">
 {figures([[overview.free,'min','Hueco libre'],[overview.target,'min','Objetivo'],[n(overview.pending),'min','Pendiente']])}
 {overview.pending>overview.free&&<p className="note">Faltan al menos {n(overview.pending-overview.free)} min, sin contar las pausas entre tandas.</p>}
 </div>:<p className="note" role="status">Revisa los minutos y las horas para ver el balance.</p>}
 {w.start>=weekDays(today())[0]&&w.targets.some(Boolean)&&<button className="wide flat" disabled={!valid||disabled} onClick={preparePersonal}>Preparar semana personalizada<ChevronRight size={20}/></button>}</div>}
 {advice.fatigue?.alert&&<FatigueHint fatigue={advice.fatigue}/>}
 {(!trial?.label||panel!==0)&&notice}
 {reviewing?(error&&<p role="alert">{error}</p>):<>
 <div className="tabs716" role="group" aria-label="Configurar semana">
 {['Tiempo','Ejercicios','Ajustes'].map((title,i)=><button key={title} data-label={title} aria-pressed={i===panel} onClick={()=>pickPanel(i)}>{title}{issues[i]&&<span aria-label="Revisar">!</span>}</button>)}
 </div>
 <div hidden={panel!==0} className="pane716">
  <div className="w71grid w75setup"><div>
 <h3>Disponibilidad</h3><p className="note">Minutos por día, incluidas las pausas. Elige un día para editarlo.</p>
 <div className="strip726" role="group" aria-label="Días de la semana">
 {days.map((s,i)=>{
  const bad=!inRange(w.budgets[i],0,1440)
  return <button key={s.date} aria-label={dateText(s.date)+', '+(s.locked||(bad?'revisar minutos':w.budgets[i]+' min'))} aria-pressed={i===index} data-error={bad} onClick={()=>pickDay(s.date)}>
   <span>{'LMXJVSD'[i]}</span><b>{Number(s.date.slice(-2))}</b><span>{bad?'!':s.locked?'—':w.budgets[i]}</span>
  </button>
 })}
 </div>
 {days.map((s,i)=><div className="day726" key={s.date} hidden={i!==index}>
 <div className="caption726"><b>{dateText(s.date)}</b><span>{s.locked||(overview&&overview.room[i]+' min libres')}</span></div>
 {!s.locked&&<div className="fields726"><label>Minutos del día{number(w.budgets[i],1440,v=>change('budgets',i,v),'Minutos '+s.date)}</label>
 <label>Hora opcional<input type="time" aria-label={'Hora '+s.date} disabled={!(w.budgets[i]>0)} value={w.times[i]} onChange={e=>change('times',i,e.target.value)}/></label></div>}
 {(s.label?.label&&s.label.label!==s.locked||s.actual>0||s.used>0||s.missing>0||s.events.length>0)&&<p className="note">{[s.label?.label!==s.locked&&s.label?.label,s.actual>0&&n(s.actual/60)+' min registrados',s.used>0&&s.used+' min previstos',s.missing>0&&'Faltan tiempos',...s.events.map(e=>e.title||e.type)].filter(Boolean).join(' · ')}</p>}
 {!s.locked&&s.events.length>0&&<p className="note">Descuenta las citas externas al indicar los minutos.</p>}
 {!s.locked&&w.budgets[i]===0&&<p className="note">Día libre. Añade minutos para incluirlo en el reparto.</p>}
 {!s.locked&&w.times[i]&&overview&&overview.room[i]<Math.floor(w.budgets[i]-s.used-s.actual/60)&&<p className="note">La hora limita el hueco disponible. Revisa si ya pasó, coincide con una sesión o se acerca la medianoche.</p>}
 </div>)}
 {trial?.label&&notice}
 {!!repeat.indices.length&&<details className="repeat726" key={days[index].date}><summary>Repetir minutos en otros días</summary>
 <p className="note">{repeat.indices.map(i=>dayText(days[i].date)).join(' · ')}. Se mantienen las horas de inicio.</p>
 <button className="wide" disabled={disabled} onClick={copyMinutes}>Usar {w.budgets[index]} min en {repeat.indices.length} {repeat.indices.length===1?'día':'días'}</button></details>}
 </div><div><h3>Objetivos técnicos</h3><p className="note">Del objetivo se descuenta lo registrado y lo previsto. Marca prioridades con la bandera o usa 0 para excluir una técnica.</p>
 {names.map((_,c)=>(other||w.targets[c]!==0||priorities[c])?targetRow(c):null)}
 {(inactive>0||other)&&<button className="wide flat" aria-expanded={other} onClick={()=>OTHER(!other)}>{other?'Mostrar solo objetivos activos':'Mostrar otras técnicas · '+inactive}</button>}
 </div></div>
 <FitPanel fit={fit} onCalculate={calculateFit} onApply={applyFit} valid={valid}/>
 </div>
 <div hidden={panel!==1} className="pane716">
 {!w.targets.some(v=>v>0)&&<p className="note">Asigna minutos a una técnica en Tiempo para elegir su ejercicio.</p>}
  {choices.map((xs,c)=>(w.targets[c]>0||w.tempi?.[c]!=null&&!inRange(w.tempi[c],1,1000)||w.settings?.[c]&&!validTechnical(w.settings[c],w.exercises[c]))&&<Choice key={c} canReplace={valid&&!disabled} {...{xs,c,w,advice,change,edit,openReplacement}}/>)}
 </div>
 <div hidden={panel!==2} className="pane716">
  <h3>Tandas y pausas</h3><div className="grid"><label>Máximo por tanda (min){number(w.block,120,v=>set({block:v}),'Máximo por tanda',5)}</label><label>Pausa entre tandas (min){number(w.pause,60,v=>set({pause:v}),'Pausa entre tandas')}</label></div>
 <label>Microciclo<select value={w.cycle} onChange={e=>set({cycle:e.target.value})}><option value="">Sesiones independientes</option>{d.cycles.map((c,i)=><option key={c.id} value={c.id}>MC {i+1} · {c.title}</option>)}</select></label>
 {d.weeklyPlans?.some(x=>x.start===addDays(w.start,-7))&&<button className="wide" onClick={()=>{const copy=weekSettings(d,w.start,choices,true);set({...copy,settings:copy.settings||names.map(()=>null),priorities:copy.priorities||names.map(()=>false),tempi:copy.tempi||names.map(()=>null),budgets:copy.budgets.map((v,i)=>evidence.days[i].label?.label||evidence.days[i].events.length?0:v)})}}>Copiar ajustes de la semana anterior</button>}

 <h3 className="more716">Consultas individuales</h3>
  <PersonalGoal d={d} w={w} valid={valid&&!disabled} apply={(next,c)=>{const prior=origin.current;remember();set(next);TRY({original:w,c,prior})}}/>
 <LoadTrend d={d} w={w} valid={valid&&!disabled} apply={(c,to)=>{const prior=origin.current;remember();change('targets',c,to);TRY({original:w,c,prior})}}/>

 <details className="w75review"><summary>Revisión y propuestas{proposalCount>0&&<em>{proposalCount} disponibles</em>}</summary>
 <WeekBalance result={balance?.d===d?balance.fresh:null} calculate={()=>compareLoad()} apply={compareLoad} valid={valid&&!disabled}/>
 <ReviewPanel edit={(c,fields)=>{remember();edit(c,fields)}} review={review} w={w} choices={choices} onCarry={carry} onTempo={useTempo} onResetTempo={c=>change('tempi',c,null)}/>
 {!advice.fatigue?.alert&&<FatigueHint fatigue={advice.fatigue}/>}
 <CompareWeeks context={advice} w={w}/>
 {!review.available&&<p className="note">No hay una semana anterior registrada para revisar.</p>}
 </details>

 </div>
  {!valid&&<p className="hint" role="alert">Revisa {['Tiempo','Ejercicios','Ajustes'].filter((_,i)=>issues[i]).join(' y ')||'los valores de la semana'}. {issues[0]&&'Usa minutos enteros y positivos o cero.'} {issues[1]&&'Comprueba el ejercicio y su tempo, de 1 a 1000 BPM.'} {issues[2]&&'Las tandas admiten de 5 a 120 min y las pausas de 0 a 60 min.'}</p>}
 {error&&<p className="hint" role="alert">{error}</p>}
 </>}
 <div className="also205Week" key={w.start}>
 {!reviewing&&savedLine&&(savedLine.changes.length?savedLine.changes:savedLine.parameters).length>0&&<details><summary>{savedLine.changes.length?'Cambios de la semana':'Parámetros de la semana'}</summary>{(savedLine.changes.length?savedLine.changes:savedLine.parameters).map(change=><p key={change} className="note">{change}</p>)}</details>}
 {!reviewing&&(allowSeries||allowTransfer||allowAdapt)&&<details key={'tools'+w.start} className="tools744">
 <summary>Ajustar o ampliar la semana</summary>
 {allowSeries&&<button className="wide soft" disabled={disabled} onClick={openSeries}>Planificar varias semanas<ChevronRight size={18}/></button>}
 {allowTransfer&&<button className="wide soft" disabled={disabled} onClick={openTransfer}>Redistribuir minutos<ChevronRight size={18}/></button>}
 {allowAdapt&&<button className="wide soft" disabled={disabled} onClick={openAdapt}>Adaptar lo que queda de semana<ChevronRight size={18}/></button>}
 </details>}
 <WeeklySummary key={w.start} initial={reviewing?initialReview:null} focusSession={reviewSession} d={d} w={w} valid={valid&&!disabled} accept={generate} mode={v=>{reviewMode(v);E('');jump()}}/>
 </div>
 {!reviewing&&<div className="w71footer w75footer"><button className="wide flat" disabled={!valid||disabled} onClick={()=>save(false)}>Guardar solo los ajustes</button><button className="wide dark" disabled={!valid||disabled} onClick={()=>generate()}>Ver reparto semanal<ChevronRight size={17}/></button></div>}
 </>:<>
 <FatigueHint fatigue={preview.fatigue}/>
 <div className="field week205Field"><i className="fieldBg"/>{figures([[current.slots.length,'',current.slots.length===1?'sesión nueva':'sesiones nuevas'],[current.work,'min','de ejercicios'],[current.minutes-current.work,'min','entre tandas']])}</div>
 <WeekRhythm preview={preview} selected={selected} options={comparison?.options} personal={comparison?.personal} compare={compareDays} choose={chooseDays} reset={resetDays}/>
 <WeekDistribution preview={preview} selected={selected} toggle={toggleSpacing} baseline={original79.current}/>
 {preview.spacing.length>0&&<p role="status" className="note">Separación activa · {preview.spacing.map(c=>names[c]).join(', ')}. Revisa las fechas seleccionadas. Al volver a ajustar se restablece el reparto.</p>}
 {current.left>0&&<p className="note">Quedan {n(current.left)} min de objetivos sin cubrir. Puedes ajustar el tiempo, las tandas o las técnicas.</p>}
 {evidence.days.some(s=>s.missing>0)&&<p className="note">Hay ejercicios terminados sin duración registrada. No se han descontado minutos por ellos.</p>}
 <div className="w71grid"><div><div className="w75selection"><h3>Sesiones propuestas</h3><button className="flat" onClick={()=>selectDays(selected.length===preview.slots.filter(s=>s.plan).length?[]:preview.slots.filter(s=>s.plan).map(s=>s.date))}>{selected.length===preview.slots.filter(s=>s.plan).length?'Quitar selección':'Seleccionar todas'}</button></div>
 {slotRows(preview.slots,s=>s.locked||(!w.budgets[preview.slots.indexOf(s)]?'Libre':!s.available?'Sin hueco':'Sin nueva sesión')).map(({s,to,why})=><div key={s.date} className={'w71slot'+(s.plan?'':' none205')}>
 {s.plan?<><label className="check"><input type="checkbox" checked={selected.includes(s.date)} onChange={e=>selectDays(e.target.checked?[...selected,s.date]:selected.filter(d=>d!==s.date))}/><b>{dayText(s.date)} {s.time}</b><span>{s.minutes} min</span></label><SessionLine body={s.plan}/>
 <details><summary>{s.plan.title} · {s.count} ej.</summary>{s.plan.groups.map((g,i)=><div key={i}>{i>0&&<p className="note">Pausa · {w.pause} min</p>}<small>Tanda {i+1}</small>{s.plan.items.filter(b=>b.group===i).map(b=><div className="w71task" key={b.c}><span>{name(b)}{technicalLabel(b)&&<span className="w72source">{technicalLabel(b)}</span>}{b.bpm&&!isLong(b)&&<span className="w72source">{b.bpm} BPM previstos</span>}{preview.goals[b.c].reason?.source==='pending'&&<span className="w72source">Referencia pendiente de verificar</span>}</span><b>{b.min} min</b></div>)}</div>)}</details></>:<div className="w71task"><b>{dayText(s.date)}{to&&' – '+dayText(to.date)}</b><span>{why}</span></div>}
 </div>)}</div><div><h3>Balance semanal</h3><Recorded days={evidence.days}/><Balance review rows={current.goals}/><Why rows={current.goals} choices={choices}/></div></div>
 {error&&<p className="hint" role="alert">{error}</p>}
 <div className="w71footer w75footer"><button className="wide flat" onClick={()=>{compare(null);P(null);E('');jump()}}>Volver a ajustar</button>
 <button className="wide dark" disabled={!selected.length||disabled} onClick={()=>save(true)}>{!!selected.length&&<Check size={18}/>}{selected.length?'Añadir '+selected.length+(selected.length===1?' sesión':' sesiones')+' al calendario':'Sin sesiones seleccionadas'}</button></div>
 </>}
 </div>
}
