import {isMain,isComplement} from './main-reference.mjs'
import {isLong} from './identity.mjs'
import {validRoute} from './notes.mjs'
import {cleanPlannedRoute} from './week-technical.mjs'
import {today} from './model.js'
import {weekDays,copyPlan} from './agenda.mjs'
import {activeGoals,exerciseName,goalTitle} from './personal-goal.mjs'
import {names,weekOptions,weekEvidence,weekExercise,minimumMinutes,compose} from './week.mjs'
import {adviceFor} from './week-advice.mjs'
import {recentExercises} from './weekly-revisit.mjs'
import {chunkLayout} from './week-rhythm.mjs'
import {currentDiary} from './persistence.mjs'
import {normalize} from './catalogue.mjs'

const check=(v,m)=>{if(!v)throw Error(m)}
const positive=x=>Number.isInteger(x)&&x>0
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const total=xs=>xs.reduce((a,b)=>a+b,0)

// The chosen week supplies parameters. Practice evidence always ends at today.
export function routineContext(d,day=today(),now=today()){
 const start=weekDays(day)[0],w=d.weeklyPlans?.find(w=>w.start===start)
 const choices=weekOptions(d),advice=adviceFor(d,start,now,choices),recent=recentExercises(d,now)
 const goals=activeGoals(d),{done,planned,agreed}=weekEvidence(d,start,now)
 const block=w?.block??25,pause=w?.pause??5
 const rows=choices.map((entries,c)=>{
  const personal=goals.filter(g=>g.focusCategory===c)
  const linked=personal.find(g=>g.focusExercise)
  const priority=!!w?.priorities?.[c]||personal.some(g=>g.focusMode==='focus')
  const target=w?w.targets[c]:personal.find(g=>positive(g.focusMinutes))?.focusMinutes??null
  const remaining=target==null?null:Math.max(0,Math.floor(target-done[c]/60-planned[c]-agreed[c]+1e-8))
  const options=entries.filter(e=>!(e.origins.size===1&&e.origins.has('history')&&!e.pref.favorite)).map(e=>{
   const info=advice.options[c].byId.get(e.id)
   const weekly=w?.exercises[c]===e.id
   const b=weekly?weekExercise(w,choices,c):e.b
   const match=personal.find(g=>g.focusExercise===e.id)
   const previous=recent.find(r=>r.id===e.id&&r.c===c)
   const reason=match?'Meta · '+goalTitle(match):weekly?'Ejercicio de la semana':previous?'Repaso reciente':info.favorite?'Favorito de Biblioteca':info.personal?'Ejercicio propio':info.last?.rating>=4?'Valoración reciente favorable':'Biblioteca'
   return {id:e.id,b,name:exerciseName(b),minimum:minimumMinutes(b),reason,weekly,
    pending:info.source==='pending',review:previous?{why:previous.why,date:previous.date}:null}
  })
  const find=id=>options.find(o=>o.id===id)
  // La referencia principal va antes que lo último practicado; lo complementario no entra solo.
  const automatic=id=>!isComplement(entries.find(e=>e.id===id))
  const revisit=recent.find(x=>x.c===c&&find(x.id)&&automatic(x.id))
  const main=entries.find(e=>isMain(e)&&find(e.id))
  const preferred=linked?.focusExercise||w?.exercises[c]||main?.id||revisit?.id||advice.options[c].best?.id
  const choice=find(preferred)
  const missing=!!preferred&&!choice
  const eligible=!!choice&&remaining!==0&&!!(w||personal.length||revisit)
  return {c,priority,target,remaining,done:done[c],planned:planned[c],goal:personal.map(goalTitle).join(' · '),
   options,missing,preferred:choice?.id||'',eligible,review:!!revisit}
 })
 return {start,now,block,pause,rows,alert:!!advice.fatigue?.alert,stored:!!w}
}

// A daily availability is an upper bound including pauses, not a target.
export const maxRoutineMinutes=24*60
function checkBudget(budget){
 check(positive(budget)&&budget<=maxRoutineMinutes,'Indica entre 1 y '+maxRoutineMinutes+' minutos.')
}
export function routineBalance(ctx,draft,budget){
 if(!positive(budget)||budget>maxRoutineMinutes||!draft.slots.every(s=>positive(s.min)&&s.min<=ctx.block))return null
 const shape=chunkLayout(draft.slots.map(s=>s.min),ctx)
 return {...shape,free:budget-shape.minutes}
}
export function proposeRoutine(ctx,budget=15){
 checkBudget(budget)
 const chunks=ctx.rows.map(()=>0)
 const rows=ctx.rows.filter(r=>r.eligible).sort((a,b)=>Number(b.priority)-Number(a.priority)||
  Number(!!b.goal)-Number(!!a.goal)||Number(b.review)-Number(a.review)||(b.remaining??0)-(a.remaining??0)||a.c-b.c)
 // Place complete series first, then share remaining time in one-minute steps.
 for(let round=0;round<budget;round++){
  let changed=false
  for(const r of rows){
   const c=r.c,min=r.options.find(o=>o.id===r.preferred).minimum,cap=Math.min(ctx.block,r.remaining??budget)
   const current=chunks[c]
   if(cap<min||current>=cap||(!current&&round))continue
   const wanted=current?current+1:Math.min(cap,Math.max(min,5))
   // Avoid adding a one-minute fragment just to fill the end of a draft.
   const floor=!current&&total(chunks)>0?wanted:min
   for(let n=wanted;n>current&&n>=floor;n--){
    chunks[c]=n
    if(chunkLayout(chunks,ctx).minutes<=budget){changed=true;break}
    chunks[c]=current
   }
  }
  if(!changed||chunkLayout(chunks,ctx).minutes>=budget)break
 }
 return ctx.rows.map((r,c)=>({id:r.preferred,min:chunks[c]}))
}

