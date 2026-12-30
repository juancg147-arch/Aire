// Palabras de la lectura individual (docs/PROGRESION_TECNICA.md §8). Solo describe lo que ya dice `exerciseProgress`:
// ni calcula, ni valora, ni guarda nada. Cada línea cita sus registros.
import {compareConditions,conditionChange,noteProgress,registerProgress,periodProgress} from './progress.mjs'
import {purposes,outcomes,returns,registerKinds} from './learning.mjs'
import {dateText} from './agenda.mjs'
import {many} from './words.mjs'

const names={ref:'Referencia',variant:'Variante',fragment:'Fragmento',route:'Recorrido',tempo:'Tempo',sub:'Subdivisión',register:'Registro',articulation:'Articulación',dynamic:'Dinámica',play:'Duración',rest:'Descanso',repetitions:'Repeticiones'}
const short=d=>dateText(d,{day:'numeric',month:'short'})
const days=n=>many(n,'día')
// En las notas largas hay un valor por nota: si todos coinciden, basta uno.
const each=v=>{const xs=String(v).split(' · ');return xs.length>1&&new Set(xs).size===1?xs[0]:xs.join(' · ')}
const seconds=v=>/^[\d.]+( · [\d.]+)*$/.test(v)?v.replaceAll('.',',')+' s':v
// La dinámica de una nota larga es un perfil («p 0% · f 50% · p 100%»): se dicen sus niveles, «p→f→p».
const levels=v=>/ 0%/.test(v)?each(v.split(/ · (?=\S+ 0%)/).map(x=>x.split(' · ').map(y=>y.replace(/ [\d.,]+%$/,'')).filter((y,i,ys)=>y!==ys[i-1]).join('→')).join(' · ')):each(v)
const said={tempo:v=>v+' BPM',dynamic:levels,play:v=>'Duración '+seconds(each(v)),rest:v=>'Descanso '+seconds(each(v))}
// La forma breve quita detalle. Si así dos valores distintos se leerían igual, se dice entero: «p 0%→f 30%→p 100%».
const whole={dynamic:v=>each(v.split(/ · (?=\S+ 0%)/).map(x=>x.replaceAll(' · ','→')).join(' · ')),play:v=>'Duración '+seconds(v),rest:v=>'Descanso '+seconds(v)}
const brief=(k,v)=>said[k]?said[k](v):String(v)
const axisText=(k,v,among=[])=>whole[k]&&among.some(o=>o!==null&&o!==v&&brief(k,o)===brief(k,v))?whole[k](v):brief(k,v)
const stated=(x,keys,all=[])=>keys.filter(k=>x.axes[k]!==null).map(k=>axisText(k,x.axes[k],all.map(y=>y.axes[k])))
const lacking=keys=>keys.map(k=>names[k].toLowerCase()).join(', ')

const refId=x=>x.sessionId+'|'+x.index+'|'+x.order
const ratio=x=>x.ok+'/'+x.attempts
const answer=x=>x.returned?'«'+returns[x.returned]+'»':[x.attempts===null?'':ratio(x)+' limpios',outcomes[x.outcome]?.toLowerCase()].filter(Boolean).join(', ')
// Lo que se sabe de la condición al volver otro día. «No reevaluado» no es una pérdida.
export function stateText({state,checks,answers}){
 if(state==='comprobado'){const x=[...checks,...answers].sort((a,b)=>a.date.localeCompare(b.date)).at(-1);return 'Comprobado '+days(x.days)+' después: '+answer(x)}
 return {'sin-referencia':'Aún sin resultado favorable que comprobar','no-reevaluado':'Pendiente de comprobar otro día','solo-explorado':'Pendiente de comprobar: después solo se ha explorado',
  observado:'Comprobado el mismo día que otro trabajo relacionado: no consta el orden'}[state]
}
// Los últimos días, sin promediar: la regularidad se ve, no se puntúa.
const shownDays=4
function byDay(x,kind){
 const xs=x.occasions.filter(o=>o.purpose===kind),last=xs.slice(-shownDays)
 return (xs.length>shownDays?'Últimos '+shownDays+' de '+xs.length+' días · ':'')+last.map(o=>short(o.date)+': '+ratio(o)+(o.effort===null?'':', esfuerzo '+o.effort)).join(' · ')
}
// Dos esfuerzos seguidos invitan a compararlos: si no consta la misma carga, se avisa.
function effortNote(x,kind,attempts,family){
 const own=new Set(x[kind].refs.map(refId)),xs=attempts.filter(a=>a.effort!==null&&own.has(refId(a.ref)))
 return xs.slice(1).some((a,i)=>!compareConditions(family,xs[i],a).supports.includes('effort'))?'. No consta la misma carga en todos: el esfuerzo no se puede comparar.':''
}
const kinds=[['explore',purposes.explore],['learn',purposes.learn],['correct',purposes.correct],['consolidate',purposes.consolidate],['check',purposes.check],
 ['unordered','Comprobación con otro trabajo ese día'],['immediate','Comprobación tras otro trabajo del mismo registro'],['unspecified','Sin intención indicada']]
