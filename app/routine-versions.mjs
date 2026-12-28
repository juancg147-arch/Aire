import {today} from './model.js'
import {findPlan,validDay} from './agenda.mjs'
import {linked,sameRoutineValue as equal,routineContent} from './saved-routines.mjs'
import {exerciseId} from './identity.mjs'
import {freshId} from './notes.mjs'
import {ready,total} from './blocks.mjs'
import {currentDiary} from './persistence.mjs'
import {practiceLabel} from './practice-mode.mjs'
import {alsoText} from './capacities.mjs'
import {minimumMinutes} from './week.mjs'
import {checkExercise} from './routine-draft.mjs'

const stale='La sesión, la fecha o la rutina han cambiado. Cierra la comparación y vuelve a abrirla.'
const check=(ok,message=stale)=>{if(!ok)throw Error(message)}
const fields={
 practice:'Práctica',also:'También trabaja',aim:'Objetivo', min:'Duración',bpm:'Tempo',reg:'Registro',sub:'Subdivisión',articulation:'Articulación',
 dynamic:'Dinámica',attempt:'Repeticiones',play:'Ejecución',rest:'Descanso',noteRoute:'Recorrido de notas',
 priority:'Prioridad',cue:'Indicación',tempo:'Registrar tempo',countdownSeconds:'Cuenta atrás',
 autoRest:'Descanso automático',autoNext:'Avance automático',openClock:'Cronómetro ascendente'
}
const suffix={min:' min',bpm:' BPM',play:' s',rest:' s',countdownSeconds:' s'}
const value=(b,k)=>b[k]==null||b[k]===''?'Sin definir':typeof b[k]==='boolean'?(b[k]?'Sí':'No'):k==='also'?alsoText(b):k==='practice'?practiceLabel(b):k==='noteRoute'?b[k].length+' notas personalizadas':String(b[k])+(suffix[k]||'')
const exercise=b=>{const {revision,slotId,...data}=b;return data}
function positions(plan){
 const map=new Map()
 plan.items.forEach((b,i)=>{
  const id=exerciseId(b)
  map.set(id,map.has(id)?null:i)
 })
 return map
}
// A slot belongs to its plan. Only pair unique exercise IDs, even after reordering.
function describe(p,t){
 const local=positions(p),saved=positions(t),rows=[],pairs=[],notes=new Set()
 const add=text=>notes.add(text)
 if(p.items.length!==t.items.length)add('Ejercicios · '+p.items.length+' → '+t.items.length)
 if(p.groups.length!==t.groups.length)add('Tandas · '+p.groups.length+' → '+t.groups.length)
 if(!equal(p.groups,t.groups)){
  const pauses=x=>x.groups.slice(0,-1).reduce((sum,g)=>sum+Number(g.pause),0)
  if(pauses(p)!==pauses(t))add('Pausas entre tandas · '+pauses(p)+' → '+pauses(t)+' min')
  else add('Cambian los nombres o los ajustes de las tandas.')
 }
 for(const b of t.items)if(!local.has(exerciseId(b)))add('Solo en la rutina · '+b.name)
 for(const [i,b] of p.items.entries()){
  const id=exerciseId(b),j=saved.get(id)
  if(local.get(id)!==i||j==null){
   if(!saved.has(id))add('Solo en la sesión · '+b.name)
   else if(!t.items[i]||!equal(exercise(b),exercise(t.items[i])))add('Entradas repetidas · '+b.name)
   continue
  }
  const ref=t.items[j]
  pairs.push({i,j})
  if(i!==j)add('Cambia el orden de los ejercicios.')
  if(b.group!==ref.group)add(b.name+' · Tanda '+(b.group+1)+' → '+(ref.group+1))
  const rest=exercise(b),other=exercise(ref)
  const differences=[]
  for(const [key,label] of Object.entries(fields)){
   delete rest[key];delete other[key]
   if(equal(b[key],ref[key]))continue
   differences.push({key,label,token:i+'-'+key,from:value(b,key),to:value(ref,key)})
  }
  if(!equal(rest,other))add('Cambian los datos del ejercicio · '+b.name)
  if(differences.length)rows.push({i,j,differences})
 }
 return {rows,pairs,structure:notes.size>0,notes:[...notes]}
}
function live(d,pid,now,allowMatch=false){
 check(validDay(now))
 const p=findPlan(d,pid)?.p
 check(p?.routineId)
 const t=d.templates.find(x=>x.id===p.routineId)
 check(t)
 const {targets,protectedPlans}=linked(d,t,now)
 const entry=protectedPlans.find(x=>x.p.id===pid)||(allowMatch&&targets.find(x=>x.p.id===pid))
 check(entry)
 return {...entry,t}
}
export function compareRoutine(d,pid,now=today()){
 const record=structuredClone(live(d,pid,now))
 check(ready(record.t),'La rutina guardada necesita un ejercicio en cada tanda.')
 return {...record,...describe(record.p,record.t)}
}
export function previewRestore(model,keys){
 const {p,t}=model
 const {rows,pairs}=describe(p,t)
 const full=keys==='full'
 const changes=rows.flatMap(r=>r.differences.map(f=>({...f,i:r.i,j:r.j})))
 const allowed=new Set(changes.map(f=>f.token))
 check(full||Array.isArray(keys)&&keys.length&&keys.length===new Set(keys).size&&keys.every(k=>allowed.has(k)),'Selecciona al menos un ajuste válido.')
 const next=structuredClone(p)
 if(full){
  next.groups=structuredClone(t.groups)
  next.items=t.items.map((b,j)=>{
   const pair=pairs.find(x=>x.j===j)
   const old=pair?p.items[pair.i]:null
   if(!old)return {...structuredClone(b),slotId:freshId(),revision:1}
   return {...structuredClone(b),slotId:old.slotId,revision:old.revision+Number(!equal(exercise(old),exercise(b)))}
  })
 }else{
  const touched=new Set()
  for(const {i,j,key,token} of changes){
   if(!keys.includes(token))continue
   const ref=t.items[j],b=next.items[i]
   if(ref[key]===undefined)delete b[key]
   else b[key]=structuredClone(ref[key])
   touched.add(i)
  }
  for(const i of touched){
   const b=next.items[i]
   checkExercise(b,i,minimumMinutes(b))
   b.revision++
  }
 }
 check(ready(next),'La sesión necesita al menos un ejercicio por tanda.')
 check(!equal(routineContent(next),routineContent(p)),'La sesión ya coincide con la rutina.')
 return {next,before:total(p),after:total(next),matches:equal(routineContent(next),routineContent(t))}
}
function commit(d,p,next){
 const replace=x=>x===p?next:x
 const candidate={...d,standalone:d.standalone.map(replace),cycles:d.cycles.map(c=>({...c,plans:c.plans.map(replace)}))}
 check(currentDiary(candidate),'No se pudo validar el diario. Revisa los ajustes y el espacio disponible.')
 p.items=structuredClone(next.items)
 p.groups=structuredClone(next.groups)
}
export function restoreRoutine(d,model,keys,{approved=false,now=today()}={}){
 check(approved===true,'Revisa y confirma el cambio.')
 const {p,t,o,cycle}=live(d,model.p.id,now)
 check(equal({p,t,o,cycle},{p:model.p,t:model.t,o:model.o,cycle:model.cycle}))
 const {next,matches}=previewRestore({p,t},keys)
 const receipt=structuredClone({before:p,after:next,t,o,cycle,matches})
 commit(d,p,next)
 return receipt
}
export function undoRestore(d,receipt,now=today()){
 const {p,t,o,cycle}=live(d,receipt.after.id,now,true)
 check(equal({p,t,o,cycle},{p:receipt.after,t:receipt.t,o:receipt.o,cycle:receipt.cycle}))
 check(receipt.before.id===p.id&&receipt.before.routineId===p.routineId)
 commit(d,p,{...p,items:receipt.before.items,groups:receipt.before.groups})
}
