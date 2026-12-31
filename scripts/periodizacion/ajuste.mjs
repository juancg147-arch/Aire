// AIRE-051 · Prototipo de T30-06: qué cambiaría al ajustar una sesión. La aplicación no lo importa.
// Solo lee y devuelve una vista previa: no guarda, no aplica, no elige por Juan y no crea minutos pendientes.
// Los cálculos de tiempo, series, vínculos y prioridades son los de Aire; aquí solo se combinan.
import {total,sum} from '../../app/blocks.mjs'
import {setup,priority} from '../../app/engine.mjs'
import {minimumMinutes,names} from '../../app/week.mjs'
import {isLong,exerciseId} from '../../app/identity.mjs'
import {noteRoute} from '../../app/notes.mjs'
import {capacities,capacityName,alsoOf,allowed} from '../../app/capacities.mjs'
import {isMain} from '../../app/main-reference.mjs'
import {methodId,cleanCatalogueExercise} from '../../app/catalogue.mjs'
import {relatives,compareDemand,parameterChanges,gradeValues} from '../../app/demand.mjs'
import {offInstrument} from '../../app/practice-mode.mjs'
import {fatigueValue,reachesLimit} from '../../app/fatigue.mjs'
import {sessionTimes} from '../../app/clock.mjs'
import {hasWork} from '../../app/session-edit.mjs'

const check=(ok,message)=>{if(!ok)throw Error(message)}
const clone=structuredClone
export const keyOf=(b,i)=>b.slotId||String(i)
const main=b=>isMain({method:methodId(b),b})
const whole=(v,lo,hi)=>Number.isInteger(+v)&&v!==''&&v!==null&&+v>=lo&&+v<=hi
const limits={min:[1,120],bpm:[1,300],attempt:[1,999],play:[1,999],rest:[0,999]}
const texts=['reg','articulation','dynamic']
export const budget=p=>{const work=sum(p.items),all=total(p);return {work,pauses:all-work,total:all}}

// Una ejecución completa de lo previsto. Sin serie con reloj, tocar y descansar no constan por separado.
export function series(b){
 if(isLong(b)){const xs=noteRoute(b);return {timed:true,count:xs.length,play:xs.reduce((n,x)=>n+x.on,0),rest:xs.reduce((n,x)=>n+x.off,0)}}
 const q=setup(b)
 return q.enabled?{timed:true,count:q.count,play:q.on*q.count,rest:q.off*q.count}:{timed:false,count:+b.attempt||null,play:null,rest:null}
}

