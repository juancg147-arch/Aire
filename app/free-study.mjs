// Cola de un estudio libre antes de crear la sesión. No lee resultados, no elige ejercicios ni cambia el diario.
// `rests[i]` es el descanso entre el ejercicio i y el siguiente: null, o minutos si empieza otra tanda.
import {catalogueEntries,cleanCatalogueExercise,findExercises,methodsFor} from './catalogue.mjs'
import {finalExercise} from './agenda.mjs'
import {exerciseId} from './identity.mjs'
import {exKey} from './practice.mjs'
import {freshId} from './notes.mjs'

export const emptyQueue=()=>({rows:[],rests:[]})
const RECENT=20
// Lo que se añade es lo que mostraba la lista, sin la fila ni la tanda de la sesión de la que viene.
// «Parte 1» se conserva: distingue la condición con la que se compara el resultado.
function fresh(b){
 const x=cleanCatalogueExercise(b)
 // Un reciente cantado o sin instrumento se ofrece así en la lista, y así se añade.
 if(b.practice)x.practice=b.practice
 if(!Number.isInteger(+x.min)||+x.min<1||+x.min>120)x.min=5
 return x
}
export function freeCatalogue(d){
 const entries=catalogueEntries(d),byId=new Map(entries.map(e=>[e.id,e])),recent=new Map()
 for(let i=d.sessions.length-1;i>=0&&recent.size<RECENT;i--)for(const [j,row] of d.sessions[i].items.entries()){
  // Lo ajustado en Ciclos o en el recorrido de esa sesión está en su resultado.
  const b=finalExercise(row,d.sessions[i].results?.[j])
  const key='reciente:'+JSON.stringify([exKey(b),b.fragment||'',b.practice||'']),e=byId.get(exerciseId(b))
  // Cada parte, y la práctica sin instrumento, son opciones distintas.
  // Conserva los parámetros con los que se estudió, no los de la ficha.
  if(e&&!recent.has(key)&&recent.size<RECENT)recent.set(key,{...e,b,key})
 }
 return {all:entries.map(e=>({...e,key:'ficha:'+e.id})),recent:[...recent.values()],methods:methodsFor(d,entries).map(m=>({id:m.id,name:m.author+(m.title&&m.title!==m.author?' · '+m.title:'')}))}
}
/** @param {any} catalogue @param {Record<string,string>} filters */
export function freeResults(catalogue,{source='',...filters}={}){
 return findExercises(source==='recent'?catalogue.recent:catalogue.all,{...filters,favorite:source==='favorite'})
}
// Respeta el orden en que se marcaron.
export function pickedExercises(catalogue,keys){
 const map=new Map([...catalogue.all,...catalogue.recent].map(e=>[e.key,e.b]))
 return keys.filter(k=>map.has(k)).map(k=>fresh(map.get(k)))
}
export function addExercises(q,items){
 const rows=[...q.rows,...items.map(b=>({key:freshId(),b}))]
 return {rows,rests:rows.slice(1).map((_,i)=>q.rests[i]??null)}
}
export const replaceExercise=(q,i,b)=>({...q,rows:q.rows.map((r,j)=>j===i?{...r,b}:r)})
// Se intercambian los ejercicios; las tandas y sus descansos se quedan donde estaban.
export function moveExercise(q,from,to){
 if(from===to||!q.rows[from]||!q.rows[to])return q
 const rows=q.rows.slice();rows.splice(to,0,...rows.splice(from,1))
 return {...q,rows}
}
export function removeExercise(q,i){
 if(!q.rows[i])return q
 const rests=q.rests.slice(),before=i-1
 // Entre dos huecos se quita el que no separa tandas, para no perder un descanso elegido.
 if(rests.length)rests.splice(i===0?0:i>=rests.length||rests[before]===null?before:i,1)
 return {rows:q.rows.filter((_,j)=>j!==i),rests}
}
export const setRest=(q,i,rest)=>({...q,rests:q.rests.map((x,j)=>j===i?rest:x)})
const validRest=x=>x===null||Number.isInteger(x)&&x>=1&&x<=240
export function freeSummary(q){
 const work=q.rows.reduce((n,r)=>n+Number(r.b.min),0),rest=q.rests.reduce((n,x)=>n+(Number(x)||0),0)
 return {count:q.rows.length,work,rest,total:work+rest,valid:!!q.rows.length&&q.rests.every(validRest)}
}
export function freePlan(q,title='Estudio libre'){
 if(!freeSummary(q).valid)throw Error('Añade un ejercicio y revisa los descansos (de 1 a 240 minutos).')
 const groups=[{title:'',pause:0}],items=q.rows.map(({b},i)=>{
  const rest=i?q.rests[i-1]:null
  if(rest!==null){groups.at(-1).pause=rest;groups.push({title:'',pause:0})}
  return {...structuredClone(b),min:Number(b.min),group:groups.length-1}
 })
 return {title,items,groups}
}
