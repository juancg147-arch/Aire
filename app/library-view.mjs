// Solo presentación de la Biblioteca: orden, búsqueda y etiquetas. No cambia el catálogo, las identidades ni el historial.
import {MAIN_METHOD} from './main-reference.mjs'
import {exerciseIdentity} from './presentation.mjs'
const plain=x=>String(x??'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase()
// Repertorio: Juan lo trabaja con su profesor. Fuera de la vista habitual, a un toque o al buscarlo.
export const repertoire=new Set(['ch','ma','or'])
export const isRepertoire=id=>repertoire.has(id)
// Colecciones cuyo título no es el nombre de una persona: se ordenan tal como se leen.
const collections=new Set(['pe','ja','or','pr'])
export function surname(m){
 if(collections.has(m.id)||m.id.startsWith('custom:'))return m.author
 const words=m.author.split(' / ')[0].split(' '),volume=/^[IVX]+$/.test(words.at(-1))?words.pop():''
 return [words.pop(),words.join(' '),volume].filter(Boolean).join(' ')
}
// Sin búsqueda: la referencia principal y después por apellido. Al buscar: primero quien coincide por nombre.
export function orderMethods(methods,query=''){
 const words=plain(query).split(/\s+/).filter(Boolean)
 const rank=m=>{
  if(!words.length)return 0
  const name=plain(m.author),all=name+' '+plain(m.title),starts=(text,w)=>text.split(/[^\p{L}\p{N}]+/u).some(x=>x.startsWith(w))
  return words.every(w=>starts(name,w))?0:words.every(w=>starts(all,w))?1:2
 }
 return methods.map(m=>({m,r:rank(m),k:surname(m)})).sort((a,b)=>a.r-b.r||Number(isRepertoire(a.m.id))-Number(isRepertoire(b.m.id))||Number(b.m.id===MAIN_METHOD)-Number(a.m.id===MAIN_METHOD)||a.k.localeCompare(b.k,'es')).map(x=>x.m)
}
// Lo que diferencia a ejercicios que se leerían igual: su variante o su referencia. Sin datos, se dice.
export function distinctions(entries){
 const groups=new Map(),marks=new Map()
 for(const e of entries){
  const x=exerciseIdentity(e.b),key=x.method+'\n'+x.title
  if(!groups.has(key))groups.set(key,[]);groups.get(key).push(e)
 }
 for(const list of groups.values())if(list.length>1){
  const text=(e,k)=>String(e.b[k]??'').trim().replace(/\.$/,''),same=e=>list.filter(x=>text(x,'variant')===text(e,'variant')).length>1
  // Si la variante también se repite, la referencia es lo que queda para distinguirlos.
  for(const e of list){
   const variant=text(e,'variant'),ref=text(e,'ref')||'Sin referencia'
   marks.set(e.id,!same(e)?variant||'Sin variante':[variant,ref].filter(Boolean).join(' · '))
  }
 }
 return marks
}
// Dos rutinas con el mismo nombre: qué ejercicios tiene esta que no tiene la otra.
export function routineDistinction(x,all){
 const twins=all.filter(y=>y!==x&&y.p.title===x.p.title)
 if(!twins.length)return ''
 const key=b=>[b.method,b.name,b.ref,b.variant].join('\n'),own=x.p.items.filter(b=>twins.some(y=>!y.p.items.some(z=>key(z)===key(b))))
 return own.map(b=>{const i=exerciseIdentity(b);return i.method+' '+[i.title.replace(/ · nº.*$/,''),b.variant].filter(Boolean).join(' · ')}).join('; ')
}