// Hacia dónde apunta cada cambio, por separado en técnica y en esfuerzo. 0: no lo cambia por sí solo; null: no se puede saber.
// Es una orientación previa, aprobada por Juan como contexto (AIRE-068): el esfuerzo real solo se conoce después. No se compensa ni se puntúa.
const pull={bpm:[1,null],attempt:[0,1],play:[null,1],rest:[0,-1]}
const said={'1':'más','-1':'menos','0':'igual'}
const joint=xs=>!xs.length||xs.every(x=>x===0)?'igual':xs.includes(1)&&xs.includes(-1)?'mixta':xs.includes(null)?'sin determinar':said[xs.find(x=>x!==0)]
export function demand(before,after,direction={}){
 const axes=[],a=series(before),b=series(after),q=setup(before),z=setup(after),long=isLong(before)
 const add=(axis,from,to,sign,note='')=>{
  const own=direction[axis],[technical,physical]=pull[axis]?pull[axis].map(x=>x===null?null:x===0?0:x*sign):[own?.technical??null,own?.physical??null]
  axes.push({axis,from,to,technical,physical,source:pull[axis]?'orientación':own?'indicado por Juan':'sin indicar',note})
 }
 if(!long&&+before.bpm>0&&+after.bpm>0&&+before.bpm!==+after.bpm){
  const beats=(x,s)=>Math.round(s*+x.bpm/6)/10
  add('bpm',+before.bpm,+after.bpm,Math.sign(after.bpm-before.bpm),z.enabled?'Cada repetición pasa de '+beats(before,q.on)+' a '+beats(after,z.on)+' pulsos':'')
 }
 if(!long&&a.count&&b.count&&a.count!==b.count)add('attempt',a.count,b.count,Math.sign(b.count-a.count))
 if(a.timed&&b.timed){
  const [on,off]=long?[[a.play,b.play],[a.rest,b.rest]]:[[q.on,z.on],[q.off,z.off]]
  if(on[0]!==on[1])add('play',...on,Math.sign(on[1]-on[0]))
  if(off[0]!==off[1])add('rest',...off,Math.sign(off[1]-off[0]))
 }
 // Un recorrido puede cambiar de notas, dinámica o reparto sin cambiar sus totales: se dice qué nota cambia, sin suponer hacia dónde.
 if(long){
  const [x,y]=[noteRoute(before),noteRoute(after)],what=n=>n?[n.note,n.dynamic,n.bpm||'',n.beats||'',JSON.stringify(n.profile||[])].join():'',time=k=>x.some((n,i)=>n[k]!==y[i]?.[k])
  const split=time('on')&&a.play===b.play||time('off')&&a.rest===b.rest,moved=Array.from({length:Math.max(x.length,y.length)},(_,i)=>i).filter(i=>what(x[i])!==what(y[i])||split&&(x[i]?.on!==y[i]?.on||x[i]?.off!==y[i]?.off))
  const line=(n,i)=>n?(i+1)+'. '+n.note+' '+n.dynamic+' · '+n.on+' s y '+n.off+' s de descanso':(i+1)+'. —'
  if(moved.length)add('noteRoute',moved.map(i=>line(x[i],i)).join('; '),moved.map(i=>line(y[i],i)).join('; '),0)
 }
 // Los textos se comparan como están escritos: Aire no interpreta si «hasta Mi5» es más o menos que «hasta Sol5».
 for(const k of texts)if((before[k]||'')!==(after[k]||''))add(k,before[k]||'',after[k]||'',0)
 return {axes,technical:joint(axes.map(x=>x.technical)),physical:joint(axes.map(x=>x.physical))}
}

function apply(b,edit){
 if(edit.replace)return {...cleanCatalogueExercise(edit.replace),min:edit.min??b.min,group:b.group}
 const next=clone(b)
 for(const [k,v] of Object.entries(edit)){
  if(k==='direction')continue
  if(limits[k]){
   check(whole(v,...limits[k]),'Revisa los valores del ajuste.')
   check(k!=='bpm'||!isLong(b),'El tempo de unas notas largas es solo una referencia.')
   check(!['play','rest','attempt'].includes(k)||!b.noteRoute,'Ajusta las notas del recorrido una a una.')
   next[k]=k==='min'?+v:String(v)
  }else{
   check(texts.includes(k)&&typeof v==='string'||k==='noteRoute'&&isLong(b)&&Array.isArray(v)&&v.length>0,'Este ajuste no está previsto.')
   next[k]=clone(v)
  }
 }
 return next
}
const minutesBy=items=>items.reduce((m,b)=>offInstrument(b)?m:m.set(b.c,(m.get(b.c)||0)+ +b.min),new Map())
const occasions=items=>items.reduce((m,b)=>{for(const k of alsoOf(b))if(allowed(b,k))m.set(k,(m.get(k)||0)+1);return m},new Map())
const compare=(a,z,row)=>[...new Set([...a.keys(),...z.keys()])].map(k=>row(k,a.get(k)||0,z.get(k)||0))

