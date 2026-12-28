import {isMain,isComplement} from './main-reference.mjs'
import {today} from './model.js'
import {weekDays} from './agenda.mjs'
import {weekOptions,weekExercise,proposeWeek,minimumMinutes} from './week.mjs'
import {activeGoals,goalTitle} from './personal-goal.mjs'
import {exerciseAlerts,fatigueWindow} from './fatigue.mjs'
import {isLong} from './identity.mjs'
import {metric} from './engine.mjs'
import {exerciseParameters} from './parameters.mjs'
import {compareDemand,gradeValues,parameterChanges,relatives} from './demand.mjs'

const check=(ok,message)=>{if(!ok)throw Error(message)}
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
export const aims={physical:'Menor esfuerzo físico',technical:'Menor dificultad técnica',slower:'Tempo más lento',rest:'Más descanso'}
export const versionName=b=>[b.name,b.variant,b.method,b.ref].filter(Boolean).join(' · ')
export function exerciseSelection(w,c,id){
 const patch={exercises:w.exercises.map((v,i)=>c===i?id:v)}
 // Overrides belong to the previous prescription, never to the new identity.
 for(const k of ['tempi','settings'])if(w[k])patch[k]=w[k].map((v,i)=>c===i?null:v)
 return patch
}
function onlyMoreRest(a,b){
 if(!isLong(a)){
  const x=exerciseParameters(a),y=exerciseParameters(b)
  return x.timed&&y.timed&&y.off>x.off&&!parameterChanges(a,{...b,rest:String(x.off)}).length
 }
 const x=exerciseParameters(a).route.entries,y=exerciseParameters(b).route.entries
 return x.length===y.length&&x.some((n,i)=>y[i].off>n.off)&&x.every((n,i)=>
  n.off<=y[i].off&&equal({...n,off:y[i].off},y[i]))
}
function matches(a,candidate,current,independent){
 const b=candidate.b
 if(isLong(current)!==isLong(b)||!independent&&['route','fragment'].some(k=>(current[k]||'')!==(b[k]||'')))return []
 const [tech,effort]=compareDemand(a,candidate).map(x=>x.change)
 if(tech===1||effort===1)return []
 const reasons=[]
 const original=!parameterChanges(a.b,current).length
 if(original&&tech!==null&&effort!==null){
  if(effort===-1)reasons.push('physical')
  if(tech===-1)reasons.push('technical')
 }
 if(independent)return reasons
 // A slower comparison keeps the subdivision and all the other visible parameters.
 if(!isLong(current)&&metric(current)&&metric(b)&&+b.bpm>0&&+b.bpm<+current.bpm&&
  !parameterChanges(current,{...b,bpm:current.bpm}).length)reasons.push('slower')
 if(onlyMoreRest(current,b))reasons.push('rest')
 return reasons
}
function stamp(entry){
 return [entry.id,entry.b,gradeValues(entry)]
}
const stale='La semana o la variante ha cambiado. Vuelve a revisar la sustitución.'
const stored=x=>x.origins.has('personal')||x.origins.has('catalogue')
export function canSearch(xs,entry){
 if(!entry)return false
 if(relatives(xs,entry).some(stored))return true
 return gradeValues(entry).every(Boolean)&&xs.some(x=>x.id!==entry.id&&stored(x)&&gradeValues(x).every(Boolean))
}
function context(d,w,c,choices,now){
 check(w.start>=weekDays(now)[0]&&w.targets[c]>0,'Elige una semana actual o futura con minutos para esta técnica.')
 const a=choices[c].find(x=>x.id===w.exercises[c])
 check(a,'Elige primero un ejercicio disponible.')
 const current=weekExercise(w,choices,c)
 const family=relatives(choices[c],a).filter(stored)
 const ids=new Set(family.map(x=>x.id))
 const other=gradeValues(a).every(Boolean)?choices[c].filter(x=>!(isMain(a)&&isComplement(x))&&x.id!==a.id&&!ids.has(x.id)&&stored(x)&&gradeValues(x).every(Boolean)):[]
 const alert=!!(fatigueWindow(d,now)?.alert||exerciseAlerts(d,now).has(c))
 const options=[...family,...other].flatMap(b=>{
  const independent=!ids.has(b.id)
  let reasons=matches(a,b,current,independent)
  if(alert)reasons=reasons.filter(k=>k==='physical'||k==='rest')
  return reasons.length?[{id:b.id,title:versionName(b.b),reasons,independent}]:[]
 })
 return {a,current,options,alert,changed:!!parameterChanges(a.b,current).length}
}
export function replacementMenu(d,w,c,{now=today(),choices=weekOptions(d)}={}){
 const {options,alert,changed}=context(d,w,c,choices,now)
 return {options,alert,changed}
}
export function previewReplacement(d,w,c,id,aim,{now=today(),minute,choices=weekOptions(d)}={}){
 const {a,current,options,alert,changed}=context(d,w,c,choices,now)
 const option=options.find(x=>x.id===id&&x.reasons.includes(aim))
 check(option,stale)
 const b=choices[c].find(x=>x.id===id)
 const goalLinks=activeGoals(d).filter(g=>g.focusCategory===c&&g.focusExercise&&g.focusExercise!==id).map(goalTitle)
 const next={...w,...exerciseSelection(w,c,id)}
 const before=proposeWeek(d,w,{now,minute,choices}),after=proposeWeek(d,next,{now,minute,choices})
 const g=after.goals[c],days=v=>v.slots.filter(s=>s.chunks[c]>0).map(s=>[s.date,s.chunks[c]])
 check(g.remaining>0,'El objetivo ya está cubierto. Las sesiones existentes se mantienen.')
 check(g.minimum<=next.block&&g.minimum<=g.remaining,'La serie completa no cabe en la tanda o en los minutos pendientes.')
 check(g.added>0,'No hay hueco para la variante en la agenda de esta semana.')
 check(!after.goals.some((x,i)=>x.added<before.goals[i].added),'La variante dejaría minutos sin repartir. Revisa antes la disponibilidad.')
 const guard={c,from:stamp(a),to:stamp(b),stored:before.stored,independent:option.independent}
 return structuredClone({c,id,aim,independent:option.independent,guard,basis:before.basis,source:w,alert,changed,goalLinks,
  left:versionName(a.b),right:versionName(b.b),ratings:compareDemand(a,b),diff:parameterChanges(current,b.b),
  reset:w.settings?.[c]!=null||w.tempi?.[c]!=null,target:g.target,planned:g.planned,added:g.added,
  minimum:[minimumMinutes(current),g.minimum],before:days(before),after:days(after),
  distribution:after.slots.map(s=>[s.date,s.chunks]),redistributed:!equal(before.slots.map(s=>[s.date,s.chunks]),after.slots.map(s=>[s.date,s.chunks]))})
}
// Never return the caller's preview as a configuration. Rebuild and compare at acceptance.
export function acceptReplacement(d,w,offer,{now=today(),minute,approved=false,keepGoal=false,samePurpose=false}={}){
 check(approved===true,'Confirma la sustitución en el borrador.')
 const {c,id,aim}=offer
 const fresh=previewReplacement(d,w,c,id,aim,{now,minute})
 check(equal(offer,fresh),stale)
 check(!fresh.independent||samePurpose===true,'Confirma que este ejercicio sirve para el mismo objetivo técnico.')
 check(!fresh.goalLinks.length||keepGoal===true,'Confirma que quieres conservar tu objetivo personal.')
 return {...w,...exerciseSelection(w,c,id)}
}
export function checkReplacements(d,w,guards){
 if(!guards?.length)return
 const choices=weekOptions(d)
 for(const {c,from,to,stored,independent} of guards){
  if(w.exercises[c]!==to[0])continue
  const a=choices[c].find(x=>x.id===from[0]),b=choices[c].find(x=>x.id===to[0])
  check(a&&b&&relatives(choices[c],a).some(x=>x.id===b.id)!==independent&&equal(stamp(a),from)&&equal(stamp(b),to)&&equal(d.weeklyPlans?.find(x=>x.start===w.start)??null,stored),stale)
  const exercise=weekExercise(w,choices,c)
  check(minimumMinutes(exercise)<=w.block&&minimumMinutes(exercise)<=w.targets[c],'Revisa los minutos de la variante antes de guardar.')
 }
}