function lines(x,attempts,family){
 const out=[]
 for(const [k,label] of kinds)if(x[k])out.push({key:k,label,value:ratio(x[k])+' limpios',detail:['consolidate','check','unordered','immediate'].includes(k)?byDay(x,k)+effortNote(x,k,attempts,family):days(x[k].days),refs:x[k].refs})
 const good=x.achievements
 if(good.length){
  const said=good.filter(a=>a.source==='declarado').length,clean=good.length-said
  out.push({key:'achievements',label:'Resultados favorables',value:String(good.length),detail:[said&&many(said,'anotado como conseguido','anotados como conseguido'),clean&&many(clean,'con algún intento limpio','con algún intento limpio')].filter(Boolean).join(' · ')+'. Son puntuales.',refs:good.map(a=>a.ref)})
 }
 if(x.uncounted.length){
  const seen=new Map();for(const u of x.uncounted){const t=[purposes[u.purpose],outcomes[u.outcome]].filter(Boolean).join(', ')||'Sin intención ni resultado';seen.set(t,(seen.get(t)||0)+1)}
  out.push({key:'uncounted',label:'Sin recuento válido',value:String(x.uncounted.length),detail:[...seen].map(([t,n])=>t+(n>1?' ×'+n:'')).join(' · '),refs:x.uncounted})
 }
 if(x.retention.answers.length)out.push({key:'answers',label:'Al volver',value:String(x.retention.answers.length),detail:x.retention.answers.slice(-shownDays).map(a=>short(a.date)+': '+returns[a.returned]).join(' · '),refs:x.retention.answers.map(a=>a.ref)})
 return out
}
// Para el título: qué se ha hecho aquí, con cada intención por separado.
const briefText=x=>['explore','learn','correct','consolidate'].filter(k=>x[k]).map(k=>purposes[k]+' '+ratio(x[k])).join(' · ')
// Lo que no separa condiciones pero cambió entre sus registros: sin decirlo, dos esfuerzos seguidos parecerían comparables.
const contextOf=(x,attempts)=>{
 const own=new Set(x.exposure.refs.map(refId)),xs=attempts.filter(a=>own.has(refId(a.ref)))
 return Object.keys(names).filter(k=>!Object.hasOwn(x.axes,k)&&new Set(xs.map(a=>a.axes[k])).size>1)
}
// 2B · Una nota por línea: lo previsto, lo último que se anotó y en cuántos registros llegó a su duración.
const noteWords={corta:['más corta','más cortas'],'sin-tiempo':['marcada sin tiempo','marcadas sin tiempo'],descartada:['solo descartada','solo descartadas'],omitida:['omitida','omitidas'],'no-consta':['sin anotar','sin anotar']}
const others=states=>Object.entries(noteWords).filter(([k])=>states[k]).map(([k,w])=>many(states[k],...w))
const time=v=>v===null?'sin anotar':seconds(String(v))
const attemptText=a=>[a.on===null&&a.off===null?'':'tocada '+time(a.on)+', descanso '+time(a.off),a.mark?a.mark.toLowerCase():''].filter(Boolean).join(', ')
export function noteReading(condition,records){
 const p=noteProgress(condition,records);if(!p)return null
 const last=p.records.filter(x=>x.states['no-consta']<x.total).at(-1),n=p.records.length
 return {last:short(last.date)+': '+last.states.hecha+' de '+many(last.total,'nota')+' con la duración prevista'+others(last.states).map(x=>' · '+x).join(''),
  times:'Tiempo anotado nota a nota: '+(last.played===null?'ninguno':time(last.played)+' tocados en '+many(last.withTime,'nota'))+(last.rested===null?'':' y '+time(last.rested)+' de descanso en '+many(last.withRest,'nota'))+'. Incluye los intentos repetidos y descartados.',
  notes:p.notes.map(x=>({key:'note'+x.position,label:x.position+'. '+x.note,value:x.states.hecha+' de '+n,refs:x.refs,
   detail:['Previsto '+x.planned.map(y=>time(y.on)+' y '+time(y.off)+' de descanso').join(', o '),x.last?short(x.last.date)+': '+x.last.attempts.map(attemptText).join(' / '):'',others(x.states).length?'Por registros: '+others(x.states).join(', '):''].filter(Boolean).join(' · ')}))}
}
// Sin recuentos, intenciones ni resultados, unas notas largas se leen nota a nota, no por aciertos.
const onlyNotes=(x,records)=>x.uncounted.length===x.exposure.refs.length&&x.uncounted.every(u=>!u.purpose&&!u.outcome)&&!!noteProgress(x,records)
const ownWords=(x,notes)=>({brief:briefText(x)||notes?.last||'',state:notes&&!briefText(x)&&x.retention.state==='sin-referencia'?'Se lee nota a nota':stateText(x.retention),...(notes?{notes}:{})})
// Lo común a todas las condiciones se dice una vez; cada título lleva solo lo que la distingue.
export function progressReading(progress,attempts,records=[]){
 const dates=new Map(attempts.map(x=>[refId(x.ref),x.date]))
 const xs=progress.conditions,keys=xs.length?Object.keys(xs[0].axes).sort((a,b)=>(b==='tempo')-(a==='tempo')):[],one=xs.length===1
 const varies=one?keys:keys.filter(k=>xs.some(x=>x.axes[k]!==xs[0].axes[k])),fixed=one?[]:keys.filter(k=>!varies.includes(k))
 const conditions=xs.map((x,i)=>{
  const missing=one?[]:varies.filter(k=>x.axes[k]===null)
  return {key:i,title:[...stated(x,varies,xs),missing.length?'sin indicar '+lacking(missing):''].filter(Boolean).join(' · ')||'Condición sin detallar',
   ...ownWords(x,noteReading(x,records)),last:dates.get(refId(x.exposure.refs.at(-1))),exposure:{value:days(x.exposure.days),refs:x.exposure.refs},changes:lacking(contextOf(x,attempts)),lines:lines(x,attempts,progress.family).filter(y=>y.key!=='uncounted'||!onlyNotes(x,records))}
 }).sort((a,b)=>b.last.localeCompare(a.last))
 const absent=xs.length?xs[0].unstated.filter(k=>one||fixed.includes(k)):[]
 const loose=[['unattributed',progress.unattributed,'Datos sin asociar a una condición','El registro tiene varias condiciones o intenciones, y la valoración o el recuento general son de todo él.'],
  ['conflicts',progress.conflicts,'Recuentos que no cuadran','El total y las series se contradicen, o hay más limpios que intentos. No se cuentan.']]
  .filter(([,ys])=>ys.length).map(([key,ys,label,detail])=>({key,label,detail,value:String(ys.length),refs:ys.map(y=>y.ref)}))
 return {common:xs.length?stated(xs[0],fixed).join(' · '):'',absent:absent.length?lacking(absent):'',conditions,loose}
}
// ¿Hay algo que leer? Basta un recuento, un resultado, una intención o una nota larga anotada en algún registro.
export const hasReading=(attempts,records=[])=>attempts.some(x=>x.counts||x.conflict||x.outcome!==null||x.purpose!==null)||records.some(x=>x.notes.some(n=>n.attempts.length))

