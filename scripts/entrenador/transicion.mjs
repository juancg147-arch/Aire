// AIRE-065 · Simulación aislada de docs/TRANSICION_REGLAS.md. La aplicación no la importa y nada se guarda.
// Usa las reglas reales de la aplicación: solo cambia qué registros se les entregan, para poder comparar.
import {tempoAdvice} from '../../app/engine.mjs'
import {technicalReview} from '../../app/technical-review.mjs'

// A · Un registro con series de exploración no sirve para subir ni para bajar.
const explored=r=>(r.sets||[]).some(x=>x.purpose==='explore')
// B · Si Juan anota «A medias» o «No conseguido» en una serie o en el objetivo, ese día no es favorable.
const missed=x=>x==='no'||x==='partly'
const contradicted=r=>missed(r.aimMet)||(r.sets||[]).some(x=>missed(x.outcome))
const capped=r=>+r.rating>3?{...r,rating:3}:r
// C · Un día flojo anterior no pide bajar si el último salió bien. El esfuerzo alto sigue contando cualquier día.
const low=r=>+r.rating>0&&+r.rating<=2
const recent=rows=>{const last=rows.find(x=>x.r.done)?.date;return rows.some(x=>x.r.done&&x.date===last&&low(x.r))?rows:rows.map(x=>low(x.r)?{...x,r:{...x.r,rating:3}}:x)}

export const changes=Object.freeze({A:'Explorar no cuenta',B:'Manda lo que anota Juan',C:'Manda el último día',D:'Una sola subida a la vez'})
export function compare(b,rows,on=Object.keys(changes),fatigue=false){
 const has=k=>on.includes(k);let xs=rows
 if(has('A'))xs=xs.filter(x=>!explored(x.r))
 if(has('B'))xs=xs.map(x=>contradicted(x.r)?{...x,r:capped(x.r)}:x)
 if(has('C'))xs=recent(xs)
 const tempo=tempoAdvice(b,xs)?.delta||0,review=technicalReview(b,xs,fatigue),title=review?.fields?review.title:null
 // D · Con dos subidas posibles, Juan elige una; hoy se ofrecen como dos ajustes independientes.
 const options=[tempo?(tempo>0?'+':'−')+Math.abs(tempo)+' BPM':null,title].filter(Boolean)
 return {options,choose:has('D')&&options.length>1?'una':null}
}
