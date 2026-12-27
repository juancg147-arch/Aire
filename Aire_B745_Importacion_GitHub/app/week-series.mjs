import {axes,technicalAxis,writeTechnical,technicalChanges,weeklyParameters} from './series-axis.mjs'
import {today} from './model.js'
import {addDays,validDay,weekDays,createAgendaProjection} from './agenda.mjs'
import {exerciseCaption,exerciseDescription} from './week-trace.mjs'
import {acceptReplacement} from './week-replacement.mjs'
import {names,weekExercise,weekOptions,proposeWeek,selectedWeek} from './week.mjs'
import {activeGoals} from './personal-goal.mjs'
import {recommendLoad} from './load-trend.mjs'
import {weekBasis} from './week-basis.mjs'
import {currentDiary} from './persistence.mjs'
import {validWeek} from './week-config.mjs'

const check=(v,m)=>{if(!v)throw Error(m)}
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const sum=xs=>xs.reduce((a,b)=>a+b,0)
const stored=(d,start)=>d.weeklyPlans?.find(w=>w.start===start)
const stale='Han cambiado los objetivos, los registros o la agenda. Vuelve a abrir la planificación de varias semanas.'
export const phases=axes.minutes.phases

// Derive the phase from consecutive weekly targets so later edits stay visible.
export function phaseLabel(prev,w){
 if(!prev||addDays(prev.start,7)!==w.start)return 'Base'
 const diff=w.targets.map((n,i)=>n-prev.targets[i])
 const up=diff.some(n=>n>0),down=diff.some(n=>n<0)
 return up&&down?'Reparto mixto':up?phases[1]:down?phases[2]:phases[0]
}
export function weekLine(d,w){
 const previous=stored(d,addDays(w.start,-7))
 const changes=technicalChanges(d,previous,w)
 const phase=changes.length?(phaseLabel(previous,w)===phases[0]?'Cambio técnico':'Reparto mixto'):phaseLabel(previous,w)
 return {start:w.start,total:sum(w.targets),phase,changes,parameters:weeklyParameters(w),cycle:w.cycle,targets:w.targets.slice()}
}
export function cycleWeeks(d,id){
 if(!id)return []
 return (d.weeklyPlans||[]).filter(w=>w.cycle===id).sort((a,b)=>a.start.localeCompare(b.start)).map(w=>weekLine(d,w))
}
function newWeek(source,start,agenda){
 const w=structuredClone(source)
 w.start=start
 // A copied prescription is not a request to extend the source microcycle.
 w.cycle=''
 weekDays(start).forEach((date,i)=>{
  if(agenda.label(date)||agenda.events(date).length){w.budgets[i]=0;w.times[i]=''}
 })
 return w
}
export function seriesSetup(d,start,now=today()){
 const base=stored(d,start)
 check(validDay(now)&&validWeek(base)&&start>=weekDays(now)[0],'Elige una semana guardada actual o futura.')
 check(base.targets.some(Boolean),'Guarda al menos un objetivo de tiempo en la semana base.')
 let max=0
 while(max<5&&!stored(d,addDays(start,7*(max+1))))max++
 const cycles=d.cycles.map((c,i)=>({id:c.id,title:'MC '+(i+1)+' · '+c.title,capacity:Math.max(0,(c.durationWeeks||1)-cycleWeeks(d,c.id).length)}))
 return {base:structuredClone(base),max,now,cycles,basis:weekBasis(d,now)}
}
function adviceForSeries(d,w,c,step,now,choices){
 const advice=recommendLoad(d,w,c,{step,now,choices})
 if(advice.kind!=='Progresión')return advice
 const personal=activeGoals(d).filter(g=>g.focusCategory===c)
 if(personal.some(g=>g.focusMode==='hold'))return {kind:'Mantener',reason:'Has elegido consolidar esta técnica en tus objetivos personales.'}
 if(personal.some(g=>g.focusMode==='progress'&&g.focusExercise&&g.focusExercise!==w.exercises[c]))
  return {kind:'Mantener',reason:'La meta de progresión está ligada a otro ejercicio. Revisa la elección de la semana base.'}
 return advice
}
export function seriesDraft(d,setup,c,step,axis='minutes'){
 const {base,max,now}=setup
 check(Number.isInteger(c)&&base.targets[c]>0,'Elige una técnica con objetivo.')
 if(axis==='exercise'){
  return {c,step:1,onlyExercises:true,count:Math.min(3,max),weeks:Array.from({length:max},()=>({phase:0,cycle:''})),reason:'Se mantiene el tiempo. Puedes elegir una alternativa para cada semana al revisar los objetivos.'}
 }
 if(axis!=='minutes'){
  const info=technicalAxis(d,base,c,axis,now)
  const weeks=Array.from({length:max},(_,i)=>({phase:i===0?info.phase:i===2&&info.phase===1?2:0,cycle:''}))
  return {c,axis,info,step:info.step,count:Math.min(3,max),weeks,reason:info.reason}
 }
 const objective=activeGoals(d).find(g=>g.focusCategory===c&&g.focusMode==='progress'&&(!g.focusExercise||g.focusExercise===base.exercises[c]))
 step??=objective?.focusStep??1
 check(Number.isInteger(step)&&step>0&&step<=15,'El paso debe estar entre 1 y 15 minutos.')
 const first=newWeek(base,addDays(base.start,7),createAgendaProjection(d))
 const recommendation=adviceForSeries(d,first,c,step,now)
 const initial=recommendation.kind==='Progresión'?1:recommendation.kind==='Descarga'?2:0
 const count=Math.min(3,max)
 const weeks=Array.from({length:max},(_,i)=>({phase:i===0?initial:i===2&&initial===1?2:0,cycle:''}))
 return {c,step,count,weeks,reason:recommendation.reason}
}
export function previewSeries(d,setup,draft,now=today()){
 const {base,max}=setup
 const {c,step,count,weeks,axis='minutes'}=draft
 check(same(setup,seriesSetup(d,base.start,now)),stale)
 check(!d.sessions.some(s=>!s.done),'Cierra el estudio en curso antes de preparar varias semanas.')
 check(Number.isInteger(count)&&count>=1&&count<=max&&Array.isArray(weeks)&&weeks.length>=count,'Revisa el número de semanas.')
 check(Number.isInteger(c)&&base.targets[c]>0,'Elige una técnica activa.')
 check(Object.hasOwn(axes,axis),'Elige un parámetro válido.')
 check(Number.isInteger(step)&&step>=1&&step<=axes[axis].max,'El paso debe estar entre 1 y '+axes[axis].max+' '+axes[axis].unit)
 const agenda=createAgendaProjection(d),choices=weekOptions(d),rows=[],assigned=new Map()
 const info=axis==='minutes'?null:technicalAxis(d,base,c,axis,now,choices)
 if(info)check(same(info,draft.info),stale)
 let prev=base,increased=false,offset=0
 for(let i=0;i<count;i++){
  const start=addDays(base.start,7*(i+1)),entry=weeks[i]
  check(!stored(d,start)&&entry&&[0,1,2].includes(entry.phase),'Revisa las fases y las semanas guardadas.')
  if(draft.onlyExercises)check(axis==='minutes'&&entry.phase===0,'Para variar solo el ejercicio se conservan los minutos.')
  let cfg=newWeek(base,start,agenda)
  if(entry.cycle){
   const cycle=setup.cycles.find(x=>x.id===entry.cycle),used=(assigned.get(entry.cycle)||0)+1
   check(cycle&&used<=cycle.capacity,'La semana '+(i+2)+' supera la duración del microciclo. Elige otro o déjala sin ciclo.')
   assigned.set(entry.cycle,used)
   cfg.cycle=entry.cycle
  }
  const last=prev.targets[c],delta=entry.phase===1?step:entry.phase===2?-step:0
  let parameter=null
  if(info){
   const nextOffset=offset+delta
   const harder=axis==='rest'?nextOffset<0:nextOffset>0
   if(harder&&delta!==0){
    check(!info.block,info.block)
    check(!increased&&offset===0,'Revisa el resultado de este cambio antes de volver a aumentar la exigencia.')
    increased=true
   }
   offset=nextOffset
   parameter=writeTechnical(cfg,c,info,offset)
  }else if(delta>0){
   check(!increased&&last===base.targets[c],'Usa una sola progresión desde el objetivo base. Revisa los resultados antes de volver a subir.')
   const advice=adviceForSeries(d,cfg,c,step,now,choices)
   check(advice.kind==='Progresión'&&advice.to===last+step,'Semana '+(i+2)+' · '+advice.reason)
   increased=true
  }
  check(info||last+delta>=1&&last+delta<=10080,'Revisa el paso. La semana '+(i+2)+' quedaría fuera del intervalo de minutos permitido.')
  if(!info)cfg.targets[c]=last+delta
  // The exception only affects this row. All following rows continue the original trajectory.
  const decision=entry.replacement
  if(decision){
   const {offer,keepGoal,samePurpose}=decision
   check(offer?.c===c&&decision.approved===true,'Revisa el ejercicio y confirma el cambio de esta semana.')
   cfg=acceptReplacement(d,cfg,offer,{now,approved:true,keepGoal,samePurpose})
   parameter=null
  }
  const proposed=proposeWeek(d,cfg,{now,choices})
  const picked=selectedWeek(proposed,proposed.slots.map(s=>s.date))
  const floor=Math.ceil(proposed.goals[c].actual/60+proposed.goals[c].planned)
  check(info||delta>=0||cfg.targets[c]>=floor,'Semana '+(i+2)+' · La descarga dejaría el objetivo por debajo de lo ya registrado o programado.')
  if(info&&offset!==0){
   const g=proposed.goals[c]
   check(g.added>0,'Semana '+(i+2)+' · No cabe una serie nueva con estos ajustes. Revisa la disponibilidad y los descansos.')
   const original=proposeWeek(d,newWeek(base,start,agenda),{now,choices})
   check(!original.goals.some((g,j)=>proposed.goals[j].added<g.added),'Semana '+(i+2)+' · El ajuste desplazaría minutos de ejercicio. Revisa el paso o las tandas.')
  }
  const label=exerciseDescription(weekExercise(cfg,choices,c))
  const phase=decision?'Sustitución':prev.exercises[c]!==cfg.exercises[c]?'Retomar ejercicio base':draft.onlyExercises?'Mismo ejercicio':info?axes[axis].phases[entry.phase]:phaseLabel(prev,cfg)
  rows.push({cfg,phase,label,replaced:!!decision,parameter,total:sum(cfg.targets),minutes:picked.minutes,work:picked.work,left:picked.left,
   cycle:setup.cycles.find(x=>x.id===cfg.cycle)?.title||'Sin ciclo',
   days:proposed.slots.map(s=>({date:s.date,available:s.available,used:s.used,actual:s.actual,minutes:s.minutes,chunks:s.chunks,existing:s.existing,locked:s.locked,label:s.label?.label,events:s.events.length,time:s.time})),
   goals:proposed.goals.map(g=>({c:g.c,actual:g.actual,planned:g.planned,added:g.added,missing:g.missing,minimum:g.minimum}))})
  prev=cfg
 }
 // Starting another series from a week with an exception must be an explicit decision.
 const carry=[]
 for(const [index,id] of base.exercises.entries()){
  if(!base.targets[index]||!rows.some(r=>r.cfg.exercises[index]===id))continue
  const b=choices[index].find(x=>x.id===id)?.b
  const offGoal=activeGoals(d).some(g=>g.focusCategory===index&&g.focusExercise&&g.focusExercise!==id)
  if(offGoal||b?.parentExerciseId)carry.push(names[index]+' · '+exerciseCaption(b))
 }
 return {setup:structuredClone(setup),draft:structuredClone(draft),rows,carry}
}
// The review itself is transient. Persist only the validated weekly configurations.
export function reviseSeries(d,review,index,decision,now=today()){
 check(Number.isInteger(index)&&index>=0&&index<review.rows.length,'Elige una semana de la serie.')
 const fresh=previewSeries(d,review.setup,review.draft,now)
 check(same(review,fresh),stale)
 const draft=fresh.draft
 if(decision===null)delete draft.weeks[index].replacement
 else draft.weeks[index].replacement=structuredClone(decision)
 return previewSeries(d,review.setup,draft,now)
}
export function saveSeries(d,review,{approved=false,now=today(),repeatBase=false}={}){
 check(approved===true,'Revisa y confirma la serie antes de guardar.')
 const fresh=previewSeries(d,review.setup,review.draft,now)
 check(same(review,fresh),stale)
 check(!fresh.carry.length||repeatBase===true,'Confirma si quieres repetir los ejercicios de la semana base.')
 const weeklyPlans=[...d.weeklyPlans,...fresh.rows.map(r=>r.cfg)].sort((a,b)=>a.start.localeCompare(b.start))
 check(currentDiary({...d,weeklyPlans}),'No se pudo validar el diario. Se conservan las semanas originales.')
 d.weeklyPlans=weeklyPlans
 return {first:fresh.rows[0].cfg.start,series:fresh.rows.length}
}
