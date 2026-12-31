// @ts-nocheck
'use client'
import {many,sessionCount} from './words.mjs'
import {measuredValue} from './result-data.mjs'
import {qualityGroups} from './goal-quality.mjs'
import {LearningHistory,CheckList} from './LearningHistory'
import {goalHistory} from './goal-history.mjs'
import {useState} from 'react'
import {ArrowRight,ChartSpline,ChevronRight,Clock3,Filter,ChevronDown} from 'lucide-react'
import {TechIcon} from './TechIcon'
import {sessionTimes,timeCoverage} from './clock.mjs'
import {Sheet} from './Plan'
import {categories,today} from './model'
import {dateText,addDays} from './agenda.mjs'
import {sectionName} from './blocks.mjs'
import {offInstrument,practiceLabel} from './practice-mode.mjs'
import {recentResults} from './evolution-highlights.mjs'
import {exerciseId} from './identity.mjs'
import {exerciseIdentity} from './presentation.mjs'
import {Identity} from './ExerciseIdentity'
import {secondsText,dynamicsText} from './parameters.mjs'
import {projection,filterDefaults,exerciseOptions,filteredExerciseOptions,periodExport,conditions,noteEvidence,metricEvidence,satisfactory,number,metricValue,rowTimes,isExerciseFilter,historyKey} from './evolution.mjs'
const shortDate=d=>dateText(d,{day:'numeric',month:'short',year:'numeric'})
const short=d=>dateText(d,{day:'numeric',month:'short'})
const decimal=v=>v==null?'—':Number(v.toFixed(1)).toLocaleString('es-ES')
const duration=seconds=>seconds==null?'—':seconds<60?Math.round(seconds)+' s':decimal(seconds/60)+' min'
const ratio=(a,b)=>b?Math.round(100*a/b)+' %':'—'
const actual=x=>x.r.done?'Completado':'Registro parcial'
const periodName={day:'Hoy',week:'Esta semana',month:'Este mes',all:'Todo',custom:'Personalizado'}
function CycleSelect({d,value,onChange}){
 return <select value={value||''} onChange={e=>onChange(e.target.value)} aria-label="Ciclo">
  <option value="">Todos los ciclos</option><option value="none">Sin ciclo</option>
  {!!d.macros?.length&&<optgroup label="Macrociclos">{d.macros.map(m=><option key={m.id} value={'macro:'+m.id}>{m.title}</option>)}</optgroup>}
  {!!d.mesos?.length&&<optgroup label="Mesociclos">{d.mesos.map((m,i)=><option key={m.id} value={'meso:'+m.id}>Meso {i+1} · {m.title}</option>)}</optgroup>}
  <optgroup label="Microciclos">{d.cycles.map((c,i)=><option key={c.id} value={'micro:'+c.id}>MC {i+1} · {c.title}</option>)}</optgroup>
 </select>
}
export function PeriodFields({d,f,set,compact=false}){
 const change=(k,v)=>set({...f,[k]:v})
 return <div className="evoPeriodB4"><label><span>Periodo</span><select value={f.period} onChange={e=>{const period=e.target.value;set({...f,period,from:f.from||today(),to:f.to||today()})}}>{Object.entries(periodName).map(([v,n])=><option key={v} value={v}>{n}</option>)}</select></label>
 {f.period==='custom'&&<div className="evoDatesB4"><label>Desde<input type="date" value={f.from} onChange={e=>change('from',e.target.value)}/></label><label>Hasta<input type="date" value={f.to} onChange={e=>change('to',e.target.value)}/></label></div>}
 {compact&&<label>Ciclo<CycleSelect d={d} value={f.cycle} onChange={v=>change('cycle',v)}/></label>}</div>
}
export function EvolutionFilters({d,f,set,p,calendar=false}){
 const choices=exerciseOptions(d),active=[f.cycle,f.category!==''?f.category:'',f.method,f.exercise].filter(Boolean).length
 const change=(k,v)=>set({...f,[k]:v,...(['category','method'].includes(k)?{exercise:''}:{})})
 const available=filteredExerciseOptions(d,f)
 return <section className="evoFilterB4">{!calendar&&<div className="evoFilterTopB4"><PeriodFields d={d} f={f} set={set}/><div className="evoRangeB4">{p.range?p.range.from?(p.range.to!==p.range.from&&['week','month'].includes(f.period)&&p.range.to.slice(0,7)===p.range.from.slice(0,7)?+p.range.from.slice(8):short(p.range.from))+(p.range.to===p.range.from?'':' – '+(['week','month'].includes(f.period)?short:shortDate)(p.range.to)):'Todas las fechas':'Selecciona fechas válidas'}</div></div>}
 <details className={active?'filtered205':undefined}><summary><Filter size={17}/> Filtros{active?' · '+active:''}</summary>
 <div className="grid"><label>Ciclo<CycleSelect d={d} value={f.cycle} onChange={v=>change('cycle',v)}/></label><label>Categoría<select value={f.category} onChange={e=>change('category',e.target.value)}><option value="">Todas</option>{categories.map((x,i)=><option value={i} key={i}>{x}</option>)}</select></label></div>
 <label>Método<select value={f.method} onChange={e=>change('method',e.target.value)}><option value="">Todos</option>{choices.methods.map(m=><option key={m}>{m}</option>)}</select></label>
 <label>Ejercicio<select value={f.exercise} onChange={e=>change('exercise',e.target.value)}><option value="">Todos</option>{available.map(({id,b})=><option key={id} value={id}>{b.method} · {b.name}{available.some(x=>x.id!==id&&x.b.method===b.method&&x.b.name===b.name&&x.b.ref===b.ref)?' · '+(b.variant||'Sin variante'):''}{b.ref?' · '+b.ref:''}</option>)}</select></label>
 {isExerciseFilter(f)&&<p className="sub">{calendar?'Calendario filtrado por los ejercicios de la sesión.':'Solo ejercicios seleccionados. No se asignan descansos entre tandas ni preparación general.'}</p>}
 <button className="wide flat" onClick={()=>set({...filterDefaults(),period:f.period,from:f.from,to:f.to})}>Quitar filtros</button></details></section>
}
function RecordButton({x,history,value}){
 return <button className={x.qualityDetail?"evoSourceB4 qualityDetail713":"evoSourceB4"} onClick={()=>history(x.session,x.j)}><span><Identity b={x.b} r={x.r} raw meta={false}/>{x.session.groups?.length>1&&x.session.groups[x.b.group]&&<small className="origin744">{sectionName(x.session,x.b.group)} · Ejercicio {x.j+1}</small>}<small>{shortDate(x.date)} · {actual(x)}</small></span><span>{value??(rowTimes(x.r).measured?duration(rowTimes(x.r).total):'—')}<ChevronRight size={17}/></span></button>
}
function SourceSheet({source,close,history,openPlan}){
 if(!source)return null
 const {title,rows=[],sessions=[],planned=[],comparisons=[],activities=[]}=source
 return <Sheet title={title} close={close}><p className="sub">{source.note||'Registros que originan este indicador.'}</p>
 {!rows.length&&!sessions.length&&!planned.length&&!comparisons.length&&!activities.length&&<p>No hay registros para este indicador.</p>}
 {sessions.map((s,i)=><button className="evoSourceB4" key={s.sessionId||i} onClick={()=>{close();history(s)}}><span><b>{s.title}</b><small>{shortDate(s.date)} · {s.partial?'Incompleta':'Completada'}</small></span><ChevronRight size={17}/></button>)}
 {rows.map((x,i)=><RecordButton key={x.id+'-'+x.j+'-'+i} x={x} history={(s,j)=>{close();history(s,j)}} value={x.display}/>)}
 {planned.map(x=><div key={x.o.id} className="evoSourceB4"><span><b>{x.p.title}</b><small>{shortDate(x.o.date)} · {({done:'Completada',partial:'Incompleta',cancelled:'Cancelada',missed:'No realizada',overdue:'Por revisar',scheduled:'Planificada',active:'En curso'})[x.status]} · {duration(x.planned)}</small></span><button onClick={()=>{close();x.s?.done?history(x.s):openPlan(x.p.id)}}>{x.s?.done?'Registro':'Plan'}</button></div>)}
 {comparisons.map((g,i)=><div key={g.s.sessionId||i} className="evoComparisonSourceB4"><button className="evoSourceB4" onClick={()=>{close();history(g.s)}}><span><b>{g.s.title}</b><small>{shortDate(g.s.date)} · {g.known?g.completed+'/'+g.rows.length+' previstos completados':'Sin plan original verificable'}</small></span><ChevronRight size={17}/></button>
 {g.rows.map(y=><div className="evoPlanRowB4" key={y.i}><span><b>{(y.label||y.p).name}</b><small>{y.p.min} min previstos · {y.done?'Completado':y.substituted.length?'Sustituido':'No consta completado'}</small></span><span>{y.time.measured?duration(y.time.total):'—'}</span></div>)}</div>)}
 {activities.map((x,i)=><div className="evoPlanRowB4" key={x.id||i}><span><b>{x.title||x.type}</b><small>{shortDate(x.date)} · {x.type}</small></span><b>{number(x.min)==null?'—':decimal(+x.min)+' min'}</b></div>)}
 </Sheet>
}
const sourcesFor=(p,metric)=>{
 if(metric==='play')return {title:'Tiempo de ejecución',rows:p.rows.filter(x=>!offInstrument(x.b)&&timeCoverage(x.r).play).map(x=>({...x,display:duration(rowTimes(x.r).play)})),note:'Fase de tocar registrada o segundos declarados; no detección acústica.'}
 if(metric==='off')return {title:'Práctica sin instrumento',rows:p.rows.filter(x=>offInstrument(x.b)&&timeCoverage(x.r).play).map(x=>({...x,display:duration(rowTimes(x.r).play)})),note:'Canto, visualización, digitación, ritmo, escucha, análisis o memorización. No suma a la ejecución ni a los objetivos semanales de la técnica.'}
 if(metric==='session')return {title:'Sesiones registradas',sessions:p.sessions}
 if(metric==='planned')return {title:'Sesiones programadas',planned:p.planned}
 if(metric==='due')return {title:'Sesiones programadas hasta hoy',planned:p.due}
 if(metric==='completed')return {title:'Ejercicios del plan original',comparisons:p.original}
 if(metric==='external')return {title:'Actividades realizadas',activities:p.external}
 if(metric==='effort')return {title:'Esfuerzo percibido',rows:p.rows.filter(x=>!offInstrument(x.b)&&metricValue(measuredValue(x.r,'effort'),'effort')!==null).map(x=>({...x,display:metricValue(measuredValue(x.r,'effort'),'effort')+'/10'}))}
 if(metric==='fatigueBefore'||metric==='fatigueAfter'){const before=metric==='fatigueBefore';return {title:before?'Fatiga inicial':'Fatiga final',sessions:p.fatigue.filter(x=>(before?x.before:x.after)!==null).map(x=>x.s)}}
 if(metric==='coverage')return {title:'Cobertura de tiempos',rows:p.rows.map(x=>({...x,display:rowTimes(x.r).measured?duration(rowTimes(x.r).total):'Sin tiempo'}))}
 const title=({rest:'Descansos registrados',other:'Otros tiempos',unknown:'Tiempo sin clasificar',total:'Tiempo total registrado'})[metric]||'Registros'
 const has=x=>metric==='unknown'?rowTimes(x.r).unknown>0:!!timeCoverage(x.r)[metric]
 const rows=p.rows.filter(has).map(x=>({...x,display:duration(rowTimes(x.r)[metric])}))
 const sessions=p.sessions.filter(s=>metric==='unknown'?sessionTimes(s).unknown>0:metric==='total'?sessionTimes(s).measured:rows.some(x=>x.session===s)||metric==='rest'&&s.clockStats?.blockRest>0||metric==='other'&&s.clockStats?.countdown>0)
 return {title,...(p.whole?{sessions}:{rows}),note:'Consulta las mediciones del registro. Los tiempos ausentes no equivalen a cero.'}
}
function Stat({label,value,onClick,sub}){
 return <button className="evoStatB4" onClick={onClick}><small>{label}</small><strong>{value}</strong>{sub&&<span>{sub}</span>}<ChevronRight size={15}/></button>
}
function BarRows({rows,value,label,detail,onClick,format=duration,scale}){
 const max=scale??Math.max(1,...rows.map(x=>value(x)||0))
 return <div className="evoBarsB4">{rows.map((x,i)=><button className="evoBarB4" key={x.key||x.date+'-'+i} onClick={()=>onClick(x)}><span>{label(x)}<b>{format(value(x))}</b></span><span className="evoTrackB4"><i style={{width:Math.max(0,(value(x)||0)*100/max)+'%'}}/></span>{detail&&<small>{detail(x)}</small>}</button>)}</div>
}
// Apartado plegado: el título y una cifra a la vista; el resto, a un toque.
function Fold({title,note,children}){
 return <section className="fold53"><details><summary><h2>{title}</h2>{note&&<span>{note}</span>}</summary>{children}</details></section>
}
function Daily({p,drill}){
 if(!p.daily.length)return null
 const scale=Math.max(1,...p.daily.map(x=>x.time.total));const show=rows=><BarRows rows={rows} scale={scale} value={x=>x.time.measured?x.time.total:null} label={x=>short(x.date)} detail={x=>x.sessions.length+' '+(x.sessions.length===1?'sesión':'sesiones')} onClick={x=>drill({title:shortDate(x.date),...(p.whole?{sessions:x.sessions}:{rows:x.rows})})}/>
 return <Fold title="Tiempo por día" note={many(p.daily.length,'día')}>{show(p.daily.slice(-7))}{p.daily.length>7&&<details><summary>Ver los {p.daily.length-7} días anteriores</summary>{show(p.daily.slice(0,-7))}</details>}</Fold>
}
// Cada medida cuenta solo los registros de su modalidad: el tiempo sin instrumento no respalda una ejecución vacía.
export function timeDetail(rows,measure){
 const own=measure==='total'?rows:rows.filter(x=>offInstrument(x.b)===(measure==='off'))
 if(!own.length)return measure==='off'?'Solo práctica con instrumento':'Solo práctica sin instrumento'
 return own.filter(x=>measure==='total'?rowTimes(x.r).measured:timeCoverage(x.r).play).length+' de '+own.length+(own.length===1?' registro':' registros')+' con tiempo'
}
// Un cero anotado es un dato; `null` es que no consta.
export function timeValue(x,measure){
 if(measure==='total')return x.time.measured?x.time.total:null
 return x.rows.some(r=>offInstrument(r.b)===(measure==='off')&&timeCoverage(r.r).play)?x.time[measure]:null
}
function Distribution({p,drill,setExercise}){
 const [dimension,D]=useState('category'),[measure,M]=useState('play')
 const groups=p.distribution[dimension],value=x=>timeValue(x,measure)
 if(!groups.length)return null
 return <Fold title="Distribución"><label>Agrupar<select aria-label="Agrupar distribución" value={dimension} onChange={e=>D(e.target.value)}><option value="category">Categoría</option><option value="method">Método</option><option value="exercise">Ejercicio</option></select></label>
 <label>Tiempo<select value={measure} onChange={e=>M(e.target.value)}><option value="play">Ejecución</option>{p.coverage.off>0&&<option value="off">Sin instrumento</option>}<option value="total">Total del ejercicio</option></select></label>
 <BarRows rows={groups} value={value} label={x=>x.label} detail={x=>timeDetail(x.rows,measure)} onClick={x=>drill({title:x.label,rows:x.rows.map(r=>({...r,display:duration(measure!=='total'?(offInstrument(r.b)===(measure==='off')&&timeCoverage(r.r).play?rowTimes(r.r).play:null):rowTimes(r.r).measured?rowTimes(r.r).total:null)})),note:'Tiempo atribuido a los ejercicios, sin imputar preparación general ni descansos entre tandas.'})}/>
 {dimension==='exercise'&&<label>Analizar un ejercicio<select value="" onChange={e=>setExercise(e.target.value)}><option value="">Elegir ejercicio</option>{groups.map(g=><option value={g.key} key={g.key}>{g.label}</option>)}</select></label>}
 </Fold>
}
function Compliance({p,drill}){
 return <Fold title="Plan frente a ejecución" note={p.due.length?p.completed.length+' de '+p.due.length+' completadas':''}>
 <div className="evoStatsB4">
 <Stat label="Sesiones programadas" value={p.planned.length} sub={duration(p.plannedSeconds)+' previstos sin canceladas'} onClick={()=>drill(sourcesFor(p,'planned'))}/>
 <Stat label="Completadas hasta hoy" value={p.due.length?p.completed.length+'/'+p.due.length:'—'} sub={p.partial.length+' '+(p.partial.length===1?'incompleta':'incompletas')} onClick={()=>drill(sourcesFor(p,'due'))}/>
 <Stat label="Ejercicios originales completados" value={p.plannedExercises?p.completedExercises+'/'+p.plannedExercises:'—'} sub={ratio(p.completedExercises,p.plannedExercises)} onClick={()=>drill(sourcesFor(p,'completed'))}/>
 <Stat label="Sesiones con plan original" value={p.originalCoverage+'/'+p.original.length} sub="Cobertura de comparación" onClick={()=>drill(sourcesFor(p,'completed'))}/>
 </div><p className="sub">Agenda por fecha programada; ejecución por fecha real. Las sesiones futuras y las canceladas no entran en la cuenta de hoy. Los ejercicios añadidos o sustituidos no cuentan como originales completados.</p>
 </Fold>
}
function Fatigue({p,drill,limit,changeLimit}){
 if(!p.whole&&!p.rows.length)return null
 return <Fold title="Carga y sensaciones" note={p.effort.n?'Esfuerzo '+decimal(p.effort.value)+'/10':''}><div className="evoStatsB4">
 <Stat label="Esfuerzo /10" value={decimal(p.effort.value)} sub={many(p.effort.n,'registro')} onClick={()=>drill(sourcesFor(p,'effort'))}/>
 {p.whole&&<><Stat label="Fatiga inicial /10" value={decimal(p.fatigueBefore.value)} sub={sessionCount(p.fatigueBefore.n)} onClick={()=>drill(sourcesFor(p,'fatigueBefore'))}/><Stat label="Fatiga final /10" value={decimal(p.fatigueAfter.value)} sub={sessionCount(p.fatigueAfter.n)} onClick={()=>drill(sourcesFor(p,'fatigueAfter'))}/></>}
 </div>
 <details><summary>Tiempo y esfuerzo registrados juntos · {p.effortRows.length}</summary>{p.effortRows.length?p.effortRows.map(x=><RecordButton key={x.id+'-'+x.j} x={x} value={duration(rowTimes(x.r).play)+' · '+measuredValue(x.r,'effort')+'/10'} history={(session,j)=>drill({title:'Registro de carga',rows:[x]})}/>):<p>Sin registros con ambos valores.</p>}</details>
 {p.whole&&<details><summary>Fatiga por sesión · {p.fatigue.length}</summary><label>Mi aviso de fatiga final (opcional)<select value={limit??''} onChange={e=>changeLimit(e.target.value===''?null:+e.target.value)}><option value="">Sin aviso</option>{Array.from({length:11},(_,n)=><option key={n} value={n}>{n}/10</option>)}</select></label>
 {p.fatigue.map((x,i)=><button className="evoSourceB4" key={x.s.sessionId||i} onClick={()=>drill({title:'Fatiga · '+shortDate(x.date),sessions:[x.s]})}><span><b>{shortDate(x.date)} · {x.s.title}</b><small>Inicial {x.before??'—'} · Final {x.after??'—'} · Al volver {x.next??'—'}</small>{limit!=null&&x.after!=null&&x.after>=limit&&<small className="evoAlertB4">Alcanza tu límite personal ({limit}/10)</small>}</span><b>{x.playKnown?duration(x.time.play):'—'}</b></button>)}<p className="sub">Se muestran las tendencias juntas sin atribuir causalidad ni emitir diagnósticos.</p></details>}
 </Fold>
}
const metricNames={bpm:'Tempo (BPM)',rating:'Valoración /5',quality:'Sonido /5',control:'Control /5',effort:'Esfuerzo /10',play:'Ejecución (s)',duration:'Tiempo registrado (min)',attempt:'Intentos',ok:'Limpios'}
function ExerciseProgress({d,p,drill}){
 const [condition,C]=useState(''),[metric,M]=useState('bpm'),[note,N]=useState('')
 const groups=conditions(p.rows),g=groups.find(x=>x.id===condition)||groups[0]
 if(!g)return <section><h2>Progreso del ejercicio</h2><p>No hay resultados para este ejercicio en el periodo.</p></section>
 const available=Object.keys(metricNames).filter(k=>metricEvidence(g.rows,k).length),k=available.includes(metric)?metric:available[0],points=k?metricEvidence(g.rows,k):[]
 const tempo=metricEvidence(g.rows,'bpm'),good=tempo.filter(satisfactory),noteRows=noteEvidence(g.rows),notes=[...new Set(noteRows.map(x=>x.note))]
 const filtered=note&&notes.includes(note)?noteRows.filter(x=>x.note===note):noteRows
 return <section className="progress203"><h2>Progreso del ejercicio</h2>
 {groups.length>1&&<label>Condiciones<select value={g.id} onChange={e=>{C(e.target.value);N('')}}>{groups.map((x,i)=><option key={x.id} value={x.id}>{i+1}. {x.label.length>110?x.label.slice(0,107)+'…':x.label} · {many(x.rows.length,'registro')}</option>)}</select></label>}
 {available.length?<><label>Indicador<select value={k} onChange={e=>M(e.target.value)}>{available.map(k=><option key={k} value={k}>{metricNames[k]}</option>)}</select></label>
 <BarRows rows={points.map((x,i)=>({...x,key:x.id+'-'+x.j+'-'+i}))} value={x=>x.value} format={decimal} label={x=>shortDate(x.date)} detail={x=>metricValue(x.r.rating,'rating')!==null?'Valoración '+x.r.rating+'/5':undefined} onClick={x=>drill({title:metricNames[k],rows:[{...x,display:decimal(x.value)}]})}/></>:<p>Sin medidas numéricas comparables.</p>}
 <details><summary>Parámetros de las condiciones seleccionadas</summary><p>{g.label}</p><p className="sub">Se comparan registros en condiciones equivalentes; no se mezclan variantes ni recorridos distintos.</p></details>
 {g.rows.some(x=>x.r.reg)&&<details><summary>Registro declarado</summary>{g.rows.filter(x=>x.r.reg).map(x=><RecordButton key={x.id+'-'+x.j} x={x} value={x.r.reg+(satisfactory(x)?' · satisfactorio':'')} history={(session,j)=>drill({title:'Registro trabajado',rows:[x]})}/>)}</details>}
 {g.rows.some(x=>x.r.roundAttempts?.length)&&<details><summary>Intentos de series</summary>{g.rows.flatMap(x=>(x.r.roundAttempts||[]).map((a,i)=><button key={x.id+'-'+x.j+'-'+a.id} className="evoSourceB4" onClick={()=>drill({title:'Intento de la serie',rows:[x]})}><span><b>Vuelta {a.round} · intento {i+1}</b><small>{shortDate(x.date)} · {({valid:'Válido',discarded:'Descartado',unrated:'Sin valorar'})[a.mark]}</small></span><b>{duration(a.on)}<small>Descanso {duration(a.off)}</small></b></button>))}</details>}
 <LearningHistory d={d} rows={g.rows} now={today()} id={exerciseId(g.rows[0].b)} drill={drill}/>
 {!offInstrument(g.rows[0].b)&&<details><summary>Máximos observados (opcional)</summary><div className="evoStatsB4"><Stat label="Tempo trabajado" value={tempo.length?Math.max(...tempo.map(x=>x.value))+' BPM':'—'} onClick={()=>drill({title:'Tempo trabajado',rows:tempo.map(x=>({...x,display:x.value+' BPM'}))})}/><Stat label="Tempo satisfactorio" value={good.length?Math.max(...good.map(x=>x.value))+' BPM':'—'} sub="Valoración 4–5" onClick={()=>drill({title:'Tempo satisfactorio',rows:good.map(x=>({...x,display:x.value+' BPM'}))})}/></div></details>}
 {noteRows.length>0&&<><h3>Notas largas · intentos</h3><div className="evoStatsB4"><Stat label="Notas con tiempo ejecutado" value={new Set(noteRows.filter(x=>x.on>0).map(x=>x.note)).size} onClick={()=>drill({title:'Registro trabajado',rows:[...new Set(noteRows.filter(x=>x.on>0).map(x=>x.row))]})}/><Stat label="Notas valoradas Bien" value={new Set(noteRows.filter(x=>x.mark==='Bien').map(x=>x.note)).size} onClick={()=>drill({title:'Registro satisfactorio',rows:[...new Set(noteRows.filter(x=>x.mark==='Bien').map(x=>x.row))]})}/></div>
 <label>Nota<select value={notes.includes(note)?note:''} onChange={e=>N(e.target.value)}><option value="">Todas</option>{notes.map(n=><option key={n}>{n}</option>)}</select></label>
 {filtered.map((x,i)=><button key={i} className="evoSourceB4" onClick={()=>drill({title:'Intento · '+x.note,rows:[x.row]})}><span><b>{x.note} · {x.mark}</b><small>{shortDate(x.row.date)} · Previsto {x.plannedOn} s / {x.plannedOff} s · {x.referenceTempo} BPM de referencia</small><small>Dinámica prescrita: {dynamicsText(x)}</small></span><b>{secondsText(x.on)}<small>Descanso real {secondsText(x.off)}</small></b></button>)}</>}
 </section>
}
// Una valoración suelta se lee como cifra; las series conservan su texto entero.
const rated=lines=>lines.length===1&&/^Valoración general · \d/.test(lines[0])?lines[0]:''
export function RecentResults({rows,history,drill}){
 const {shown,rest}=recentResults(rows),missed=rest.filter(x=>x.missed).length
 if(!shown.length)return <section><h2>Resultados del periodo</h2>
 <p className="sub">{rows.length?'Para ver aquí un resultado, anota una valoración o cómo ha salido una serie.':'Aún no hay resultados para esta selección. Prueba otro periodo o cambia los filtros.'}</p></section>
 const more=()=>drill({title:'Más resultados del periodo',rows:rest.map(x=>({...x.row,display:x.missed?'No conseguido':undefined})),note:'Los demás ejercicios con un resultado anotado, del más reciente al más antiguo.'})
 return <section><div className="row" style={{margin:'0 0 12px',flexWrap:'nowrap'}}><h2 style={{margin:0}}>Resultados del periodo</h2>{rest.length>0&&<button type="button" className="flat" style={{marginBlock:-11,paddingInline:0,gap:2,flex:'none'}} aria-label={'Ver '+many(rest.length,'resultado')+' más del periodo'} onClick={more}>{rest.length} más<ChevronRight size={17} aria-hidden="true"/></button>}</div>
 {shown.map(({row,lines})=>{
  const identity=exerciseIdentity(row.b,row.r)
  return <button type="button" className="evoSourceB4 resultRow203" key={row.id+'-'+row.j} onClick={()=>history(row.session,row.j)}>
   <TechIcon c={row.b.c}/>
   <span className="result203"><b>{identity.title}</b><small>{[short(row.date),identity.method,practiceLabel(row.b)].filter(Boolean).join(' · ')}</small>
   {lines.filter(x=>x!==rated(lines)).map((line,i)=><small className="line203" key={i}>{line}</small>)}</span>
   {rated(lines)?<span className="rate203"><span className="srOnly203">{rated(lines)}</span><b aria-hidden="true">{rated(lines).match(/\d+/)[0]}<small>/5</small></b></span>:<ChevronRight size={17} aria-hidden="true"/>}
  </button>
 })}
 {missed>0&&<p className="sub">Entre los demás hay {missed} no {missed===1?'conseguido':'conseguidos'}.</p>}
 </section>
}
export function EvolutionSummary({d,p,f,set,week,history,openPlan,copy,download,update}){
 const [source,S]=useState(null),drill=x=>S(x)
 const t=p.times,practised=(f.exercise?projection(d,{...f,exercise:''},today()):p).distribution.exercise
 const stat=(label,key,value,sub)=> <Stat label={label} value={value} sub={sub} onClick={()=>drill(sourcesFor(p,key))}/>
 return <>
 {practised.length>0&&<label className="pick203"><span><ChartSpline size={20} aria-hidden="true"/>Progreso de un ejercicio</span><b aria-hidden="true">{practised.find(x=>x.key===f.exercise)?.label||'Elige un ejercicio'}</b><ChevronDown size={24} aria-hidden="true"/><select aria-label="Ver el progreso de un ejercicio" value={practised.some(x=>x.key===f.exercise)?f.exercise:''} onChange={e=>set({...f,exercise:e.target.value})}><option value="">Elige un ejercicio</option>{practised.map(x=><option value={x.key} key={x.key}>{x.label}</option>)}</select></label>}
 {f.exercise&&<ExerciseProgress key={f.exercise} d={d} p={p} drill={drill}/>}
 <RecentResults rows={p.rows} history={history} drill={drill}/>
 <CheckList d={d} now={today()} drill={drill}/>
 <h2 className="group202">Plan y sensaciones</h2>
 <div className="plain202"><Compliance p={p} drill={drill}/><Fatigue p={p} drill={drill} limit={d.fatigueLimit} changeLimit={v=>{if(v===null)delete d.fatigueLimit;else d.fatigueLimit=v;update()}}/></div>
 <details className="data203"><summary><Clock3 size={18} aria-hidden="true"/>Tiempos y datos</summary>
 <div className="plain202"><Fold title="Sesiones y tiempos" note={sessionCount(p.sessions.length)}>
 <div className="evoPrimaryB4"><div className="evoStatsB4">
 {stat('Ejecución','play',p.coverage.play?duration(t.play):'—',p.coverage.play+'/'+p.rows.filter(x=>!offInstrument(x.b)).length+' ejercicios con dato')}
 {p.coverage.off>0&&stat('Sin instrumento','off',duration(t.off),'Tiempo separado de la ejecución')}{stat('Total registrado','total',t.measured?duration(t.total):'—')}{stat('Sesiones','session',p.sessions.length,p.sessions.filter(s=>s.partial).length+' '+(p.sessions.filter(s=>s.partial).length===1?'incompleta':'incompletas'))}
 </div><details className="detail53"><summary>Descansos y detalle del tiempo</summary><div className="evoMetaB4"><button className="flat" onClick={()=>drill(sourcesFor(p,'rest'))}>Descansos: {p.coverage.rest||p.coverage.blockRest?duration(t.rest):'—'}</button><button className="flat" onClick={()=>drill(sourcesFor(p,'other'))}>Otros: {p.coverage.other||p.coverage.countdown?duration(t.other):'—'}</button><button className="flat" onClick={()=>drill(sourcesFor(p,'unknown'))}>Sin clasificar: {t.measured?duration(t.unknown):'—'}</button></div>
 <p className="sub">{p.coverage.measured} de {p.coverage.registered} ejercicios con tiempo registrado. {many(p.activeDays,'día')} con registros{p.days!=null?' de '+p.days+' transcurridos':''}.{p.restDays.length?' '+many(p.restDays.length,'día etiquetado','días etiquetados')+' de descanso.':''}</p></details>

 {p.external.length>0&&<button className="evoSourceB4" onClick={()=>drill(sourcesFor(p,'external'))}><span><b>Actividades externas</b><small>Separadas de Estudio · {p.externalCoverage}/{p.external.length} con duración</small></span><b>{p.externalCoverage?duration(p.externalMinutes*60):'—'}<ChevronRight size={17}/></b></button>}</div>
 </Fold>
 <GoalHistory {...{d,p,f,set,drill}}>{week}</GoalHistory>
 <Daily p={p} drill={drill}/><Distribution p={p} drill={drill} setExercise={exercise=>set({...f,exercise})}/></div>
 <div className="plain202"><Fold title="Compartir datos"><div className="grid"><button onClick={()=>copy(JSON.stringify(periodExport(p),null,2))}>Copiar para ChatGPT</button><button onClick={()=>download(periodExport(p))}>Exportar selección</button></div></Fold></div></details>
 <SourceSheet source={source} close={()=>S(null)} {...{history,openPlan}}/>
 </>
}
export function EvolutionCompare({d,p,f,second,setSecond,history,openPlan,copy}){
 const [source,S]=useState(null),q=projection(d,{...second,category:f.category,method:f.method,exercise:f.exercise},today())
 const rows=[
 ['Sesiones registradas',x=>x.sessions.length,'session'],
 ['Días con registro',x=>x.activeDays,'session'],['Días transcurridos',x=>x.days,null],
 ['Ejecución',x=>x.coverage.play?duration(x.times.play):'—','play'],
 ['Sin instrumento',x=>x.coverage.off?duration(x.times.off):'—','off'],
 ['Descansos',x=>x.coverage.rest||x.coverage.blockRest?duration(x.times.rest):'—','rest'],
 ['Otros tiempos',x=>x.coverage.other||x.coverage.countdown?duration(x.times.other):'—','other'],
 ['Sin clasificar',x=>x.times.measured?duration(x.times.unknown):'—','unknown'],
 ['Total registrado',x=>x.times.measured?duration(x.times.total):'—','total'],
 ['Ejecución por día transcurrido',x=>x.days&&x.coverage.play?duration(x.times.play/x.days):'—','play'],
 ['Cobertura de tiempo',x=>x.coverage.measured+'/'+x.coverage.registered,'coverage'],
 ['Completadas / programadas hasta hoy',x=>x.completed.length+'/'+x.due.length,'due'],
 ['Ejercicios originales completados',x=>x.completedExercises+'/'+x.plannedExercises,'completed'],
 ['Esfuerzo /10',x=>decimal(x.effort.value),'effort'],
 ['Fatiga final /10',x=>decimal(x.fatigueAfter.value),'fatigueAfter']
 ]
 const firstLabel=p.range?.from?short(p.range.from)+' – '+short(p.range.to):'Periodo A'
 return <><section className="compare205"><h2>Comparar periodos</h2><div className="side205"><b>A</b><p>{firstLabel}<small>Se cambia arriba, en el periodo.</small></p></div><div className="side205"><b>B</b><PeriodFields compact d={d} f={second} set={setSecond}/></div>{!q.range&&<p role="alert">Selecciona un intervalo válido para B.</p>}
 <div className="evoCompareB4"><table><colgroup><col style={{width:'auto'}}/><col/><col/></colgroup><thead><tr><th>Indicador</th><th>A</th><th>B</th></tr></thead><tbody>{rows.map(([label,fn,key])=><tr key={label}><th>{label}</th>{[p,q].map((x,i)=><td key={i}>{!x.range?'—':key?<button aria-label={label+' periodo '+(i?'B':'A')} onClick={()=>S(sourcesFor(x,key))}>{fn(x)??'—'}</button>:fn(x)??'—'}</td>)}</tr>)}</tbody></table></div><p className="sub">Los totales no se interpretan como mejora. La media por día usa días naturales transcurridos del intervalo elegido; «Todo» no tiene denominador. Se conservan las coberturas de cada medida.</p>
 <button className="wide" disabled={!q.range} onClick={()=>copy(JSON.stringify({A:periodExport(p),B:periodExport(q)},null,2))}>Copiar comparación para ChatGPT</button></section>
 {f.exercise&&<section><h2>Mismas condiciones</h2>{conditions(p.rows).filter(a=>conditions(q.rows).some(b=>b.id===a.id)).map(a=>{const b=conditions(q.rows).find(b=>b.id===a.id);return <details key={a.id}><summary>{a.label}</summary><div className="grid">{[a,b].map((g,i)=><div key={i}><h3>Periodo {i?'B':'A'}</h3>{g.rows.map(x=><RecordButton key={x.id+'-'+x.j} x={x} history={history} value={measuredValue(x.r,'bpm')?measuredValue(x.r,'bpm')+' BPM':undefined}/>)}</div>)}</div></details>})}<p className="sub">Solo grupos con la misma identidad y configuración en ambos periodos.</p></section>}
 <SourceSheet source={source} close={()=>S(null)} {...{history,openPlan}}/></>
}
export function GoalHistory({d,p,f,set,drill,children}){
 const now=today(),groups=goalHistory(d,p,f,now,true)
 if(!groups.length)return children||null
 const {from,to}=p.range
 const move=n=>set({...f,period:'custom',from:addDays(from,n),to:addDays(to,n)})
 return <Fold title="Tiempo por técnica" note={from>now?'Semana futura':to>=now?'Semana en curso':'Semana finalizada'}>
 <p className="sub">Del {short(from)} al {short(to)}. Lo tocado frente al plan guardado.</p>
 {groups.map(g=>{
 const apart=!g.rows.length&&p.rows.some(x=>+x.b.c===g.c&&offInstrument(x.b)&&x.date<=now)
 const label=g.seconds==null?apart?'Sin tiempo con instrumento':'Sin tiempo registrado':duration(g.seconds)
 const target=g.target>0?' de '+duration(g.target*60):''
 const status=g.open?'Sesión abierta fuera del cálculo':g.missing?g.missing+' sin duración':g.target==null?'Sin plan semanal guardado':g.target===0?'Sin minutos asignados':g.delta==null?'Sin datos para comparar':g.delta===0?'Tiempo previsto alcanzado':duration(Math.abs(g.delta))+(g.delta>0?' por encima del plan':' por debajo del plan')
 return <details key={g.c} className="goalRow712">
 <summary><span><b>{g.title}</b><small>{g.title===g.name?'Plan semanal':g.name}{g.reference>0&&g.reference!==g.target?' · Meta actual '+g.reference+' min':''}</small></span>
 <strong>{g.seconds==null&&g.target>0?<>Plan de {duration(g.target*60)}<small>{label}</small></>:label+target}</strong>
 {g.target>0&&g.seconds!=null&&<progress aria-label={g.name} max={g.target*60} value={Math.min(g.seconds,g.target*60)}/>}
 </summary>
 <small>{status}</small>
 {apart&&<small>La práctica sin instrumento de esta técnica se cuenta aparte.</small>}
 {g.unavailable&&<small>El ejercicio semanal ya no está disponible en Biblioteca.</small>}
 {!!g.parts.length&&<details className="split741"><summary>Tiempo por ejercicio · {g.parts.length}</summary>
 {g.parts.map(part=><button className="wide flat" key={part.id} disabled={!part.rows.length} onClick={()=>drill({title:part.label,note:'Registros de este ejercicio durante la semana.',rows:part.rows.map(x=>({...x,display:rowTimes(x.r).measured?duration(rowTimes(x.r).total):'Sin duración'}))})}>
 <span><b>{part.roles.join(' · ')||'Otro ejercicio'}</b><small>{part.label}</small></span>
 <span>{part.seconds!=null?duration(part.seconds):part.rows.length?'Sin duración':'Sin registros'}{!!part.missing&&part.seconds!=null&&<small>{part.missing} sin tiempo</small>}</span>
 </button>)}
 <small>Los minutos suman para la técnica. Cada ejercicio conserva sus propios registros, aunque se haya tocado a otro tempo.</small>
 </details>}
 {qualityPanel(g.rows,drill)} {g.rows.length>0&&<button className="wide soft" onClick={()=>drill({title:g.name+' · '+short(from),note:'Duración total por ejercicio, incluidos sus descansos internos.',rows:g.rows.map(x=>({...x,display:rowTimes(x.r).measured?duration(rowTimes(x.r).total):'Sin duración'}))})}>Ver {many(g.rows.length,'registro')} <ChevronRight size={16}/></button>}
 </details>
 })}
 <p className="sub">Tiempo de toda la categoría en sesiones cerradas, incluidos descansos internos. Se compara con el plan guardado de esa semana. El tiempo por sí solo no mide la calidad.</p>
 {children}
 <div className="grid"><button onClick={()=>move(-7)}>Semana anterior</button>{to<now?<button onClick={()=>move(7)}>Semana siguiente</button>:from>now?<button onClick={()=>set({...f,period:'week'})}>Esta semana</button>:null}</div>
 </Fold>
}