// 2A · Dos condiciones, una junto a otra. Se nombra cada cambio; no hay un resumen de dificultad, de carga ni de mejora.
const moved={tempo:{more:'Más rápido',less:'Más lento'},play:{more:'Más duración',less:'Menos duración'},rest:{more:'Más descanso',less:'Menos descanso'},repetitions:{more:'Más repeticiones',less:'Menos repeticiones'}}
const feminine=['ref','variant','sub','articulation','dynamic','play']
const valueText=(k,vs,others=[])=>vs.length>3?'varios valores':vs.map(v=>v===null?'sin indicar':axisText(k,v,[...vs,...others]).replace(/^(Duración|Descanso) /,'')).join(' o ')
const levelText={orientativa:'Orientativo: cambia la tarea. Muestra qué se movió, no cuál es mejor.',parcial:'Parcial: algún dato consta solo en un lado, y no se sabe si la tarea era la misma.'}
const reasonText={'sin-resultado':'Falta un resultado en una de las dos: se ve qué cambia, sin comparar cómo salió.','recuento-contradictorio':'Los recuentos de una de las dos no cuadran: se ve qué cambia, sin comparar cómo salió.'}
export function changeReading(progress,attempts,from,to){
 const {level,reason,changes}=conditionChange(progress,attempts,from,to),sides=[from,to].map(i=>progress.conditions[i])
 const line=x=>({key:x.axis,label:moved[x.axis]?.[x.direction]??names[x.axis]+(x.oneSided?' · solo consta en un lado':x.from.length>1||x.to.length>1?' · cambia entre registros':' · '+(feminine.includes(x.axis)?'distinta':x.axis==='repetitions'?'distintas':'distinto')),detail:valueText(x.axis,x.from,x.to)+' → '+valueText(x.axis,x.to,x.from),context:x.role==='context'})
 const own=sides.map(x=>{const refs=new Set(x.exposure.refs.map(refId));return attempts.filter(a=>refs.has(refId(a.ref)))})
 const cell=x=>x?{text:ratio(x),refs:x.refs}:null,rows=kinds.map(([k,label])=>[k,label,sides.map(x=>cell(x[k]))])
 // Lo que se valora del registro entero: el último dato de cada lado, sin media.
 const last=xs=>xs.at(-1)??null
 rows.push(['effort','Último esfuerzo /10',own.map(xs=>{const x=last(xs.filter(a=>a.effort!==null));return x&&{text:String(x.effort),refs:[x.ref]}})])
 for(const [k,label] of [['quality','Último sonido /5'],['control','Último control /5']])rows.push([k,label,sides.map(x=>{const y=last(x.wholeResult.filter(o=>o[k]!==null));return y&&{text:String(y[k]),refs:[y.ref]}})])
 rows.push(['uncounted','Sin recuento válido',sides.map(x=>x.uncounted.length?{text:String(x.uncounted.length),refs:x.uncounted}:null)])
 return {note:reasonText[reason]??levelText[level],several:changes.length>1?'Hay varias diferencias a la vez: cómo salió no se puede atribuir a una sola.':'',
  changes:changes.map(line),rows:rows.filter(([,,cells])=>cells.some(Boolean)).map(([key,label,cells])=>({key,label,cells})),states:sides.map(x=>stateText(x.retention))}
}
// 2C · Una línea por faceta anotada, con sus notas de aguda a grave.
const once=refs=>refs.filter((r,i)=>refs.findIndex(y=>y.sessionId===r.sessionId&&y.index===r.index)===i)
export function registerReading(facts,records){
 const {facets,absent}=registerProgress(facts,records);if(!facets.length)return null
 const note=x=>x.note+', '+many(x.days,'día')+(x.held?' (en notas largas, hasta '+seconds(String(x.held.seconds))+', '+short(x.held.date)+')':'')
 return {absent:absent.length?'Sin anotar: '+absent.map(k=>registerKinds[k][0].toLowerCase()).join(', ')+'. No significa que no salga.':'',
  // Lo que se cita se puede abrir: también la nota larga de la duración, aunque sea de otro día sin esta faceta.
  lines:facets.map(x=>({key:x.key,label:registerKinds[x.key][0],value:x.last.note,refs:once([...x.refs,...x.notes.slice(0,5).flatMap(y=>y.held?[y.held.ref]:[])]),
   detail:registerKinds[x.key][1]+' · Última vez '+short(x.last.date)+' · '+x.notes.slice(0,5).map(note).join(' · ')+(x.notes.length>5?' · y '+many(x.notes.length-5,'nota')+' más':'')}))}
}
// 3 · El periodo en cuatro preguntas. «Se mantuvo» solo si Juan lo anotó; con recuentos se dan los recuentos.
// Un registro es una sola vuelta, aunque traiga series y además una respuesta «al volver».
const byRecord=ys=>ys.reduce((all,y)=>{const own=all.find(([z])=>z.ref.sessionId===y.ref.sessionId&&z.ref.index===y.ref.index);if(own)own.push(y);else all.push([y]);return all},[])
export function periodReading(facts,conditions,records,range){
 const p=periodProgress(facts,range),title=i=>conditions.find(x=>x.key===i).title,words=x=>[...kinds.filter(([k])=>x[k]).map(([k,label])=>label+' '+ratio(x[k])),...x.uncounted.filter(u=>u.outcome).map(u=>(purposes[u.purpose]?purposes[u.purpose]+' ':'')+'«'+outcomes[u.outcome]+'»')].join(', ')||noteReading(x,records)?.last||'sin recuento ni resultado'
 const line=(x,detail,value,refs)=>({key:String(x.position),label:title(x.position),detail,value,refs}),kept=y=>y.returned==='held'||y.outcome==='yes'
 const groups=[]
 const add=(key,name,note,lines)=>{if(lines.length)groups.push({key,title:name,note,lines})}
 const inside=p.conditions.filter(x=>x.inside).sort((a,b)=>b.last.localeCompare(a.last)),valid=x=>x.returns.filter(y=>y.ordered).at(-1),back=inside.filter(x=>x.returns.length),told=x=>byRecord(x.returns).filter((zs,i,all)=>i>=all.length-4||zs.includes(valid(x))).map(zs=>short(zs[0].date)+', '+days(zs[0].days)+' después: '+zs.map(z=>answer(z)+(z.ordered||!valid(x)?'':' (sin orden conocido: no cuenta)')).join(' y ')).join(' · '),cited=x=>x.returns.flatMap(z=>[z.reference,z.ref]),noted=y=>y.attempts===null?outcomes[y.outcome]:ratio(y)
 add('checked','Comprobado al volver otro día','Los días se cuentan desde el último resultado favorable anterior.',back.filter(valid).map(x=>{const y=valid(x);return line(x,told(x),kept(y)?'Se mantuvo':y.returned?returns[y.returned]:noted(y),cited(x))}))
 // Sin orden conocido no es una comprobación: se cita lo anotado, sin decir que se mantuvo.
 add('unordered','Repetido otro día, sin orden conocido','Ese día hubo otro trabajo relacionado y no consta cuál fue antes. No cuenta como comprobación.',back.filter(x=>!valid(x)).map(x=>line(x,told(x),noted(x.returns.at(-1)),cited(x))))
 add('worked','Trabajado, sin comprobar otro día','',inside.filter(x=>!x.returns.length).map(x=>line(x,words(x.inside)+(x.earlier?' · Antes del periodo: '+short(x.earlier):' · Primera vez en este periodo'),days(x.inside.exposure.days),x.inside.exposure.refs)))
 add('untouched','Sin registro en este periodo','Es un hueco: no dice si se ha perdido o si se conserva.',p.conditions.filter(x=>!x.inside).sort((a,b)=>b.last.localeCompare(a.last)).map(x=>line(x,'Última vez '+short(x.last),'Hace '+days(x.since),x.refs)))
 const q=p.pause
 if(q)add('pause','Al volver tras la pausa más larga',short(q.left)+' → '+short(q.back)+': '+days(q.days)+' sin registrar este ejercicio. No consta si se practicó sin anotarlo.',q.conditions.map(x=>line(x,
  (x.before?'Antes, '+short(x.before.date)+': '+words(x.before.condition):'Sin registro anterior en esta condición')+' · Al volver: '+words(x.after),'',[...(x.before?x.before.condition.exposure.refs:[]),...x.after.exposure.refs])))
 return {summary:p.days?days(p.days)+' con registro':'Sin registros de este ejercicio en el periodo.'+(p.last?' El último es del '+short(p.last)+'.':''),groups}
}
