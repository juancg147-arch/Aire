// Vista previa para ajustar solo la sesión de hoy. Calcula y devuelve: no guarda, no aplica y no elige por Juan.
// El plan original y lo acordado los guarda `begin` al preparar la sesión, como siempre.
import {total,sum} from './blocks.mjs'
import {setup,priority,metric} from './engine.mjs'
import {isLong} from './identity.mjs'
import {minimumMinutes} from './week.mjs'
import {capacityName,alsoOf,allowed} from './capacities.mjs'
import {isMain} from './main-reference.mjs'
import {methodId} from './catalogue.mjs'

const check=(ok,message)=>{if(!ok)throw Error(message)}
const clone=structuredClone
const whole=(v,lo,hi)=>v!==''&&v!==null&&Number.isInteger(+v)&&+v>=lo&&+v<=hi
export const keyOf=(b,i)=>b.slotId||String(i)
export const budget=p=>{const work=sum(p.items),all=total(p);return {work,pauses:all-work,total:all}}
const main=b=>isMain({method:methodId(b),b})
const occasions=xs=>new Set(xs.flatMap(b=>alsoOf(b).filter(k=>allowed(b,k))))

// Lo que se puede cambiar hoy además de los minutos. Las notas largas llevan su propio recorrido y no entran aquí.
// El tempo llega a 1000, como en Planificación y Rutinas para los ejercicios ordinarios.
export const limits={bpm:[1,1000],play:[1,999],attempt:[1,999],rest:[0,999]}
export function parameters(b){
 if(isLong(b))return {}
 const q=setup(b)
 return {...(metric(b)&&+b.bpm>0?{bpm:+b.bpm}:{}),...(q.enabled?{play:q.on,attempt:q.count,rest:q.off}:{})}
}
// Orientación aprobada por Juan (AIRE-068): contexto para leer un cambio, por separado en técnica y en esfuerzo físico.
// No es una medida, no se suma ni se compensa, y nada la usa para calcular o proponer.
const reading={bpm:{1:['más','no se sabe'],'-1':['menos','no se sabe']},play:{1:['no se sabe','más'],'-1':['no se sabe','menos']},attempt:{1:['igual','más'],'-1':['igual','menos']},rest:{1:['igual','menos'],'-1':['igual','más']}}
export function orientation(before,after){
 const a=parameters(before),b=parameters(after),beats=(s,bpm)=>Math.round(s*bpm/6)/10
 return Object.keys(limits).filter(k=>k in a&&k in b&&a[k]!==b[k]).map(k=>{
  const [technical,physical]=reading[k][Math.sign(b[k]-a[k])]
  return {axis:k,from:a[k],to:b[k],technical,physical,beats:k==='bpm'&&'play' in a?[beats(a.play,a.bpm),beats(b.play,b.bpm)]:null}
 })
}

// `edits`: {[keyOf]: {omit:true} | {min, bpm, play, attempt, rest}}. `available`: minutos de principio a fin, con las pausas entre tandas; sin dato no se supone ninguno.
export function preview(plan,edits={},available=null){
 check(plan?.items?.length&&plan.groups?.length,'La sesión no tiene ejercicios.')
 check(available===null||whole(available,1,1440),'Revisa el tiempo disponible.')
 check(Object.keys(edits).every(k=>plan.items.some((b,i)=>keyOf(b,i)===k)),'La sesión ha cambiado. Vuelve a ajustarla.')
 const kept=[],items=plan.items.map((b,i)=>{
  const key=keyOf(b,i),{omit,min=b.min}=edits[key]||{},base={key,name:b.name,from:+b.min,changes:[]}
  if(omit)return {...base,to:0,cut:null}
  check(whole(min,1,120),'Indica entre 1 y 120 minutos en cada ejercicio.')
  const own=parameters(b),set=Object.fromEntries(Object.keys(own).filter(k=>edits[key]&&k in edits[key]).map(k=>[k,edits[key][k]]))
  check(Object.entries(set).every(([k,v])=>whole(v,...limits[k])),'Revisa el tempo o la serie: usa números enteros.')
  // Una serie se escribe entera: el descanso sin indicar dependía de la duración y no debe cambiar solo.
  const moved=Object.keys(set).filter(k=>+set[k]!==own[k]),clocked=moved.some(k=>k!=='bpm')?{play:own.play,attempt:own.attempt,rest:own.rest}:{}
  const values=Object.fromEntries(Object.entries({...clocked,...Object.fromEntries(moved.map(k=>[k,set[k]]))}).map(([k,v])=>[k,String(+v)]))
  const next={...clone(b),...values,min:+min,index:i},needs=minimumMinutes(next);kept.push(next)
  // Solo una serie con reloj dice cuánto dura entera.
  return {...base,to:+min,changes:orientation(b,next),cut:setup(next).enabled&&+min<needs?needs:null}
 })
 // Una tanda vacía desaparece con su pausa. Las demás pausas no se tocan.
 const groups=[...new Set(kept.map(b=>b.group))],changed=items.some(x=>x.to!==x.from||x.changes.length)
 const draft=kept.length?{...clone(plan),groups:groups.map(i=>clone(plan.groups[i])),items:kept.map(b=>({...b,group:groups.indexOf(b.group)}))}:null
 if(draft&&changed)draft.mode='Ajustada'
 const before=budget(plan),after=draft?budget(draft):{work:0,pauses:0,total:0},left=occasions(kept)
 return {before,after,changed,free:available===null?null:+available-after.total,items,
  // «También trabaja» son ocasiones: se dice cuáles faltan hoy, sin minutos.
  lost:[...occasions(plan.items)].filter(k=>!left.has(k)).map(capacityName),draft}
}

