// @ts-nocheck
'use client'
import {dateText} from './agenda.mjs'
import {Identity} from './ExerciseIdentity'
import {tempos,sequence,stepText,followUps,checkText,registerHistory,difficulties,outcomes} from './learning.mjs'
const short=d=>dateText(d,{day:'numeric',month:'short'})
export function CheckList({d,now,drill}){
 const rows=followUps(d,now).filter(x=>['due','pending'].includes(x.status)).sort((a,b)=>a.on.localeCompare(b.on))
 if(!rows.length)return null
 return <section><h2>Por comprobar</h2><p className="sub">Fechas que elegiste para ver si una mejora se mantiene.</p>
 {rows.map((x,i)=><button className="evoSourceB4" key={i} onClick={()=>drill({title:'Registro de partida',rows:[x.row]})}><span><Identity b={x.row.b} r={x.row.r} raw meta={false}/><small>{checkText[x.status]} · {short(x.on)}</small></span><b>{tempos(x.row.r).good?tempos(x.row.r).good+' BPM':''}</b></button>)}</section>
}
export function LearningHistory({d,rows,now,id,drill}){
 const paces=rows.map(x=>({x,t:tempos(x.r)})).filter(({t})=>t.worked.length||t.good)
 const chains=rows.filter(x=>sequence(x.r).some(z=>z.purpose||z.outcome)),checks=followUps(d,now,id).filter(z=>rows.some(x=>x.r===z.row.r)),reg=registerHistory(rows),hard=difficulties(rows),aims=rows.filter(x=>x.b.aim)
 const open=(title,x)=>()=>drill({title,rows:[x]})
 return <>
 {paces.some(({t})=>t.good)&&<details><summary>Tempo trabajado y satisfactorio</summary>{paces.map(({x,t},i)=><button className="evoSourceB4" key={i} onClick={open('Tempo',x)}><span><b>{short(x.date)}</b><small>Trabajado {t.worked.join(' / ')||'—'} BPM</small></span><b>{t.good?t.good+' BPM':'—'}<small>{t.source==='explicit'?'Anotado':t.source==='steps'?'Intento conseguido':t.source==='result'?'Resultado favorable':'Sin tempo satisfactorio'}</small></b></button>)}</details>}
 {aims.length>0&&<details><summary>Objetivos del ejercicio</summary>{aims.map((x,i)=><button className="evoSourceB4" key={i} onClick={open('Objetivo',x)}><span><b>{x.b.aim}</b><small>{short(x.date)}</small></span><b>{outcomes[x.r.aimMet]||'Sin valorar'}</b></button>)}</details>}
 {chains.length>0&&<details><summary>Secuencias de intentos</summary>{chains.map((x,i)=><button className="evoSourceB4" key={i} onClick={open('Secuencia',x)}><span><b>{short(x.date)}</b>{sequence(x.r).map(z=><small key={z.order}>{z.order}. {stepText(z)}</small>)}</span></button>)}</details>}
 {checks.length>0&&<details><summary>¿Se mantiene la mejora?</summary>{checks.map((z,i)=><button className="evoSourceB4" key={i} onClick={()=>drill({title:'Comprobación',rows:[z.row,...(z.later?[z.later]:[])]})}><span><b>{checkText[z.status]}</b><small>{short(z.row.date)} → {z.later?short(z.later.date):'prevista '+short(z.on)}</small></span></button>)}</details>}
 {hard.length>0&&<details><summary>Dificultades y estrategias</summary>{hard.map(g=><button className="evoSourceB4" key={g.id} onClick={()=>drill({title:g.label,rows:g.rows})}><span><b>{g.label} · {g.rows.length}</b>{g.strategies.map(t=><small key={t}>{t}</small>)}</span></button>)}</details>}
 {reg.length>0&&<details><summary>Registro agudo por situación</summary>{reg.map(g=><button className="evoSourceB4" key={g.k} onClick={()=>drill({title:'Registro '+g.label.toLowerCase(),rows:g.points.map(p=>({...p.row,display:p.note}))})}><span><b>{g.label}</b><small>{g.meaning}</small></span><b>{g.last.note}<small>Último · más agudo {g.highest.note}</small></b></button>)}</details>}
 </>
}
