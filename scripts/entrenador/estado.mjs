// Prototipo del entrenador (#178): qué sabe Aire de un ejercicio. La aplicación no lo importa.
// Una sola lectura del resultado, sobre los hechos que ya existen. No guarda, no propone y no puntúa.
// Cada dato cita sus registros; lo que no consta es `null` y va en `gaps`, nunca es un «no».
import {exerciseFacts,noteFacts} from '../../app/trainer.mjs'
import {attemptsOf,exerciseProgress,registerProgress} from '../../app/progress.mjs'
import {decisive,familyOf} from '../../app/task-axes.mjs'
import {exerciseId} from '../../app/identity.mjs'
import {semitone} from '../../app/learning.mjs'
import {reachesLimit,finalFatigue,fatigueValue} from '../../app/fatigue.mjs'
import {historyKey} from '../../app/evolution.mjs'

// «Ligado» y «ligado», «Do4-Sol5» y «Do4 – Sol5» son lo mismo.
export const fold=v=>typeof v==='string'?v.normalize('NFC').trim().toLowerCase().replace(/\s*[-–—]\s*/g,'–'):v
export const record=r=>r.sessionId+'|'+r.index
export const unique=refs=>[...new Map(refs.map(r=>[record(r)+'|'+(r.order??''),r])).values()]
const elapsed=(from,to)=>Math.round((Date.parse(to)-Date.parse(from))/864e5)
const peak=xs=>{const v=xs.map(x=>x.effort).filter(x=>x!=null);return v.length?Math.max(...v):null}

// 'mas' | 'menos' | null: más rápido, más largo o más amplio. No dice que sea más difícil ni que canse más.
const span=v=>{const notes=typeof v==='string'?fold(v).split('–').map(x=>semitone(x[0]?.toUpperCase()+x.slice(1))):[];return notes.length===2&&notes.every(x=>x!=null)?notes.sort((a,b)=>a-b):null}
export function direction(axis,from,to){
 if(from==null||to==null)return null
 if(axis==='register'){const a=span(from),b=span(to);return !a||!b?null:b[0]<=a[0]&&b[1]>=a[1]?'mas':b[0]>=a[0]&&b[1]<=a[1]?'menos':null}
 const numbers=v=>typeof v==='number'?[v]:/^[\d.]+( · [\d.]+)*$/.test(v)?v.split(' · ').map(Number):null,a=numbers(from),b=numbers(to)
 if(!a||!b||a.length!==b.length)return null
 const signs=a.map((v,i)=>Math.sign(b[i]-v));return signs.every(x=>x>=0)?'mas':signs.every(x=>x<=0)?'menos':null
}

