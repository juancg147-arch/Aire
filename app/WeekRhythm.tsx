// @ts-nocheck
'use client'
import {occupied} from './week-spacing.mjs'
import {exerciseCaption} from './week-trace.mjs'
import {names} from './week.mjs'
import {dateText} from './agenda.mjs'
const day=d=>dateText(d,{weekday:'short',day:'numeric'})
function PersonalRhythm({offer,preview,active,choose}){
 const item=c=>preview.slots.flatMap(s=>s.plan?.items||[]).find(b=>b.c===c)
 return <div className="personal742">
 <b>{active?'Propuesta personal en el borrador':'Propuesta personal'}</b>
 {offer.moves.map(m=><div key={m.c} className="move728">
 <strong>{names[m.c]} · {m.minutes} min</strong>
 <span>{day(preview.slots[m.from].date)} → {day(preview.slots[m.to].date)}</span>
 <small>{exerciseCaption(item(m.c))}</small>
 <small>{m.reasons.join(' · ')}</small>
 {m.adjacent.length>0&&<small>Se evita repetir en días seguidos junto al {m.adjacent.map(day).join(' y al ')}.</small>}
 {m.alongside.length>0&&<small>Se separa de {m.alongside.map(c=>names[c]).join(' y ')} para que no coincidan dos técnicas con aviso o esfuerzo alto.</small>}
 </div>)}
 <div className="times742" aria-label="Duración de las sesiones">
 {offer.days.map(x=><div key={x.date}><span>{day(x.date)}</span><strong>{x.before} → {x.after} min</strong></div>)}
 </div>
 <p>Se conservan los minutos por técnica, los ejercicios y las pausas. Los horarios de inicio siguen igual.</p>
 {active?<p role="status">Revisa las sesiones antes de añadirlas. Cambiar las fechas o la separación recupera el reparto anterior.</p>:
 <button className="wide dark" onClick={()=>choose(offer.id)}>Probar este reparto</button>}
 </div>
}
export function WeekRhythm({preview,selected,options,personal,compare,choose,reset}){
 const active=preview.exchange
 if(selected.length<2)return null
 if(!options&&!active)return <button className="wide soft rhythm728" onClick={compare}>Comparar días de práctica</button>
 const proposal=active?(active.id==='personal'?active:null):personal
 const offers=active?(proposal?[]:[active]):options
 return <section className="rhythm728" aria-label="Comparar días de práctica">
 <div className="title728"><h3>{active?proposal?'Reparto personalizado':'Intercambio en el borrador':'Comparar días de práctica'}</h3>
 <button className="flat" onClick={reset}>{active?proposal?'Deshacer propuesta':'Deshacer intercambio':'Cerrar'}</button></div>
 {proposal&&<PersonalRhythm offer={proposal} preview={preview} active={active} choose={choose}/>}
 {!offers.length?(!proposal&&<p role="status">Con las fechas y los ajustes elegidos no se ha encontrado un reparto mejor. Puedes mantener el actual.</p>):<>
 {proposal&&<b>Otras opciones · misma duración diaria</b>}
 <p>{active?'Los cambios se guardarán al confirmar las sesiones.':'Elige un intercambio. Se conservan los minutos por técnica, las pausas y la duración de cada día.'}</p>
 {offers.map(o=><div className="swap728" key={o.id}>
 <b>{day(preview.slots[o.moves[0].from].date)} ↔ {day(preview.slots[o.moves[1].from].date)} · {o.minutes} min</b>
 {o.moves.map(m=><div className="move728" key={m.c}>
 <div><strong>{names[m.c]}</strong>{m.priority&&<small> · Prioridad</small>}</div>
 <span>{day(preview.slots[m.from].date)} → {day(preview.slots[m.to].date)}</span>
 {m.before!==m.after&&<small>Pares de días seguidos · {m.before} → {m.after}{m.gap>0?' · Objetivo anterior sin cubrir':''}</small>}
 </div>)}
 <details className="calendar728"><summary>Ver los siete días</summary>
 {o.moves.map(m=><div key={m.c}>
 <strong>{names[m.c]}</strong>
 {['Antes','Después'].map((title,r)=><div className="strip728" key={title}>
 <span>{title}</span>
 {preview.slots.map((s,i)=>{
  const present=i===m.from?!r:i===m.to?!!r:occupied(preview.days79[i+1].cells[m.c])||selected.includes(s.date)&&s.chunks[m.c]>0
  return <span key={s.date} data-practice={present} aria-label={dateText(s.date)+(present?', con práctica':', sin práctica')}>{'LMXJVSD'[i]}</span>
 })}
 </div>)}</div>)}
 <p>En verde, días con práctica registrada, programada o seleccionada para esa técnica.</p></details>
 {!active&&<button className="wide" onClick={()=>choose(o.id)} aria-label={'Usar intercambio de '+o.moves.map(m=>names[m.c]).join(' y ')}>Usar intercambio</button>}
 </div>)}
 {active&&<p>Cambiar las fechas o la separación manual deshace este intercambio.</p>}
 </>}
 {preview.fatigue?.alert&&<p>Aviso de fatiga activo. Se excluyen los cambios que crean días consecutivos al mover un ejercicio o aumentan los pares con un día intermedio.</p>}
 <details><summary>Cómo se comparan los días</summary>
 <p>Un lunes, martes y miércoles seguidos cuentan como dos pares. Se incluyen las fechas seleccionadas, el estudio registrado y la agenda, también el domingo anterior y el lunes siguiente.</p>
 <p>La propuesta personal considera tus metas, prioridades, avisos de fatiga, esfuerzo alto en Biblioteca y últimas valoraciones bajas. Mueve hasta tres ejercicios completos entre sesiones seleccionadas. No se alarga la sesión más larga ni se crean días seguidos para la técnica movida.</p>
 <p>Se muestran hasta tres intercambios. Se favorecen tus prioridades, después la reducción de pares y, en caso de empate, el objetivo anterior pendiente si hay datos completos. Ninguna técnica suma más pares.</p>
 <p>Se mantienen los calentamientos y la separación manual. Los días con etiquetas o citas quedan fuera de los intercambios.</p></details>
 </section>
}
