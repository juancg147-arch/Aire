import {validWeeks} from './week-config.mjs'
import {addTimes,hasResult} from './clock.mjs'
import {validDay,validTime,loadLabels} from './agenda.mjs'
import {exerciseId,isLong} from './identity.mjs'
import {validCataloguePrefs} from './catalogue.mjs'
import {validRoute,noteRoute} from './notes.mjs'
export const modeNames=['Completa','Abreviada','Carga reducida','Recuperación']
export const minutes=p=>p.items.reduce((z,x)=>z+Number(x.min),0)
export function recommend(fatigue,available,limit,extra){
 if(+fatigue>=7)return 3
 if(+fatigue>=4||extra)return 2
 return +available<limit?1:0
}
export function adapt(plan,mode,limit){
 const copy=structuredClone(plan)
 if(!mode)return copy
 const budget=Math.floor(+limit)||1
 const max=Math.min(budget,mode===2?Math.max(1,Math.floor(minutes(plan)*.65)):mode===3?15:minutes(plan),minutes(plan))
 const rows=copy.items.map((b,index)=>({...b,index}))
 const low=b=>[0,1,3].includes(b.c)
 const keep=rows.filter(b=>mode===3?low(b):mode===2?b.c!==8&&!/Doble|Triple|Estudio V|V · nº 23/.test(b.name):true)
 // Give each chosen family a small first interval, then allocate according to priority.
 const order=[1,3,4,5,7,6,2,9,0,8],rank=b=>b.priority==='Prioritario'?0:b.priority==='Mantenimiento'?2:1
 const ranked=[...keep].sort((a,b)=>rank(a)-rank(b)||order.indexOf(a.c)-order.indexOf(b.c))
 const unique=ranked.filter((b,i)=>ranked.findIndex(x=>x.c===b.c)===i)
 let spare=max
 keep.forEach(b=>{b.cap=+b.min;b.min=0})
 for(const b of [...unique,...ranked.filter(b=>!unique.includes(b))]){
  if(spare>0){const n=Math.min(5,b.cap,spare);b.min=n;spare-=n}
 }
 while(spare>0&&keep.some(b=>b.min>0&&b.min<b.cap)){
  for(const b of ranked)if(spare>0&&b.min>0&&b.min<b.cap){const inc=Math.min(5,b.cap-b.min,spare);b.min+=inc;spare-=inc}
 }
 copy.items=keep.filter(b=>b.min>0).map(({cap,...b})=>{
  if(mode>=2){
   if(isLong(b)){
    b.sourceKey=exKey(b);delete b.noteRoute;b.name='Notas largas en el centro';b.route='Registro medio';b.reg='Medio cómodo';b.ref='';b.attempt='';b.variant='Recorrido central cómodo'
   }else if(b.c===3){
    b.reg='Medio cómodo';b.variant=[b.variant,'Selección breve, sin extensión'].filter(Boolean).join(' · ')
   }
  }
  return b
 })
 if(copy.groups){
  const indices=[...new Set(copy.items.map(b=>b.group))]
  copy.groups=indices.map(i=>copy.groups[i])
  copy.items.forEach(b=>b.group=indices.indexOf(b.group))
 }
 copy.mode=modeNames[mode]
 return copy
}
export function interval(q,now){
 const cycle=Number(q.on)+Number(q.off)||1,total=cycle*Number(q.count)
 const elapsed=Math.max(0,Math.min(total,q.elapsed+(q.at?Math.floor((now-q.at)/1000):0)))
 const done=elapsed===total,part=elapsed%cycle,rest=part>=q.on,index=Math.floor(elapsed/cycle)
 const play=index*q.on+Math.min(part,q.on)
 return {elapsed,play,pause:elapsed-play,done,round:Math.min(q.count,index+1),
  phase:done?'Terminado':rest?'Descansa':'Toca',left:done?0:(rest?cycle:q.on)-part}
}
export const exKey=exerciseId
export function logs(sessions){
 return sessions.filter(a=>a.done).flatMap(a=>a.items.map((b,j)=>{
 const r=a.results[j]
 return {key:exKey(b),date:a.date,b,r}
 })).filter(({r})=>hasResult(r)).reverse().sort((a,b)=>(b.date||'').localeCompare(a.date||''))
}
export function totals(sessions,events=[]){
 const time=addTimes(sessions),rr=sessions.flatMap(s=>s.results),sum=(a,k)=>a.reduce((z,r)=>z+Number(r[k]||0),0)
 const avg=(a,k)=>{let b=a.filter(x=>x[k]!=null&&x[k]!=='');return b.length?(sum(b,k)/b.length).toFixed(1):'—'}
 return {Sesiones:sessions.length,'Valoración /5':avg(rr,'rating'),'Min registrados':Math.round(time.total/6)/10,'Min externos':sum(events,'min'),'Ejecución (s)':time.play,'Descanso (s)':time.rest,'Pausas breves (s)':time.shortRest,'Entre tandas (s)':time.blockRest,'Otros (s)':time.other,'Sin clasificar (s)':time.unknown,'Sonido /5':avg(rr,'quality'),'Control /5':avg(rr,'control'),'Fatiga inicial /10':avg(sessions,'before'),'Fatiga final /10':avg(sessions,'after'),'Al volver /10':avg(sessions,'next')}
}
export function validBackup(d){
 try{return validate(d)}catch{return false}
}
function validate(d){
 const list=Array.isArray,record=x=>x&&typeof x==='object'&&!list(x)
 const good=b=>record(b)&&(b.parentExerciseId==null||typeof b.parentExerciseId==='string'&&b.parentExerciseId.length>0&&b.parentExerciseId!==b.exerciseId)&&(b.origin==null||['personal','variant'].includes(b.origin))&&(b.countdownSeconds==null||Number.isInteger(b.countdownSeconds)&&b.countdownSeconds>=0&&b.countdownSeconds<=30)&&['autoRest','autoNext','openClock'].every(k=>b[k]==null||typeof b[k]==='boolean')&&(!b.noteRoute||validRoute(b.noteRoute))&&Number.isInteger(b.c)&&b.c>=0&&b.c<=9&&typeof b.method==='string'&&typeof b.name==='string'&&Number.isInteger(+b.min)&&+b.min>0&&+b.min<=120
 const plan=x=>record(x)&&list(x.items)&&x.items.every(good)
 const session=x=>plan(x)&&(!x.prescription||list(x.prescription)&&x.prescription.every(good))&&list(x.results)&&x.results.length===x.items.length&&x.results.every(r=>record(r)&&(!r.noteRoute||validRoute(r.noteRoute))&&list(r.sets)&&r.sets.every(record))
 if(!record(d)||!list(d.plans)||d.plans.length!==6||!d.plans.every(plan)||!list(d.sessions)||!list(d.custom)||!d.custom.every(good)||!list(d.ensayos)||!d.ensayos.every(record))return false
 if(!d.sessions.every((x,i)=>session(x)&&(x.done||(i===d.sessions.length-1&&record(x.timer)&&Number.isInteger(x.timer.pos)&&x.timer.pos>=0&&Number.isFinite(x.timer.left)))))return false
 if(!validCataloguePrefs(d.libraryPrefs)||!validWeeks(d.weeklyPlans))return false
 if(d.previous&&(!list(d.previous)||!d.previous.every(p=>list(p.plans)&&p.plans.every(plan)&&(!p.active||session(p.active)))))return false
 if(d.legacy&&(!list(d.legacy)||!d.legacy.every(session)))return false
 if(d.goals&&(!list(d.goals)||!d.goals.every(record)))return false
 const safe=x=>x===null||typeof x!=='object'||Object.entries(x).every(([k,v])=>!['__proto__','constructor','prototype'].includes(k)&&(typeof v!=='object'||v===null||['groups','baseline','previousClock','savedGroups','mesos','cycles','templates','pattern','presets','marks','q','plans','sessions','custom','ensayos','results','sets','items','interval','timer','saved','previous','active','goals','legacy','defaults','old','profile','notesByExercise','checkpoints','original','noteRoute','prescription','originalGroups','adaptation','adaptedGroups','corrections','previousResult','attempts','agenda','standalone','dayLabels','macros','changes','clockStats','roundAttempts','libraryPrefs','methodPrefs','exercisePrefs'].includes(k)||/^\d+$/.test(k))&&safe(v))
 if(d.version>=5){
  const pattern=x=>!x.pattern||(list(x.pattern)&&x.pattern.every(z=>record(z)&&+z.work>=1&&+z.pause>=0))
  const goodPlan=p=>plan(p)&&pattern(p)&&typeof p.title==='string'&&typeof p.id==='string'
  if(!list(d.cycles)||!d.cycles.length||!list(d.mesos)||!d.mesos.length||!list(d.presets)||!d.presets.every(pattern)||!list(d.templates)||!d.templates.every(goodPlan))return false
  if(!d.cycles.every(c=>record(c)&&(d.version>=8&&c.meso===null||d.mesos.some(m=>record(m)&&m.id===c.meso))&&list(c.plans)&&c.plans.length&&c.plans.every(goodPlan)))return false
  if(d.version>=8&&(!list(d.standalone)||!d.standalone.every(goodPlan)))return false
  const origin=s=>d.cycles.some(c=>c.id===s.cid&&c.plans.some(p=>p.id===s.pid))||d.version>=8&&s.cid===null&&d.standalone.some(p=>p.id===s.pid)
  if(!d.sessions.every(s=>s.done||(s.items[s.focus]&&pattern(s)&&origin(s))))return false
 }
 if(d.version>=6){
  const validGroups=p=>list(p.groups)&&p.groups.length>0&&p.groups.every(g=>record(g)&&typeof g.title==='string'&&Number.isInteger(+g.pause)&&+g.pause>=0&&+g.pause<=240)&&p.items.every((x,i)=>Number.isInteger(x.group)&&p.groups[x.group]&&(!i||x.group>=p.items[i-1].group))
  if(!d.cycles.every(c=>c.plans.every(validGroups))||!d.templates.every(validGroups)||d.version>=8&&!d.standalone.every(validGroups)||!list(d.savedGroups)||!d.savedGroups.every(g=>plan(g)&&typeof g.title==='string'&&Number.isInteger(g.pause)&&g.pause>=0&&g.pause<=240)||!d.sessions.every(s=>s.done||validGroups(s)&&s.timer.pos<s.groups.length*2-1))return false
 }
 if(d.version>=5){
  const unique=xs=>xs.every(x=>typeof x==='string'&&x.length>0)&&new Set(xs).size===xs.length
  const plans=[...d.cycles.flatMap(c=>c.plans),...(d.version>=8?d.standalone:[])]
  if(!unique(plans.map(p=>p.id))||!unique(d.mesos.map(m=>m.id))||!unique(d.cycles.map(c=>c.id)))return false
  if(d.version>=7){
   if(!plans.every(p=>typeof p.lineage==='string'&&p.lineage.length>0&&unique(p.items.map(x=>x.slotId))&&p.items.every(x=>typeof x.exerciseId==='string'&&Number.isInteger(x.revision)&&x.revision>0)))return false
   if(!unique(d.sessions.map(s=>s.sessionId).filter(Boolean)))return false
   for(const s of d.sessions){
    if(s.pid&&!(d.cycles.some(c=>c.id===s.cid&&c.plans.some(p=>p.id===s.pid))||d.version>=8&&s.cid===null&&d.standalone.some(p=>p.id===s.pid))&&!(s.done&&s.archivedSource&&!s.sessionId))return false
    if(s.sessionId&&(typeof s.sessionId!=='string'||!s.pid||!s.prescription||!s.items.every(x=>x.planIndex===-1||s.prescription[x.planIndex])))return false
    if(s.adaptation&&(!list(s.adaptation)||!s.adaptation.every(good)||!s.items.every(x=>x.planIndex===-1||s.adaptation[x.adaptIndex])))return false
    for(const groups of [s.originalGroups,s.adaptedGroups])if(groups!=null&&(!list(groups)||!groups.every(g=>record(g)&&typeof g.title==='string'&&Number.isInteger(+g.pause)&&+g.pause>=0)))return false
    if(!s.done&&(!Number.isInteger(s.focus)||s.focus<0||!s.items[s.focus]))return false
    for(const [j,r] of s.results.entries()){
     if(!r.q)continue
     if(!record(r.q)||!Number.isInteger(r.q.i)||r.q.i<0||!Number.isFinite(r.q.sec)||r.q.sec<0)return false
     if(r.q.enabled&&isLong(s.items[j])&&r.q.i>noteRoute(s.items[j],r).length)return false
    }
    if(s.corrections&&(!list(s.corrections)||!s.corrections.every(x=>record(x)&&s.items[x.index]&&typeof x.at==='string'&&record(x.previousResult)&&list(x.previousResult.sets)&&(!x.previousResult.noteRoute||validRoute(x.previousResult.noteRoute)))))return false
   }
  }
  if(d.version>=9){
   // Strict control fields in current-format copies; optional legacy values are
   // not converted into fabricated execution data. Negative left may be overtime.
   const bool=(o,k)=>o[k]==null||typeof o[k]==='boolean'
   if(!unique(d.custom.map(b=>b.exerciseId)))return false
   for(const s of d.sessions){
    if(!['done','partial'].every(k=>bool(s,k)))return false
    if(s.timer!=null&&(!record(s.timer)||s.timer.at!=null&&(!Number.isFinite(s.timer.at)||s.timer.at<0)))return false
    for(const r of s.results){
     if(!bool(r,'done')||r.q!=null&&(!record(r.q)||!['enabled','auto','autoRest','openClock'].every(k=>bool(r.q,k))))return false
    }
   }
   if(d.fatigueLimit!=null&&(!Number.isInteger(d.fatigueLimit)||d.fatigueLimit<0||d.fatigueLimit>10))return false
   const sec=x=>Number.isFinite(x)&&x>=0
   for(const s of d.sessions){
    if(s.clockStats&&(!record(s.clockStats)||!sec(s.clockStats.blockRest)||!sec(s.clockStats.countdown)))return false
    for(const [j,r] of s.results.entries()){
     if(['timedOther','timedPlay','timedRest','elapsed'].some(k=>r[k]!=null&&!sec(r[k])))return false
     if(r.q&&((r.q.enabled&&!isLong(s.items[j])&&(!Number.isInteger(+r.q.on)||+r.q.on<1||!Number.isInteger(+r.q.off)||+r.q.off<0||!Number.isInteger(+r.q.count)||+r.q.count<1||r.q.i>+r.q.count))||(r.q.countdownLeft!=null&&(!Number.isInteger(r.q.countdownLeft)||r.q.countdownLeft<0||r.q.countdownLeft>30))||(r.q.restExtra!=null&&!sec(r.q.restExtra))))return false
     if(r.roundAttempts&&(!list(r.roundAttempts)||!unique(r.roundAttempts.map(x=>x.id))||!r.roundAttempts.every(x=>record(x)&&Number.isInteger(x.round)&&x.round>=1&&['on','off','plannedOn','plannedOff'].every(k=>sec(x[k]))&&['unrated','valid','discarded'].includes(x.mark)&&typeof x.complete==='boolean')))return false
    }
   }
  }
  if(d.version>=8){
   const states=['scheduled','cancelled','missed']
   const appointment=o=>record(o)&&validDay(o.date)&&validTime(o.time)&&states.includes(o.state)
   if(!list(d.agenda)||!unique(d.agenda.map(o=>o.id))||!unique(d.agenda.map(o=>o.pid))||!d.agenda.every(o=>appointment(o)&&plans.some(p=>p.id===o.pid)&&list(o.changes)&&o.changes.every(h=>appointment(h)&&typeof h.at==='string'&&['reprogramada','reactivada','cancelada','no realizada'].includes(h.action))))return false
   if(!unique(d.sessions.filter(s=>s.oid!=null).map(s=>s.oid)))return false
   for(const s of d.sessions)if(s.oid!=null){
    const o=d.agenda.find(o=>o.id===s.oid)
    if(!o||o.pid!==s.pid||o.state!=='scheduled'||s.scheduledDate!==o.date||s.scheduledTime!==o.time||!validDay(s.date))return false
   }
   if(!d.agenda.every(o=>d.sessions.every(s=>s.pid!==o.pid||s.oid===o.id)))return false
   if(!list(d.dayLabels)||!unique(d.dayLabels.map(x=>x.date))||!d.dayLabels.every(x=>record(x)&&validDay(x.date)&&(x.label===''||loadLabels.includes(x.label))&&(x.target===''||Number.isInteger(x.target)&&x.target>=0&&x.target<=1440)))return false
   const duration=x=>x.durationWeeks==null||Number.isInteger(x.durationWeeks)&&x.durationWeeks>=1&&x.durationWeeks<=104
   if(!list(d.macros)||!unique(d.macros.map(x=>x.id))||!d.macros.every(x=>record(x)&&typeof x.title==='string'&&duration(x))||!d.mesos.every(m=>duration(m)&&(m.macroId==null||d.macros.some(x=>x.id===m.macroId)))||!d.cycles.every(duration))return false
  }
 }
 return (d.version==null||[1,2,3,4,5,6,7,8,9].includes(d.version))&&safe({...d,weeklyPlans:null})
}
