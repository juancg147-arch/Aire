// @ts-nocheck
'use client'
import {sessionTimes,timeCoverage} from './clock.mjs'
import {clock} from './engine.mjs'
import {offInstrument} from './practice-mode.mjs'
export function TimeSummary({s,preview,compact=false,recordedOnly=false}){
 const x=sessionTimes(s,preview),closed=(s.done||recordedOnly)&&!preview
 const show=(k,extra=false)=>!closed||extra||s.results.some((r,j)=>timeCoverage(r)[k]&&(k!=='play'||!offInstrument(s.items[j])))
 return <div className={'timeSummaryB3 '+(compact?'compactB3':'')}>
 <div><small>{s.items.some(offInstrument)?'Con instrumento':'Ejecución'}</small><b>{show('play')?clock(x.play):'—'}</b></div>{s.items.some(offInstrument)&&<div><small>Sin instrumento</small><b>{x.off>0||!closed?clock(x.off):'—'}</b></div>}<div><small>Descansos</small><b>{show('rest',x.blockRest>0)?clock(x.rest):'—'}</b></div><div><small>Otros</small><b>{show('other',!!s.clockStats?.countdown)?clock(x.other):'—'}</b></div><div><small>Total registrado</small><b>{!closed||x.measured?clock(x.total):'—'}</b></div>
 {(!compact||x.unknown>0)&&<p className="sub">Pausas breves {clock(x.shortRest)}{'\u00a0· '}entre tandas {clock(x.blockRest)}{x.unknown>0?' · sin clasificar '+clock(x.unknown):''}{!x.measured?' · aún sin tiempo registrado':''}</p>}
 </div>
}
export function RoundHistory({r,mark}){
 const attempts=r.roundAttempts||[]
 if(!attempts.length)return null
 return <details className="roundHistoryB3"><summary>Intentos de la serie · {attempts.length}</summary>{attempts.map((a,i)=><div className="roundRowB3" key={a.id}><div><b>Vuelta {a.round} · intento {i+1}</b><small>{clock(a.on)} tocado · {clock(a.off)} pausa · {a.complete?'Finalizado':'Interrumpido'}</small></div>{mark?<select aria-label={'Valoración del intento '+(i+1)} value={a.mark} onChange={e=>mark(a.id,e.target.value)}><option value="unrated">Sin valorar</option><option value="valid">Válido</option><option value="discarded">Descartado</option></select>:<small>{a.mark==='valid'?'Válido':a.mark==='discarded'?'Descartado':'Sin valorar'}</small>}</div>)}</details>
}
