// Índice de un método para la Biblioteca (#185). Solo presentación: ordena y rotula lo que ya consta en el catálogo
// y en los perfiles documentados. No añade referencias, no deduce páginas y no cambia fichas ni historial.
import {categories} from './model.js'
import {findExercises,normalize} from './catalogue.mjs'
import {alsoText} from './capacities.mjs'
// La técnica 7 se guarda como «Arban»; aquí se dice qué se trabaja, porque otros autores también la usan.
export const purposes=categories.map((x,i)=>i===7?'Escalas, arpegios e intervalos':x)
const scopes={exercise:'Ejercicio',selection:'Selección de ejercicios',section:'Sección',document:'Documento completo'}
export const several=profile=>['selection','section'].includes(profile?.source.research?.scope)
// Qué abarca la referencia y hasta dónde está comprobada. Lo que falta se dice; nunca se supone.
export function referenceStatus(e,profile){
 if(e.origin==='variant')return ['Variante tuya']
 if(e.origin==='personal')return ['Ejercicio propio']
 const research=profile?.source.research,out=[]
 if(research)out.push(scopes[research.scope])
 if(profile?.source.personalVerification==='user')out.push('contrastada por ti')
 else if(research)out.push(research.locatorStatus==='V'?'localizada en los informes':'localizada, con detalles por cotejar')
 else out.push(e.b.ref?.trim()?'Referencia sin cotejar':'Sin referencia concreta')
 return out.filter(Boolean)
}
export const rowNote=(e,profile)=>{
 const text=referenceStatus(e,profile).join(' · '),also=alsoText(e.b)
 return text.charAt(0).toUpperCase()+text.slice(1)+(also?' · También trabaja: '+also:'')
}
// Primera página citada, solo para ordenar. Sin página, detrás de las que sí la tienen.
const page=e=>{const n=String(e.b.ref??'').match(/PDF\s*(\d+)/i)?.[1];return n?+n:e.b.ref?.trim()?1e6:1e7}
export const purposesOf=entries=>[...new Set(entries.map(e=>+e.b.c))].filter(c=>purposes[c]).sort((a,b)=>a-b).map(c=>purposes[c])
// Un método aparece si él mismo coincide con la búsqueda o si coincide un ejercicio de la técnica elegida, no de otra.
export function methodMatches(m,{query='',category=''}={}){
 if(!findExercises(m.entries,{category}).length)return false
 const own=normalize([m.author,m.title,m.summary,m.pref.edition,m.pref.documentName].filter(Boolean).join(' '))
 return normalize(query).split(/\s+/).filter(Boolean).every(t=>own.includes(t))||findExercises(m.entries,{query,category}).length>0
}
// Agrupado por lo que se trabaja. Es una ayuda para encontrar, no el índice impreso del método.
export function methodIndex(entries,{query='',category=''}={}){
 const groups=new Map()
 for(const e of findExercises(entries,{query,category})){
  if(!groups.has(e.b.c))groups.set(e.b.c,[])
  groups.get(e.b.c).push(e)
 }
 return [...groups].sort((a,b)=>a[0]-b[0]).map(([c,rows])=>({c,title:purposes[c]??'Sin técnica indicada',rows:rows.map((e,i)=>({e,i})).sort((a,b)=>page(a.e)-page(b.e)||a.i-b.i).map(x=>x.e)}))
}
// Cubierta tipográfica propia: iniciales y un tono fijo por método. No reproduce portadas editoriales.
export function cover(m,name){
 const words=name.split(/[^\p{L}\p{N}]+/u).filter(Boolean)
 return {initials:(words[0]||'?').slice(0,2),tone:[...m.id].reduce((n,x)=>n+x.codePointAt(0),0)%4}
}
