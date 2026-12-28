import {measuredValue} from './result-data.mjs'
import {exerciseParameters,noteTempo} from './parameters.mjs'
// One read-only projection of registered evidence. No new diary schema.
import {sessionTimes,resultTimes,hasResult,timeCoverage,configuredExercise} from './clock.mjs'
import {validDay,weekDays,addDays,stepMonth,findPlan,occurrenceSession,occurrenceStatus,entriesOn,calendarFlags} from './agenda.mjs'
import {exerciseId,isLong} from './identity.mjs'
import {noteRoute,allAttempts} from './notes.mjs'
import {key} from './engine.mjs'
import {offInstrument} from './practice-mode.mjs'
import {categories} from './model.js'
import {displayExercise} from './catalogue.mjs'

export const number=v=>(typeof v==='number'||typeof v==='string'&&v.trim()!=='')&&Number.isFinite(+v)&&+v>=0?+v:null
// Historical values outside their documented scale are retained, but not averaged.
export const metricValue=(v,k)=>{
 const n=number(v)
 if(n===null)return null
 if(['rating','quality','control'].includes(k))return n>=1&&n<=5?n:null
 if(['before','after','next','effort'].includes(k))return n<=10?n:null
 if(k==='bpm')return n>0?n:null
 return n
}
const measured=r=>resultTimes(r).measured
// Una sesión antigua sin identidad se nombra por su posición. Si otra ya usa ese nombre, se añade una marca: nunca comparten referencia.
export function historyKey(d,s){
 if(s.sessionId)return s.sessionId
 let id='legacy-'+d.sessions.indexOf(s)
 while(d.sessions.some(x=>x.sessionId===id))id+='*'
 return id
}
export const filterDefaults=()=>({period:'week',from:'',to:'',cycle:'',category:'',method:'',exercise:''})
export const isExerciseFilter=f=>f.category!==''&&f.category!=null||!!f.method||!!f.exercise
export function rangeFor(f,now){
 if(f.period==='day')return {from:now,to:now}
 if(f.period==='week'){const w=weekDays(now);return {from:w[0],to:w[6]}}
 if(f.period==='month')return {from:now.slice(0,7)+'-01',to:addDays(stepMonth(now,1),-1)}
 if(f.period==='custom')return validDay(f.from)&&validDay(f.to)&&f.from<=f.to?{from:f.from,to:f.to}:null
 return {from:'',to:''}
}
const inRange=(date,r)=>!!r&&validDay(date)&&(!r.from||date>=r.from)&&(!r.to||date<=r.to)
export function cycleMatches(d,cid,value){
 if(!value)return true
 if(value==='none')return cid==null
 const c=d.cycles.find(x=>x.id===cid)
 const [kind]=value.split(':')
 // IDs may contain colons: only the prefix is structural.
 const ident=value.slice(kind.length+1)
 return kind==='micro'?cid===ident:kind==='meso'?c?.meso===ident:kind==='macro'?!!c&&d.mesos.find(m=>m.id===c.meso)?.macroId===ident:false
}
export function matchesExercise(b,f,d=null){
 return (f.category==null||f.category===''||String(b.c)===String(f.category))&&(!f.method||b.method===f.method||d&&displayExercise(d,b).method===f.method)&&(!f.exercise||exerciseId(b)===f.exercise)
}
// Calendar navigation has its own date; these filters affect only the entity scope.
export function calendarEntries(d,day,f){
 const scoped=isExerciseFilter(f)
 return entriesOn(d,day).flatMap(x=>{
  if(!cycleMatches(d,x.session?x.session.cid:x.c?.id,f.cycle))return []
  const s=x.session,plannedHere=!x.actual,actualHere=s?.date===day
  const prescribed=s?.prescription||x.p.items
  const planMatch=plannedHere&&(!scoped||prescribed.some(b=>matchesExercise(b,f,d)))
  const matching=actualHere?s.items.flatMap((b,j)=>matchesExercise(b,f,d)&&(!s.done||hasResult(s.results[j]))?[j]:[]):[]
  const actualMatch=actualHere&&(!scoped||matching.length>0)
  if(!planMatch&&!actualMatch)return []
  return [{...x,planMatch,actualMatch,matching,scopeLabel:scoped?(planMatch&&actualMatch?(s.done?'Previsto y registrado':'Previsto · en curso'):planMatch?'Previsto · sin registro ese día':s?.done?'Registrado · no previsto ese día':'En curso'):''}]
 })
}
export function evolutionCalendarFlags(d,day,f){
 const rows=calendarEntries(d,day,f),base=calendarFlags(d,day),scoped=isExerciseFilter(f)
 return {...base,done:rows.some(x=>x.actualMatch&&x.session?.done),ongoing:rows.some(x=>x.actualMatch&&x.session&&!x.session.done),pending:rows.some(x=>x.planMatch&&(['scheduled','overdue','active'].includes(x.state)||['done','partial'].includes(x.state)&&(!x.actualMatch||x.session?.date!==day))),inactive:rows.some(x=>x.planMatch&&['cancelled','missed'].includes(x.state)),events:!f.cycle&&!scoped?base.events:0}
}
export function exerciseOptions(d){
 const all=[...d.sessions.flatMap(s=>[...s.items,...(s.prescription||[])]),...d.cycles.flatMap(c=>c.plans.flatMap(p=>p.items)),...(d.standalone||[]).flatMap(p=>p.items),...(d.templates||[]).flatMap(p=>p.items),...d.custom]
 const ids=new Map()
 for(const b of all){
  const id=exerciseId(b)
  if(!ids.has(id))ids.set(id,[])
  const variants=ids.get(id)
  if(!variants.some(x=>x.method===b.method&&x.c===b.c&&x.name===b.name&&x.ref===b.ref&&x.variant===b.variant))variants.push(b)
 }
 return {methods:[...new Set(all.flatMap(b=>[b.method,displayExercise(d,b).method]))].sort((a,b)=>a.localeCompare(b,'es')),exercises:[...ids].map(([id,variants])=>({id,b:variants[0],variants})).sort((a,b)=>(a.b.method+' '+a.b.name).localeCompare(b.b.method+' '+b.b.name,'es'))}
}
// Each alias remains searchable without changing the persistent identity.
export function filteredExerciseOptions(d,f){
 return exerciseOptions(d).exercises.flatMap(x=>{
  const b=x.variants.find(b=>matchesExercise(b,{...f,exercise:''},d))
  return b?[{...x,b:displayExercise(d,b)}]:[]
 })
}
export const emptyTimes=()=>({play:0,off:0,rest:0,shortRest:0,blockRest:0,other:0,unknown:0,total:0,measured:false})
function combine(a,b){
 for(const k of ['play','off','rest','shortRest','blockRest','other','unknown','total'])a[k]+=b[k]||0
 a.measured||=b.measured
 return a
}
export const rowTimes=r=>{const x=resultTimes(r);return {...x,rest:x.shortRest,blockRest:0}}
// Same total, but playing and practice without the instrument never share a column.
export const itemTimes=x=>{const t=rowTimes(x.r);return offInstrument(x.b)?{...t,off:t.play,play:0}:{...t,off:0}}
export const rowRef=(d,s,j)=>({session:s,id:historyKey(d,s),j,b:s.items[j],label:displayExercise(d,s.items[j]),r:s.results[j],date:s.date})
export function resultRows(d,sessions,f={}){
 return sessions.flatMap(s=>s.items.flatMap((b,j)=>matchesExercise(b,f,d)&&hasResult(s.results[j])?[rowRef(d,s,j)]:[]))
}
export function mean(values){
 const v=values.map(number).filter(x=>x!==null)
 return {value:v.length?v.reduce((a,b)=>a+b,0)/v.length:null,n:v.length}
}
export function sumsForRows(rows){
 return rows.reduce((a,x)=>combine(a,itemTimes(x)),emptyTimes())
}
const actualTimeRows=rows=>rows.filter(x=>measured(x.r))
const planMin=items=>(items||[]).reduce((a,b)=>a+(number(b.min)||0),0)
function plannedBlockRest(groups){return (groups||[]).slice(0,-1).reduce((a,g)=>a+(number(g.pause)||0),0)}
export function originalComparison(d,s,f){
 // planIndex identifies the original prescription even after adaptation or insertion.
 // A different exercise occupying the slot is not evidence that the original was done.
 if(!Array.isArray(s.prescription))return {known:false,rows:[],added:[]}
 const rows=s.prescription.flatMap((p,i)=>{
  if(!matchesExercise(p,f,d))return []
  const candidates=s.items.flatMap((b,j)=>b.planIndex===i?[rowRef(d,s,j)]:[])
  const matching=candidates.filter(x=>exerciseId(x.b)===exerciseId(p))
  return [{p,label:displayExercise(d,p),i,matched:matching,substituted:candidates.filter(x=>exerciseId(x.b)!==exerciseId(p)),done:matching.some(x=>x.r.done),time:sumsForRows(matching.filter(x=>hasResult(x.r)))}]
 })
 const added=s.items.flatMap((b,j)=>b.planIndex===-1&&matchesExercise(b,f,d)?[rowRef(d,s,j)]:[])
 return {known:true,rows,added,planned:planMin(rows.map(x=>x.p)),completed:rows.filter(x=>x.done).length}
}
function grouped(rows,dimension){
 const map=new Map()
 for(const row of rows){
  const b=row.label||row.b,k=dimension==='category'?String(b.c):dimension==='method'?b.method:exerciseId(b)
  if(!map.has(k))map.set(k,{key:k,label:dimension==='category'?categories[b.c]||'Sin categoría':dimension==='method'?b.method:b.method+' · '+b.name+(b.variant?' · '+b.variant:''),rows:[]})
  map.get(k).rows.push(row)
 }
 return [...map.values()].map(g=>({...g,time:sumsForRows(g.rows),coverage:actualTimeRows(g.rows).length})).sort((a,b)=>b.time.play-a.time.play||b.rows.length-a.rows.length||a.label.localeCompare(b.label,'es'))
}
function agendaCohort(d,f,range,now){
 const exerciseFilter=isExerciseFilter(f)
 const scheduled=[]
 for(const o of d.agenda||[]){
  if(!inRange(o.date,range))continue
  const p=findPlan(d,o.pid),s=occurrenceSession(d,o)
  if(!p||!cycleMatches(d,s?s.cid:p.c?.id,f.cycle))continue
  const original=s?.prescription||p.p.items
  const items=original.filter(b=>matchesExercise(b,f,d))
  if(exerciseFilter&&!items.length)continue
  // When available, use the immutable original; otherwise explicitly label current prescription.
  const snapshot=!!s?.prescription
  const status=occurrenceStatus(d,o,now)
  const due=o.date<=now&&status!=='cancelled'
  scheduled.push({o,p:p.p,s,status,due,snapshot,planned:planMin(items)*60+(exerciseFilter?0:plannedBlockRest(snapshot?s.originalGroups:p.p.groups)*60),items})
 }
 return scheduled
}
export function projection(d,f,now){
 const range=rangeFor(f,now)
 const whole=!isExerciseFilter(f)
 const all=d.sessions.filter(s=>s.done&&inRange(s.date,range)&&cycleMatches(d,s.cid,f.cycle))
 const rows=resultRows(d,all,f)
 const sessions=whole?all:all.filter(s=>rows.some(x=>x.session===s))
 const times=whole?sessions.reduce((a,s)=>combine(a,sessionTimes(s)),emptyTimes()):sumsForRows(rows)
 const planned=agendaCohort(d,f,range,now)
 const due=planned.filter(x=>x.due),completed=due.filter(x=>x.status==='done'),partial=due.filter(x=>x.status==='partial')
 const original=all.filter(s=>whole||s.prescription?.some(b=>matchesExercise(b,f,d))||rows.some(x=>x.session===s)).map(s=>({s,...originalComparison(d,s,f)}))
 const known=original.filter(x=>x.known)
 const external=whole&&!f.cycle?d.ensayos.filter(x=>!x.future&&inRange(x.date,range)):[]
 const daily=new Map()
 for(const s of sessions){
  if(!daily.has(s.date))daily.set(s.date,{date:s.date,sessions:[],rows:[],time:emptyTimes()})
  const g=daily.get(s.date),rs=rows.filter(x=>x.session===s);g.sessions.push(s);g.rows.push(...rs);combine(g.time,whole?sessionTimes(s):sumsForRows(rs))
 }
 let days=null
 if(range?.from&&range.to&&range.from<=now){
  const end=range.to<now?range.to:now
  days=Math.round((Date.parse(end+'T12:00Z')-Date.parse(range.from+'T12:00Z'))/86400000)+1
 }
 const playCoverage=rows.filter(x=>!offInstrument(x.b)&&timeCoverage(x.r).play).length
 const restCoverage=rows.filter(x=>timeCoverage(x.r).rest).length
 const otherCoverage=rows.filter(x=>timeCoverage(x.r).other).length
 const playing=rows.filter(x=>!offInstrument(x.b))
 const effortRows=playing.filter(x=>metricValue(measuredValue(x.r,'effort'),'effort')!==null&&timeCoverage(x.r).play)
 const fatigue=whole?sessions.filter(s=>['before','after','next'].some(k=>metricValue(s[k],k)!==null)).map(s=>({s,date:s.date,before:metricValue(s.before,'before'),after:metricValue(s.after,'after'),next:metricValue(s.next,'next'),time:sessionTimes(s),playKnown:s.results.some((r,j)=>!offInstrument(s.items[j])&&timeCoverage(r).play)})):[]
 return {filter:{...f},range,whole,days,sessions,sessionRefs:new Map(all.map(s=>[s,historyKey(d,s)])),rows,times,coverage:{registered:rows.length,measured:actualTimeRows(rows).length,play:playCoverage,off:rows.filter(x=>offInstrument(x.b)&&timeCoverage(x.r).play).length,rest:restCoverage,other:otherCoverage,blockRest:whole&&sessions.some(s=>s.clockStats?.blockRest>0),countdown:whole&&sessions.some(s=>s.clockStats?.countdown>0)},daily:[...daily.values()].sort((a,b)=>a.date.localeCompare(b.date)),activeDays:daily.size,planned,due,completed,partial,plannedSeconds:planned.filter(x=>x.status!=='cancelled').reduce((a,x)=>a+x.planned,0),original,originalCoverage:known.length,plannedExercises:known.reduce((a,x)=>a+x.rows.length,0),completedExercises:known.reduce((a,x)=>a+x.completed,0),external,externalMinutes:external.reduce((a,x)=>a+(number(x.min)||0),0),externalCoverage:external.filter(x=>number(x.min)!==null).length,distribution:{category:grouped(rows,'category'),method:grouped(rows,'method'),exercise:grouped(rows,'exercise')},effortRows,effort:mean(playing.map(x=>metricValue(measuredValue(x.r,'effort'),'effort'))),rating:mean(rows.map(x=>metricValue(x.r.rating,'rating'))),fatigue,fatigueBefore:mean(fatigue.map(x=>x.before)),fatigueAfter:mean(fatigue.map(x=>x.after)),restDays:(d.dayLabels||[]).filter(x=>x.label==='Descanso'&&inRange(x.date,range)&&!f.cycle&&whole)}
}
export function conditions(rows){
 const groups=new Map()
 for(const x of rows){const k=key(x.b,x.r);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(x)}
 return [...groups].map(([id,rows])=>{
  const {b,r}=rows[0],v=exerciseParameters({...b,reg:r.reg||b.reg,sub:r.sub||b.sub},r)
  return {id,rows:rows.slice().sort((a,b)=>a.date.localeCompare(b.date)),label:[r.ref||b.ref,r.variant||b.variant,v.pulse,v.technique||'Sin serie temporizada',v.route?v.route.entries.map(x=>x.note+' '+x.on+'/'+x.off+' s'+(x.tempoExplicit?' · '+x.tempo+' BPM de referencia':'')+(x.notatedBeats!=null?' · '+x.notatedBeats+' pulsos escritos':'')+' · '+x.profile).join('; '):''].filter(Boolean).join(' · ')}

 })
}
export const satisfactory=x=>number(x.r.rating)>=4&&number(x.r.rating)<=5
export function noteEvidence(rows){
 const out=[]
 for(const row of rows.filter(x=>isLong(x.b))){
  // Only actual/marked attempts; no inferred execution from a prescribed note.
  for(const entry of noteRoute(row.b,row.r))for(const a of allAttempts(entry)){
   out.push({row,note:a.note,on:number(a.actualOn),off:number(a.actualOff),plannedOn:a.on,plannedOff:a.off,dynamic:a.dynamic,profile:a.profile,referenceTempo:noteTempo(a,row.b.bpm),mark:a.mark||'Sin valorar',attemptId:a.attemptId||null})
  }
 }
 return out
}
export function metricEvidence(rows,metric){
 return rows.flatMap(x=>{
  let value
  if(metric==='play')value=timeCoverage(x.r).play?rowTimes(x.r).play:null
  else if(metric==='duration')value=measured(x.r)?rowTimes(x.r).total/60:null
  else value=metricValue(measuredValue(x.r,metric),metric)
  return value===null?[]:[{...x,value}]
 })
}
export function periodExport(p){
 // JSON export uses exact sources and current corrected results, not raw diary settings.
 return {filter:p.filter,period:p.range,days:p.days,scope:p.whole?'sesiones':'ejercicios',times:p.times,coverage:p.coverage,daysWithRecords:p.activeDays,scheduled:p.planned.map(x=>({date:x.o.date,status:x.status,plannedSeconds:x.planned,sessionId:x.s?(p.sessionRefs.get(x.s)||x.s.sessionId||null):null,planId:x.p.id,originalSnapshot:x.snapshot})),originalComparisons:p.original.map(x=>({sessionId:p.sessionRefs.get(x.s),date:x.s.date,known:x.known,rows:x.rows.map(r=>({index:r.i,exerciseId:exerciseId(r.p),plannedMin:r.p.min,original:r.p,displayIdentity:{name:r.label.name,method:r.label.method,ref:r.label.ref,variant:r.label.variant},completed:r.done,matched:r.matched.map(y=>y.j),substituted:r.substituted.map(y=>y.j)}))})),records:p.rows.map(x=>({sessionId:x.id,index:x.j,date:x.date,exercise:x.b,displayIdentity:{name:x.label.name,method:x.label.method,ref:x.label.ref,variant:x.label.variant},result:x.r,practice:x.b.practice||'instrument',times:itemTimes(x),corrections:(x.session.corrections||[]).filter(c=>c.index===x.j)})),sessions:p.sessions.map(s=>({id:p.sessionRefs.get(s),date:s.date,title:s.title,partial:!!s.partial,times:p.whole?sessionTimes(s):sumsForRows(p.rows.filter(x=>x.session===s)),...(p.whole?{before:s.before,after:s.after,next:s.next,feel:s.feel,note:s.note}: {})})),external:p.external,externalCoverage:p.externalCoverage,restDays:p.restDays}
}