// El resultado de un intento, de lo más directo a lo más general. La valoración se lee con el texto que Juan ve al ponerla (Study.tsx:42).
const byOutcome={yes:'si',partly:'a-medias',no:'no'},byRating={5:'si',4:'si',3:'a-medias',2:'no',1:'no'}
const byCount=(ok,n)=>ok===n?'si':ok===0?'no':'a-medias'
function said(attempt,whole,notes,back){
 const all=[],count=attempt.counts?attempt:whole?.total
 if(attempt.outcome)all.push(['juan',byOutcome[attempt.outcome]])
 if(back)all.push(['al-volver',back==='held'?'si':'a-medias'])
 if(count)all.push(['recuento',byCount(count.ok,count.attempts)])
 if(notes)all.push(['notas',notes])
 if(whole?.rating!=null)all.push(['valoracion',byRating[whole.rating]])
 if(!all.length)return null
 // «Sigue costando» pesa más que un «Conseguido»: ha salido, pero Juan dice que aún no está.
 const [origin,value]=all.find(([o,v])=>o==='al-volver'&&v!=='si'&&all[0][1]==='si')??all[0],own=origin==='juan'||origin==='al-volver'
 // Lo que dice Juan solo choca con lo contrario: «Conseguido» con 9 de 10 no es una contradicción.
 const opposite=x=>own?x!==value&&x!=='a-medias'&&value!=='a-medias':(x==='si')!==(value==='si')
 return {value,origin,ok:count?.ok??null,of:count?.attempts??null,disagree:all.filter(([o,x])=>o!==origin&&opposite(x)).map(([o,v])=>({origin:o,value:v}))}
}
function byNotes(x){
 const marks=x.notes.map(n=>n.attempts.filter(a=>a.mark).at(-1)?.mark).filter(Boolean)
 if(!marks.length)return null
 if(marks.some(m=>m==='Revisar'||m==='Descartada'))return 'a-medias'
 return marks.length===x.notes.length&&marks.every(m=>m==='Bien')?'si':null
}
// Qué tuvo de distinto un día: otra actividad con la trompeta, su aviso de fatiga (al empezar o al acabar) o la sesión a medias. No dice que sea la causa.
function aroundOf(d){
 const out=new Map(),add=(date,code)=>out.set(date,[...new Set([...(out.get(date)??[]),code])].sort())
 for(const x of d.ensayos||[])if(!x.future)add(x.date,fold(x.type||'Ensayo'))
 for(const s of d.sessions)if(s.done){if([s.before,s.after].some(v=>reachesLimit(fatigueValue(v),d.fatigueLimit)))add(s.date,'aviso-fatiga');if(s.partial)add(s.date,'sesion-a-medias')}
 return out
}
// Un día vale por cómo acabó. Aire no guarda la hora: si dos registros del mismo día acaban distinto, queda «mixto».
function dayOf(date,attempts,open,around){
 const heard=attempts.filter(x=>x.said),last=[...Map.groupBy(heard,x=>record(x.ref)).values()].map(xs=>xs.at(-1)),end=last.at(-1)
 const mixed=new Set(last.map(x=>x.said.value)).size>1
 return {date,value:!end?null:mixed?'mixto':end.said.value,origin:!end||mixed?null:end.said.origin,disagree:end?.said.disagree??[],
  ok:end?.said.ok??null,of:end?.said.of??null,effort:peak(attempts),asPlanned:attempts.every(x=>x.asPlanned),unconfirmed:[...new Set(attempts.flatMap(x=>x.unconfirmed))],
  at:Object.fromEntries(open.map(k=>[k,[...new Set(attempts.map(x=>x.axes[k]).filter(v=>v!=null))]]).filter(([,v])=>v.length)),around:around.get(date)??[],refs:unique(attempts.map(x=>x.ref))}
}
// Los hechos ya vienen ordenados por fecha.
const daily=(attempts,open,around)=>[...Map.groupBy(attempts,x=>x.date)].map(([date,xs])=>dayOf(date,xs,open,around))

// La condición prevista, leída con los mismos ejes que lo realizado.
export const plannedAxes=b=>exerciseFacts({sessions:[{id:'previsto',done:true,date:'2000-01-01',items:[b],results:[{done:true,bpm:b.bpm||''}]}]},b,'2000-01-01').observations[0]?.axes??null
export const axesFor=technique=>{const axes=decisive(familyOf(technique));return [...['ref','variant','fragment','route'].filter(k=>!axes.includes(k)),...axes]}
// Un tramo: el mismo estudio o el mismo recorrido de notas, solo una parte. No es otra tarea ni pide cambiar el plan.
const perNote=['route','play','rest','dynamic'],cut=v=>v==null?null:fold(v+'').split(' · ')
export function excerpt(keys,whole,part){
 const same=k=>(fold(whole[k])??null)===(fold(part[k])??null),a=cut(whole.route),b=cut(part.route)
 if(whole.fragment==null&&part.fragment!=null)return keys.every(k=>k==='fragment'||same(k))
 if(!a||!b||b.length>=a.length)return false
 // Cada nota puede llevar varios datos (la dinámica, p. ej., tiene varios puntos): se compara el trozo que le toca.
 const lists=keys.filter(k=>perNote.includes(k)&&cut(whole[k])?.length%a.length===0),piece=(k,i)=>{const xs=cut(whole[k]),n=xs.length/a.length;return xs.slice(i*n,(i+b.length)*n).join(' · ')}
 return keys.every(k=>lists.includes(k)||same(k))&&a.some((_,i)=>lists.every(k=>piece(k,i)===cut(part[k])?.join(' · ')))
}

