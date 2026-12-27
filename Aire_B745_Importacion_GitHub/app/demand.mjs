// Subjective judgments belong to a library identity. They never enter a prescription.
import {exerciseParameters} from './parameters.mjs'

export const dimensions=[['technicalDemand','Dificultad técnica'],['physicalDemand','Esfuerzo físico']]
export const grades=[['Sin valorar','Baja','Media','Alta'],['Sin valorar','Bajo','Medio','Alto']]
export const validGrade=n=>Number.isInteger(n)&&n>=0&&n<=3
export function gradeValues(e){
 return dimensions.map(([key])=>validGrade(e?.pref?.[key])?e.pref[key]:0)
}
export function demandText(e){
 const [a,b]=gradeValues(e)
 return [a&&'Dificultad '+grades[0][a].toLowerCase(),b&&'Esfuerzo '+grades[1][b].toLowerCase()].filter(Boolean).join(' · ')
}

// Only explicit links within the same technique. Names and method membership do not qualify.
export function relatives(entries,e){
 if(!e)return []
 const map=new Map(entries.filter(x=>x.b.c===e.b.c).map(x=>[x.id,x]))
 if(!map.has(e.id))return []
 const roots=new Map()
 function root(x){
  const path=new Set()
  while(x&&!roots.has(x.id)&&x.b.parentExerciseId&&!path.has(x.id)){
   path.add(x.id)
   x=map.get(x.b.parentExerciseId)
  }
  const id=!x||path.has(x.id)?null:roots.get(x.id)===undefined?x.id:roots.get(x.id)
  for(const key of path)roots.set(key,id)
  return id
 }
 const id=root(e)
 if(!id)return []
 const rank=x=>x.id===e.b.parentExerciseId?0:x.id===id?1:x.b.parentExerciseId===e.id?2:3
 return [...map.values()].filter(x=>x.id!==e.id&&root(x)===id).sort((a,b)=>rank(a)-rank(b))
}
export function compareDemand(a,b){
 return dimensions.map(([key,label],i)=>{
  const left=gradeValues(a)[i],right=gradeValues(b)[i]
  const change=!left||!right?null:Math.sign(right-left)
  return {key,label,left:grades[i][left],right:grades[i][right],change}
 })
}
function fields(b){
 const v=exerciseParameters(b)
 const rows=[['Duración',v.minutes? v.minutes+' min':'—']]
 if(v.route){
  rows.push(['Recorrido',v.route.routeText])
  for(const [i,n] of v.route.entries.entries()){
   rows.push(['Nota '+(i+1),n.note+' · '+n.on+' s · pausa '+n.off+' s · '+n.profile+' · '+n.tempo+' BPM de referencia'+(n.notatedBeats!=null?' · '+n.notatedBeats+' pulsos':'')])
  }
 }else rows.push(...v.details)
 return new Map(rows)
}
export function parameterChanges(a,b){
 const left=fields(a),right=fields(b)
 return [...new Set([...left.keys(),...right.keys()])].filter(k=>left.get(k)!==right.get(k))
  .map(label=>({label,left:left.get(label)??'—',right:right.get(label)??'—'}))
}
