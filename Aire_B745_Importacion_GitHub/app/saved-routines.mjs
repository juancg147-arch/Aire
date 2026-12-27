import {today} from './model.js'
import {copyPlan,planEntries,occurrenceFor,occurrenceStatus,planSessions,validDay} from './agenda.mjs'
import {ready,total} from './blocks.mjs'
import {attachSlots} from './identity.mjs'
import {normalize} from './catalogue.mjs'
import {currentDiary} from './persistence.mjs'
import {minimumMinutes} from './week.mjs'
import {checkExercise} from './routine-draft.mjs'
import {freshId} from './notes.mjs'

const check=(ok,message)=>{if(!ok)throw Error(message)}
const stable=a=>JSON.stringify(a,(_,v)=>v && typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v)
const equal=(a,b)=>stable(a)===stable(b)
const content=({items,groups})=>({groups,items:items.map(({slotId,revision,...b})=>b)})
const stale='La rutina o la programación ha cambiado. Vuelve a abrir la rutina para revisar los datos.'
const unique=(d,id)=>id&&d.templates.filter(t=>t.id===id).length===1
export function linked(d,source,now=today()){
 const targets=[],protectedPlans=[]
 if(unique(d,source.id)){
  for(const {p,c} of planEntries(d)){
   if(p.routineId!==source.id)continue
   const o=occurrenceFor(d,p.id)
   if(!o||!validDay(o.date)||o.date<=now||occurrenceStatus(d,o,now)!=='scheduled'||planSessions(d,p.id).length)continue
   const row={p,o,cycle:c?.id??null}
   if(equal(content(p),content(source)))targets.push(row)
   else protectedPlans.push(row)
  }
 }
 targets.sort((a,b)=>(a.o.date+a.o.time).localeCompare(b.o.date+b.o.time))
 protectedPlans.sort((a,b)=>(a.o.date+a.o.time).localeCompare(b.o.date+b.o.time))
 return {targets,protectedPlans}
}
function copyTitle(d,t){
 for(let i=1;;i++){
  const suffix=' · copia'+(i===1?'':' '+i)
  const title=t.slice(0,100-suffix.length).trimEnd()+suffix
  if(!d.templates.some(x=>normalize(x.title)===normalize(title)))return title
 }
}
export function openRoutine(d,p,duplicate=false,now=today()){
 const index=d.templates.indexOf(p)
 check(index>=0&&validDay(now),stale)
 check(duplicate||!p.id||unique(d,p.id),'Hay varias rutinas con el mismo identificador. Crea una copia independiente.')
 const scope=duplicate?{targets:[],protectedPlans:[]}:linked(d,p,now)
 const initial=attachSlots(structuredClone(p))
 if(duplicate)initial.title=copyTitle(d,p.title)
 return structuredClone({source:p,index,initial,duplicate,...scope})
}
export function reviewSaved(d,model,draft){
 const {source,index,duplicate,initial}=model
 check(equal(d.templates[index],source)&&(duplicate||!source.id||unique(d,source.id)),stale)
 const title=draft.title.trim()
 check(title&&title.length<=100,'Escribe un nombre de hasta 100 caracteres.')
 check(!d.templates.some((t,i)=>(duplicate||i!==index)&&normalize(t.title)===normalize(title)),'Ya tienes una rutina con ese nombre. Elige otro.')
 check(ready(draft),'Incluye un ejercicio en cada tanda.')
 check(draft.groups.every(g=>Number.isInteger(+g.pause)&&g.pause!==''&&+g.pause>=0&&+g.pause<=240),'Indica pausas de 0 a 240 minutos.')
 const plan={...structuredClone(source),title,groups:structuredClone(draft.groups),items:structuredClone(draft.items)}
 const ids=new Set()
 for(const [i,b] of plan.items.entries()){
  check(b.slotId&&!ids.has(b.slotId),'Revisa las entradas de la rutina.')
  ids.add(b.slotId)
  const before=initial.items.find(x=>x.slotId===b.slotId)
  if(equal(b,before))continue
  check(Number.isInteger(+b.min)&&+b.min>0&&+b.min<=120,'Ejercicio '+(i+1)+' · Indica entre 1 y 120 minutos.')
  checkExercise(b,i,minimumMinutes(b))
  b.revision=before?before.revision+1:1
 }
 const changed=!equal(content(plan),content(source))
 check(duplicate||changed||title!==source.title,'Modifica el nombre, las tandas o los ejercicios para guardar.')
 return {plan,changed,minutes:total(plan),previous:total(source)}
}
// Keep the independent plan identity, local title, cycle, appointment and unaffected slot IDs.
function applyToPlan(p,source,review){
 const next={...p}
 if(p.title===source.title)next.title=review.plan.title
 if(!review.changed)return next
 next.groups=structuredClone(review.plan.groups)
 next.items=review.plan.items.map(b=>{
  const index=source.items.findIndex(x=>x.slotId===b.slotId)
  const old=p.items[index]
  if(!old)return {...structuredClone(b),slotId:freshId(),revision:1}
  return {...structuredClone(b),slotId:old.slotId,revision:old.revision+Number(!equal(source.items[index],b))}
 })
 return next
}
export function saveManagedRoutine(d,model,draft,ids=[],{approved=false,now=today()}={}){
 check(approved===true&&validDay(now),'Confirma los cambios antes de guardar.')
 const review=reviewSaved(d,model,draft)
 const {source,index,duplicate}=model
 check(Array.isArray(ids)&&new Set(ids).size===ids.length&&(!duplicate||!ids.length),'Selección de sesiones no válida.')
 const template=duplicate?copyPlan(review.plan):review.plan
 if(!template.id)template.id=freshId()
 const templates=d.templates.slice()
 if(duplicate)templates.push(template)
 else templates[index]=template
 const changes=new Map()
 if(ids.length){
  const fresh=linked(d,source,now)
  for(const id of ids){
   const selected=model.targets.find(x=>x.p.id===id),live=fresh.targets.find(x=>x.p.id===id)
   check(selected&&live&&equal(live,selected),stale)
   changes.set(live.p,applyToPlan(live.p,source,review))
  }
 }
 const replace=p=>changes.get(p)||p
 const candidate={...d,templates,standalone:d.standalone.map(replace),cycles:d.cycles.map(c=>({...c,plans:c.plans.map(replace)}))}
 check(currentDiary(candidate),'No se pudo validar el diario. Revisa los parámetros y el espacio disponible.')
 d.templates=templates
 for(const [p,next] of changes)Object.assign(p,next)
 return template
}

export {equal as sameRoutineValue,content as routineContent}
