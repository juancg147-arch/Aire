// Optional learning record over the existing result. Scalars only: earlier diaries
// stay valid, and nothing here is required to finish an exercise.
// The vocabulary is descriptive. It carries no thresholds, intervals or progression.
import {measurements} from './result-data.mjs'
import {hasResult} from './clock.mjs'
import {key} from './engine.mjs'
import {exerciseId} from './identity.mjs'
import {offInstrument} from './practice-mode.mjs'
import {reliable} from './goal-quality.mjs'
import {rowRef,metricValue} from './evolution.mjs'
import {validDay} from './agenda.mjs'
import {pitch} from './notes.mjs'
import {familyOf,decisive} from './task-axes.mjs'

export const purposes=Object.freeze({explore:'Exploración',learn:'Aprendizaje',correct:'Corrección',consolidate:'Consolidación',check:'Comprobación'})
export const outcomes=Object.freeze({yes:'Conseguido',partly:'A medias',no:'No conseguido'})
// One optional answer when a passage is taken up again. 'pending' keeps it open.
export const returns=Object.freeze({held:'Se conserva',hard:'Sigue costando',pending:'Pendiente'})
export const registerKinds=Object.freeze({
 regReached:['Alcanzado','La nota suena'],
 regControlled:['Controlado','Se repite con sonido estable'],
 regArticulated:['Articulado','Se ataca con la articulación pedida'],
 regDynamic:['Dinámico','Se mantiene al cambiar de dinámica'],
 regFunctional:['Funcional','Se usa dentro de la música']
})
export const learningKeys=Object.freeze(['goodBpm','aimMet','difficulty','strategy','recheck','returned','dynamicReal','articulationReal',...Object.keys(registerKinds)])
// A planned later check is an intention, not evidence of work already done.
export const learningEvidence=learningKeys.filter(k=>k!=='recheck')

const steps={Do:0,Re:2,Mi:4,Fa:5,Sol:7,La:9,Si:11}
export const semitone=n=>{
 if(!pitch(n))return null
 const [,name,sign,octave]=n.match(/^(Do|Re|Mi|Fa|Sol|La|Si)([♯♭]?)([1-7])$/)
 return steps[name]+(sign==='♯'?1:sign==='♭'?-1:0)+12*octave
}
export const registerNotes=[4,5,6].flatMap(o=>['Do','Do♯','Re','Mi♭','Mi','Fa','Fa♯','Sol','La♭','La','Si♭','Si'].map(n=>n+o)).concat('Do7')

