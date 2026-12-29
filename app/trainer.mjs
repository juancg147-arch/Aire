// Foundation for a future trainer. It holds no pedagogical rule: facts are derived
// from the diary, and a rule must arrive with its own reviewed source and parameters.
// Nothing here writes to the diary. Evolución only reads these facts.
import {key} from './engine.mjs'
import {exerciseId,isLong} from './identity.mjs'
import {noteRoute} from './notes.mjs'
import {hasResult,timeSources,sessionTimes,configuredExercise} from './clock.mjs'
import {itemTimes,rowRef,resultRows,sumsForRows,historyKey,metricValue} from './evolution.mjs'
import {contentCounts} from './coverage.mjs'
import {capacities,alsoOf,allowed} from './capacities.mjs'
import {weekComparison} from './week-comparison.mjs'
import {measuredValue,measurements} from './result-data.mjs'
import {offInstrument} from './practice-mode.mjs'
import {validDay,weekDays} from './agenda.mjs'
import {tempos,sequence,reliability,followUps,registerKinds} from './learning.mjs'
import {exerciseParameters} from './parameters.mjs'

const text=v=>typeof v==='string'&&v.trim()!==''
// De dónde sale cada dato. «medido»: reloj de Aire; «declarado»: escrito en el ejercicio; «mixto»: suma de ambos;
// «series»: anotado en las series; «ausente»: no consta y no se rellena. Los tiempos usan las mismas columnas que `times`;
// lo medido es la fase de ejecución del reloj, no segundos de sonido.
function provenance(b,r,tempo){
 const from=k=>metricValue(measuredValue(r,k),k)===null?'ausente':metricValue(r[k],k)===null?'series':'declarado'
 const {total,play,...time}=timeSources(r),off=offInstrument(b)
 return {time:total,play:off?'ausente':play,off:off?play:'ausente',...time,tempo:tempoSources(r,tempo,from),effort:from('effort'),rating:from('rating'),quality:from('quality'),control:from('control')}
}
// Cada tempo trabajado conserva dónde se anotó. Con varios no hay un tempo único («no-comparable»), pero sí observaciones.
// El satisfactorio no se decide aquí: solo se indica si está escrito, viene de una serie lograda o lo deduce el criterio actual.
function tempoSources(r,{worked,source},from){
 const typed=metricValue(r.bpm,'bpm'),steps=sequence(r)
 return {single:measurements(r).mixed?'no-comparable':from('bpm'),good:{explicit:'declarado',steps:'series',result:'deducido'}[source]||'ausente',
  worked:worked.map(bpm=>({bpm,declared:typed===bpm,steps:steps.filter(x=>x.bpm===bpm).map(x=>x.order)}))}
}
const practiceOf=b=>b.practice||'instrument'
// Un código futuro podría llamarse también «instrument»: lo que decide si se toca es `offInstrument`, no el texto.
export const samePractice=(a,b)=>practiceOf(a)===practiceOf(b)&&offInstrument(a)===offInstrument(b)
// Qué parte de lo previsto consta. Describe, no valora: ni calidad ni consolidación, y `complete` sigue aparte.
// Las sesiones cerradas antes de esta distinción no se reinterpretan.
const content=({session:s,b,r})=>s.coverage===1?{version:1,...contentCounts(b,r)}:{version:null,state:'no-evaluado',unit:null,done:null,total:null,discarded:null,omitted:null}
// Los ejes de la tarea, cada uno por su cuenta. Lo realizado prevalece sobre lo previsto y lo que no consta es `null`.
// `fragment` numérico es el corte de un bloque por tiempo, no otro pasaje. En las notas largas, un valor por nota.
const word=v=>v==null?null:String(v).normalize('NFC').trim()||null
const amount=v=>word(v)===null?null:Number.isFinite(+v)?+v:word(v)
function axesOf(b,r){
 // Lo configurado en la sesión manda: un reloj desactivado no conserva la duración ni la pausa previstas.
 const c=configuredExercise(b,r),p=exerciseParameters(b,r),notes=p.route?.entries,each=f=>notes?.length?notes.map(f).join(' · '):null,pick=k=>word(r[k])??word(b[k])
 return {ref:pick('ref'),variant:pick('variant'),fragment:[r.fragment,b.fragment].filter(x=>typeof x==='string').map(word).find(Boolean)??null,
  route:notes?each(x=>x.note):pick('route'),tempo:metricValue(r.bpm,'bpm'),sub:pick('sub'),register:pick('reg'),
  articulation:word(r.articulationReal)??word(b.articulation),dynamic:word(r.dynamicReal)??(notes?each(x=>x.profile):word(b.dynamic)),
  play:notes?each(x=>x.on):p.timed?p.on:amount(c.play),rest:notes?each(x=>x.off):p.timed?p.off:amount(c.rest),repetitions:notes?null:p.count??null}
}
// La única lectura de un ejercicio realizado. Técnica y semana citan su `ref`; no la copian.
function observe(row){
 const {session:s,b:x,r,j}=row,tempo=tempos(r),num=k=>metricValue(measuredValue(r,k),k)
 return {ref:{sessionId:row.id,index:j},date:s.date,exerciseId:exerciseId(x),technique:x.c,practice:practiceOf(x),off:offInstrument(x),also:alsoOf(x),
  complete:!!r.done&&!s.partial,content:content(row),condition:key(x,r),aim:x.aim||null,aimMet:r.aimMet||null,
  tempo,rating:num('rating'),quality:num('quality'),control:num('control'),effort:num('effort'),reliability:reliability(r),
  sequence:sequence(r),provenance:provenance(x,r,tempo),difficulty:r.difficulty||null,strategy:r.strategy||null,times:itemTimes(row),
  axes:axesOf(x,r),returned:r.returned||null,recheck:validDay(r.recheck)?r.recheck:null,conflict:measurements(r).conflict,
  register:Object.fromEntries(Object.keys(registerKinds).flatMap(k=>r[k]?[[k,r[k]]]:[])),fatigue:{before:metricValue(s.before,'before'),after:metricValue(s.after,'after')}}
}
const byDate=(a,z)=>(a.date||'').localeCompare(z.date||'')
// Trabajo relacionado de cada jornada: mismo ejercicio, misma técnica principal o declarada en «También trabaja», con o sin instrumento.
// Aire no guarda la hora, así que solo consta que ocurrió ese día, no si fue antes o después.
// Va aparte para que cada observación siga siendo la misma en el ejercicio, el periodo y la semana.
function relatedWork(d,b,days){
 const id=exerciseId(b),out=new Map([...days].map(day=>[day,[]]))
 for(const s of d.sessions)if(s.done&&out.has(s.date))s.items.forEach((x,index)=>{
  if(hasResult(s.results[index])&&(exerciseId(x)===id||x.c===b.c||alsoOf(x).some(k=>allowed(x,k)&&capacities[k][1]===b.c)))out.get(s.date).push({sessionId:historyKey(d,s),index})
 })
 return [...out].map(([date,refs])=>({date,refs}))
}
function rowsOf(d,b,now){
 const id=exerciseId(b),rows=[]
 for(const s of d.sessions){
  if(!s.done||!validDay(s.date)||s.date>now)continue
  s.items.forEach((x,j)=>{if(exerciseId(x)===id&&samePractice(x,b)&&hasResult(s.results[j]))rows.push(rowRef(d,s,j))})
 }
 return rows.sort(byDate)
}
// Cada nota larga con lo previsto y lo anotado, intento por intento. Un cero escrito es un cero; lo que falta es `null`.
// `state` sigue el criterio de `coverage.mjs`: hecha si algún intento no descartado llegó a la duración prevista de la nota.
// El tiempo total del registro no se reparte entre notas.
function noteOf(x){
 const {attempts=[],...latest}=x,noted=a=>a.actualOn!=null||a.actualOff!=null||!!a.mark,num=v=>v==null?null:v
 const xs=[...attempts,latest].filter(noted).map((a,i)=>({order:i+1,on:num(a.actualOn),off:num(a.actualOff),plannedOn:a.on,plannedOff:a.off,mark:a.mark||null}))
 const valid=xs.filter(a=>!['Descartada','Omitida'].includes(a.mark)),reached=a=>a.on!==null&&a.on>=x.on
 const state=valid.some(reached)?'hecha':valid.some(a=>a.on!==null)?'corta':valid.length?'sin-tiempo':xs.some(a=>a.mark==='Descartada')?'descartada':xs.length?'omitida':'no-consta'
 return {note:x.note,on:x.on,off:x.off,state,attempts:xs}
}
export const noteFacts=(d,b,now)=>isLong(b)?rowsOf(d,b,now).map(({id,j,b:x,r,date})=>({ref:{sessionId:id,index:j},date,notes:noteRoute(x,r).map(noteOf)})):[]
export function exerciseFacts(d,b,now){
 const id=exerciseId(b),observations=rowsOf(d,b,now).map(observe)
 return {now,exerciseId:id,technique:b.c??null,practice:practiceOf(b),off:offInstrument(b),condition:key(b),observations,related:relatedWork(d,b,new Set(observations.map(x=>x.date))),
  checks:followUps(d,now,id).filter(x=>samePractice(x.row.b,b)).map(x=>({ref:{sessionId:x.row.id,index:x.row.j},on:x.on,status:x.status,later:x.later&&{sessionId:x.later.id,index:x.later.j}}))}
}
// Cuántos tiempos hay de cada procedencia. Tocar y practicar sin instrumento se cuentan por separado.
function sources(observations){
 const count=(k,xs=observations)=>xs.reduce((a,x)=>{const v=x.provenance[k];a[v]=(a[v]||0)+1;return a},{})
 return {time:count('time'),play:count('play',observations.filter(x=>!x.off)),off:count('off',observations.filter(x=>x.off)),rest:count('rest')}
}
// Hechos de un periodo por técnica principal, que recibe todo el tiempo. `secondaryRefs` es contexto de «También trabaja»:
// sin minutos y sin dar nada por cumplido. Con solo ese contexto, `times` y `sources` son `null`, no cero.
// Suma de técnicas + descansos entre bloques + cuentas atrás = total de las sesiones.
// Necesita el periodo completo en `d`: un diario leído a medias parecería falta de estudio. `rev` es su revisión, si se conoce.
export function periodFacts(d,{from,to,now,rev=null}){
 if(![from,to,now].every(validDay)||from>to)throw Error('El periodo necesita fechas válidas.')
 const inside=d.sessions.filter(s=>validDay(s.date)&&s.date>=from&&s.date<=to&&s.date<=now),done=inside.filter(s=>s.done)
 const seen=resultRows(d,done).map(row=>({row,x:observe(row)})).sort((a,z)=>byDate(a.x,z.x)),groups=new Map()
 const group=c=>groups.get(c)||groups.set(c,{own:[],secondary:[]}).get(c)
 for(const o of seen){
  group(o.x.technique).own.push(o)
  const others=o.x.also.filter(k=>allowed(o.row.b,k)).map(k=>capacities[k][1]).filter(c=>c!==o.x.technique)
  for(const c of new Set(others))group(c).secondary.push(o)
 }
 const refs=list=>list.map(o=>({...o.x.ref}))
 return {version:1,now,rev,range:{from,to},observations:seen.map(o=>o.x),
  techniques:[...groups].sort(([a],[z])=>a-z).map(([technique,{own,secondary}])=>({technique,refs:refs(own),secondaryRefs:refs(secondary),days:new Set(own.map(o=>o.x.date)).size,
   times:own.length?sumsForRows(own.map(o=>o.row)):null,sources:own.length?sources(own.map(o=>o.x)):null})),
  sessions:done.map(s=>({sessionId:historyKey(d,s),date:s.date,partial:!!s.partial,fatigue:{before:metricValue(s.before,'before'),after:metricValue(s.after,'after'),next:metricValue(s.next,'next')},times:sessionTimes(s)})).sort(byDate),
  open:inside.length-done.length}
}
// La semana de `start`, con lo previsto en ella tal como quedó guardado al empezar cada sesión. Lo hecho manda en su fecha.
// `planned`: una entrada por ejercicio previsto, aunque se hiciera en dos partes. `date` es `null` si la sesión no estaba en el calendario.
// `unplanned`: lo realizado que no estaba previsto para esta semana, con el motivo. Entre ambos citan cada observación una vez.
export function weekFacts(d,{start,now,rev=null}){
 if(!validDay(start))throw Error('La semana necesita una fecha válida.')
 const days=weekDays(start),range={from:days[0],to:days[6]},facts=periodFacts(d,{...range,now,rev})
 const known=new Set(facts.observations.map(x=>JSON.stringify(x.ref))),planned=new Map(),unplanned=[]
 for(const x of weekComparison(d,{start:range.from,end:range.to},now).groups.flatMap(([,rows])=>rows)){
  const ref=x.s&&x.record&&{sessionId:historyKey(d,x.s),index:x.record.j},refs=ref&&known.has(JSON.stringify(ref))?[ref]:[]
  const slot=x.p||x.current||x.b
  // Lo previsto pertenece a su semana, aunque se haya hecho en esta.
  const elsewhere=x.planned&&(x.planned<range.from||x.planned>range.to)
  if(!slot||elsewhere){if(refs.length)unplanned.push({ref,reason:slot?'Previsto en otra semana':x.reason});continue}
  const entry=planned.get(slot)
  if(entry){entry.refs.push(...refs);if(entry.refs.length)entry.reason=null;continue}
  // Sin plan original solo se sabe que había una sesión: los minutos previstos no constan.
  planned.set(slot,{date:x.planned||null,exerciseId:exerciseId(slot),technique:slot.c,practice:practiceOf(slot),off:offInstrument(slot),minutes:x.b?null:metricValue(slot.min,'min'),refs,
   reason:x.reason||(refs.length?null:x.current?x.status:x.s.done?'Sin registro':'Sesión abierta')})
 }
 return {...facts,planned:[...planned.values()].sort(byDate),unplanned}
}
export const defaultRules=Object.freeze([])
export function ruleError(x){
 if(!x||!text(x.id)||!Number.isInteger(x.version)||x.version<1)return 'La regla necesita identidad y versión.'
 if(!text(x.source?.reference)||!text(x.source?.reviewedBy)||!validDay(x.source?.reviewedOn))return 'La regla necesita una fuente revisada.'
 if(!x.params||typeof x.params!=='object'||Array.isArray(x.params))return 'La regla debe declarar sus parámetros.'
 if(typeof x.evaluate!=='function')return 'La regla no se puede evaluar.'
 return ''
}
const freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.freeze(x);Object.values(x).forEach(freeze)}return x}
// A result is only a proposal that cites its records. Applying it is another, explicit step.
export function evaluateRules(facts,rules=defaultRules){
 const known=new Set(facts.observations.map(x=>JSON.stringify([x.ref.sessionId,x.ref.index]))),view=freeze(structuredClone(facts))
 return rules.flatMap(rule=>{
  const error=ruleError(rule)
  if(error)throw Error(error)
  if(rule.enabled!==true)return []
  const out=rule.evaluate(view,freeze(structuredClone(rule.params)))
  if(out==null)return []
  if(!text(out.reason)||!Array.isArray(out.evidence)||!out.evidence.length||!out.evidence.every(e=>known.has(JSON.stringify([e.sessionId,e.index]))))throw Error('La propuesta debe explicar su motivo y citar registros existentes.')
  return [{rule:rule.id,version:rule.version,source:structuredClone(rule.source),params:structuredClone(rule.params),proposal:structuredClone(out.proposal??null),reason:out.reason,evidence:structuredClone(out.evidence),applied:false}]
 })
}
