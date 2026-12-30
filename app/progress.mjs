// Lectura individual de un ejercicio (docs/PROGRESION_TECNICA.md). Interpreta los hechos de `exerciseFacts`: no recibe el diario,
// no escribe, no propone nada y no la usa ninguna regla. Recuentos y registros citados; sin nota global ni umbrales.
import {registerKinds,semitone} from './learning.mjs'

// Ejes que definen la tarea en cada técnica. La referencia, la variante, el fragmento y el recorrido son decisivos en todas.
// En Calentamiento (0) no hay una tarea común: decide todo lo que conste.
const every=['route','tempo','sub','register','articulation','dynamic','play','rest']
export const families=Object.freeze({0:every,1:['route','play','rest','dynamic'],2:['tempo','register','play','rest'],3:['tempo','register','articulation','dynamic'],
 4:['tempo','sub','register','articulation'],5:['tempo','sub','register','articulation'],6:['tempo','sub','register','articulation','dynamic'],7:['tempo','sub','register','articulation'],
 8:['register','articulation','dynamic','play','rest'],9:['register','articulation','dynamic','play','rest']})
const familyOf=technique=>Object.hasOwn(families,String(technique))?Number(technique):null
// Sin familia conocida se comparan todos los ejes porque no se sabe cuáles deciden, no porque sea un calentamiento.
const decisive=family=>family===null||family===undefined?every:families[family]
const material=axes=>['ref','variant','fragment','route'].filter(k=>!axes.includes(k))
// Lo que no define la tarea es contexto: no la separa, pero siempre se dice si cambia.
const context=['rest','repetitions','play','dynamic','tempo','sub','register','articulation']

const count=v=>Number.isInteger(v)&&v>=0
const result=x=>x.counts||x.outcome!==null
const clean=x=>x.counts&&x.ok>0
// Un «Conseguido» declarado, o un intento limpio si no se indicó otra cosa.
const achieved=x=>x.outcome==='yes'||x.outcome===null&&clean(x)
const days=xs=>new Set(xs.map(x=>x.date)).size
const elapsed=(a,z)=>Math.round((Date.parse(z)-Date.parse(a))/864e5)
const refs=xs=>xs.map(x=>({...x.ref}))
const same=(a,b)=>a.sessionId===b.sessionId&&a.index===b.index&&(a.order??null)===(b.order??null)

// Un intento por serie anotada, o el resultado completo si no hay ninguna. Una serie sin rellenar no es exposición.
export function attemptsOf(facts){
 return facts.observations.flatMap(o=>{
  const series=o.sequence.filter(x=>['purpose','bpm','outcome','attempt','ok','effort'].some(k=>x[k]!==null)),stated=new Set(series.map(x=>x.bpm).filter(x=>x!==null))
  // El tempo general solo completa una serie si ninguna otra dice algo distinto.
  const general=[...stated].every(x=>x===o.axes.tempo)?o.axes.tempo:null
  const whole={order:null,purpose:null,bpm:o.axes.tempo,outcome:null,attempt:o.reliability?.attempts??null,ok:o.reliability?.ok??null,effort:null}
  return (series.length?series:[whole]).map(x=>{
   const wrong=count(x.ok)&&count(x.attempt)&&x.ok>x.attempt
   return {ref:{...o.ref,order:x.order},date:o.date,exerciseId:o.exerciseId,practice:o.practice,off:o.off,purpose:x.purpose,outcome:x.outcome,ok:x.ok,attempts:x.attempt,effort:x.order===null?o.effort:x.effort,
    axes:{...o.axes,tempo:x.bpm??general},wrong,counts:!o.conflict&&!wrong&&count(x.ok)&&count(x.attempt)&&x.attempt>0,conflict:!!o.conflict||wrong,
    // La ejecución y el descanso del reloj son del registro entero: solo se asocian a un intento si es el único.
    ...Object.fromEntries([['playMeasured','play'],['restMeasured','rest']].map(([k,t])=>[k,series.length<2&&o.provenance[t]==='medido'?o.times[t]:null]))}
  })
 })
}

