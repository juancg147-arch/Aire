// AIRE-065 · Simulación aislada de docs/TRANSICION_REGLAS.md. La aplicación no la importa y nada se guarda.
// Usa las reglas reales de la aplicación: solo cambia qué registros se les entregan, para poder comparar.
import {tempoAdvice} from '../../app/engine.mjs'
import {technicalReview} from '../../app/technical-review.mjs'
import {measurements} from '../../app/result-data.mjs'
import {tempos,compareLater} from '../../app/learning.mjs'

// A · Un registro con series de exploración no sirve para subir ni para bajar.
const explored=r=>(r.sets||[]).some(x=>x.purpose==='explore')
// Su esfuerzo alto se lee aparte: impide subir si es del primero de los dos días favorables o posterior.
const strained=r=>measurements(r).peak>=7||+r.effort>=7
const vetoed=(rows,left)=>{const from=[...new Set(left.filter(x=>x.r.done).map(x=>x.date))][1]??'';return rows.some(x=>explored(x.r)&&strained(x.r)&&x.date>=from)}
// B · Si Juan anota «A medias» o «No conseguido» en una serie o en el objetivo, ese día no es favorable.
const missed=x=>x==='no'||x==='partly'
const contradicted=r=>missed(r.aimMet)||(r.sets||[]).some(x=>missed(x.outcome))
const capped=r=>+r.rating>3?{...r,rating:3}:r
// C · Un día flojo anterior no pide bajar si el último salió bien. El esfuerzo alto sigue contando cualquier día.
const low=r=>+r.rating>0&&+r.rating<=2
const recent=rows=>{const last=rows.find(x=>x.r.done)?.date;return rows.some(x=>x.r.done&&x.date===last&&low(x.r))?rows:rows.map(x=>low(x.r)?{...x,r:{...x.r,rating:3}}:x)}

export const changes=Object.freeze({A:'Explorar no cuenta',B:'Manda lo que anota Juan',C:'Manda el último día',D:'Una sola subida a la vez'})
export function compare(b,rows,on=Object.keys(changes),fatigue=false){
 const has=k=>on.includes(k);let xs=rows,veto=false
 if(has('A')){xs=xs.filter(x=>!explored(x.r));veto=vetoed(rows,xs)}
 if(has('B'))xs=xs.map(x=>contradicted(x.r)?{...x,r:capped(x.r)}:x)
 if(has('C'))xs=recent(xs)
 const tempo=(x=>veto?Math.min(0,x):x)(tempoAdvice(b,xs)?.delta||0),review=technicalReview(b,xs,fatigue||veto),title=review?.fields?review.title:null
 // D · Con dos subidas posibles, Juan elige una; hoy se ofrecen como dos ajustes independientes.
 const options=[tempo?(tempo>0?'+':'−')+Math.abs(tempo)+' BPM':null,title].filter(Boolean)
 return {options,choose:has('D')&&options.length>1?'una':null}
}

// E · Una comprobación habla del tempo que se comprobó. `first` y `later` son los registros que cita `followUps`; responde «held», «lost» o «due».
// La referencia es lo conseguido sin explorar, si lo hay. Conseguir un tempo mayor también vale, como hoy; uno menor, o fallar uno mayor, la deja pendiente.
export function compareCheck(first,later){
 const today=()=>({held:'held',lost:'lost'}[compareLater(first,later)]||'due')
 const all=first.r.sets||[],firmer=all.filter(x=>x.purpose!=='explore'),own=(later.r.sets||[]).filter(x=>x.purpose==='check')
 if(later.r.returned||!own.length||later.session.partial||!later.r.done)return today()
 const good=tempos(firmer.length?{...first.r,sets:firmer}:first.r).good
 if(!good||own.some(x=>!+x.bpm))return today()
 // Sin resultado anotado, solo un recuento completo y limpio responde: no se fija ningún porcentaje.
 const said=x=>x.outcome==='yes'?'held':x.outcome?'lost':+x.attempt>0&&+x.ok===+x.attempt?'held':null
 const at=own.filter(x=>+x.bpm===good).map(said).filter(Boolean)
 if(at.includes('held')||own.some(x=>+x.bpm>good&&said(x)==='held'))return 'held'
 return at.length?'lost':'due'
}