const has=v=>v!=null&&String(v).trim()!==''
export function learningError(r){
 if(has(r.goodBpm)&&!(Number.isFinite(+r.goodBpm)&&+r.goodBpm>0&&+r.goodBpm<=1000))return 'Revisa el tempo satisfactorio.'
 if(has(r.recheck)&&!validDay(r.recheck))return 'Revisa la fecha de comprobación.'
 if(has(r.aimMet)&&!Object.hasOwn(outcomes,r.aimMet))return 'Revisa el resultado del objetivo.'
 if(has(r.returned)&&!Object.hasOwn(returns,r.returned))return 'Revisa la respuesta al volver al pasaje.'
 for(const k of Object.keys(registerKinds))if(has(r[k])&&!pitch(r[k]))return 'Revisa la nota del registro '+registerKinds[k][0].toLowerCase()+'.'
 for(const [i,x] of (r.sets||[]).entries())if(has(x.purpose)&&!Object.hasOwn(purposes,x.purpose)||has(x.outcome)&&!Object.hasOwn(outcomes,x.outcome))return 'Serie '+(i+1)+' · Revisa el tipo o el resultado.'
 return ''
}
export const sequence=r=>(r.sets||[]).map((x,i)=>({order:i+1,purpose:x.purpose||null,bpm:metricValue(x.bpm,'bpm'),outcome:x.outcome||null,attempt:metricValue(x.attempt,'attempt'),ok:metricValue(x.ok,'ok'),effort:metricValue(x.effort,'effort')}))
export function stepText(x){
 return [purposes[x.purpose],x.bpm&&x.bpm+' BPM',outcomes[x.outcome],x.ok!=null&&x.attempt?x.ok+'/'+x.attempt+' limpios':''].filter(Boolean).join(' · ')||'Sin datos'
}
// Worked and satisfactory tempo are distinct. An explicit value has priority; then
// achieved steps; last, a single tempo in a result the existing criterion accepts.
export function tempos(r){
 const steps=sequence(r),worked=[...new Set([metricValue(r.bpm,'bpm'),...steps.map(x=>x.bpm)].filter(Boolean))]
 const explicit=metricValue(r.goodBpm,'bpm')
 if(explicit)return {worked,good:explicit,source:'explicit'}
 const achieved=steps.filter(x=>x.outcome==='yes'&&x.bpm).map(x=>x.bpm)
 if(achieved.length)return {worked,good:Math.max(...achieved),source:'steps'}
 const single=metricValue(measurements(r).values.bpm,'bpm')
 return single&&!steps.some(x=>x.outcome)&&reliable({r})?{worked,good:single,source:'result'}:{worked,good:null,source:null}
}
// Observed proportion, never a second subjective scale.
export function reliability(r){
 const {values:{attempt,ok}}=measurements(r),n=metricValue(attempt,'attempt'),good=metricValue(ok,'ok')
 return Number.isInteger(n)&&n>0&&Number.isInteger(good)&&good<=n?{ok:good,attempts:n,ratio:good/n}:null
}
export function learningText(r){
 return [r.purpose&&purposes[r.purpose],r.outcome&&outcomes[r.outcome],r.aimMet&&'Objetivo '+(outcomes[r.aimMet]||'').toLowerCase(),has(r.goodBpm)&&'Tempo satisfactorio '+r.goodBpm+' BPM',
  has(r.difficulty)&&'Dificultad: '+r.difficulty,has(r.strategy)&&'Estrategia: '+r.strategy,has(r.dynamicReal)&&'Dinámica realizada: '+r.dynamicReal,has(r.articulationReal)&&'Articulación realizada: '+r.articulationReal,
  ...Object.entries(registerKinds).map(([k,[n]])=>has(r[k])&&'Registro '+n.toLowerCase()+' '+r[k]),has(r.returned)&&'Al volver: '+(returns[r.returned]||'').toLowerCase(),has(r.recheck)&&'Comprobar el '+r.recheck].filter(Boolean).join(' · ')
}