// Qué cambia entre dos intentos y qué permite contrastar. No dice cuál es mejor.
// `linked`: quien pregunta declara que son variantes vinculadas; Aire no lo deduce.
export function compareConditions(family,a,b,{linked=false}={}){
 const axes=decisive(family),parts={differs:[],oneSided:[]},differs=[],oneSided=[],unstated=[]
 for(const k of material(axes))if(a.axes[k]!==b.axes[k])(a.axes[k]===null||b.axes[k]===null?parts.oneSided:parts.differs).push(k)
 if(parts.differs.length)differs.push('material')
 if(parts.oneSided.length)oneSided.push('material')
 for(const k of axes){
  if(a.axes[k]!==b.axes[k])(a.axes[k]===null||b.axes[k]===null?oneSided:differs).push(k)
  else if(a.axes[k]===null&&family!==0)unstated.push(k)
 }
 const around=context.filter(k=>!axes.includes(k)&&a.axes[k]!==b.axes[k]),other=a.exerciseId!==b.exerciseId
 const reason=a.practice!==b.practice||a.off!==b.off?'otra-modalidad':other&&!linked?'otro-ejercicio':a.conflict||b.conflict?'recuento-contradictorio':!result(a)||!result(b)?'sin-resultado':null
 const level=reason?'insuficiente':other||differs.length?'orientativa':oneSided.length||unstated.length||around.length?'parcial':'directa'
 const precision=['directa','parcial'].includes(level)&&!oneSided.length&&a.counts&&b.counts
 // El esfuerzo solo se sostiene si además consta que la carga fue la misma: distinta o desconocida, se dan los datos sin concluir.
 const load=exposure(a,b),effort=[a.effort,b.effort],supports=precision?['precision',...(!around.length&&load.same&&effort.every(x=>x!==null)?['effort']:[])]:[]
 return {level,reason,differs,oneSided,unstated,context:around,material:parts,supports,effort,exposure:load}
}
// Sentido de un cambio, solo si hay números: «8 · 8» son valores nota a nota y solo cuentan si todos van a la vez.
// `null` es distinto sin más: una nota, una articulación o un texto no son más ni menos.
function direction(a,b){
 const nums=v=>typeof v==='number'?[v]:/^[\d.]+( · [\d.]+)*$/.test(v)?v.split(' · ').map(Number):null,x=nums(a),y=nums(b)
 if(!x||!y||x.length!==y.length)return null
 const steps=x.map((v,i)=>Math.sign(y[i]-v))
 return steps.every(s=>s>=0)?'more':steps.every(s=>s<=0)?'less':null
}
// Qué cambia de una condición a otra de `conditions`, eje por eje. No lo resume en dificultad ni en carga, y no dice cuál es mejor.
// `role`: «task» define la tarea; «context» la rodea, y puede tener varios valores en una misma condición.
export function conditionChange(progress,attempts,from,to){
 const id=x=>x.sessionId+'|'+x.index+'|'+x.order,sides=[from,to].map(i=>progress.conditions[i])
 if(!sides[0]||!sides[1]||from===to)throw Error('Para comparar hacen falta dos condiciones distintas.')
 const own=sides.map(x=>{const refs=new Set(x.exposure.refs.map(id));return attempts.filter(a=>refs.has(id(a.ref)))})
 const typical=own.map(xs=>xs.filter(x=>result(x)&&!x.conflict).at(-1)??xs.at(-1)),{level,reason}=compareConditions(progress.family,...typical)
 const axes=Object.keys(sides[0].axes),task=axes.filter(k=>sides[0].axes[k]!==sides[1].axes[k]).map(k=>{
  const [a,b]=sides.map(x=>x.axes[k]);return {axis:k,role:'task',from:[a],to:[b],oneSided:a===null||b===null,direction:a===null||b===null?null:direction(a,b)}
 })
 const around=context.filter(k=>!axes.includes(k)).flatMap(k=>{
  const [a,b]=own.map(xs=>[...new Set(xs.map(x=>x.axes[k]))])
  if(a.length===b.length&&a.every(v=>b.includes(v)))return []
  const known=a.length===1&&b.length===1,oneSided=[a,b].some(v=>v.every(z=>z===null))
  return [{axis:k,role:'context',from:a,to:b,oneSided,direction:known&&!oneSided?direction(a[0],b[0]):null}]
 })
 return {level,reason,changes:[...task,...around]}
}
// Lo previsto igual no demuestra la misma carga: sin medir ejecución y descanso no se sabe. No hay margen aprobado:
// solo es la misma si lo medido coincide exactamente, y los valores quedan a la vista.
function exposure(a,b){
 const pairs={attempts:[a.attempts,b.attempts],restPlanned:[a.axes.rest,b.axes.rest],playMeasured:[a.playMeasured,b.playMeasured],restMeasured:[a.restMeasured,b.restMeasured]}
 const known=([x,y])=>x!==null&&y!==null,changed=['rest','play','repetitions'].some(k=>a.axes[k]!==b.axes[k])||['attempts','playMeasured','restMeasured'].some(k=>known(pairs[k])&&pairs[k][0]!==pairs[k][1])
 return {...pairs,same:changed?false:['attempts','playMeasured','restMeasured'].every(k=>known(pairs[k]))?true:null}
}

