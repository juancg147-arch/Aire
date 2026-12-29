// @ts-nocheck
'use client'
import {dayText} from './words.mjs'
import {GoalFields} from './PersonalGoal'
import {MonthGrid,State} from './AgendaViews'
import {entriesOn,dateText,dayLabel,calendarFlags} from './agenda.mjs'
import {calendarEntries,evolutionCalendarFlags,isExerciseFilter,metricEvidence} from './evolution.mjs'
import {noteResults,hasNoteResults,noteRoute} from './notes.mjs'
import {exerciseIdentity} from './presentation.mjs'
import {useState,useEffect,useRef} from 'react'
import {key,notes} from './engine.mjs'
import {total,rows,sectionName} from './blocks.mjs'
import {today,start,timeline,categories} from './model'
import {minutes,adapt,recommend,interval,totals,modeNames,logs,exKey} from './practice.mjs'
const clock=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')
export function Adapt({p,begin}){
 const [fat,F]=useState(''),[time,T]=useState(minutes(p)),[extra,E]=useState(false),[choice,C]=useState(null)
 const suggestion=recommend(fat,time,minutes(p),extra),mode=choice??suggestion
 const draft=adapt(p,mode,time)
 return <details className="prep"><summary>Adaptar la sesión de hoy</summary>
 <p>La plantilla queda intacta. Esta variante cuenta como una sesión al cerrarla.</p>
 <div className="grid"><label>Fatiga inicial /10<input type="number" inputMode="numeric" min="0" max="10" value={fat} onChange={e=>{if(+e.target.value>=0&&+e.target.value<=10){F(e.target.value);C(null)}}}/></label>
 <label>Tiempo de estudio disponible<input type="number" inputMode="numeric" min="1" max="1440" value={time} onChange={e=>{let n=e.target.value;if(n===""||Number.isInteger(+n)&&+n>=1&&+n<=1440){T(n===""?"":+n);C(null)}}}/></label></div>
 <label className="check"><input type="checkbox" checked={extra} onChange={e=>{E(e.target.checked);C(null)}}/>Ensayo o actuación exigente cerca</label>
 <p className="hint">Sugerencia · {modeNames[suggestion]}. {suggestion===3?'Prioriza descansar. Si hay dolor o pérdida de control, no toques.':suggestion===2?'Menos repeticiones, zona media y más pausas.':suggestion===1?'Se conserva el orden y se acortan los bloques.':'Mantén tu plan si te encuentras cómodo.'}</p>
 <label>Tu elección<select value={mode} onChange={e=>C(+e.target.value)}>{modeNames.map((x,i)=><option key={i} value={i}>{x}</option>)}</select></label>
 <b>{minutes(draft)} min de estudio {draft.groups?'· '+(total(draft)-minutes(draft))+' descanso · '+total(draft)+' total':''}</b>
 {draft.groups?.map((g,i)=><div className="adaptGroup" key={i}><small>{sectionName(draft,i)}</small><p>{rows(draft,i).map(b=>b.method+' · '+b.name+' ('+b.min+' min)').join(' / ')}</p>{i<draft.groups.length-1&&<p className="note">Descanso · {g.pause} min</p>}</div>)}
 {!!draft.items.length&&!draft.groups&&<p>{draft.items.map(b=>b.method+' · '+b.name+' ('+b.min+' min)').join(' / ')}</p>}
 <button className="wide dark" disabled={!draft.items.length||!+time} onClick={()=>begin({...start(draft),before:fat,timer:{at:0,pos:0,left:timeline(minutes(draft))[0]*60}})}>Preparar sesión sin arrancar el reloj</button>
 </details>
}
function HistoryChart({same,show}){
 const [view,V]=useState(0),[metric,M]=useState('bpm')
 const metrics=[['bpm','Tempo (BPM)'],['rating','Valoración /5'],['quality','Sonido /5'],['control','Control /5'],['effort','Esfuerzo /10'],['play','Ejecución (s)']]
 const has=x=>x!==''&&x!=null&&Number.isFinite(+x)
 const available=metrics.filter(([k])=>metricEvidence(same,k).length>=2),k=available.some(a=>a[0]===metric)?metric:available[0]?.[0]
 const data=k?metricEvidence(same.slice().reverse(),k).map(x=>({date:x.date,v:x.value})):[]
 const lo=data.length?Math.min(...data.map(x=>x.v)):0,hi=data.length?Math.max(...data.map(x=>x.v)):1,min=lo===hi?Math.max(0,lo-1):lo,max=lo===hi?hi+1:hi
 const points=data.map((x,i)=>[35+i*245/Math.max(1,data.length-1),142-(x.v-min)*115/(max-min)])
 return <><div className="tabset"><button className={!view?'current':''} onClick={()=>V(0)}>Listado</button><button className={view?'current':''} onClick={()=>V(1)}>Gráfica</button></div>{!view?same.map((x,i)=><section key={i}>{show(x)}</section>):!available.length?<p>No hay dos valores comparables para una misma medida.</p>:<><label>Indicador<select value={k} onChange={e=>M(e.target.value)}>{available.map(([k,label])=><option key={k} value={k}>{label}</option>)}</select></label><div className="historyChart81"><svg viewBox="0 0 310 176" role="img" aria-label="Evolución de los valores registrados">
 <g stroke="#d7e5e2" fill="none">{[27,84.5,142].map(y=><path key={y} d={'M35 '+y+'H280'}/>)}</g><g fill="#617674" fontSize="10"><text x="1" y="31">{max}</text><text x="1" y="146">{min}</text><text x="35" y="166">{data[0]?.date?.slice(5)}</text><text x="280" y="166" textAnchor="end">{data.at(-1)?.date?.slice(5)}</text></g><polyline points={points.map(x=>x.join(',')).join(' ')} stroke="#28766b" strokeWidth="2.5" fill="none"/>{points.map(([x,y],i)=><circle key={i} cx={x} cy={y} r="4" fill="#28766b"><title>{data[i].date+' · '+data[i].v}</title></circle>)}</svg></div><p className="note">Solo registros de la misma referencia, variante, registro y configuración de serie. Sin estimar valores ausentes.</p></>}</>
}
export function Previous({list,b,desc,full=false}){
 const matches=list.filter(x=>x.key===exKey(b)||exKey(x.b)===exKey(b)),same=matches.filter(x=>key(x.b,x.r)===key(b)),other=matches.filter(x=>!same.includes(x))
 const show=x=><><b>{dayText(x.date)}</b><p>{[x.r.ref||x.b.ref,x.r.variant||x.b.variant,x.r.sub||x.b.sub,x.r.reg||x.b.reg].filter(Boolean).join(' · ')}</p><p>{desc(x.r)||'Hecho sin valores'} {hasNoteResults(x.r)&&noteResults(x.b,x.r).map((v,i)=>v&&noteRoute(x.b,x.r)[i].note+' '+v).filter(Boolean).join(' · ')}</p></>
 if(!matches.length)return full?<p>Sin registros de este ejercicio.</p>:null
 return <>{same.length?<div className="hint"><small>Último resultado comparable</small>{show(same[0])}</div>:<p className="note">Sin registros en estas mismas condiciones.</p>}
 {same.length>1&&<details><summary>Historial comparable · {same.length}</summary><HistoryChart same={same} show={show}/></details>}
 {!!other.length&&<details><summary>Otras variantes · {other.length}</summary><p className="note">No son comparaciones directas de tempo o rendimiento.</p>{other.map((x,i)=><section key={i}>{show(x)}</section>)}</details>}</>
}
const byDate=(x,y)=>(y.date||'').localeCompare(x.date||'')
export function Tasks({d,update}){
 const a=d.ensayos.filter(x=>x.type==='Clase'&&!x.closed&&(x.task||x.correction)&&!x.future).sort(byDate)
 return a.length?<section className="notepad"><small>Del profesor · pendiente</small>{a.map((x,i)=><div key={i}><b>{dayText(x.date)} · {x.title||'Clase'}</b><p>{x.correction}</p><p>{x.task}</p><button onClick={()=>{x.closed=true;update()}}>Marcar como consolidado</button></div>)}</section>:null
}
export function Agenda({d,update,fields,initialDay,setDay,openPlan,history,filters={category:'',cycle:''}}){
 const [localDate,Y]=useState(initialDay||today()),[filter,F]=useState(!!initialDay),day=initialDay||localDate,changeDay=setDay||Y
 const flags=date=>evolutionCalendarFlags(d,date,filters),external=!filters.cycle&&!isExerciseFilter(filters)
 const show=x=>external&&(!filter||day===x.date)
 const next=d.ensayos.filter(x=>x.future&&show(x)).sort(byDate).reverse(),made=d.ensayos.filter(x=>!x.future&&show(x)).sort(byDate)
 const [pick,A]=useState(0),[other,B]=useState(1)
 const past=d.ensayos.filter(x=>!x.future&&x.type==='Clase').sort(byDate)
 const options=past.map((x,i)=><option key={i} value={i}>{dayText(x.date)} · {x.title||'Clase '+(past.length-i)}</option>)
 function add(type){d.ensayos.unshift({type,date:day||today(),future:day>today()||type==='Actuación',id:crypto.randomUUID()});update()}
 function card(x,i){return <details key={x.id||i}><summary>{x.type||'Ensayo'} · {dayText(x.date)}<div className="sub">{x.title||'Sin título'} · {x.future?'Previsto':(x.min||'—')+' min'}</div></summary>
 {fields(x,'date title min effort reg before after note')}
 {x.type==='Clase'&&<>{fields(x,'correction task checkup')}<label className="check"><input type="checkbox" checked={!!x.closed} onChange={e=>{x.closed=e.target.checked;update()}}/>Consolidado</label></>}
 <label className="check"><input type="checkbox" checked={!!x.future} onChange={e=>{x.future=e.target.checked;update()}}/>Pendiente · excluir de la carga</label>
 <button onClick={()=>{if(confirm('¿Eliminar esta actividad?')){d.ensayos.splice(d.ensayos.indexOf(x),1);update()}}}>Eliminar actividad</button></details>}
 return <><MonthGrid day={day} setDay={date=>{changeDay(date);F(true)}} flags={flags}/>
 <section><div className="row"><h3>{dateText(day)}</h3>{filter&&<button className="flat" onClick={()=>F(false)}>Todas las citas</button>}</div>
 {calendarEntries(d,day,filters).map(x=><div className="agendaExerciseB2" key={x.key}><div><b>{x.p.title}</b> <State state={x.state}/>{x.scopeLabel&&<small className="sub">{x.scopeLabel}</small>}</div>{x.session?.done?<button onClick={()=>history?.(x.session,filters.exercise?(x.matching[0]??null):null)}>Registro</button>:<button onClick={()=>openPlan?.(x.session?.pid||x.p.id)}>Plan</button>}</div>)}
 </section>
 {external?<><h3>Añadir · {dateText(day||today())}</h3>
 <div className="row">{['Clase','Ensayo','Actuación'].map(x=><button className="dark" key={x} onClick={()=>add(x)}>+ {x}</button>)}</div>
 <p>Abre la actividad para completar sus datos. Marca como pendiente cualquier cita futura.</p>
 <Tasks d={d} update={update}/>
 <details><summary>Comparar clases</summary>{past.length<2?<p>Registra dos clases realizadas para compararlas.</p>:<><div className="grid">{[pick,other].map((k,i)=><label key={i}>Clase {i+1}<select value={k} onChange={e=>(i?B:A)(+e.target.value)}>{options}</select></label>)}</div>
 {pick===other?<p>Elige dos clases diferentes.</p>:<table><thead><tr><th>Aspecto</th>{[pick,other].map(k=><th key={k}>{past[k]&&dayText(past[k].date)}</th>)}</tr></thead><tbody>{Object.entries({correction:'Corrección',task:'Tarea',checkup:'Avance',after:'Fatiga',note:'Notas'}).map(([k,v])=><tr key={k}><th>{v}</th><td>{past[pick]?.[k]||'—'}</td><td>{past[other]?.[k]||'—'}</td></tr>)}</tbody></table>}</>}</details>
 {!!next.length&&<><h3>Próximas citas</h3>{next.map(card)}</>}
 {!!made.length&&<><h3>Realizadas</h3>{made.map(card)}</>}
 {!next.length&&!made.length&&<p className="sub">{filter?'Sin clases, ensayos ni actuaciones este día.':'Todavía no hay clases, ensayos ni actuaciones.'}</p>}</>:<p className="sub">Quita los filtros para consultar y gestionar clases, ensayos y actuaciones.</p>}</>
}
export function Goals({d,fields,update}){
 return <details><summary>Objetivos técnicos y revisión</summary><p>Elige una frase de referencia, anota tu criterio de calidad y fija cuándo revisarla.</p>
 <button onClick={()=>{d.goals??=[];d.goals.unshift({date:today()});update()}}>+ Objetivo</button>
 {(d.goals||[]).map((g,i)=><section key={i}>{fields(g,'title date task checkup')}<GoalFields d={d} g={g} update={update}/><label className="check"><input type="checkbox" checked={!!g.closed} onChange={e=>{g.closed=e.target.checked;update()}}/>Conseguido</label>
 <button onClick={()=>{if(confirm('¿Eliminar este objetivo?')){d.goals.splice(i,1);update()}}}>Eliminar</button></section>)}</details>
}