// `edits`: {[keyOf]: {omit:true} | {min,bpm,attempt,play,rest,reg,articulation,dynamic,noteRoute,direction} | {replace:ejercicio}}.
// `available`: minutos de principio a fin, con las pausas entre tandas. Sin dato no se supone ninguno.
export function preview(plan,edits={},{available=null}={}){
 check(plan?.items?.length&&plan.groups?.length,'La sesión no tiene ejercicios.')
 check(available===null||whole(available,0,1440),'Revisa el tiempo disponible.')
 check(Object.keys(edits).every(k=>plan.items.some((b,i)=>keyOf(b,i)===k)),'El ejercicio ya no está en la sesión.')
 const kept=[],items=plan.items.map((b,i)=>{
  const key=keyOf(b,i),edit=edits[key]||{},base={key,name:b.name,c:b.c,from:+b.min,main:main(b),priority:priority(b),declared:!!b.priority}
  if(edit.omit)return {...base,action:'omitir hoy',to:0,needs:null,complete:null,changes:[],demand:null}
  const next=apply(b,edit),changes=parameterChanges(b,next),needs=minimumMinutes(next)
  kept.push({...next,index:i})
  return {...base,action:edit.replace?'sustituir':changes.length?'ajustar':'mantener',to:+next.min,needs,
   // Solo una serie con reloj dice cuánto dura entera; en el resto no consta.
   complete:series(next).timed?+next.min>=needs:null,changes,demand:edit.replace?null:demand(b,next,edit.direction)}
 })
 // Una tanda vacía desaparece con su pausa. Las demás pausas no se tocan.
 const groups=[...new Set(kept.map(b=>b.group))],draft=kept.length?{...clone(plan),groups:groups.map(i=>clone(plan.groups[i])),items:kept.map(b=>({...clone(b),group:groups.indexOf(b.group)}))}:null
 const before=budget(plan),after=draft?budget(draft):{work:0,pauses:0,total:0},spare=available===null?null:available-after.total
 const notes=items.filter(x=>x.complete===false).map(x=>x.name+': la serie completa necesita '+x.needs+' min y quedan '+x.to+'.')
 if(spare<0)notes.push('Sobran '+-spare+' min para el tiempo disponible.')
 if(!draft)notes.push('No queda ningún ejercicio: equivale a no hacer la sesión.')
 return {version:1,basis:JSON.stringify(plan),available,before,after,free:spare===null?null:Math.max(0,spare),fits:spare===null?null:spare>=0,items,notes,
  // Los minutos son de la técnica principal. Lo que «También trabaja» son ocasiones, sin minutos.
  techniques:compare(minutesBy(plan.items),minutesBy(kept),(c,from,to)=>({c,name:names[c],from,to})),
  secondary:compare(occasions(plan.items),occasions(kept),(k,from,to)=>({capacity:k,name:capacityName(k),from,to,minutes:null})),draft}
}
// Una vista previa deja de valer si la sesión ha cambiado.
export const current=(plan,view)=>view.basis===JSON.stringify(plan)