const sum=xs=>xs.length?{ok:xs.reduce((a,x)=>a+x.ok,0),attempts:xs.reduce((a,x)=>a+x.attempts,0),days:days(xs),refs:refs(xs)}:null
const spent={explore:'explore',learn:'learn',correct:'correct',consolidate:'consolidate'}
// Una comprobación tras otro trabajo del mismo registro es inmediata. Con trabajo relacionado ese día, no consta el orden.
function buckets(attempts,related){
 const at=(x,y)=>x.ref.sessionId===y.sessionId&&x.ref.index===y.index
 return new Map(attempts.map(x=>{
  if(x.purpose!=='check')return [x,spent[x.purpose]||'unspecified']
  const before=attempts.some(y=>at(y,x.ref)&&y.ref.order<x.ref.order&&y.purpose!=='check')
  return [x,before?'immediate':related.find(y=>y.date===x.date).refs.some(ref=>!at(x,ref))?'unordered':'check']
 }))
}
// Lo que sirve de referencia. Un recuento contradictorio no se puede comparar: ni sirve de referencia ni comprueba, aunque se anotara «Conseguido».
export const firm=x=>!x.conflict&&(achieved(x)||x.purpose==='consolidate'&&clean(x))
// Cada vuelta se mide desde la referencia más reciente de un día anterior, y dice cuándo se había practicado por última vez.
const since=(xs,date)=>{const old=xs.filter(x=>x.date<date),from=old.filter(firm).at(-1);return {reference:{...from.ref},days:elapsed(from.date,date),lastPractice:old.at(-1).date}}
const visits=(xs,kind,k)=>{const first=xs.find(firm);return first?xs.filter(x=>x.date>first.date&&kind.get(x)===k&&!x.conflict&&result(x)):[]}
const visit=(xs,x)=>({date:x.date,ok:x.counts?x.ok:null,attempts:x.counts?x.attempts:null,outcome:x.outcome,ref:{...x.ref},...since(xs,x.date)})
// `answered`: respuestas «al volver» de registros con esta única condición.
function retention(xs,kind,answered){
 const first=xs.find(firm)
 if(!first)return {state:'sin-referencia',reference:null,answers:[],checks:[],refs:[]}
 const later=xs.filter(x=>x.date>first.date)
 const answers=answered.filter(o=>o.date>first.date&&['held','hard'].includes(o.returned)).map(o=>({returned:o.returned,date:o.date,ref:{...o.ref},...since(xs,o.date)}))
 const checks=visits(xs,kind,'check'),near=visits(xs,kind,'unordered')
 const state=checks.length||answers.length?'comprobado':near.length?'observado':later.length&&later.every(x=>x.purpose==='explore')?'solo-explorado':'no-reevaluado'
 const shown=state==='comprobado'?checks:near
 return {state,reference:{ref:{...first.ref},date:first.date},answers,checks:shown.map(x=>visit(xs,x)),refs:[...refs(shown),...answers.map(x=>({...x.ref,order:null}))]}
}
// Un día por línea y por intención, para ver la regularidad sin promediar porcentajes.
function occasions(xs,kind){
 const lines=new Map()
 for(const x of xs)if(['consolidate','check','unordered','immediate'].includes(kind.get(x))&&x.counts){const k=x.date+kind.get(x);if(!lines.has(k))lines.set(k,[]);lines.get(k).push(x)}
 return [...lines.values()].map(ys=>{const {ok,attempts,refs}=sum(ys),effort=ys.map(x=>x.effort).filter(x=>x!==null);return {date:ys[0].date,purpose:kind.get(ys[0]),ok,attempts,effort:effort.length?Math.max(...effort):null,refs}})
}
// Datos del registro entero. El recuento general solo aparece si alguna serie no lleva el suyo: así no se cuenta dos veces.
const generalKeys=['rating','quality','control']
function general(o,own){
 const total=!o.conflict&&o.reliability&&own.some(x=>x.ref.order!==null&&!x.counts)?{ok:o.reliability.ok,attempts:o.reliability.attempts}:null
 return {ref:{...o.ref},date:o.date,...Object.fromEntries(generalKeys.map(k=>[k,o[k]])),effort:o.effort,total,recheck:o.recheck,
  provenance:Object.fromEntries([...generalKeys,'effort'].map(k=>[k,o.provenance[k]])),content:{...o.content}}
}
const says=x=>generalKeys.some(k=>x[k]!==null)||x.provenance.effort==='declarado'||x.total!==null