// The recommender works per category. Editing and timing use a distinct row
// for every occurrence, even when two rows point to the same catalogue ID.
export function orderedRoutine(proposal){
 return {slots:proposal.flatMap((s,c)=>s.min?[{...s,c,key:c}]:[])}
}
export function moveRoutineRow(draft,from,to){
 const slots=draft.slots.slice()
 if(from===to||![from,to].every(i=>Number.isInteger(i)&&i>=0&&i<slots.length))return draft
 slots.splice(to,0,slots.splice(from,1)[0])
 return {slots}
}
const parameters=['practice','also','aim','priority','tempo','bpm','sub','reg','articulation','dynamic','attempt','play','rest','cue','countdownSeconds','autoRest','autoNext','openClock','noteRoute']
export function routineEdit(b){
 const params={}
 for(const k of parameters)if(b[k]!==undefined)params[k]=k==='noteRoute'?cleanPlannedRoute(b[k]):structuredClone(b[k])
 // Clearing it here must win over the value of the Library card.
 if(!b.also)params.also=undefined
 return {params,min:+b.min}
}
export function routineExercise(ctx,slot){
 const option=ctx.rows[slot.c]?.options.find(o=>o.id===slot.id)
 check(option,'Elige un ejercicio de la Biblioteca.')
 const params=slot.params||{}
 check(Object.keys(params).every(k=>parameters.includes(k)),'Revisa los parámetros de la entrada.')
 return {...option.b,...params,min:slot.min}
}
export function checkExercise(b,index,minimum){
 const label='Ejercicio '+(index+1)+' · '+names[b.c]
 for(const k of ['bpm','play','rest','attempt']){
  if(b[k]==null||b[k]==='')continue
  const max=k==='bpm'?(isLong(b)?300:1000):999
  check(Number.isInteger(+b[k])&&+b[k]>=(k==='rest'?0:1)&&+b[k]<=max,label+' · Revisa el tempo, los tiempos y las repeticiones.')
 }
 if(b.noteRoute)check(isLong(b)&&validRoute(b.noteRoute),label+' · Revisa el recorrido de notas.')
 check(b.min>=minimum,label+' necesita al menos '+minimum+' min para la serie completa.')
}

export function reviewRoutine(ctx,draft,budget,title){
 checkBudget(budget)
 check(typeof title==='string'&&title.trim()&&title.trim().length<=100,'Escribe un nombre de hasta 100 caracteres.')
 if(Array.isArray(draft)){
  check(draft.length===ctx.rows.length&&Array.from(draft).every(s=>s&&Number.isInteger(s.min)&&s.min>=0),'Revisa las técnicas.')
  draft=orderedRoutine(draft)
 }
 const slots=draft?.slots
 check(Array.isArray(slots)&&slots.length>0,'Añade al menos un ejercicio.')
 check(new Set(slots.map(s=>s.key)).size===slots.length,'Revisa las entradas de la rutina.')
 const totals=ctx.rows.map(()=>0)
 const exercises=slots.map((s,i)=>{
  check(Number.isInteger(s.c)&&ctx.rows[s.c]&&positive(s.min),'Revisa los minutos del ejercicio '+(i+1)+'.')
  check(s.min<=ctx.block,'Cada ejercicio admite hasta '+ctx.block+' min por tanda.')
  const b=routineExercise(ctx,s)
  checkExercise(b,i,s.params?minimumMinutes(b):ctx.rows[s.c].options.find(o=>o.id===s.id).minimum)
  totals[s.c]+=s.min
  return b
 })
 const over=ctx.rows.filter(r=>r.remaining!=null&&totals[r.c]>r.remaining).map(r=>names[r.c])
 const chunks=slots.map(s=>s.min)
 const shape=chunkLayout(chunks,ctx)
 check(shape.minutes<=budget,'Sobran '+(shape.minutes-budget)+' min contando las pausas entre tandas.')
 const plan=compose(chunks,exercises,ctx)
 plan.title=title.trim()
 return {plan,over,totals,...shape}
}

export function saveRoutineDraft(d,ctx,draft,budget,title,{approved=false,now=today()}={}){
 check(approved===true,'Confirma la rutina antes de guardarla.')
 const fresh=routineContext(d,ctx.start,now)
 check(equal(fresh,ctx),'Han cambiado los objetivos, el historial o la Biblioteca. Actualiza la propuesta.')
 const {plan}=reviewRoutine(fresh,draft,budget,title)
 check(!(d.templates||[]).some(t=>normalize(t.title)===normalize(plan.title)),'Ya tienes una rutina con ese nombre. Elige otro.')
 const template=copyPlan(plan),templates=[...(d.templates||[]),template]
 check(currentDiary({...d,templates}),'No se pudo validar la rutina. Revisa los parámetros y el espacio disponible.')
 d.templates=templates
 return template
}
