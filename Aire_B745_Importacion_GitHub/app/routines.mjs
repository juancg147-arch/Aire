import {teacher} from './model.js'
import {minutes} from './practice.mjs'

// A single, read-only catalogue of reusable session sources. Copies are
// materialised by agenda.addPlan/addScheduledPlan, never by editing a template.
export function routineSources(d){
 const own=(d.templates||[]).map((p,i)=>({key:'template:'+(p.id||i),kind:'session',p}))
 const groups=(d.savedGroups||[]).map((g,i)=>({key:'group:'+(g.id||i),kind:'group',
  p:{title:g.title||'Tanda guardada',groups:[{title:g.title||'',pause:0}],items:g.items.map(b=>({...b,group:0}))}}))
 const reference=teacher().plans.map((p,i)=>({key:'reference:'+i,kind:'reference',ordinal:i+1,p}))
 return [...own,...groups,...reference]
}
export const routineKinds={session:'Mis rutinas',group:'Mis tandas',reference:'Rutinas de referencia'}
export function routineMatches(x,query){
 const normalize=s=>String(s??'').normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase()
 const source=normalize([x.p.title,routineKinds[x.kind],...x.p.items.flatMap(b=>[b.name,b.method])].join(' '))
 return normalize(query).trim().split(/\s+/).every(word=>source.includes(word))
}
export function routineSummary(p){
 return minutes(p)+' min de ejercicios · '+p.items.length+(p.items.length===1?' ejercicio':' ejercicios')
}