const rowsOf=(d,now)=>d.sessions.flatMap(s=>s.done&&validDay(s.date)&&s.date<=now?s.items.flatMap((b,j)=>hasResult(s.results[j])?[rowRef(d,s,j)]:[]):[]).sort((a,b)=>a.date.localeCompare(b.date))
const sameTask=(a,b)=>exerciseId(a.b)===exerciseId(b.b)&&(a.b.practice||'')===(b.b.practice||'')
const isCheck=x=>x.purpose==='check'
// Con series de otra intención en el mismo registro, solo hablan las de comprobar: ni el tempo, ni el recuento ni la valoración generales responden por ellas.
const checked=r=>{const all=r.sets||[],own=all.filter(isCheck);return own.length&&own.length<all.length?{...r,sets:own,bpm:'',goodBpm:'',attempt:'',ok:'',rating:''}:r}
// Un recuento que contradice el total no dice nada: quedan el resultado, el tempo satisfactorio y la valoración que anotó Juan.
const counted=r=>measurements(r).conflict?{...r,attempt:'',ok:'',sets:(r.sets||[]).map(x=>({...x,attempt:'',ok:''}))}:r
// La referencia es lo conseguido sin explorar, si lo hay. En un registro mixto, un tempo satisfactorio general puede ser el explorado: no la sustituye.
const basis=r=>{const all=r.sets||[],own=all.filter(x=>x.purpose!=='explore');return !own.length||own.length===all.length?r:{...r,sets:own,goodBpm:own.some(x=>x.outcome==='yes'&&has(x.bpm))?'':r.goodBpm}}
// Sin resultado anotado, solo un recuento completo y limpio responde: no se fija ningún porcentaje.
const said=x=>x.outcome==='yes'?'held':x.outcome?'lost':x.attempt>0&&x.ok===x.attempt?'held':null
// Lo realizado manda sobre lo previsto, que ya compara `key`. Solo separa si consta en los dos lados y el eje define la tarea en esa técnica.
const played=(x,axis)=>(String(x.r[axis+'Real']??'').trim()||String(x.b[axis]??'').trim()).normalize('NFC').toLowerCase()
const playedOtherwise=(first,later)=>['articulation','dynamic'].some(axis=>{
 if(!decisive(familyOf(first.b.c)).includes(axis))return false
 const before=played(first,axis),now=played(later,axis)
 return !!before&&!!now&&before!==now
})
export function compareLater(first,later){
 if(key(first.b,first.r)!==key(later.b,later.r))return 'other'
 if(later.r.returned)return {held:'held',hard:'lost'}[later.r.returned]||'unrated'
 // Comprobar con otra articulación o dinámica realizada es otra condición: la comprobación sigue pendiente.
 if(playedOtherwise(first,later))return 'other'
 if(!later.r.done||later.session.partial)return 'unrated'
 const r=checked(counted(later.r)),before=tempos(basis(first.r)).good,{good:now,source}=tempos(r),steps=sequence(r).filter(isCheck)
 if(before&&steps.length&&steps.every(x=>x.bpm)){
  // Habla del tempo que se comprobó. Conseguir uno mayor también vale; uno menor, o fallar uno mayor, la deja pendiente.
  const own=steps.map(x=>({bpm:x.bpm,said:said(x)})).filter(x=>x.said),at=own.filter(x=>x.bpm===before)
  if(source==='explicit'&&now>=before||own.some(x=>x.said==='held'&&x.bpm>=before))return 'held'
  if(own.length)return at.length?'lost':'unrated'
  if(!has(r.rating)&&!has(r.goodBpm))return 'unrated'
  return now>=before?'held':steps.some(x=>x.bpm===before)?'lost':'unrated'
 }
 if(!has(r.rating)&&!has(r.goodBpm)&&!sequence(r).some(x=>x.outcome))return 'unrated'
 return (before?now!=null&&now>=before:has(r.rating)||!steps.some(x=>x.outcome)?reliable({...later,r}):steps.some(x=>x.outcome==='yes'))?'held':'lost'
}
export const checkText={pending:'Pendiente',due:'Por comprobar',held:'Se mantiene',lost:'No se mantiene todavía'}
// The player chooses each date. Only a later record that checks the passage answers it, before or
// after that date: a step whose purpose is «Comprobación», or the player's answer «al volver».
// Exploring or practising it, another passage or an unrated record leaves it open (Juan, 29/12/2026).
// So does another realised articulation or dynamic (#172).
export function followUps(d,now,id=null){
 const rows=rowsOf(d,now)
 return rows.flatMap((x,i)=>{
  if(!validDay(x.r.recheck)||id&&exerciseId(x.b)!==id)return []
  const later=rows.slice(i+1).find(y=>y.date>x.date&&sameTask(x,y)&&(y.r.returned||(y.r.sets||[]).some(isCheck))&&['held','lost'].includes(compareLater(x,y)))||null
  return [{row:x,on:x.r.recheck,later,status:later?compareLater(x,later):x.r.recheck<=now?'due':'pending'}]
 })
}
// The latest open check for exactly this passage and these conditions.
export const openCheck=(d,now,b,r)=>followUps(d,now,exerciseId(b)).filter(x=>x.status==='due'&&sameTask(x.row,{b})&&key(x.row.b,x.row.r)===key(b,r)).at(-1)||null
export function registerHistory(rows){
 return Object.entries(registerKinds).flatMap(([k,[label,meaning]])=>{
  const points=rows.filter(x=>!offInstrument(x.b)&&pitch(x.r[k])).map(x=>({row:x,date:x.date,note:x.r[k],value:semitone(x.r[k])})).sort((a,b)=>a.date.localeCompare(b.date))
  return points.length?[{k,label,meaning,points,last:points.at(-1),highest:points.reduce((a,b)=>b.value>a.value?b:a)}]:[]
 })
}
export function difficulties(rows){
 const map=new Map()
 for(const x of rows){
  if(!has(x.r.difficulty))continue
  const id=x.r.difficulty.normalize('NFC').trim().toLowerCase()
  if(!map.has(id))map.set(id,{id,label:x.r.difficulty.trim(),rows:[],strategies:[]})
  const g=map.get(id);g.rows.push(x)
  if(has(x.r.strategy)&&!g.strategies.includes(x.r.strategy.trim()))g.strategies.push(x.r.strategy.trim())
 }
 return [...map.values()].sort((a,b)=>b.rows.length-a.rows.length||a.label.localeCompare(b.label,'es'))
}