const order={Prioritario:0,Complementario:1,Mantenimiento:2}
// Quita ejercicios enteros, del menos prioritario al más, y recupera los que aún quepan. La referencia habitual sale la última.
function fewer(plan,available){
 const list=plan.items.map((b,i)=>({key:keyOf(b,i),i,rank:main(b)?-1:order[priority(b)]??1})).sort((a,z)=>z.rank-a.rank||z.i-a.i)
 const edits={},out=[],fits=()=>preview(plan,edits,{available}).fits
 for(const x of list){if(fits())break;edits[x.key]={omit:true};out.unshift(x)}
 for(const x of out){delete edits[x.key];if(!fits())edits[x.key]={omit:true}}
 return edits
}
// Acorta todos sin partir ninguna serie con reloj y sin tocar las pausas. `null` si no caben.
function shorter(plan,available){
 const room=available-budget(plan).pauses,xs=plan.items.map((b,i)=>({key:keyOf(b,i),min:+b.min,floor:Math.min(+b.min,minimumMinutes(b))}))
 const extra=room-xs.reduce((n,x)=>n+x.floor,0),slack=xs.reduce((n,x)=>n+x.min-x.floor,0)
 if(extra<0)return null
 for(const x of xs){const share=slack?extra*(x.min-x.floor)/slack:0;x.to=x.floor+Math.floor(share);x.part=share%1}
 let left=room-xs.reduce((n,x)=>n+x.to,0)
 for(const x of [...xs].sort((a,z)=>z.part-a.part))if(left>0&&x.to<x.min){x.to++;left--}
 return Object.fromEntries(xs.filter(x=>x.to!==x.min).map(x=>[x.key,{min:x.to}]))
}
// Alternativas comparables para el tiempo disponible. No hay una elegida: decide Juan, y puede editar cualquiera con `preview`.
export function alternatives(plan,available){
 check(whole(available,1,1440),'Indica el tiempo disponible.')
 const same=preview(plan,{},{available}),options=[{id:'mantener',title:'Mantener la sesión',view:same}]
 if(same.fits)return {available,options,notes:same.free?['Quedan '+same.free+' min libres. No se añade trabajo.']:[]}
 const notes=[],less=preview(plan,fewer(plan,available),{available}),all=shorter(plan,available)
 // Una serie que el plan ya traía cortada no se ofrece como completa, y tampoco se le añaden minutos.
 const intact=v=>v.items.every(x=>x.complete!==false||!x.to),short=all&&intact(preview(plan,all))?all:null
 if(less.draft&&!intact(less)||all&&!short)for(const x of same.items)if(x.complete===false)notes.push('«'+x.name+'» ya tiene '+x.from+' min en el plan y su serie completa necesita '+x.needs+'. No se ofrecen opciones que la dejen cortada.')
 if(less.draft&&intact(less))options.push({id:'menos',title:'Menos ejercicios, completos',view:less})
 else if(!less.draft)notes.push('Ningún ejercicio cabe entero en '+available+' min.')
 if(short)options.push({id:'cortos',title:'Todos, más cortos',view:preview(plan,short,{available})})
 else if(!all)notes.push('No caben todos sin cortar alguna serie o alguna pausa.')
 if(less.items.some(x=>x.action==='omitir hoy'&&!x.declared))notes.push('Algún ejercicio no tiene prioridad indicada: se usa la que Aire le da por su técnica.')
 return {available,options,notes}
}

// Menor recuperación: se muestra lo que Juan ha indicado y opciones de igual rango. Sin umbrales propios ni diagnóstico.
export function recovery(plan,{before=null,limit=null,entries=[],restStep=null}={}){
 const value=fatigueValue(before),options=[{id:'mantener',title:'Mantener la sesión',view:preview(plan)}],notes=[]
 const grade=b=>gradeValues(entries.find(e=>e.id===exerciseId(b)))[1],high=plan.items.map((b,i)=>[keyOf(b,i),grade(b)]).filter(([,g])=>g===3)
 if(high.length&&high.length<plan.items.length)options.push({id:'sin-altos',title:'Dejar hoy lo que valoraste con esfuerzo alto',view:preview(plan,Object.fromEntries(high.map(([k])=>[k,{omit:true}])))})
 const unknown=plan.items.filter(b=>!grade(b)).length
 if(unknown)notes.push(unknown+' de '+plan.items.length+' ejercicios sin esfuerzo valorado en Biblioteca.')
 // El tamaño del descanso lo pone Juan. El tiempo que añade se ve: no se esconde acortando otra cosa.
 if(restStep!==null){
  check(whole(restStep,1,999),'Indica cuántos segundos de descanso quieres añadir.')
  const edits={}
  plan.items.forEach((b,i)=>{const q=setup(b);if(isLong(b)||!q.enabled)return;const rest=q.off+ +restStep;edits[keyOf(b,i)]={rest,min:Math.max(+b.min,minimumMinutes({...b,rest:String(rest)}))}})
  if(Object.keys(edits).length)options.push({id:'mas-descanso',title:'Más descanso entre repeticiones',view:preview(plan,edits)})
  else notes.push('Ningún ejercicio tiene una serie con reloj donde añadir descanso.')
 }
 options.push({id:'otro-dia',title:'Pasarla a otro día',view:null},{id:'descansar',title:'Descansar hoy',view:null})
 return {signal:value===null?null:{value,limit,reached:limit===null?null:reachesLimit(value,limit)},options,notes}
}

