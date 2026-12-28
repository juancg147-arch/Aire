import {offInstrument} from './practice-mode.mjs'
import {finalFatigue,reachesLimit,fatigueValue,exerciseAlertReason} from './fatigue.mjs'
import {measuredValue} from './result-data.mjs'
import {addDays,weekDays,validDay} from './agenda.mjs'
import {today,categories} from './model.js'
import {reliable,cautionFor} from './goal-quality.mjs'
import {resultTimes,timeCoverage,hasResult} from './clock.mjs'
import {metricValue} from './evolution.mjs'
import {qualityWindow,qualityReason} from './week-quality.mjs'
import {proposeWeek,weekOptions,weekExercise} from './week.mjs'

const sum=xs=>xs.reduce((a,b)=>a+b,0)
const average=xs=>xs.length?sum(xs)/xs.length:null
function measure(sessions,limit){
 const rows=categories.map(()=>({seconds:0,missing:0,good:new Set(),caution:false,partial:false,efforts:[],peak:null,exerciseAlerts:0}))
 const fatigue=[]
 let play=0,known=0,entries=0
 for(const s of sessions){
  if(!s.done)continue
  const f=finalFatigue(s)
  if(f!==null)fatigue.push(f)
  s.items.forEach((b,i)=>{
   if(offInstrument(b))return
   const r=s.results[i],v=rows[b.c],t=resultTimes(r)
   if(!hasResult(r))return
   entries++
   const after=fatigueValue(r.after)
   if(after!=null)v.peak=Math.max(v.peak??0,after)
   if(reachesLimit(after,limit)){v.exerciseAlerts++;v.caution=true}
   if(timeCoverage(r).play){play+=t.play;known++}
   if(!t.measured||!t.total)v.missing++
   v.seconds+=t.total
   if(s.partial||!r.done)v.partial=true
   const effort=metricValue(measuredValue(r,'effort'),'effort')
   if(effort!==null)v.efforts.push(effort)
   if(cautionFor(r))v.caution=true
   if(!s.partial&&r.done&&t.total>0&&reliable({r}))v.good.add(s.date)
  })
 }
 return {rows:rows.map(v=>({...v,good:v.good.size,effort:average(v.efforts)})),seconds:sum(rows.map(v=>v.seconds)),missing:sum(rows.map(v=>v.missing)),play:known?play:null,known,entries,
  open:sessions.some(s=>!s.done),sessions:sessions.filter(s=>s.done).length,fatigue:average(fatigue),alerts:fatigue.filter(f=>reachesLimit(f,limit)).length}
}
export function cycleLoad(d,cycle,now=today()){
 const data=measure(d.sessions.filter(s=>s.cid===cycle.id&&validDay(s.date)&&s.date<=now),d.fatigueLimit)
 const length=cycle.durationWeeks||1
 const planned=sum(cycle.plans.flatMap(p=>p.items.map(x=>+x.min)))
 return {...data,length,planned,perWeek:planned/length,recordedPerWeek:data.seconds/60/length}
}
export function loadTrend(d,w,now=today()){
 const current=weekDays(now)[0],end=w.start<current?w.start:current
 const weeks=[-28,-21,-14,-7].map(offset=>{
  const start=addDays(end,offset),next=addDays(start,7)
  const plan=d.weeklyPlans?.find(p=>p.start===start)
  return {start,targets:plan?.targets||null,goal:plan?sum(plan.targets):null,...measure(d.sessions.filter(s=>validDay(s.date)&&s.date>=start&&s.date<next),d.fatigueLimit)}
 })
 const recent=measure(d.sessions.filter(s=>validDay(s.date)&&s.date>=current&&s.date<=now),d.fatigueLimit)
 return {weeks,recent}
}
export function recommendLoad(d,w,c,{now=today(),minute,choices=weekOptions(d),step=1}={}){
 const trend=loadTrend(d,w,now),[a,b]=trend.weeks.slice(-2)
 const hold=reason=>({...trend,c,kind:'Mantener',reason,from:w.targets[c],to:w.targets[c]})
 if(!Number.isInteger(step)||step<1||step>15)throw Error('Elige entre 1 y 15 minutos.')
 if(!w.targets[c]||w.start<weekDays(now)[0])return hold('Elige una técnica activa de una semana actual o futura.')
 if([a,b].some(x=>x.open||!x.targets?.[c]||x.rows[c].missing||!x.rows[c].seconds))return hold('Hacen falta dos semanas consecutivas cerradas con objetivos y tiempos completos en esta técnica.')
 const exercise=weekExercise(w,choices,c)
 if(!exercise)return hold('Elige un ejercicio disponible para revisar su evolución.')
 const weeks=[a,b].map(x=>qualityWindow(d.sessions,exercise,x.start,addDays(x.start,6)))
 const current=qualityWindow(d.sessions,exercise,weekDays(now)[0],now)
 trend.quality={name:exercise.name,weeks,current}
 const caution=b.alerts||trend.recent.alerts||b.rows[c].caution||trend.recent.rows[c].caution
 const growth=[a,b].every(x=>!x.alerts&&!x.rows[c].caution&&!x.rows[c].partial&&x.rows[c].good>=2&&x.rows[c].seconds>=60*x.targets[c])&&!trend.recent.open
 if(!caution){
  if(current.unmeasured||trend.recent.rows[c].missing)return hold('Falta la duración de una ejecución reciente.')
  if(current.partial||current.missingTempo||current.days.some(x=>!x.good))return hold(qualityReason(current))
  if(trend.recent.rows[c].partial)return hold('Hay un registro parcial reciente en esta técnica. Revísalo antes de sumar minutos.')
  const weak=weeks.find(x=>!x.ready)
  if(weak)return hold(qualityReason(weak)+' Para aumentar minutos se revisan dos semanas completas por separado.')
 }
 if(!caution&&!growth)return hold('Para subir se piden dos semanas con el objetivo cubierto y dos días satisfactorios por semana, sin alertas ni registros parciales de la técnica.')
 if(caution?w.targets[c]<b.targets[c]:w.targets[c]!==b.targets[c])return hold('Ya has cambiado el objetivo respecto a la última semana. Se conserva tu elección.')
 const opts={now,minute,choices},before=proposeWeek(d,w,opts),g=before.goals[c]
 const floor=Math.max(1,Math.ceil(g.actual/60+g.planned))
 const to=caution?Math.max(floor,w.targets[c]-step):w.targets[c]+step
 if(caution&&to>=w.targets[c]||to>10080)return hold('El ajuste no cabe respetando los minutos comprometidos y los límites del objetivo.')
 const targets=[...w.targets];targets[c]=to
 const next=proposeWeek(d,{...w,targets},opts)
 if((caution?next.goals[c].added>=g.added:next.goals[c].added-g.added<step)||next.goals.some((x,i)=>i!==c&&x.added!==before.goals[i].added))return hold('Con el tiempo disponible, el cambio no se puede repartir sin afectar al resto. Revisa los días y las tandas.')
 const context=current.different.length?' La propuesta se refiere al ejercicio del borrador'+(current.pulse?' a '+current.pulse+' BPM':'')+'. Los registros con otras condiciones se muestran por separado.':''
 return {...trend,c,kind:caution?'Descarga':'Progresión',from:g.target,to,before:g.added,after:next.goals[c].added,
  reason:caution?(b.alerts||trend.recent.alerts?'Se alcanzó tu aviso de fatiga.':b.rows[c].exerciseAlerts||trend.recent.rows[c].exerciseAlerts?exerciseAlertReason:'Hay esfuerzo alto, valoraciones bajas o intentos para revisar.'):'Objetivo cubierto en las dos semanas. En cada una hay dos días favorables con el ejercicio elegido en las mismas condiciones.'+context}
}
