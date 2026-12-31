// @ts-nocheck
'use client'
import {Sheet} from './Plan'
import {entityRef} from './entities/codec.mjs'
import {dayText} from './words.mjs'
const labels={root:'Ajustes',session:'Sesión de estudio',plan:'Sesión planificada',occurrence:'Programación',day:'Etiqueta de día',activity:'Actividad',exercisePref:'Ficha de ejercicio',methodPref:'Ficha de método',custom:'Ejercicio propio',routine:'Rutina',group:'Tanda'}
const labelFor=e=>labels[e.kind]||'Registro'
function summary(row){
 if(!row)return 'No existe en esta versión'
 const p=row.payload
 return [p.title||p.name||p.label||p.id||'Registro',p.date&&dayText(p.date),p.type,p.favorite===true?'Favorito':null,p.note||p.observations].filter(Boolean).join(' · ')
}
export function EntityConflictPanel({review,choices,choose,resolve,close,busy=false,error=''}){
 const allChosen=review.entries.every(e=>choices[entityRef(e.kind,e.key)])
 const selected=review.entries.filter(e=>choices[entityRef(e.kind,e.key)]==='mine').length
 return <Sheet title="Revisar cambios de Aire" close={busy?()=>{}:close}>
  <p>La cuenta cambió desde tu última copia. Compara los registros antes de elegir.</p>
  <div className="hint"><b>{review.queue.length} {review.queue.length===1?'operación pendiente':'operaciones pendientes'}</b><p>La copia anterior se conservará en el archivo de borradores. La revisión de la cuenta es la {review.head.rev}.</p></div>
  {review.queue.length>1&&<p>No se pueden combinar individualmente varias operaciones enlazadas. Puedes volver a la cuenta conservando toda la rama como borrador.</p>}
  {review.entries.map(e=>{const id=entityRef(e.kind,e.key);return <section className="entityConflict42" key={id}><h3>{labelFor(e)}</h3>
   <div className="compareGrid62">
    <label className={choices[id]==='mine'?'selected62':''}><span><input type="radio" name={id} disabled={busy||!e.canKeepLocal} checked={choices[id]==='mine'} onChange={()=>choose(id,'mine')}/>Este dispositivo</span><div>{summary(e.desired)}</div></label>
    <label className={choices[id]==='account'?'selected62':''}><span><input type="radio" name={id} disabled={busy} checked={choices[id]==='account'} onChange={()=>choose(id,'account')}/>Cuenta</span><div>{summary(e.server)}</div></label>
   </div>
   {!e.canKeepLocal&&<small>La edición local necesita una revisión manual; seguirá disponible en el archivo.</small>}
   <details><summary>Comparar versiones completas</summary><small>Base original</small><pre className="pre">{JSON.stringify(e.before?.payload??null,null,2)}</pre><small>Este dispositivo</small><pre className="pre">{JSON.stringify(e.desired?.payload??null,null,2)}</pre><small>Cuenta</small><pre className="pre">{JSON.stringify(e.server?.payload??null,null,2)}</pre></details>
  </section>})}
  {error&&<p role="alert" className="hint">{error}</p>}
  <div className="foot202"><button className="wide dark" disabled={busy||!allChosen} onClick={()=>resolve(choices)}>{selected?'Guardar selección como cambios pendientes':'Usar la cuenta y archivar mis cambios'}</button>
  {!allChosen&&<button className="wide flat" disabled={busy} onClick={()=>resolve(Object.fromEntries(review.entries.map(e=>[entityRef(e.kind,e.key),'account'])))}>Usar toda la versión de la cuenta</button>}</div>
 </Sheet>
}