// `planned`: el ejercicio tal como está en el plan. `siblings`: los otros huecos de la semana con el mismo ejercicio.
// `routine`: lo que pone su rutina en ese hueco, solo si esta semana lleva otra cosa (un cambio en marcha).
// `window`: desde cuándo es reciente, es decir, el último periodo en que tocaba, que no siempre es la semana pasada. Cuenta todo desde ahí hasta hoy:
// si la revisión se abre el lunes y ese lunes ya se ha estudiado, también. `live`: un resultado en curso, sin guardar.
export function estado(d,{planned,siblings=[],routine=null},{now,window=null,live=null}={}){
 if(live){d={...d,sessions:[...d.sessions,{id:'en-curso',live:true,done:true,date:now,items:[planned],results:[{...live,done:true}]}]}}
 const facts=exerciseFacts(d,planned,now),around=aroundOf(d),progress=exerciseProgress(facts),family=familyOf(facts.technique),axes=decisive(family)
 // Un eje que el plan deja en blanco no separa la tarea: sin BPM previsto, salir a 92 y a 96 es salir dos días. El material sí separa siempre.
 const plan=plannedAxes(planned),open=axes.filter(k=>plan[k]==null),keys=axesFor(facts.technique).filter(k=>!open.includes(k)),idOf=x=>JSON.stringify(keys.map(k=>fold(x[k])??null))
 const inside=date=>!window||date>=window.from
 const whole=new Map(progress.conditions.flatMap(c=>c.wholeResult.map(x=>[record(x.ref),x]))),notes=new Map(noteFacts(d,planned,now).map(x=>[record(x.ref),byNotes(x)]))
 const sources=new Map(d.sessions.flatMap(s=>s.items.map((b,i)=>[historyKey(d,s)+'|'+i,{session:s,planned:b,result:s.results[i]}])))
 const raw=attemptsOf(facts),together=Map.groupBy(raw,a=>record(a.ref))
 // El tempo solo consta si Juan lo confirma. Si no, vale el previsto ese día para saber de qué condición se habla, marcado «sin confirmar».
 const placed=a=>{const b=sources.get(record(a.ref))?.planned,known=a.axes.tempo!==null||!keys.includes('tempo')||!(+b?.bpm>0)||together.get(record(a.ref)).some(x=>x.axes.tempo!==null)
  return known?{...a,unconfirmed:[]}:{...a,axes:{...a.axes,tempo:+b.bpm},unconfirmed:['tempo']}}
 // Lo que estaba previsto aquel día, que no siempre es lo que dice hoy el plan.
 const then=new Map(),foreseen=b=>{const k=JSON.stringify(b);if(!then.has(k))then.set(k,idOf(plannedAxes(b)));return then.get(k)}
 const read=raw.map(placed).map(a=>({...a,id:idOf(a.axes),asPlanned:idOf(a.axes)===foreseen(sources.get(record(a.ref)).planned)})),ids=Map.groupBy(read,a=>record(a.ref))
 // La respuesta al volver es del registro entero: si ese registro tiene varias condiciones, no se sabe de cuál habla.
 const back=new Map(facts.observations.filter(o=>['held','hard'].includes(o.returned)&&new Set((ids.get(record(o.ref))||[]).map(a=>a.id)).size===1).map(o=>[record(o.ref),o.returned]))
 const attempts=read.map(a=>({...a,said:said(a,whole.get(record(a.ref)),notes.get(record(a.ref)),back.get(record(a.ref)))})),of=o=>attempts.filter(a=>record(a.ref)===record(o.ref))
 // El último esfuerzo que consta en una condición, trabajando o explorando, sea de cuando sea. El del registro entero vale si ese registro solo tuvo una.
 const tired=xs=>facts.observations.toReversed().flatMap(o=>{const mine=xs.filter(a=>record(a.ref)===record(o.ref)),value=mine.length?peak([...mine,...(new Set(of(o).map(a=>a.id)).size===1?[{effort:o.effort}]:[])]):null;return value==null?[]:[{value,date:o.date,ref:{...o.ref}}]})[0]??null
 const planId=idOf(plan),elsewhere=new Set(siblings.map(b=>idOf(plannedAxes(b)))),own=new Set(facts.observations.map(o=>record(o.ref)))

 const conditions=[...Map.groupBy(attempts,a=>a.id)].map(([id,xs])=>{
  const work=xs.filter(x=>x.purpose!=='explore'),days=daily(work,open,around),known=days.filter(x=>x.value),last=known.at(-1)??null,first=known.find(x=>x.value==='si')
  let streak=0;for(const x of known.toReversed()){if((x.value==='si')!==(last.value==='si'))break;streak++}
  const since=date=>elapsed(known.filter(x=>x.date<date&&x.value==='si').at(-1).date,date)
  // Comprobar: volver otro día después de que saliera. Que ese día hubiera más trabajo no lo anula; se dice.
  const checks=!first?[]:[...work.filter(x=>x.purpose==='check'&&x.date>first.date&&x.said).map(x=>{
   const before=of(x).some(y=>y.ref.order<x.ref.order&&y.purpose!=='check'),others=facts.related.find(y=>y.date===x.date).refs.filter(r=>record(r)!==record(x.ref))
   return {date:x.date,value:x.said.value,order:before?'inmediata':others.some(r=>own.has(record(r)))?'mismo-ejercicio-ese-dia':others.length?'otro-de-la-tecnica-ese-dia':'primera',days:since(x.date),ref:x.ref}
  }),...facts.observations.filter(o=>back.has(record(o.ref))&&o.date>first.date&&of(o)[0].id===id)
   .map(o=>({date:o.date,value:o.returned==='held'?'si':'a-medias',order:'respuesta',days:since(o.date),ref:{...o.ref,order:null}}))].sort((a,b)=>a.date.localeCompare(b.date))
  return {id,axes:Object.fromEntries(keys.map(k=>[k,xs[0].axes[k]])),planned:id===planId?'este':elsewhere.has(id)?'otro':null,part:excerpt(keys,plan,xs[0].axes),days,last,streak,
   explored:daily(xs.filter(x=>x.purpose==='explore'),open,around),effort:tired(xs),checks,check:checks.filter(x=>x.order!=='inmediata').at(-1)??null}
 })
 const focus=conditions.find(c=>c.planned==='este')??null

 // La respuesta al objetivo vale para ese mismo texto. Si Juan lo cambia, la anterior no dice nada del nuevo. Explorando, tampoco cuenta.
 const text=fold(planned.aim||'')||null,answers=!text?[]:facts.observations.filter(o=>fold(o.aim||'')===text&&o.aimMet&&of(o).some(a=>a.purpose!=='explore'&&(!focus||a.id===focus.id))),answer=answers.at(-1)
 const run=[];for(const o of answers.toReversed()){if((o.aimMet==='yes')!==(answer.aimMet==='yes'))break;run.unshift(o)}
 const objective=text?{text:planned.aim,met:answer?byOutcome[answer.aimMet]:null,date:answer?.date??null,dates:[...new Set(run.map(o=>o.date))],days:[...Map.groupBy(answers,o=>o.date)].map(([date,xs])=>({date,value:byOutcome[xs.at(-1).aimMet]})),refs:run.map(o=>({...o.ref,order:null})),changed:facts.observations.some(o=>o.aim&&fold(o.aim)!==text)}:null

 const again=objective?.met==='si'&&focus?.last?.value==='si'?focus.days.filter(x=>x.value==='si'&&x.date>run[0].date).at(-1):null

 const signals=[],signal=(code,scope,refs,more={})=>{if(refs.length)signals.push({code,scope,refs:unique(refs),...more})},recent=facts.observations.filter(o=>inside(o.date))
 // Esfuerzo de 7 o más, como hoy (result-data.mjs:72). Solo pide bajar si es lo último de esa misma condición; explorando, o en otra, solo frena.
 // El esfuerzo del registro entero es de una condición si no hubo más; si hubo varias, no se sabe de cuál.
 const loads=facts.observations.map(o=>{const xs=of(o),group=a=>a.purpose==='explore'?'tried':a.id===planId?'own':'other',kinds=new Set(xs.map(a=>group(a)+a.id)),whole=kinds.size===1?group(xs[0]):'other'
  return {ref:o.ref,date:o.date,...Object.fromEntries(['own','tried','other'].map(k=>[k,peak([...xs.filter(a=>group(a)===k),...(k===whole?[{effort:o.effort}]:[])])]))}}),fresh=loads.filter(x=>inside(x.date)),worked=fresh.filter(x=>x.own!=null),high=(xs,k)=>xs.filter(x=>x[k]>=7),all=loads.filter(x=>x.own!=null&&x.date<=worked.at(-1)?.date)
 for(const [when,xs] of [['ultimo',high(worked.slice(-1),'own')],['antes',high(worked.slice(0,-1),'own')],['explorando',high(fresh,'tried')],['otra-condicion',high(fresh,'other')]])signal('esfuerzo-alto','ejercicio',xs.map(x=>x.ref),{when,...(when==='ultimo'?{date:all[all.findLastIndex(x=>x.own<7)+1]?.date}:{})})
 signal('aviso-fatiga','sesion',d.sessions.filter(s=>s.done&&inside(s.date)&&s.date<=now&&reachesLimit(finalFatigue(s),d.fatigueLimit)).map(s=>({sessionId:historyKey(d,s),index:null})))
 for(const xs of Map.groupBy(facts.observations.filter(o=>o.difficulty),o=>fold(o.difficulty)).values()){
  const dates=[...new Set(xs.map(o=>o.date))];if(dates.length>1&&xs.some(o=>inside(o.date)))signal('misma-dificultad','ejercicio',xs.map(o=>o.ref),{text:xs.at(-1).difficulty,days:dates.length,date:dates[1]})
 }
 // El último paso a más que dio él entre dos condiciones que salieron, en un eje con números.
 const came=conditions.filter(c=>c.days.some(x=>x.value==='si')).map(c=>({axes:c.axes,date:c.days.find(x=>x.value==='si').date})).sort((a,b)=>a.date.localeCompare(b.date)),steps=[]
 for(const axis of keys.filter(k=>['tempo','play'].includes(k))){
  const line=came.filter(c=>keys.every(k=>k===axis||axis==='play'&&k==='rest'||fold(c.axes[k])===fold(plan[k]))),pair=line.slice(1).map((c,i)=>[line[i],c]).filter(([a,b])=>direction(axis,a.axes[axis],b.axes[axis])==='mas').at(-1)
  if(pair)steps.push({axis,from:pair[0].axes[axis],to:pair[1].axes[axis],date:pair[1].date})
 }
 const each=recent.map(o=>{const {session,planned:b,result}=sources.get(record(o.ref)),minutes=+(session.prescription?.[b.planIndex]?.min??b.min)||null
  return {date:o.date,play:o.times.play,rest:o.times.rest,total:o.times.total,planned:minutes,ended:session.live?'en-curso':session.partial||!result.done?'interrumpido':minutes&&o.times.total!=null&&o.times.total<minutes*60?'antes':'completo',ref:{...o.ref}}})
 // Un cambio en marcha: qué cambia frente a la rutina, hacia dónde y cómo salió lo de siempre la última vez.
 const usual=routine&&estado(d,{planned:routine},{now,window}),home=usual?.conditions.find(c=>c.id===usual.focus),another=usual&&usual.exercise.id!==facts.exerciseId
 const moved=!usual||another?[]:axesFor(facts.technique).filter(k=>(fold(usual.plan[k])??null)!==(fold(plan[k])??null)),ways=moved.map(k=>direction(k,usual.plan[k],plan[k]))
 const change=usual&&{exerciseId:usual.exercise.id,kind:another?'ejercicio':moved.length?'condicion':'enfoque',axes:moved,way:ways.length&&ways.every(w=>w===ways[0])?ways[0]:null,last:home?.last?{date:home.last.date,value:home.last.value}:null}
 const gaps=[!facts.observations.length&&'sin-registros',facts.observations.length&&!recent.length&&'sin-registros-en-el-periodo',
  recent.length&&!conditions.some(c=>[...c.days,...c.explored].some(x=>x.value&&inside(x.date)))&&'sin-resultado',facts.observations.length&&!focus&&'condicion-prevista-sin-registros',
  focus?.days.some(x=>inside(x.date)&&x.unconfirmed.length)&&'tempo-sin-confirmar',focus?.checks.some(x=>x.order.endsWith('ese-dia'))&&'sin-orden-ese-dia',
  each.some(x=>x.total==null)&&'sin-tiempo',progress.conflicts.length&&'contradictorio',progress.unattributed.length&&'sin-atribuir',!objective?'sin-objetivo':!objective.met&&'objetivo-sin-responder'].filter(Boolean)
 return {version:0,asOf:now,window,exercise:{id:facts.exerciseId,technique:facts.technique,practice:facts.practice,known:facts.observations.length>0},family,keys,open,plan,planId,routine:change,focus:focus?.id??null,conditions,objective,
  mastery:{declared:null,basis:again?unique([...objective.refs,...again.refs]):null},signals,helped:facts.observations.filter(o=>o.strategy).map(o=>({text:o.strategy,difficulty:o.difficulty,date:o.date,ref:{...o.ref}})),steps,exposure:{each},
  register:registerProgress(facts).facets.map(x=>({facet:x.key,note:x.last.note,date:x.last.date,refs:x.refs})),gaps,conflicts:progress.conflicts}
}