const order={Prioritario:0,Complementario:1,Mantenimiento:2}
// Quita ejercicios enteros, del menos prioritario al más, y recupera los que aún quepan. La referencia principal sale la última.
function fewer(plan,available){
 const list=plan.items.map((b,i)=>({key:keyOf(b,i),i,rank:main(b)?-1:order[priority(b)]??1})).sort((a,z)=>z.rank-a.rank||z.i-a.i)
 const edits={},out=[],fits=()=>preview(plan,edits,available).free>=0
 for(const x of list){if(fits())break;edits[x.key]={omit:true};out.unshift(x)}
 for(const x of out){delete edits[x.key];if(!fits())edits[x.key]={omit:true}}
 return Object.keys(edits).length<plan.items.length?edits:null
}
// Acorta todos sin partir ninguna serie con reloj y sin tocar las pausas. `null` si no caben.
function shorter(plan,available){
 const room=available-budget(plan).pauses,xs=plan.items.map((b,i)=>({key:keyOf(b,i),min:+b.min,floor:Math.min(+b.min,minimumMinutes(b))}))
 const extra=room-xs.reduce((n,x)=>n+x.floor,0),slack=xs.reduce((n,x)=>n+x.min-x.floor,0)
 if(extra<0)return null
 for(const x of xs){const share=slack?extra*(x.min-x.floor)/slack:0;x.to=x.floor+Math.floor(share);x.part=share%1}
 let left=room-xs.reduce((n,x)=>n+x.to,0)
 for(const x of [...xs].sort((a,z)=>z.part-a.part))if(left>0&&x.to<x.min){x.to++;left--}
 return Object.fromEntries(xs.filter(x=>x.to!==x.min).map(x=>[x.key,{min:x.to}]))
}
// Alternativas de igual rango para el tiempo disponible. Decide Juan, y puede editar cualquiera.
export function alternatives(plan,available){
 const options=[{id:'mantener',title:'Mantener la sesión',edits:{}}],notes=[]
 if(preview(plan,{},available).free>=0)return {options,notes}
 // Una serie que el plan ya traía cortada no se ofrece como completa, y tampoco se le añaden minutos.
 const cut=preview(plan).items.filter(x=>x.cut),whole=edits=>edits&&preview(plan,edits).items.every(x=>!x.cut)?edits:null
 const some=fewer(plan,+available),all=shorter(plan,+available),less=whole(some),short=whole(all)
 for(const x of cut)if(some&&!less||all&&!short)notes.push('«'+x.name+'» ya tiene en tu plan '+x.from+' min y su serie completa necesita '+x.cut+'. No se ofrecen opciones que la dejen cortada: puedes cambiarlo abajo.')
 if(less)options.push({id:'menos',title:'Menos ejercicios, completos',edits:less})
 else if(!some)notes.push('Ningún ejercicio cabe entero en '+available+' min.')
 if(short)options.push({id:'cortos',title:'Todos, más cortos',edits:short})
 else if(!all)notes.push('No caben todos sin cortar alguna serie o alguna pausa.')
 if(less&&plan.items.some((b,i)=>less[keyOf(b,i)]&&!b.priority))notes.push('Para elegir qué quitar se usa la prioridad que Aire da a cada técnica, porque no todos los ejercicios tienen la tuya. Puedes cambiarlo abajo.')
 return {options,notes}
}
