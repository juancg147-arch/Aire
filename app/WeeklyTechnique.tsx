// @ts-nocheck
'use client'
import {useState} from 'react'
import {isLong} from './identity.mjs'
import {NoteEditor} from './NoteEditor'
import {ParameterSummary} from './ExerciseIdentity'
import {applyTechnical,cleanPlannedRoute,technicalLabel,validTechnical} from './week-technical.mjs'
import {minimumMinutes,names} from './week.mjs'
import {dateText} from './agenda.mjs'

export function TechniqueEditor({base,w,c,edit}){
 const [open,toggle]=useState(false)
 const v=w.settings?.[c]??null
 if(!base)return null
 const valid=validTechnical(v,w.exercises[c])&&(!v||!!v.noteRoute===isLong(base))
 const b=valid?applyTechnical(base,v):base
 const reset=<button className="flat" onClick={()=>edit(c,null)}>Restablecer técnica</button>
 const number=(field,label,min)=><label>{label}<input type="number" step={1} min={min} max={999} inputMode="numeric"
  placeholder={String(base[field]??'')} value={v?.[field]??''}
  onChange={e=>edit(c,{[field]:e.target.value===''?undefined:+e.target.value})}/></label>
 const text=(field,label)=><label>{label}<input type="text" maxLength={160} value={v?.[field]??base[field]??''} onChange={e=>edit(c,{[field]:e.target.value})}/></label>
 const min=minimumMinutes(b)
 return <details className="w74editor">
  <summary>{isLong(b)?'Notas, tiempos y dinámica':'Registro, articulación y series'}{v?' · Editado':''}</summary>
  {isLong(b)?<>
   <ParameterSummary b={b} label="Recorrido de la semana" expanded showMinutes={false}/>
   <button className="wide soft" onClick={()=>toggle(true)}>Editar notas de esta semana</button>
   {open&&<NoteEditor b={b} template weekly close={()=>toggle(false)} save={xs=>{edit(c,{noteRoute:cleanPlannedRoute(xs)});toggle(false)}}/>}
  </>:<><div className="w74fields">
   {text('reg','Registro escrito')}{text('articulation','Articulación')}{text('dynamic','Dinámica')}{text('sub','Pulso y subdivisión')}
   {number('attempt','Repeticiones',1)}{number('play','Tocar por repetición (s)',1)}{number('rest','Descansar por repetición (s)',0)}
  </div>
  {!(+b.play>0)&&<p className="note">Indica segundos de ejecución para cronometrar cada repetición. Sin ellos, las repeticiones son una indicación.</p>}
  </>}
  {!valid?<p role="alert">Revisa los valores. Se admiten enteros de 1 a 999 y pausas desde 0.</p>:min>1&&<p className="note">Serie completa · mínimo {min} min{min>w.block?' · supera la tanda':min>w.targets[c]?' · supera el objetivo semanal':''}</p>}
  {v&&reset}
 </details>
}
export function TechniqueReview({r,w,edit,choices}){
 const proposals=r.technical.filter(Boolean)
 const configured=(w.settings||[]).map((v,c)=>v&&w.targets[c]>0?c:null).filter(c=>c!==null)
 if(!proposals.length&&!configured.length)return null
 return <details className="w74review"><summary>Progresión por ejercicio</summary>
  {proposals.map(t=><div key={t.c} className="w74choice">
   <b>{names[t.c]} · {choices[t.c].find(x=>x.id===t.id)?.b.name}</b>
   <p>{t.title}</p><p className="note">{t.reason}</p>
   <p className="note">{t.days.map(x=>dateText(x,{day:'numeric',month:'short'})).join(' · ')}</p>
   {t.or&&<p className="note">Elige una: esto o «{t.or}».</p>}
   {t.fields&&<button className="soft" onClick={()=>edit(t.c,t.fields)}>Usar propuesta de {names[t.c].toLowerCase()}</button>}
  </div>)}
  {configured.map(c=>{
   const base=choices[c].find(x=>x.id===w.exercises[c])?.b,setting=w.settings[c]
   const ok=base&&validTechnical(setting,w.exercises[c])&&!!setting.noteRoute===isLong(base)
   return <div key={c} className="w74chosen"><span><b>{names[c]} · Borrador</b><span className="w72source">{ok?technicalLabel(applyTechnical(base,setting)):'Revisa los parámetros'}</span></span><button className="flat" onClick={()=>edit(c,null)}>Restablecer</button></div>
  })}
 </details>
}
