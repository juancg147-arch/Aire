// @ts-nocheck
'use client'
import {many} from './words.mjs'
import {names} from './week.mjs'
export function WeekBalance({result,calculate,apply,valid}){
 return <div className="balance78">
 <button className="wide soft" disabled={!valid} onClick={calculate}>Revisar reparto por técnica</button>
 {result&&<><p role="status">{result.message}</p>
 {result.offers.map(o=><section key={o.c}>
 <h3>{names[o.c]} · {o.kind==='flag'?'Dar prioridad':'Limitar a '+o.value+' min'}</h3>
 <p className="note">{result.rows.find(r=>r.c===o.c).reason} {o.kind==='flag'?'Hay al menos dos días con buen resultado y el reparto actual no llega a tu objetivo.':'El ajuste respeta las sesiones que ya tienes programadas.'}</p>
 <small>Minutos nuevos en el reparto</small>
 {o.after.map((v,i)=>v!==result.before[i]&&<div className="w71task" key={i}><span>{names[i]}</span><b>{result.before[i]} → {v} min</b></div>)}
 <button className="wide dark" onClick={()=>apply(o)}>Probar en el borrador</button>
 </section>)}
 {!!result.rows.length&&<details><summary>Datos por técnica</summary>
 {result.rows.map(r=><div key={r.c} className="w72choice"><b>{names[r.c]}</b>
 <p>Semana anterior · {Number((r.seconds/60).toFixed(1)).toLocaleString('es-ES')} de {r.prior} min · {many(r.good,'día')} con buen resultado</p>
 <p>Objetivo actual · {r.target} min · {r.added} min nuevos</p>
 <span className="sub">{r.reason}</span></div>)}
 <p className="note">Los minutos de ejercicio incluyen pausas internas. Cuenta como buen resultado una ejecución completa con valoración de 4 o 5 y sin incidencias en los datos de calidad, esfuerzo e intentos.</p></details>}</>}
 </div>
}