// Sesión en curso con más descanso del previsto: cuánto, y qué cabe todavía. Lo ya hecho no se toca.
export function overrun(session,available){
 check(session&&!session.done&&!session.timer?.at,'Pausa el reloj para revisar el tiempo.')
 check(whole(available,1,1440),'Indica el tiempo disponible.')
 // La pausa en curso solo cuenta por la parte transcurrida: lo que le falta no compensa un exceso anterior.
 const used=sessionTimes(session),resting=session.timer.pos%2?Math.max(0,session.timer.left):0,passed=session.groups.slice(0,Math.ceil(session.timer.pos/2)).reduce((n,g)=>n+ +g.pause*60,0)-resting
 let planned=0,measured=0,extra=0,pending=0
 session.items.forEach((b,i)=>{
  const r=session.results[i],xs=isLong(b)?noteRoute(b,r).filter(x=>x.actualOff!=null).map(x=>[x.off,x.actualOff]):(r.roundAttempts||[]).map(a=>[a.plannedOff,a.off])
  // Descanso a descanso. El último de un ejercicio sin cerrar puede estar a medias: su resto queda pendiente.
  xs.forEach(([p,m],j)=>{const open=!r.done&&j===xs.length-1&&m<p;planned+=open?m:p;measured+=m;extra+=Math.max(0,m-p);if(open)pending+=p-m})
 })
 const rest={between:{planned:passed,measured:used.blockRest},within:{planned,measured,extra,pending}}
 rest.extra=Math.max(0,rest.between.measured-passed)+extra
 const untouched=session.items.map((b,i)=>({b,i})).filter(({i})=>!hasWork(session.results[i]))
 // Lo empezado y sin cerrar conserva el tiempo que le queda, y también la pausa en curso y las que faltan hasta lo siguiente.
 const pos=session.timer.pos,first=untouched[0]?.b.group??0,pauses=session.groups.slice(Math.ceil(pos/2),first).reduce((n,g)=>n+ +g.pause*60,pos%2&&untouched.length?Math.max(0,session.timer.left):0)
 const open=pauses+session.items.reduce((n,b,i)=>{const r=session.results[i];return hasWork(r)&&!r.done?n+Math.max(0,+b.min*60-(r.elapsed||0)):n},0)
 const left=Math.floor((available*60-used.total-open)/60)
 const groups=[...new Set(untouched.map(x=>x.b.group))]
 const plan=untouched.length?{title:session.title,groups:groups.map(g=>clone(session.groups[g])),items:untouched.map(({b})=>({...clone(b),group:groups.indexOf(b.group)}))}:null
 return {rest,used:used.total,open,left,plan,next:plan&&left>0?alternatives(plan,left):null,
  note:rest.extra?'Has descansado '+rest.extra+' s más de lo previsto. No indica por sí solo más esfuerzo ni un fallo.':'El descanso está dentro de lo previsto.'}
}

// Qué consta de una capacidad secundaria, a partir de los hechos compartidos (`periodFacts`). Nunca minutos ni cumplimiento.
export function secondary(facts,capacity){
 check(Object.hasOwn(capacities,capacity),'Capacidad no reconocida.')
 const seen=facts.observations.filter(x=>x.also.includes(capacity)),played=seen.filter(x=>!x.off)
 // Hoy solo el registro tiene facetas propias. Una valoración general o un cierre no dicen nada de la secundaria.
 const explicit=capacity==='registro'?played.filter(x=>Object.keys(x.register).length):[]
 return {capacity,minutes:null,credit:null,occasions:played.map(x=>x.ref),off:seen.filter(x=>x.off).map(x=>x.ref),explicit:explicit.map(x=>({ref:x.ref,register:clone(x.register)})),
  state:!seen.length?'sin ocasiones':explicit.length?'con observaciones propias, por revisar':'solo oportunidad: falta un resultado propio'}
}

