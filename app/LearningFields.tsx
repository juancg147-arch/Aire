// @ts-nocheck
'use client'
import {outcomes,purposes,registerKinds,registerNotes,learningText,returns} from './learning.mjs'
import {offInstrument} from './practice-mode.mjs'
const suggestions=['Aire','Sonido','Ataque','Lengua','Digitación','Coordinación','Flexibilidad','Afinación','Ritmo','Resistencia','Lectura','Memoria']
export function Choice({label,options,value,set}){
 return <div className="choice746" role="group" aria-label={label}><small>{label}</small><div>{Object.entries(options).map(([k,n])=><button key={k} type="button" aria-pressed={value===k} className={value===k?'dark':''} onClick={()=>set(value===k?'':k)}>{n}</button>)}</div></div>
}
export function StepFields({z,update}){
 const set=(k,v)=>{if(v)z[k]=v;else delete z[k];update()}
 return <><Choice label="Tipo de intento" options={purposes} value={z.purpose} set={v=>set('purpose',v)}/>
 <Choice label="Resultado" options={outcomes} value={z.outcome} set={v=>set('outcome',v)}/></>
}
export function ReturnField({check,r,update,date}){
 if(!check&&!r.returned)return null
 const x=check?.row.r
 return <div className="return746"><Choice label={date?'Lo del '+date+', al volver':'Al volver al pasaje'} options={returns} value={r.returned} set={v=>{r.returned=v;update()}}/>{x&&(x.difficulty||x.strategy)&&<p className="note">{[x.difficulty,x.strategy].filter(Boolean).join(' · ')}</p>}</div>
}
export function LearningFields({b,r,update}){
 const set=(k,v)=>{r[k]=v;update()},summary=learningText(r)
 const input=(k,label,props={})=><label key={k}>{label}<input maxLength={300} value={r[k]??''} onChange={e=>set(k,e.target.value)} {...props}/></label>
 const off=offInstrument(b)
 return <details className="learn746"><summary>Aprendizaje y detalle{summary&&<small>{summary}</small>}</summary>
 <p className="note">Todo es opcional. Anota solo lo que quieras recordar.</p>
 {b.aim&&<><p><b>Objetivo</b> · {b.aim}</p><Choice label="¿Lo has conseguido?" options={outcomes} value={r.aimMet} set={v=>set('aimMet',v)}/></>}
 {input('goodBpm','Tempo satisfactorio (BPM)',{type:'number',inputMode:'numeric',min:1,max:1000})}
 {input('difficulty','Dificultad encontrada',{list:'difficulty746'})}
 <datalist id="difficulty746">{suggestions.map(x=><option key={x} value={x}/>)}</datalist>
 {input('strategy','Qué te ha ayudado')}
 {input('recheck','Comprobar si se mantiene el día',{type:'date'})}
 {!off&&<details><summary>Dinámica, articulación y registro</summary>
 <div className="grid">{input('dynamicReal','Dinámica realizada')}{input('articulationReal','Articulación realizada')}</div>
 <p className="note">Nota más aguda en cada situación. Déjalo vacío si no lo has probado.</p>
 {Object.entries(registerKinds).map(([k,[n,meaning]])=><label key={k}>Registro {n.toLowerCase()} · {meaning}<select value={r[k]||''} onChange={e=>set(k,e.target.value)}><option value="">Sin anotar</option>{r[k]&&!registerNotes.includes(r[k])&&<option>{r[k]}</option>}{registerNotes.map(x=><option key={x}>{x}</option>)}</select></label>)}
 </details>}
 </details>
}
