// @ts-nocheck
'use client'
import {useState} from 'react'
import {books} from './guides'
import {sources} from './knowledge/sources'
import {learning} from './knowledge/manual-learning'
import {technique} from './knowledge/manual-technique'
import {planning} from './knowledge/manual-planning'
import {examples} from './knowledge/manual-examples'
const sections=[...learning,...technique,...planning]
const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
export function Sources({ids}){
 const list=[...new Set(ids||[])].filter(k=>sources[k])
 if(!list.length)return null
 return <details className="refs"><summary>Fuentes externas y alcance · {list.length}</summary>{list.map(k=><div key={k} className="ref"><small>{sources[k].type}</small><a href={sources[k].url} target="_blank" rel="noopener noreferrer">{sources[k].title}</a><p>{sources[k].scope}</p></div>)}</details>
}
const methodIds={
 'Emisión y comienzo de la nota':['ar','ge','st','sc'],'Sonido y notas largas':['sc','sa','cl'],'Respiración, presión y flujo':['fr','vc','vi','ja'],'Lengua, garganta y mandíbula':['ar','ge','sa'],'Flexibilidad y ligaduras de armónicos':['bai','os','ot','col','sc','mo'],'Digitación y coordinación':['cl','ar','vi','mo'],'Picado simple':['ar','ge','vi'],'Doble y triple picado':['ar','ge','sa','vi'],'Agudo y expansión del registro':['fr','bai','cl','mo'],'Registro grave y pedales':['st','pe','mo'],'Afinación y bending':['st','sa'],'Resistencia y gestión del esfuerzo':['cl','sa'],'Musicalidad y transferencia':['os','co','vh','ar'],'Selección y combinación de métodos':['cl','ar','bai','sa']
}
export function Manual({read}){
 const [query,Q]=useState(''),[open,O]=useState('')
 const q=normalize(query.trim())
 const found=sections.map(([i,title,lead,chapters])=>[i,title,lead,chapters.filter(c=>!q||normalize([title,...c.slice(0,4)].join(' ')).includes(q))]).filter(x=>x[3].length)
 const eg=examples.filter(x=>!q||normalize([x.title,x.level,x.note].join(' ')).includes(q))
 const link=ids=>ids?.length?<div className="methodLinks"><small>Métodos relacionados</small><div className="cta">{ids.map(k=><button key={k} onClick={()=>read(k)}>{books[k][0]}</button>)}</div></div>:null
 return <div className="manual"><section className="manualCover"><small>Manual de estudio</small><h2>Aprende a crear tu rutina</h2><p>Una guía general, independiente de tus plantillas de estudio. Entiende los principios, decide qué practicar, organiza el tiempo y evalúa si lo aprendido se mantiene.</p></section>
 <input aria-label="Buscar en el manual" type="search" value={query} onChange={e=>{Q(e.target.value);O('')}} placeholder="Busca descanso, lengua, afinación…"/>
 {!q&&<div className="manualIndex">{[...sections.map(([i,title])=>[i,title]),['VII','Ejemplos de rutinas']].map(([i,title])=><button key={i} onClick={()=>{O(i);requestAnimationFrame(()=>document.getElementById('manual-'+i)?.scrollIntoView({block:'start'}))}}><span>{i}</span>{title}</button>)}</div>}
 {found.map(([i,title,lead,chapters])=><details open={q?true:open===i} onToggle={e=>{if(!q&&e.currentTarget===e.target&&e.currentTarget.open)O(i)}} id={'manual-'+i} className="lesson" key={i}><summary>{i} · {title}<div className="sub">{chapters.length} temas</div></summary><p>{lead}</p>
 {chapters.map(([name,body,how,assess,ids])=><details key={name} open={!!q||undefined} className="chapter"><summary>{name}</summary><p>{body}</p><h4>Cómo estudiarlo</h4><p>{how}</p><h4>Cómo comprobarlo</h4><p>{assess}</p>{link(methodIds[name])}<Sources ids={ids}/></details>)}</details>)}
 {!!eg.length&&<details className="lesson" id="manual-VII" open={q?true:open==='VII'} onToggle={e=>{if(!q&&e.target===e.currentTarget&&e.currentTarget.open)O('VII')}}><summary>VII · Ejemplos generales de rutinas<div className="sub">{eg.length} formas de distribuir el estudio</div></summary><p className="note">Propuestas de Aire, no rutinas de un autor. Cada bloque incluye las pequeñas pausas entre frases. Los descansos absolutos se indican por separado. Ajusta la carga a tu respuesta y actividad musical.</p>
 {eg.map(e=><details className="chapter" key={e.title} open={!!q||undefined}><summary>{e.title} <span className="sub">{e.level}</span></summary>{e.groups.map((g,i)=><div key={i} className="exampleGroup"><small>Tanda {i+1}</small>{g.items.map(([label,min])=><div className="row" key={label}><span>{label}</span><b>{min} min</b></div>)}{!!g.pause&&<div className="examplePause">Descanso absoluto{g.optionalPause?' si haces la siguiente tanda':''} · {g.pause} min</div>}</div>)}<p>{e.note}</p></details>)}</details>}
 {!found.length&&!eg.length&&<p>No hay resultados para esta búsqueda.</p>}
 <Sources ids={Object.keys(sources)}/></div>
}
