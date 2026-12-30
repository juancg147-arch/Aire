// @ts-nocheck
'use client'
import {useState} from 'react'
import {dateText,addDays,validDay} from './agenda.mjs'
import {Identity} from './ExerciseIdentity'
import {registerKinds,tempos,sequence,stepText,followUps,checkText,registerHistory,difficulties,outcomes} from './learning.mjs'
import {exerciseFacts,noteFacts,samePractice} from './trainer.mjs'
import {attemptsOf,exerciseProgress} from './progress.mjs'
import {progressReading,changeReading,registerReading,periodReading,hasReading} from './progress-text.mjs'
import {exerciseId} from './identity.mjs'
import {hasNoteResults} from './notes.mjs'
import {historyKey,rowRef} from './evolution.mjs'
import {libraryProfiles} from './knowledge/library-profiles.mjs'
import {materialContext,repeatedDifficulties} from './material-context.mjs'
const short=d=>dateText(d,{day:'numeric',month:'short'})
export function CheckList({d,now,drill}){
 const rows=followUps(d,now).filter(x=>['due','pending'].includes(x.status)).sort((a,b)=>a.on.localeCompare(b.on))
 if(!rows.length)return null
 return <section><h2>Por comprobar</h2><p className="sub">Fechas que elegiste para ver si una mejora se mantiene.</p>
 {rows.map((x,i)=><button className="evoSourceB4" key={i} onClick={()=>drill({title:'Registro de partida',rows:[x.row]})}><span><Identity b={x.row.b} r={x.row.r} raw meta={false}/><small>{checkText[x.status]} · {short(x.on)}</small></span><b>{tempos(x.row.r).good?tempos(x.row.r).good+' BPM':''}</b></button>)}</section>
}
// Qué cambia entre dos condiciones. Elegirlas es solo una forma de mirar: no se guarda.
export function ConditionChange({progress,attempts,conditions,open}){
 // De la anterior a la más reciente; si coinciden en el día, por orden de aparición.
 const [b,a]=conditions,first=a.last===b.last&&a.key>b.key?[b.key,a.key]:[a.key,b.key]
 const [pair,P]=useState(first),title=k=>conditions.find(x=>x.key===k)?.title
 // Tras corregir un registro puede quedar una condición menos.
 const [from,to]=pair.every(k=>title(k))?pair:first
 const r=from!==to&&changeReading(progress,attempts,from,to)
 return <>{[from,to].map((k,i)=><label key={i}>{i?'Con':'Comparar'}<select value={k} onChange={e=>P(i?[from,+e.target.value]:[+e.target.value,to])}>{conditions.map(x=><option key={x.key} value={x.key}>{x.title}</option>)}</select></label>)}
 {!r?<p>Elige dos condiciones distintas.</p>:<><p className="sub">{r.note}{r.several&&' '+r.several}</p>
 <ul>{r.changes.map(x=><li key={x.key}><b>{x.label}</b><br/>{x.detail}{x.context&&' · no define la tarea'}</li>)}</ul>
 <div className="evoCompareB4"><table><thead><tr><th>Limpios / intentos</th><th>{title(from)}</th><th>{title(to)}</th></tr></thead><tbody>{r.rows.map(x=><tr key={x.key}><th style={{fontSize:'.78rem'}}>{x.label}</th>{x.cells.map((c,i)=><td key={i}>{c?<button aria-label={x.label+' · '+title(i?to:from)+' · '+c.text} onClick={open(x.label+' · '+title(i?to:from),c.refs)}>{c.text}</button>:<span aria-label="No consta">—</span>}</td>)}</tr>)}</tbody></table></div>{r.states.map((x,i)=><p className="sub" key={i}><b>{title(i?to:from)}</b>: {x}</p>)}</>}</>
}
// Solo se calcula al abrirlo.
function Later({title,children}){
 const [shown,S]=useState(false)
 return <details onToggle={e=>{if(e.target===e.currentTarget)S(e.currentTarget.open)}}><summary>{title}</summary>{shown&&children()}</details>
}
// Un periodo elegido por Juan: 4 y 12 semanas son atajos para mirar, no plazos. No se guarda.
export function PeriodProgress({facts,conditions,records,now,open}){
 const [kind,K]=useState('4'),[own,O]=useState({from:addDays(now,-27),to:now}),range=kind==='own'?own:{from:kind==='all'?'':addDays(now,1-7*kind),to:now}
 const valid=kind!=='own'||validDay(own.from)&&validDay(own.to)&&own.from<=own.to,r=valid&&periodReading(facts,conditions,records,range)
 return <><label>Periodo<select value={kind} onChange={e=>K(e.target.value)}><option value="4">Últimas 4 semanas</option><option value="12">Últimas 12 semanas</option><option value="all">Todo el historial</option><option value="own">Elegir fechas</option></select></label>
 {kind==='own'&&[['from','Desde'],['to','Hasta']].map(([k,name])=><label key={k}>{name}<input type="date" value={own[k]} max={now} onChange={e=>O({...own,[k]:e.target.value})}/></label>)}
 {!r?<p>Revisa las fechas del periodo.</p>:<><p className="sub">{r.summary}</p>{r.groups.map(g=>{const line=x=><button className="evoSourceB4" key={x.key} onClick={open(g.title+' · '+x.label,x.refs)}><span><b>{x.label}</b><small>{x.detail}</small></span><b>{x.value}</b></button>
  return <div key={g.key}><h4>{g.title}</h4>{g.note&&<p className="sub">{g.note}</p>}{g.lines.slice(0,recent).map(line)}{g.lines.length>recent&&<details><summary>Ver {g.lines.length-recent} más</summary>{g.lines.slice(recent).map(line)}</details>}</div>})}</>}</>
}
// Las condiciones más recientes a la vista; las demás, plegadas.
const recent=6
// Lectura de todo el historial del ejercicio. No se guarda: corregir un registro la cambia.
export function IndividualReading({d,b,now,drill}){
 const facts=exerciseFacts(d,b,now),attempts=attemptsOf(facts),records=noteFacts(d,b,now),register=registerReading(facts,records)
 if(!register&&!hasReading(attempts,records))return <p>Aún no hay intentos con recuento, resultado o intención.</p>
 const progress=exerciseProgress(facts),{common,absent,conditions,loose}=progressReading(progress,attempts,records)
 const open=(title,refs)=>()=>{
  const wanted=new Set(refs.map(x=>x.sessionId+'|'+x.index))
  drill({title,note:'Registros en los que se basa. Pulsa uno para verlo o corregirlo.',rows:d.sessions.flatMap(s=>{const id=historyKey(d,s);return s.items.flatMap((_,j)=>wanted.has(id+'|'+j)?[rowRef(d,s,j)]:[])})})
 }
 const line=(x,title)=><button className="evoSourceB4" key={x.key} onClick={open(title,x.refs)}><span><b>{x.label}</b><small>{x.detail}</small></span><b>{x.value}</b></button>
 const condition=x=><details key={x.key}><summary>{x.title}<small className="sub" style={{display:'block',fontWeight:400}}>{x.brief&&<>{x.brief}<br/></>}{x.state}</small></summary>{x.changes&&<p className="sub">Entre sus registros cambia: {x.changes}</p>}{x.lines.map(y=>line(y,y.label+' · '+x.title))}{x.notes&&<details><summary>Nota a nota</summary><p className="sub">{x.notes.last!==x.brief&&x.notes.last+'. '}{x.notes.times} El tiempo total del registro no se reparte entre notas. A la derecha, en cuántos registros llegó a la duración prevista.</p>{x.notes.notes.map(y=>y.refs.length?line(y,y.label):<div className="evoSourceB4" key={y.key}><span><b>{y.label}</b><small>{y.detail}</small></span><b>{y.value}</b></div>)}</details>}{line({key:'all',label:'Todos los registros',detail:'Último: '+short(x.last),value:x.exposure.value,refs:x.exposure.refs},x.title)}</details>
 return <><p className="sub">Usa todo el historial de este ejercicio, aunque el periodo elegido sea más corto. Describe lo anotado: no es una nota ni una propuesta.</p>
 {common&&<p className="sub">En todas: {common}</p>}{absent&&<p className="sub">Sin indicar: {absent}</p>}
 {conditions.slice(0,recent).map(condition)}
 {conditions.length>recent&&<details><summary>Condiciones anteriores · {conditions.length-recent}</summary>{conditions.slice(recent).map(condition)}</details>}
 {conditions.length>1&&<details><summary>Comparar dos condiciones</summary><ConditionChange {...{progress,attempts,conditions,open}}/></details>}
 <Later title="A lo largo del tiempo">{()=><PeriodProgress {...{facts,conditions,records,now,open}}/>}</Later>
 {register&&<details><summary>Registro, por separado</summary><p className="sub">A la derecha, la última nota anotada. Cada respuesta es independiente: llegar a una nota no dice que esté controlada. {register.absent}</p>{register.lines.map(x=>line(x,'Registro · '+x.label))}</details>}
 {loose.map(x=>line(x,x.label))}</>
}
// Basta mirar si hay algo anotado: la lectura completa solo se calcula al abrir el bloque.
const has=v=>v!=null&&v!=='',noted=r=>has(r?.ok)||Object.keys(registerKinds).some(k=>has(r?.[k]))||!!r&&hasNoteResults(r)||r?.sets?.some(x=>has(x.purpose)||has(x.outcome)||has(x.ok))
const readable=(d,b,now)=>d.sessions.some(s=>s.done&&s.date<=now&&s.items.some((x,j)=>noted(s.results[j])&&exerciseId(x)===exerciseId(b)&&samePractice(x,b)))
const IndividualBlock=props=><Later title="Por intención y condición">{()=><IndividualReading {...props}/>}</Later>
// Junto a una dificultad repetida, nunca como su explicación.
function Material({d,id}){
 const x=materialContext(libraryProfiles(d),id)
 return !x?<p>Biblioteca aún no describe este material.</p>:<><p className="sub">Contexto del material. No explica la dificultad ni propone cambiar de ejercicio.</p><ul>{x.lines.map(([label,text])=><li key={label}><b>{label}</b><br/>{text}</li>)}</ul>{x.status&&<p className="sub">{x.status}</p>}</>
}
export function LearningHistory({d,rows,now,id,drill}){
 const paces=rows.map(x=>({x,t:tempos(x.r)})).filter(({t})=>t.worked.length||t.good)
 const chains=rows.filter(x=>sequence(x.r).some(z=>z.purpose||z.outcome)),checks=followUps(d,now,id).filter(z=>rows.some(x=>x.r===z.row.r)),reg=registerHistory(rows),hard=difficulties(rows),aims=rows.filter(x=>x.b.aim)
 const open=(title,x)=>()=>drill({title,rows:[x]})
 return <>
 {rows.length>0&&readable(d,rows[0].b,now)&&<IndividualBlock key={id} d={d} b={rows[0].b} now={now} drill={drill}/>}
 {paces.some(({t})=>t.good)&&<details><summary>Tempo trabajado y satisfactorio</summary>{paces.map(({x,t},i)=><button className="evoSourceB4" key={i} onClick={open('Tempo',x)}><span><b>{short(x.date)}</b><small>Trabajado {t.worked.join(' / ')||'—'} BPM</small></span><b>{t.good?t.good+' BPM':'—'}<small>{t.source==='explicit'?'Anotado':t.source==='steps'?'Intento conseguido':t.source==='result'?'Resultado favorable':'Sin tempo satisfactorio'}</small></b></button>)}</details>}
 {aims.length>0&&<details><summary>Objetivos del ejercicio</summary>{aims.map((x,i)=><button className="evoSourceB4" key={i} onClick={open('Objetivo',x)}><span><b>{x.b.aim}</b><small>{short(x.date)}</small></span><b>{outcomes[x.r.aimMet]||'Sin valorar'}</b></button>)}</details>}
 {chains.length>0&&<details><summary>Secuencias de intentos</summary>{chains.map((x,i)=><button className="evoSourceB4" key={i} onClick={open('Secuencia',x)}><span><b>{short(x.date)}</b>{sequence(x.r).map(z=><small key={z.order}>{z.order}. {stepText(z)}</small>)}</span></button>)}</details>}
 {checks.length>0&&<details><summary>¿Se mantiene la mejora?</summary>{checks.map((z,i)=><button className="evoSourceB4" key={i} onClick={()=>drill({title:'Comprobación',rows:[z.row,...(z.later?[z.later]:[])]})}><span><b>{checkText[z.status]}</b><small>{short(z.row.date)} → {z.later?short(z.later.date):'prevista '+short(z.on)}</small></span></button>)}</details>}
 {hard.length>0&&<details><summary>Dificultades y estrategias</summary>{hard.map(g=><button className="evoSourceB4" key={g.id} onClick={()=>drill({title:g.label,rows:g.rows})}><span><b>{g.label} · {g.rows.length}</b>{g.strategies.map(t=><small key={t}>{t}</small>)}</span></button>)}{repeatedDifficulties(rows).length>0&&<Later title="Qué documenta Biblioteca de este material">{()=><Material d={d} id={id}/>}</Later>}</details>}
 {reg.length>0&&<details><summary>Registro agudo por situación</summary>{reg.map(g=><button className="evoSourceB4" key={g.k} onClick={()=>drill({title:'Registro '+g.label.toLowerCase(),rows:g.points.map(p=>({...p.row,display:p.note}))})}><span><b>{g.label}</b><small>{g.meaning}</small></span><b>{g.last.note}<small>Último · más agudo {g.highest.note}</small></b></button>)}</details>}
 </>
}
