// @ts-nocheck
'use client'
import {BookOpen,FileText} from 'lucide-react'
import {useCatalog} from './CatalogContext'
import {displayExercise,sourceAccess} from './catalogue.mjs'
const Doc=({href,children})=><a className="libDocumentB5" href={href} target="_blank" rel="noopener noreferrer"><FileText size={17}/>{children}</a>
// Same access everywhere. A missing or broken document never blocks studying.
export function SourceLinks({b}){
 const context=useCatalog()
 if(!context)return null
 const x=sourceAccess(context.d,displayExercise(context.d,b))
 return <div className="source747">{x.pageUrl&&<Doc href={x.pageUrl}>Página {x.page}</Doc>}{x.url&&<Doc href={x.url}>Método completo</Doc>}{context.openExercise&&<button className="flat" onClick={()=>context.openExercise(b)}><BookOpen size={17}/>Ficha</button>}{x.page&&!x.pageUrl&&<small>{x.state==='stale'?'Página '+x.page+' · revisar edición':'Página '+x.page}</small>}</div>
}
// Al estudiar: solo la partitura, en corto. El resto de enlaces va con los ajustes del ejercicio.
export function SourcePdf({b}){
 const context=useCatalog(),x=context&&sourceAccess(context.d,displayExercise(context.d,b))
 if(!x?.pageUrl&&!x?.url)return null
 return <span className="pdf203"><Doc href={x.pageUrl||x.url}>PDF<span className="srOnly203">{x.pageUrl?', página '+x.page:', método completo'}</span></Doc></span>
}
export function SourceDetail({x,same,open,confirm}){
 return <div className="libSourceB5">
 {x.pageUrl&&<Doc href={x.pageUrl}>Ir a la página {x.page}{x.ref?' · '+x.ref:''}</Doc>}
 {x.url?<Doc href={x.url}>Método completo · {x.documentName||'Mi documento'}</Doc>:<p className="sub">Documento original no vinculado.{x.page?' Página '+x.page+(x.ref?' · '+x.ref:'')+'.':''}</p>}
 {x.pageUrl&&<p className="note">{x.inherited?'Página del ejercicio original. ':''}Se abre la página entera: busca {x.ref?'«'+x.ref+'»':'el ejercicio'}. Si tu lector muestra el principio, ve a la página {x.page}.</p>}
 {x.state==='stale'&&<div className="notice"><p>Indicaste la página {x.page} para otra edición o documento. Compruébala antes de usarla.</p>{confirm&&<button onClick={confirm}>La página {x.page} es correcta aquí</button>}</div>}
 {same.length>0&&<><small>En la misma página</small>{same.map(e=><button className="wide flat" key={e.id} onClick={()=>open(e.id)}>{[e.b.name,e.b.ref,e.b.variant].filter(Boolean).join(' · ')}</button>)}</>}
 </div>
}