// Sustituir: qué relación consta, qué se conserva y qué se pierde. Nunca afirma equivalencia ni copia parámetros.
// Se comparan capacidades, no técnicas: escalas, arpegios e intervalos comparten técnica pero no son lo mismo.
// Como principal, la técnica 7 no dice cuál de las tres es: se nombra entera y no se da por conservada.
const own=c=>{const ks=Object.keys(capacities).filter(k=>capacities[k][1]===c);return ks.length===1?ks[0]:c}
const worked=e=>new Set([own(e.b.c),...alsoOf(e.b).filter(k=>allowed(e.b,k))])
const technique=k=>typeof k==='number'?k:capacities[k][1]
export function substitution(entries,from,to){
 const [a,b]=[from,to].map(id=>entries.find(e=>e.id===id))
 check(a&&b&&a!==b,'Elige dos ejercicios distintos de la Biblioteca.')
 const linked=relatives(entries,a).some(e=>e.id===to),[x,z]=[worked(a),worked(b)],shared=[...x].filter(k=>z.has(k)),label=k=>typeof k==='number'?names[k]:capacityName(k)
 const near=[...x].some(k=>[...z].some(q=>technique(k)===technique(q)))
 return {from,to,relation:linked?'variante vinculada':near?'relacionados, sin equivalencia acreditada':'sin relación registrada',equivalent:false,
  keepsMain:a.b.c===b.b.c,shared:shared.map(label),lost:[...x].filter(c=>!z.has(c)).map(label),gained:[...z].filter(c=>!x.has(c)).map(label),
  // Cambiar la referencia habitual es posible, pero pide un motivo.
  habitual:isMain(a),needsReason:isMain(a)||!linked,ratings:compareDemand(a,b),changes:parameterChanges(a.b,b.b),
  history:linked?'Se conserva aparte y se puede consultar como orientación':'Se conserva aparte: los resultados no se comparan',exercise:clone(b.b)}
}

// Original, vigente y realizado. La diferencia entre los dos primeros es un acuerdo; ninguna es un saldo pendiente.
export function threeViews(s){
 const plan=(items,groups)=>items?.length?budget({items,groups:groups||[{pause:0}]}):null
 const original=plan(s.prescription,s.originalGroups),agreed=plan(s.adaptation||s.prescription,s.adaptedGroups||s.originalGroups),t=sessionTimes(s)
 return {original,agreed,done:t.measured?{total:t.total/60,work:(t.total-t.blockRest)/60,pauses:t.blockRest/60}:null,adapted:!!s.adaptation}
}
// La semana sin deuda: lee lo que no se hizo y no propone minutos. `view` es la lectura actual de `adaptWeek`, para compararlas.
export function withoutDebt(d,view){
 const from=view.start,done=d.sessions.filter(s=>s.done&&s.date>=from&&s.date<=view.now)
 const agreed=done.filter(s=>s.adaptation&&s.prescription).map(s=>({sessionId:s.sessionId,date:s.date,...threeViews(s)}))
 const missed=(d.agenda||[]).filter(o=>o.state==='missed'&&o.date>=from&&o.date<=view.now).map(o=>({id:o.id,date:o.date,options:['dejarla como no realizada','pasarla a otro día','elegir algún ejercicio para otra sesión']}))
 return {added:0,agreed,missed,today:{added:(view.plan?.slots||[]).reduce((n,s)=>n+(s.plan?s.work:0),0),rows:view.rows.map(r=>({c:r.c,missed:r.missed,short:r.short,limit:r.limit}))}}
}