// Lo que no es de un ejercicio: fatiga, sesiones sin terminar, otras actividades e indicaciones abiertas del profesor.
export function contexto(d,{now,window}){
 const inside=date=>date>=window.from&&date<=window.to&&date<=now,done=d.sessions.filter(s=>s.done&&inside(s.date)),ref=s=>({sessionId:historyKey(d,s),index:null}),extra=d.ensayos||[]
 return {version:0,asOf:now,window,incomplete:done.filter(s=>s.partial).map(s=>({date:s.date,ref:ref(s)})),
  fatigue:{limit:d.fatigueLimit??null,sessions:done.filter(s=>[s.before,s.after,s.next].some(v=>fatigueValue(v)!=null)).map(s=>({date:s.date,before:fatigueValue(s.before),after:fatigueValue(s.after),next:fatigueValue(s.next),reached:!!reachesLimit(finalFatigue(s),d.fatigueLimit),ref:ref(s)}))},
  external:extra.filter(x=>!x.future&&x.type!=='Clase'&&inside(x.date)).map(x=>({date:x.date,type:x.type||'Ensayo'})),
  teacher:extra.filter(x=>x.type==='Clase'&&!x.closed&&!x.future&&(x.task||x.correction)).map(x=>({date:x.date||null,correction:x.correction||null,task:x.task||null}))}
}

// Lo que Juan ha dado por conseguido y cuándo lo tocó por última vez. Los días se enseñan; no hay un plazo.
export function dominio(d,{now}){
 const rows=d.sessions.filter(s=>s.done&&s.date<=now).flatMap(s=>s.items.map((b,index)=>({date:s.date,id:exerciseId(b),result:s.results[index],ref:{sessionId:historyKey(d,s),index}}))).filter(x=>x.result?.done).sort((a,b)=>a.date.localeCompare(b.date)),out=new Map()
 for(const g of d.goals||[])if(g.closed&&g.focusExercise)out.set(g.focusExercise,{source:'objetivo-cerrado',date:null,refs:[]})
 for(const x of rows)if(x.result.aimMet==='yes')out.set(x.id,{source:'objetivo-conseguido',date:x.date,refs:[x.ref]})
 return [...out].map(([id,x])=>{const last=rows.filter(y=>y.id===id).at(-1);return {exerciseId:id,...x,last:last?{date:last.date,days:elapsed(last.date,now)}:null}})
}
