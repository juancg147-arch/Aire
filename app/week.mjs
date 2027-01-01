import {isMain} from './main-reference.mjs'
import {offInstrument} from './practice-mode.mjs'
import {personalOption,rhythmContext} from './personal-rhythm.mjs'
import {chunkLayout,rhythmOptions} from './week-rhythm.mjs'
import {weekBasis,checkBasis} from './week-basis.mjs'
import {techniqueDays,spacingMasks} from './week-spacing.mjs'
import {applyTechnical} from './week-technical.mjs'
// Weekly targets are exercise minutes, including internal rests. Daily budgets
// also include inter-group breaks. Only measured time counts as actual work.
import {categories,today,item} from './model.js'
import {addDays,weekDays,createAgendaProjection,addScheduledPlan,validDay} from './agenda.mjs'
import {exerciseId,isLong} from './identity.mjs'
import {noteRoute} from './notes.mjs'
import {catalogueEntries,cleanCatalogueExercise,methodId} from './catalogue.mjs'
import {sessionTimes,resultTimes} from './clock.mjs'
import {setup,metric} from './engine.mjs'
import {total} from './blocks.mjs'
import {adviceFor} from './week-advice.mjs'
import {validWeek} from './week-config.mjs'
import {currentDiary} from './persistence.mjs'