function qualityPanel(rows,drill){
 const groups=qualityGroups(rows)
 if(!groups.length)return null
 return <details className="quality713"><summary>Calidad por ejercicio</summary>
 {groups.map(x=><div key={x.id}>
 <b>{x.name}</b><small>{x.method} · {x.label}</small>
 <strong>{x.bpm?x.bpm+' BPM registrados':x.mixed?'Tempos distintos':'Tempo sin registrar'}</strong>
 <ul>{x.stats.map(s=><li key={s.text}>{s.text}{s.count<x.rows.length&&<small>Con dato en {s.count} de {x.rows.length}</small>}</li>)}</ul>
 {x.notes.length>0&&<small>{x.rows.length===1?x.notes.join(' · '):'Consulta los registros para ver los datos de las series y los avisos.'}</small>}
 {x.bpm&&<p>{x.days.length===0?'Sin ejecuciones completas':x.evidence}</p>}
 <button onClick={()=>drill({title:x.name,note:(x.bpm?x.bpm+' BPM · ':'')+'Incluye datos de las series cuando falta el total del ejercicio. Pulsa un registro para ver sus detalles.',rows:x.rows})}>Ver registros ({x.rows.length}) <ChevronRight size={16}/></button>
 </div>)}
 <small>Sin esfuerzo general se usa el máximo anotado en las series. Los intentos se cuentan una sola vez. Para comparar el tempo se toma la última ejecución completa de cada día en sesiones completas. La planificación revisa también la carga.</small>
 </details>
}
