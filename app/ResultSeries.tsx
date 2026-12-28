// @ts-nocheck
import {StepFields} from './LearningFields'
import {Plus} from 'lucide-react'
import {measurements} from './result-data.mjs'

export function ResultSeries({r,fields,update}){
 const sets=r.sets||[],m=measurements(r)
 return <>
 <details><summary>Series e intentos{sets.length?' · '+sets.length:''}</summary>
 <small>El total del ejercicio tiene prioridad. Si lo dejas vacío, Aire suma los intentos cuando todas las series tienen recuento.</small>
 {sets.map((z,i)=><div key={i} className="hint">Serie {i+1}
 <StepFields z={z} update={update}/>
 {fields(z,'bpm attempt ok effort',update)}
 <button aria-label={'Quitar serie '+(i+1)} onClick={()=>{sets.splice(i,1);update()}}>Quitar</button></div>)}
 <button onClick={()=>{r.sets=[...sets,sets.at(-1)?.bpm?{bpm:sets.at(-1).bpm}:{}];update()}}><Plus size={16}/>Añadir serie</button></details>
 {sets.length>0&&<div aria-live="polite" className="series722">
 {m.info.map(x=><small key={x}>{x}</small>)}
 {m.peak>=7&&<strong>Esfuerzo alto en una serie</strong>}
 {m.warnings.map(x=><strong key={x}>{x}</strong>)}
 </div>}
 </>
}