// 2B · Las notas largas de una condición, por su lugar en el recorrido: el mismo Do4 dos veces son dos notas.
// `records` son los de `noteFacts`. Cuenta registros, no intentos, y no suma ni promedia lo que falta.
export const noteStates=Object.freeze(['hecha','corta','sin-tiempo','descartada','omitida','no-consta'])
export function noteProgress(condition,records){
 const ids=new Set(condition.exposure.refs.map(x=>x.sessionId+'|'+x.index)),own=records.filter(x=>ids.has(x.ref.sessionId+'|'+x.ref.index)),noted=own.filter(x=>x.notes.some(n=>n.attempts.length))
 if(!noted.length)return null
 const sum=xs=>xs.length?xs.reduce((a,v)=>a+v,0):null,known=(x,k)=>x.notes.flatMap(n=>n.attempts.map(a=>a[k]).filter(v=>v!==null))
 return {records:own.map(x=>{const count=s=>x.notes.filter(n=>n.state===s).length
   return {ref:{...x.ref},date:x.date,total:x.notes.length,states:Object.fromEntries(noteStates.map(s=>[s,count(s)])),
    played:sum(known(x,'on')),rested:sum(known(x,'off')),withTime:x.notes.filter(n=>n.attempts.some(a=>a.on!==null)).length,withRest:x.notes.filter(n=>n.attempts.some(a=>a.off!==null)).length}}),
  notes:own.at(-1).notes.map((n,i)=>{
   const each=own.filter(x=>x.notes[i]?.note===n.note).map(x=>({ref:{...x.ref},date:x.date,...x.notes[i]}))
   return {position:i+1,note:n.note,states:Object.fromEntries(noteStates.map(s=>[s,each.filter(x=>x.state===s).length])),
    planned:[...new Map(each.map(x=>[x.on+'|'+x.off,{on:x.on,off:x.off}])).values()],last:each.filter(x=>x.attempts.length).at(-1)??null,refs:each.filter(x=>x.attempts.length).map(x=>x.ref)}
  })}
}
// 2C · Registro: cinco respuestas distintas. Anotar una no dice nada de las otras, y una sin anotar no es un fallo.
// `days` es repetir: en cuántos días se anotó esa nota. `held` es permanecer: la vez más larga que consta en notas largas a esa altura,
// sin decir cómo sonó. Volver del agudo no se registra, así que no aparece. El registro escrito como texto no se interpreta.
export function registerProgress(facts,records=[]){
 const held=height=>records.flatMap(x=>x.notes.flatMap(n=>semitone(n.note)===height?n.attempts.filter(a=>a.on>0&&!['Descartada','Omitida'].includes(a.mark)).map(a=>({seconds:a.on,date:x.date,ref:{...x.ref}})):[])).reduce((a,b)=>a&&a.seconds>=b.seconds?a:b,null)
 const facets=Object.keys(registerKinds).map(key=>{
  const points=facts.observations.flatMap(o=>semitone(o.register[key])!==null?[{note:o.register[key],height:semitone(o.register[key]),date:o.date,ref:{...o.ref}}]:[])
  const notes=[...new Set(points.map(x=>x.height))].sort((a,b)=>b-a).map(height=>{const own=points.filter(x=>x.height===height)
   return {note:own.at(-1).note,height,days:new Set(own.map(x=>x.date)).size,held:held(height),refs:own.map(x=>x.ref)}})
  return {key,last:points.at(-1)??null,notes,refs:points.map(x=>x.ref)}
 })
 return {facets:facets.filter(x=>x.last),absent:facets.filter(x=>!x.last).map(x=>x.key)}
}
export function exerciseProgress(facts,{question=null}={}){
 const family=familyOf(facts.technique),axes=decisive(family),keys=[...material(axes),...axes],attempts=attemptsOf(facts),kind=buckets(attempts,facts.related)
 const idOf=x=>JSON.stringify(keys.map(k=>x.axes[k])),groups=new Map()
 for(const x of attempts){const k=idOf(x);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(x)}
 // Un dato general vale para una condición si el registro tiene una sola; una valoración, además, si tuvo una sola intención.
 const whole=new Map([...groups.keys()].map(k=>[k,[]])),answered=new Map([...groups.keys()].map(k=>[k,[]])),unattributed=[]
 for(const o of facts.observations){
  const own=attempts.filter(x=>x.ref.sessionId===o.ref.sessionId&&x.ref.index===o.ref.index),tasks=new Set(own.map(idOf)),one=tasks.size===1,data=general(o,own)
  if(one&&o.returned)answered.get([...tasks][0]).push(o)
  if(one&&new Set(own.map(x=>x.purpose)).size===1)whole.get([...tasks][0]).push(data)
  else if(says(data)||!one&&o.returned)unattributed.push({...data,returned:one?null:o.returned,reason:one?'varias-intenciones':'varias-condiciones'})
 }
 const conditions=[...groups].map(([k,xs])=>{
  const own=b=>sum(xs.filter(x=>kind.get(x)===b&&x.counts))
  return {axes:Object.fromEntries(keys.map(a=>[a,xs[0].axes[a]])),unstated:family===0?[]:axes.filter(a=>xs[0].axes[a]===null),exposure:{days:days(xs),refs:refs(xs)},
   ...Object.fromEntries(['explore','learn','correct','consolidate','check','immediate','unordered','unspecified'].map(b=>[b,own(b)])),
   uncounted:xs.filter(x=>!x.counts).map(x=>({...x.ref,purpose:x.purpose,outcome:x.outcome})),
   achievements:xs.filter(achieved).map(x=>({ref:{...x.ref},order:x.ref.order,date:x.date,purpose:x.purpose,source:x.outcome==='yes'?'declarado':'recuento'})),
   occasions:occasions(xs,kind),retention:retention(xs,kind,answered.get(k)),wholeResult:whole.get(k)}
 })
 const conflicts=[...facts.observations.filter(o=>o.conflict).map(o=>({ref:{...o.ref,order:null},total:{...o.conflict.total},series:o.conflict.series&&{...o.conflict.series}})),
  ...attempts.filter(x=>x.wrong).map(x=>({ref:{...x.ref},total:null,series:{ok:x.ok,attempts:x.attempts}}))]
 return {version:1,exerciseId:facts.exerciseId,practice:facts.practice,off:facts.off,family,technique:facts.technique,conditions,unattributed,conflicts,
  transfer:question&&transfer(family,attempts,question),
  legacy:{tempos:facts.observations.map(o=>({ref:{...o.ref},...structuredClone(o.tempo)})),reliability:facts.observations.map(o=>({ref:{...o.ref},value:o.reliability&&{...o.reliability}})),checks:structuredClone(facts.checks)}}
}
// Solo si alguien lo pregunta: `from` y `to` citan los dos intentos. `facts` son los hechos de la variante, si `to` es otro ejercicio,
// y `linked` declara el vínculo. Describe qué cambió; no cierra la comprobación de `from`.
function transfer(family,attempts,{from,to,facts=null,linked=false}){
 const a=attempts.find(x=>same(x.ref,from)),b=(facts?attemptsOf(facts):attempts).find(x=>same(x.ref,to))
 if(!a||!b)throw Error('La pregunta de transferencia cita un registro que no existe.')
 const comparison=compareConditions(family,a,b,{linked}),side=x=>({ref:{...x.ref},date:x.date,axes:{...x.axes},purpose:x.purpose,ok:x.counts?x.ok:null,attempts:x.counts?x.attempts:null,outcome:x.outcome})
 const state=comparison.level==='insuficiente'?'no-evaluable':comparison.level!=='orientativa'?'misma-tarea':!achieved(a)||b.date<a.date?'sin-referencia':'observada'
 return {state,from:side(a),to:side(b),comparison}
}
// 3 · Un periodo elegido por Juan, leído con las mismas cuentas de arriba. `position` es el lugar en `conditions` de todo el historial.
// `inside`: lo registrado en el periodo; `null` es un hueco, no un retroceso. `returns`: comprobaciones y respuestas al volver, medidas
// desde su referencia aunque sea anterior al periodo. `pause`: los días seguidos sin registro más largos entre dos registros, si se volvió dentro del periodo.
export function periodProgress(facts,{from,to}){
 const read=(a,b)=>exerciseProgress({...facts,observations:facts.observations.filter(o=>o.date>=a&&o.date<=b)}).conditions,id=x=>JSON.stringify(Object.entries(x.axes).sort())
 const all=read('','9999-12-31').map(id),until=read('',to),inside=new Map(read(from,to).map(x=>[id(x),x])),dates=new Map(facts.observations.map(o=>[o.ref.sessionId+'|'+o.ref.index,o.date]))
 const when=x=>x.exposure.refs.map(r=>dates.get(r.sessionId+'|'+r.index)).sort()
 // `retention` resume: con una vuelta ordenada calla las demás. Aquí se leen todas, cada una con su orden.
 const tried=attemptsOf({...facts,observations:facts.observations.filter(o=>o.date<=to)}),kind=buckets(tried,facts.related),key=r=>r.sessionId+'|'+r.index+'|'+r.order
 const conditions=until.map(x=>{const own=when(x),mine=new Set(x.exposure.refs.map(key)),xs=tried.filter(y=>mine.has(key(y.ref))),earlier=own.filter(d=>d<from).at(-1)??null
  return {position:all.indexOf(id(x)),inside:inside.get(id(x))??null,earlier,last:own.at(-1),since:elapsed(own.at(-1),to),refs:x.exposure.refs,
   returns:[...['check','unordered'].flatMap(k=>visits(xs,kind,k).map(y=>({...visit(xs,y),returned:null,ordered:k==='check'}))),...x.retention.answers.map(y=>({...y,ordered:true}))].filter(y=>y.date>=from).sort((a,b)=>a.date.localeCompare(b.date))}
 })
 const practised=[...new Set(facts.observations.filter(o=>o.date<=to).map(o=>o.date))].sort()
 const pause=practised.slice(1).map((back,i)=>({left:practised[i],back,days:elapsed(practised[i],back)-1})).filter(x=>x.back>=from&&x.days>0).reduce((a,b)=>a&&a.days>b.days?a:b,null)
 if(pause)pause.conditions=read(pause.back,pause.back).map(x=>{
  const before=until.find(y=>id(y)===id(x)),day=when(before).filter(d=>d<pause.back).at(-1)
  return {position:all.indexOf(id(x)),after:x,before:day?{date:day,condition:read(day,day).find(y=>id(y)===id(x))}:null}
 })
 return {from,to,days:practised.filter(d=>d>=from).length,last:practised.at(-1)??null,conditions,pause}
}
