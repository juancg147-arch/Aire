import {fatigueWindow,finalFatigue,reachesLimit,fatigueReason} from './fatigue.mjs'
import {measurements,measurementError,measuredValue,exploring,notAchieved,lowRating,strainExploring} from './result-data.mjs'
import {STUDY_SCHEMA,upgradeStudy,clockDefaults,emptyClockStats,configuredExercise} from './clock.mjs'
import {SCHEMA_VERSION,upgradeAgenda,planEntries,occurrenceFor,canStartOccurrence} from './agenda.mjs'
import {freshId,archiveAttempt,defaultNotes,noteRoute,routeSignature,duration} from './notes.mjs'
import {offInstrument} from './practice-mode.mjs'
import {upgrade,parts,atGroup,groupPlan,rows} from './blocks.mjs'
import {today,teacher,timeline,start,moveClock} from './model.js'
import {minutes,logs,exKey,interval} from './practice.mjs'
export const id=freshId, clone=x=>structuredClone(x)
export const clock=n=>[Math.floor(Math.max(0,n)/60),Math.floor(Math.max(0,n)%60)].map(x=>String(x).padStart(2,'0')).join(':')
export const priority=b=>b.priority||([1,3,4,5].includes(b.c)?'Prioritario':[2,9].includes(b.c)?'Mantenimiento':'Complementario')
import {isLong,exerciseId,upgradeIdentity,attachSlots,replaceSlot} from './identity.mjs'
export const long=isLong
export const notes=(b,r)=>noteRoute(b,r).map(x=>x.note)
export const metric=b=>b.tempo??(!!b.bpm||[2,3,4,5,6,7].includes(b.c))
export const key=(b,r={})=>{
 const q=r.q?.enabled?r.q:null
 // A disabled series is a different task from its originally timed prescription.
 const original=b;b=configuredExercise(b,r)
 const expected=(field)=>b[field]??''
 const timed=long(b)||!!+b.play; const on=q?String(q.on):timed?String(+b.play||16):expected('play'),off=q?String(q.off):timed?String(b.rest===''||b.rest==null?+b.play||16:+b.rest):expected('rest'),count=q?String(q.count):long(b)?notes(b).length:timed?String(+b.attempt||3):expected('attempt')
 const current=long(b)&&(b.noteRoute||r.noteRoute)?routeSignature(noteRoute(b,r)):''
 const base=current?routeSignature(noteRoute({...b,noteRoute:undefined},{q:r.q})):''
 const route=current===base?'':current
 return JSON.stringify([exKey(original),...([...['ref','variant','sub','reg','route','fragment'].map(k=>r[k]||b[k]||''),on,off,count,...(b.articulation||b.dynamic?[b.articulation||'',b.dynamic||'']:[]),...(route?[route]:[]),...(offInstrument(b)?['practice:'+b.practice]:[])].map(v=>String(v).normalize('NFC').trim().toLowerCase()))])
}
// Compare observations that share the same documented task and conditions.
function cycleEvidence(d,c,now){
 const sessions=d.sessions.filter(s=>s.cid===c.id&&s.date<=now)
 const alerts=new Set(sessions.filter(s=>reachesLimit(finalFatigue(s),d.fatigueLimit)).map(s=>s.date))
 const recent=fatigueWindow(d,now)?.alert
 return {rows:logs(sessions.filter(s=>!s.partial)),blocked:days=>recent||days.some(day=>alerts.has(day))}
}
export function progressNotes(d,c,now=today()){
 const seen=new Set(),{rows:past,blocked}=cycleEvidence(d,c,now)
 return c.plans.flatMap(p=>p.items).flatMap(b=>{
  const k=key(b)
  if(seen.has(k))return []
  seen.add(k)
  const comparable=past.filter(x=>x.r.done&&key(x.b,x.r)===k&&(!metric(b)||+measuredValue(x.r,'bpm')===+b.bpm))
  const pair=comparable.filter((x,i)=>comparable.findIndex(y=>y.date===x.date)===i).slice(0,2)
  if(!pair.length)return []
  const a=pair[0].r,z=pair[1]?.r
  let reason
  if(+a.rating>0&&+a.rating<=2||(measuredValue(a,'effort')>=7||measurements(a).peak>=7))reason='Reduce la exposición o la dificultad. Comprueba primero la respuesta cómoda.'
  else if(blocked(pair.map(x=>x.date)))reason=fatigueReason
  else if(pair.length<2)reason='Recupera esta tarea otro día, en las mismas condiciones, antes de cambiarla.'
  else if(strongTake(a)&&strongTake(z)){
   reason=long(b)?'Conserva el recorrido y la duración. Contrasta estabilidad y final antes de ampliar notas.':b.c===4?'Consolida enlaces y retorno. Si son reproducibles, prueba otra posición o amplitud sin variar a la vez el pulso.':b.c===2?'Comprueba el destino y el regreso al centro; conserva amplitud y pulso si el timbre todavía cambia.':'Conserva una muestra de referencia y elige una única variable para la próxima comprobación.'
  }else reason='Mantén la tarea. Revisa qué enlace, comienzo o final explica la dificultad.'
  return [{b,k,pair,reason}]
 })
}
export const copies=plans=>clone(plans).map(({routineId,...p})=>({...p,id:id()}))
export const goals=['Fijar referencias · registra dos pasadas comparables de Clarke III y dos recorridos de notas largas.','Regularidad · en cuatro sesiones, consigue 2 de 3 intentos limpios con sonido y control de 4/5.','Consolidar · compara dos sesiones al mismo pulso. Solo revisa el tempo si la valoración se mantiene en 4/5 o más.','Revisión · reduce repeticiones y contrasta dos tomas del mismo fragmento con las de inicio.']
export const makeMeso=()=>({id:id(),title:'Técnica y continuidad',goal:'Completar cuatro microciclos. Comparar la emisión y el picado en dos tomas de referencia al principio y al final.'})
export function migrate(raw){
 const d=clone(raw||teacher())
 if(d.version>STUDY_SCHEMA)throw Error('Versión de diario posterior')
 if(d.version>=5)return upgradeStudy(upgradeAgenda(upgradeIdentity(upgrade(d))))
 d.version=5;d.mesos=[];d.cycles=[];d.presets=[];d.templates=[]
 const seeded=clone(d.plans).map(p=>attachSlots({...groupPlan(p),lineage:id()}))
 const count=Math.floor(d.sessions.filter(s=>s.done).length/6)+1
 for(let i=0;i<Math.ceil(count/4)*4;i++){
  if(i%4===0)d.mesos.push(makeMeso())
  const plans=copies(seeded),c={id:id(),meso:d.mesos.at(-1).id,title:['Referencias','Regularidad','Consolidación','Revisión'][i%4],goal:goals[i%4],plans}
  d.cycles.push(c)
  d.sessions.slice(i*6,i*6+6).forEach((s,j)=>{
   s.pid=plans[j].id;s.cid=c.id
   if(s.done)return
   s.results.forEach(r=>{if(r.done)r.v4=true})
   s.focus=Math.max(0,s.results.findIndex(r=>!r.done))
   if(s.interval){
    const q=s.interval,v=interval(q,Date.now()),r=s.results[q.index]
    if(r&&v.elapsed){r.play=String(+r.play+v.play||v.play);r.rest=String(+r.rest+v.pause||v.pause);r.note=[r.note,'Ciclos v4 detenidos · comprueba los segundos registrados.'].filter(Boolean).join(' ')}
    delete s.interval
   }
   if(s.timer.at)s.timer={...s.timer,left:Math.max(0,s.timer.left-Math.floor((Date.now()-s.timer.at)/1000)),at:0}
  })
 }
 return upgradeStudy(upgradeAgenda(upgradeIdentity(upgrade(d))))
}
export const completed=(d,p)=>d.sessions.find(s=>s.done&&!s.partial&&s.pid===p.id)
export const nextPlan=(d,c)=>c.plans.find(p=>!completed(d,p)&&canStartOccurrence(d,occurrenceFor(d,p.id)))
export const running=d=>d.sessions.find(s=>!s.done)
export function recommendPlan(d){
 const active=running(d)
 const all=planEntries(d)
 return all.find(({p})=>p.id===(active?.pid||d.chosen))||all.find(({p})=>!completed(d,p)&&canStartOccurrence(d,occurrenceFor(d,p.id)))||all.at(-1)
}
export function periods(p){
 if(p.groups&&!p.patternOverride)return parts(p)
 const total=minutes(p),out=[]
 if(!p.pattern?.length)return timeline(total)
 let left=total
 for(let i=0;left>0;i++){
  const part=p.pattern[Math.min(i,p.pattern.length-1)]
  const m=Math.min(left,Math.max(1,+part.work||25));left-=m;out.push(m)
  if(left>0)out.push(Math.max(0,+part.pause||0))
 }
 return out.length?out:[0]
}
export function begin(c,p,draft,occurrence){
 const s=groupPlan(start(draft||p))
 if(draft){
  const groups=s.groups.filter((_,i)=>rows(s,i).length)
  s.items.forEach(b=>b.group=groups.indexOf(s.groups[b.group]))
  s.groups=groups
 }
 s.baseline=periods(s)
 s.prescription=clone(p.items)
 s.originalGroups=clone(p.groups)
 s.adaptation=draft?clone(s.items):undefined
 s.adaptedGroups=draft?clone(s.groups):undefined
 s.sessionId=id();s.clockStats=emptyClockStats()
 s.items.forEach((b,i)=>{b.index=draft&&Number.isInteger(b.index)?b.index:i;b.sourceKey??=exKey(p.items[b.index]||b);b.planIndex=b.index;b.adaptIndex=i;b.sourceRev=p.items[b.index]?.revision})
 s.timer.left=periods(s)[0]*60;s.pid=p.id;s.cid=c?.id??null;s.focus=0
 if(occurrence){s.oid=occurrence.id;s.scheduledDate=occurrence.date;s.scheduledTime=occurrence.time}
 return s
}
// A single rule for both the cycle editor and weekly review. Rows use the
// actual tempo and the same task configuration. No mutation here.
export function strongTake(r){
 const {values:v,blocked}=measurements(r)
 return !blocked&&!r.roundAttempts?.some(a=>a.mark==='discarded')&&+r.rating>=4&&+r.rating<=5
  &&[r.quality,r.control].every(x=>x==null||x===''||+x>=4&&+x<=5)
  &&(v.effort==null||v.effort===''||+v.effort>=0&&+v.effort<=5)
  &&(!+v.attempt||+v.ok===+v.attempt)
}
export function tempoAdvice(b,rows){
 const k=key(b)
 if(!+b.bpm||long(b)||!metric(b))return null
 const list=rows.filter(x=>x.r.done&&!exploring(x.r)&&key(x.b,x.r)===k&&+measuredValue(x.r,'bpm')===+b.bpm)
 const pair=list.filter((x,i)=>list.findIndex(y=>y.date===x.date)===i).slice(0,2)
 // Solo el último día pide bajar: un día flojo anterior ya se ha recuperado.
 const low=!!pair.length&&lowRating(pair[0].r)
 const strain=strainExploring(rows.filter(x=>exerciseId(x.b)===exerciseId(b)),pair[1]?.date),missed=pair.some(({r})=>notAchieved(r))
 const good=pair.length===2&&!strain&&!missed&&pair.every(({r})=>strongTake(r))
 const delta=low?-4:good&&[4,5,6,7].includes(b.c)?4:0
 return {k,token:k+'@'+b.bpm,b,tempo:Math.max(1,+b.bpm+delta),delta,days:pair.map(x=>x.date),reason:low?'Valoración de 1–2. Prueba más despacio.':delta?'Dos días a este pulso con valoración ≥ 4. Prueba solo si sigues cómodo.':pair.length<2?'Faltan dos días comparables.':missed?'Anotaste «A medias» o «No conseguido». Consolida el mismo pulso.':strain?'Hubo esfuerzo alto al explorar. Consolida el mismo pulso.':'Consolida el mismo pulso.'}
}
export function suggestions(d,c,now=today()){
 const seen=new Set(),{rows,blocked}=cycleEvidence(d,c,now)
 return c.plans.flatMap(p=>p.items).flatMap(b=>{
  const row=tempoAdvice(b,rows)
  if(!row||seen.has(row.token))return []
  seen.add(row.token)
  if(row.delta>0&&blocked(row.days))return [{...row,delta:0,tempo:+b.bpm,reason:fatigueReason}]
  return [row]
 })
}
export function duplicate(c,rows=[],chosen=[],meso=c.meso){
 const plans=copies(c.plans)
 for(const p of plans)for(const b of p.items){
  const row=rows.find(x=>x.k===key(b)&&+x.b.bpm===+b.bpm&&chosen.includes(x.token))
  if(row){b.bpm=String(row.tempo);b.revision=(b.revision||1)+1}
 }
 return {...c,id:id(),meso,title:c.title+' · copia',plans}
}
// Only one clock runs. Absolute pauses never consume an exercise.
// While the user confirms a milestone, elapsed wall time is ignored.
export function setup(b){
 const n=long(b)
 const on=duration(b.play,16,1),off=duration(b.rest,on),count=n?notes(b).length:duration(b.attempt,3,1)
 return {on,off,count,...clockDefaults(b),enabled:n||duration(b.play,0,1)>0,i:0,sec:0,resting:false}
}
// Starting, pausing and rendering use the same second-based clock; countdown does not consume study.
export function startClock(s,now=Date.now()){
 const r=s.results[s.focus],b=s.items[s.focus]
 if(!r||!b||s.timer.at)return false
 if(s.timer.pos%2===0){
  const q=r.q??=setup(b)
  if(q.enabled&&q.i>=q.count)return false
  if(!q.countdownStarted){q.countdownStarted=true;q.countdownLeft=q.countdownSeconds||0}
 }
 s.timer.at=now;return true
}
export function frame(s,now=Date.now()){
 const j=s.focus,b=s.items[j],r=s.results[j],t={...s.timer},q={...(r.q||setup(b))}
 const route=long(b)?noteRoute(b,r):null,roundAttempts=clone(r.roundAttempts||[])
 const clockStats={...emptyClockStats(),...s.clockStats}
 if(route)q.count=route.length
 const duration=()=>q.resting?(route?.[q.i]?.off??q.off)+(q.restExtra||0):(route?.[q.i]?.on??q.on)
 const pause=t.pos%2===1,goal=+b.min*60+(r.extra||0)
 let elapsed=r.elapsed||0,play=r.timedPlay||0,rest=r.timedRest||0,other=r.timedOther||0
 const flex=s.flexClock&&!pause
 let diff=t.at?Math.max(0,Math.floor((now-t.at)/1000)):0
 const countdownUsed=!pause?Math.min(diff,q.countdownLeft||0):0
 if(countdownUsed){q.countdownLeft-=countdownUsed;clockStats.countdown+=countdownUsed;diff-=countdownUsed}
 if(!flex)diff=Math.min(diff,Math.max(0,t.left))
 if(!pause&&!flex)diff=Math.min(diff,Math.max(0,goal-elapsed))
 let used=0,boundary=''
 if(!pause&&q.enabled){
  while(diff>0&&q.i<q.count){
   const limit=duration()
   const slice=Math.min(diff,Math.max(0,limit-q.sec))
   if(q.resting)rest+=slice;else play+=slice
   if(route&&slice>0){
    if(!q.resting&&!q.sec&&(route[q.i].actualOn||route[q.i].actualOff||route[q.i].mark))route[q.i]=archiveAttempt(route[q.i])
    const entry=route[q.i],k=q.resting?'actualOff':'actualOn'
    entry.attemptId??=freshId();entry[k]=(entry[k]||0)+slice
   }else if(!route&&slice>0){
    let attempt=roundAttempts.find(x=>x.id===q.attemptId)
    if(!attempt){attempt={id:freshId(),round:q.i+1,on:0,off:0,plannedOn:q.on,plannedOff:q.off,mark:'unrated',complete:false};roundAttempts.push(attempt);q.attemptId=attempt.id}
    attempt[q.resting?'off':'on']+=slice
   }
   used+=slice;diff-=slice;q.sec+=slice
   if(q.sec>=limit){
    q.sec=0
    if(!q.resting&&(route?.[q.i]?.off??q.off)>0){
     q.resting=true
     if(q.autoRest===false){boundary='Ejecución terminada · confirma el descanso';break}
    }else{
     const attempt=roundAttempts.find(x=>x.id===q.attemptId);if(attempt)attempt.complete=true
     delete q.attemptId;q.resting=false;q.restExtra=0;q.i++
     if(!q.auto){boundary='Vuelta terminada';break}
    }
   }
  }
 }else{
  used=diff
  if(pause)clockStats.blockRest+=used
  else if(q.otherMode)other+=used
  else play+=used
 }
 t.left-=used
 if(!pause)elapsed+=used
 const remaining=Math.max(0,goal-elapsed)
 const reason=(!flex&&t.left<=0)?(pause?'Descanso terminado':'Tanda terminada'):pause?'':!flex&&!remaining?'Tiempo de ejercicio cumplido':q.enabled&&q.i>=q.count?'Serie terminada':boundary
 if(reason)t.at=0
 return {t,q,elapsed,play,rest,other,clockStats,roundAttempts,remaining,over:Math.max(0,elapsed-goal),blockOver:Math.max(0,-t.left),route,reason,pause,part:Math.max(0,duration()-q.sec),duration:duration(),countdown:pause?0:q.countdownLeft||0}
}
export function freeze(s,v=frame(s)){
 const r=s.results[s.focus]
 Object.assign(r,{q:v.q,elapsed:v.elapsed,timedPlay:v.play,timedRest:v.rest,timedOther:v.other})
 s.clockStats=v.clockStats
 if(v.roundAttempts.length)r.roundAttempts=v.roundAttempts
 if(v.route&&(r.noteRoute||v.route.some(x=>x.actualOn||x.actualOff))){r.noteRoute=v.route;delete r.marks}
 s.timer={...v.t,at:0}
}
// Persist a live checkpoint without counting the same seconds again.
export function checkpoint(s,now=Date.now()){
 const anchor=s.timer.at
 if(!anchor||now-anchor<1000)return false
 const v=frame(s,now)
 if(v.reason)return false // let the normal boundary handler render and stop
 freeze(s,v);s.timer.at=anchor+Math.floor((now-anchor)/1000)*1000;return true
}
export function jump(s,i,reset=false){
 freeze(s);s.timer=moveClock(s.timer,periods(s),i,Date.now(),reset,s.flexClock)
 if(s.groups&&i%2===0&&s.items[s.focus].group!==i/2)s.focus=atGroup(s,i/2)
}
export function invalid(b,r,optional=false){
 if(optional){
  if(r.rating!=null&&r.rating!==''&&!(Number.isInteger(+r.rating)&&+r.rating>=1&&+r.rating<=5))return 'La valoración debe estar entre 1 y 5.'
  if(r.bpm!=null&&r.bpm!==''&&!(Number.isFinite(+r.bpm)&&+r.bpm>0))return 'Revisa el tempo real.'
 }else{
 if(!(Number.isInteger(+r.rating)&&+r.rating>=1&&+r.rating<=5))return 'Valora el ejercicio del 1 al 5.'
 if(metric(b)&&!(+measuredValue(r,'bpm')>0))return 'Indica el tempo real o confirma el previsto.'
 }
 return measurementError(r)
}
export function futureTargets(d,c,p,b){
 if(!b?.slotId||!p.lineage||!c||!d.cycles.includes(c))return []
 const targets=[]
 for(const other of d.cycles.slice(d.cycles.indexOf(c)+1)){
  if(other.meso!==c.meso)continue
  const plans=other.plans.filter(x=>x.lineage===p.lineage)
  if(plans.length!==1)continue
  const plan=plans[0], matches=plan.items.filter(x=>x.slotId===b.slotId)
  if(matches.length!==1||d.sessions.some(x=>x.pid===plan.id)||!canStartOccurrence(d,occurrenceFor(d,plan.id)))continue
  const target=matches[0]
  if(key(target)!==key(b)||+target.bpm!==+b.bpm||+target.min!==+b.min)continue
  targets.push({plan,target,label:'MC '+(d.cycles.indexOf(other)+1)+' · S'+(other.plans.indexOf(plan)+1)+' · '+plan.title})
 }
 return targets
}
export function applyFuture(d,c,p,index,b,replacement,selected){
 const targets=futureTargets(d,c,p,b).filter(x=>!selected||selected.includes(x.plan.id))
 if(replacement)for(const {plan,target} of targets){
   const next={...target}
   for(const k of new Set([...Object.keys(b),...Object.keys(replacement)])){
    if(['slotId','revision','group','sourceRev','adaptIndex','index','planIndex','sourceKey','original'].includes(k))continue
    if(JSON.stringify(b[k])!==JSON.stringify(replacement[k]))next[k]=clone(replacement[k])
   }
   plan.items[plan.items.indexOf(target)]=replaceSlot(target,next)
 }
 return targets.length
}
export function proposeForExisting(d,from,to,rows,selected,apply=false){
 let count=0
 if(d.cycles.indexOf(to)<=d.cycles.indexOf(from))return count
 for(const plan of to.plans){
  if(d.sessions.some(x=>x.pid===plan.id))continue
  for(const b of plan.items){
   const row=rows.find(x=>x.k===key(b)&&+x.b.bpm===+b.bpm&&selected.includes(x.token))
   if(row){count++;if(apply){b.bpm=String(row.tempo);b.revision=(b.revision||1)+1}}
  }
 }
 return count
}