const zeros=()=>categories.map(()=>0)
const sum=xs=>xs.reduce((a,b)=>a+b,0)
const check=(v,m)=>{if(!v)throw Error(m)}
export const names=categories.map((x,c)=>c===6?'Articulación':c===7?'Arban · escalas y otros':x)
export function weekOptions(d){
 const entries=catalogueEntries(d)
 return categories.map((_,c)=>{
  const choices=entries.filter(e=>e.b.c===c)
  const defaultId=exerciseId(item(c,0))
  const score=e=>isMain(e)?-1:e.pref.favorite?0:e.b.own?1:e.id===defaultId?2:3
  return choices.sort((a,b)=>score(a)-score(b))
 })
}
export function weekSettings(d,day,choices=weekOptions(d),copyPrevious=false){
 const dates=weekDays(day),start=dates[0],stored=d.weeklyPlans?.find(w=>w.start===(copyPrevious?addDays(start,-7):start))
 if(stored)return {...structuredClone(stored),start}
 const advice=adviceFor(d,start,today(),choices)
 const agenda=createAgendaProjection(d)
 return {start,budgets:dates.map(date=>{
  const label=agenda.label(date)
  if(label?.label==='Descanso')return 0
  if(label&&label.target!=='')return label.target
  return label?.label||agenda.events(date).length?0:30
 }),times:dates.map(()=>''),targets:[20,30,0,15,30,15,25,15,0,0],exercises:advice.options.map(x=>x.best?.id||''),priorities:categories.map(()=>false),block:25,pause:5,cycle:''}
}
// Minutos que Juan quitó a propósito al preparar una sesión programada, por técnica. Lo que hizo de más o de menos no es parte del acuerdo.
export function agreedCut(s){
 const cut=zeros()
 if(!s.oid||!s.prescription?.length||!s.adaptation)return cut
 const by=xs=>xs.reduce((m,b)=>{if(!offInstrument(b))m[b.c]+=+b.min;return m},zeros())
 const actual=zeros();s.items.forEach((b,j)=>{if(!offInstrument(b))actual[b.c]+=resultTimes(s.results[j]).total/60})
 const before=by(s.prescription),after=by(s.adaptation)
 return cut.map((_,c)=>Math.max(0,before[c]-Math.max(after[c],actual[c])))
}
export function weekEvidence(d,day,now=today(),agenda=createAgendaProjection(d)){
 // `agreed`: lo que esta semana no se vuelve a pedir. `dropped`: la parte de sesiones canceladas o no realizadas.
 const done=zeros(),planned=zeros(),agreed=zeros(),dropped=zeros()
 const days=weekDays(day).map(date=>{
  const label=agenda.label(date),events=agenda.events(date)
  let used=0,actual=0,playing=0,off=0,rest=0,unknown=0,open=false,missing=0,existing=0,hasSession=false
  const windows=[]
  for(const x of agenda.entries(date,now)){
   if(x.session){
    const s=x.session
    if(s.date!==date)continue
    hasSession=true
    if(!s.done)open=true
    const t=sessionTimes(s)
    actual+=t.total;playing+=t.play;off+=t.off;rest+=t.rest;unknown+=t.unknown
    for(const [j,b] of s.items.entries()){
     if(offInstrument(b))continue
     const r=s.results[j],time=resultTimes(r)
     if(time.measured)done[b.c]+=time.total
     else if(r.done)missing++
    }
    if(s.done)for(const [c,n] of agreedCut(s).entries())agreed[c]+=n
   }else if(x.state==='scheduled'){
    const n=total(x.p)
    used+=n;existing++
    for(const b of x.p.items)if(!offInstrument(b))planned[b.c]+=Number(b.min)
    if(x.time)windows.push([toMinute(x.time),toMinute(x.time)+n])
   }else if(['missed','cancelled'].includes(x.state))for(const b of x.p.items)if(!offInstrument(b)){agreed[b.c]+=Number(b.min);dropped[b.c]+=Number(b.min)}
  }
  return {date,label,events,used,actual,playing,off,rest,unknown,missing,existing,hasSession,open,windows,locked:date<now?'Día pasado':label?.label==='Descanso'?'Descanso':open?'En curso':''}
 })
 return {days,done,planned,agreed,dropped}
}
const toMinute=t=>Number(t.slice(0,2))*60+Number(t.slice(3))
export function minimumMinutes(b){
 const q=setup(b)
 if(!q.enabled)return 1
 const seconds=isLong(b)?sum(noteRoute(b).map(n=>n.on+n.off)):(q.on+q.off)*q.count
 return Math.max(1,Math.ceil(seconds/60))
}
export function compose(chunks,exercises,config){
 const items=[],groups=[];let left=0
 for(const [index,n] of chunks.entries()){
  if(!n)continue
  if(n>left){groups.push({title:'',pause:config.pause});left=config.block}
  items.push({...cleanCatalogueExercise(exercises[index]),min:n,group:groups.length-1})
  left-=n
 }
 if(!items.length)return null
 const focus=items.filter(x=>x.c!==0).sort((a,b)=>b.min-a.min).slice(0,2).map(b=>names[b.c])
 return {title:focus.join(' y ')||names[0],items,groups}
}
// Orden habitual de Juan (F2.1): notas largas, bending, Cichowicz/Friedrich corto, pedales, flexibilidad, Clarke y el resto.
// Clarke y el Friedrich corto se reconocen por la identidad del método, estén en la técnica que estén; lo demás, por su
// técnica. Otro material de Cichowicz sigue en la suya. El resto conserva su orden relativo.
const byMethod={fr:3,cl:6},byTechnique={0:0,1:1,2:2,3:3,9:4,4:5}
const place=(b,c)=>(b&&byMethod[methodId(b)])??byTechnique[c]??7
export const habitualOrder=exercises=>exercises.map((b,c)=>({c,at:place(b,c)})).sort((a,b)=>a.at-b.at||a.c-b.c).map(x=>x.c)
// Solo cambia el orden. Si ese orden pidiera otro número de tandas, y con ello otras pausas
// y otro total, el día conserva el reparto calculado.
export function composeWeek(chunks,exercises,config){
 const plan=compose(chunks,exercises,config)
 if(!plan)return null
 const order=habitualOrder(exercises),ordered=compose(order.map(c=>chunks[c]),order.map(c=>exercises[c]),config)
 return ordered.groups.length===plan.groups.length?{...ordered,title:plan.title}:plan
}
function localMinute(){
 const t=new Date()
 return t.getHours()*60+t.getMinutes()
}
export function capacity(day,config,i,now,minute=now===today()?localMinute():0){
 const budget=config.budgets[i],time=config.times[i]
 const left=Math.max(0,Math.floor(budget-day.used-day.actual/60))
 if(day.locked||!left)return 0
 if(!time)return left
 if(day.date===now&&toMinute(time)<minute)return 0
 let limit=1440-toMinute(time)
 for(const [start,end] of day.windows){
  if(toMinute(time)>=start&&toMinute(time)<end)return 0
  if(start>=toMinute(time))limit=Math.min(limit,start-toMinute(time))
 }
 return Math.min(left,limit)
}
// Weekly tempos belong to this prescription, not to the library exercise.
export function weekExercise(config,choices,c){
 const source=choices[c].find(e=>e.id===config.exercises[c])?.b
 if(!source)return null
 const b=applyTechnical(source,config.settings?.[c])
 const bpm=config.tempi?.[c]
 if(bpm==null)return b
 check(!isLong(b)&&metric(b),'El tempo semanal no corresponde a '+names[c]+'. Revisa el ejercicio.')
 return {...b,bpm:String(bpm)}
}
export function proposeWeek(d,config,{now=today(),minute=now===today()?localMinute():0,choices=weekOptions(d),spacing=[]}={}){
 check(validWeek(config)&&validDay(now),'Revisa las fechas, minutos y pausas.')
 check(!config.cycle||d.cycles.some(c=>c.id===config.cycle),'El microciclo ya no está disponible.')
 const {days,done,planned,agreed,dropped}=weekEvidence(d,config.start,now)
 const advice=adviceFor(d,config.start,now,choices)
 const exercises=choices.map((_,c)=>weekExercise(config,choices,c))
 const goals=config.targets.map((target,c)=>{
  // Lo acortado a propósito no se vuelve a pedir esta semana. El objetivo guardado no cambia.
  const remaining=Math.max(0,Math.floor(target-planned[c]-done[c]/60-agreed[c]+1e-8))
  const minimum=exercises[c]?minimumMinutes(exercises[c]):Infinity
  const priority=!!config.priorities?.[c]
  const prior=advice.rows[c],reason=advice.options[c].byId.get(config.exercises[c])||null
  return {c,target,priority,prior,reason,actual:done[c],planned:planned[c],agreed:agreed[c],dropped:dropped[c],remaining,minimum,added:0,missing:!exercises[c]}
 })
 const slots=days.map((day,i)=>({...day,time:config.times[i],available:capacity(day,config,i,now,minute),chunks:zeros(),count:0,work:0,minutes:0,plan:null}))
 check(Array.isArray(spacing)&&spacing.every(c=>Number.isInteger(c)&&c>=0&&c<goals.length),'Revisa las técnicas seleccionadas.')
 const days79=techniqueDays(d,config.start,now,goals.length)
 const masks=spacingMasks(days79,slots,goals,config.block,spacing)
 // Place one uninterrupted task per technique/day. Merge quanta within the
 // same slot. A complete timed series is never shortened to fit a gap.
 const maxIterations=sum(config.targets)
 for(let turn=0;turn<maxIterations;turn++){
  let best=null
  for(const g of goals){
   const c=g.c,need=g.remaining-g.added
   if(need<=0||g.missing||g.minimum>config.block)continue
   for(const [i,s] of slots.entries()){
    if(s.available<=s.minutes||masks.has(c)&&!(masks.get(c)&(1<<i)))continue
    const current=s.chunks[c],min=current?1:g.minimum
    const limit=Math.min(need,config.block-current,s.available-s.minutes)
    if(limit<min)continue
    const prior=(i&&slots[i-1].chunks[c]?1:0)+(i<6&&slots[i+1].chunks[c]?1:0)
    // Compare the uncovered fraction of the full goal, including existing work.
    // Explicit priorities outweigh the smaller previous-week adjustment.
    const score=need/g.target*100 + (g.priority?32:0) + g.prior.gap*10 - s.minutes/s.available*24 - (current?18:0) - prior*4 + (c===0&&!current?3:0)
    if(best&&score<=best.score)continue
    const chunks=[...s.chunks]
    for(let n=Math.min(limit,Math.max(5,min));n>=min;n--){
     chunks[c]=current+n
     const {minutes,work}=chunkLayout(chunks,config)
     if(minutes<=s.available){best={s,g,chunks,n,score,work,minutes};break}
    }
   }
  }
  if(!best)break
  const {s,g,chunks,n,work,minutes}=best
  s.chunks=chunks;s.work=work;s.minutes=minutes;g.added+=n
 }
 for(const s of slots){s.plan=composeWeek(s.chunks,exercises,config);s.count=s.plan?.items.length||0}
 return {personal:rhythmContext(d,config,now,choices,exercises),basis:weekBasis(d,now),config:structuredClone(config),goals,slots,days79,spacing:[...spacing],fatigue:advice.fatigue,
  previousClosed:advice.previousClosed,stored:d.weeklyPlans?.find(w=>w.start===config.start)?structuredClone(d.weeklyPlans.find(w=>w.start===config.start)):null}
}
// Preview only. Confirmation repeats the swap from the freshly rebuilt week.
export function exchangeWeek(preview,dates,id){
 const offer=id==='personal'?personalOption(preview,dates):rhythmOptions(preview,dates).find(x=>x.id===id)
 check(offer,'Este intercambio ya no está disponible. Revisa las fechas seleccionadas.')
 const exercises=[]
 for(const s of preview.slots)for(const item of s.plan?.items||[])exercises[item.c]=item
 const slots=preview.slots.slice()
 if(id==='personal'){
  for(const {i,chunks,after} of offer.days){
   const s=slots[i],plan=composeWeek(chunks,exercises,preview.config)
   check(plan&&total(plan)===after&&after<=s.available&&plan.groups.length===s.plan.groups.length,'Revisa el tiempo de las tandas.')
   slots[i]={...s,chunks:chunks.slice(),plan,count:plan.items.length,work:sum(chunks),minutes:after}
  }
 }else for(const move of offer.moves){
  const s=slots[move.from],chunks=s.chunks.slice()
  const incoming=offer.moves.find(m=>m.to===move.from)
  chunks[move.c]=0;chunks[incoming.c]=offer.minutes
  const plan=composeWeek(chunks,exercises,preview.config)
  check(plan&&total(plan)===s.minutes&&plan.groups.length===s.plan.groups.length,'Revisa el tiempo de las tandas.')
  slots[move.from]={...s,chunks,plan}
 }
 return {...preview,slots,exchange:{...offer,dates:[...dates].sort()}}
}
// Lo que falta del objetivo, igual en el reparto y en el resumen: descuenta lo acortado a propósito.
export const goalLeft=g=>Math.max(0,g.target-g.actual/60-g.planned-g.agreed-g.added)
export function selectedWeek(proposal,dates){
 const slots=proposal.slots.filter(s=>s.plan&&dates.includes(s.date))
 const goals=proposal.goals.map(g=>{
  const added=sum(slots.map(s=>s.chunks[g.c]))
  return {...g,added,left:goalLeft({...g,added})}
 })
 return {slots,goals,work:sum(slots.map(s=>s.work)),minutes:sum(slots.map(s=>s.minutes)),left:sum(goals.map(g=>g.left))}
}
function saveSettings(d,config){
 check(validWeek(config),'Objetivos semanales no válidos.')
 const next=(d.weeklyPlans||[]).filter(w=>w.start!==config.start)
 next.push(structuredClone(config))
 return next.sort((a,b)=>a.start.localeCompare(b.start))
}
export function storeWeek(d,config){
 const weeklyPlans=saveSettings(d,config)
 check(currentDiary({...d,weeklyPlans}),'Comprueba el diario y el espacio disponible antes de guardar objetivos.')
 d.weeklyPlans=weeklyPlans
}
// Build changes on detached outer lists, retaining existing object identities
// (including legacy rows), then commit to the caller's single update path.
export function applyWeek(d,preview,dates,{approved=false,now=today(),minute}={}){
 check(approved===true,'Confirma las sesiones seleccionadas.')
 check(Array.isArray(dates)&&dates.length>0&&new Set(dates).size===dates.length,'Elige fechas distintas.')
 let next=proposeWeek(d,preview.config,{now,minute,spacing:preview.spacing})
 checkBasis(preview.basis,next.basis)
 if(preview.exchange)next=exchangeWeek(next,dates,preview.exchange.id)
 check(JSON.stringify(next)===JSON.stringify(preview),'La semana cambió. Vuelve a revisar la distribución.')
 const selected=selectedWeek(next,dates)
 check(selected.slots.length===dates.length,'Hay fechas no disponibles.')
 const draft={...d,standalone:[...d.standalone],cycles:d.cycles.map(c=>({...c,plans:[...c.plans]})),agenda:[...d.agenda],weeklyPlans:saveSettings(d,preview.config)}
 const added=[]
 for(const s of selected.slots){
  const {p}=addScheduledPlan(draft,s.plan,preview.config.cycle||null,s.plan.title,s.date,s.time)
  added.push({p,o:draft.agenda.at(-1),cycle:preview.config.cycle})
 }
 check(currentDiary(draft),'Comprueba el diario y el espacio disponible. No se añadió ninguna sesión.')
 d.weeklyPlans=draft.weeklyPlans
 for(const {p,o,cycle} of added){
  ;(cycle?d.cycles.find(c=>c.id===cycle).plans:d.standalone).push(p)
  d.agenda.push(o)
 }
 return {added:structuredClone(added),first:selected.slots[0].date}
}
export function undoWeek(d,receipt){
 check(receipt?.added?.length,'No hay una semana que deshacer.')
 const ids=new Set()
 for(const {p,o,cycle} of receipt.added){
  const list=cycle?d.cycles.find(c=>c.id===cycle)?.plans:d.standalone
  check(JSON.stringify(list?.find(x=>x.id===p.id))===JSON.stringify(p)&&JSON.stringify(d.agenda.find(x=>x.id===o.id))===JSON.stringify(o)&&!d.sessions.some(x=>x.pid===p.id),'Alguna sesión ha cambiado o ya se ha iniciado. Se conserva toda la semana.')
  ids.add(p.id)
 }
 const keep=p=>!ids.has(p.id)
 const draft={...d,standalone:d.standalone.filter(keep),cycles:d.cycles.map(c=>({...c,plans:c.plans.filter(keep)})),agenda:d.agenda.filter(o=>!ids.has(o.pid))}
 if(ids.has(draft.chosen))delete draft.chosen
 check(currentDiary(draft),'No se puede deshacer de forma segura. Se conserva la semana.')
 for(const xs of [d.standalone,...d.cycles.map(c=>c.plans)])for(let i=xs.length-1;i>=0;i--)if(ids.has(xs[i].id))xs.splice(i,1)
 for(let i=d.agenda.length-1;i>=0;i--)if(ids.has(d.agenda[i].pid))d.agenda.splice(i,1)
 if(ids.has(d.chosen))delete d.chosen
}
