// Display only. Never change exercise identity, keys or historical records.
import {noteRoute,routeSeconds} from './notes.mjs'
const text=v=>String(v??'').trim()
export const isClarke=b=>/\bclarke\b/i.test(text(b?.method))
import {isLong} from './identity.mjs'
export {isLong}
const romans='I|II|III|IV|V|VI|VII|VIII|IX|X'
export function exerciseIdentity(b,r,configuration=b){
 const method=text(b?.catalogueMethod)||(isClarke(b)?'Clarke':text(b?.method)||'Método propio'),name=text(b?.name)||'Ejercicio',ref=text(b?.ref),variant=text(b?.variant)
 let title=name,detail='',reference=ref,displayVariant=variant
 if(isClarke(b)){
  const study=(/séptimas disminuidas/i.test(name)?'VIII':null)||name.match(new RegExp('^(?:Estudio\\s+)?('+romans+')(?=\\s|$|[·.,])','i'))?.[1]
  const number=(ref+' · '+name).match(/(?:n[.º°o]+|número|ejercicios?)\s*\.?\s*(\d+(?:\s*[-–y]\s*\d+)?)/i)?.[1]
  if(study){title='Estudio '+study.toUpperCase();if(number){const prefix=/desde\s+n/i.test(ref)?'desde nº ':'nº ';title+=' · '+prefix+number;const parts=ref.split(' · ');if(parts.length>1&&parts.at(-1).includes(number)&&/n[.º°o]+/i.test(parts.at(-1)))reference=parts.slice(0,-1).join(' · ')}
   detail=name.slice(name.match(new RegExp('^(?:Estudio\\s+)?'+study,'i'))?.[0]?.length||0).replace(/^\s*[·–-]\s*/,'').trim()
   if(variant)detail=''
  }
 }else if(isLong(b)){
  const route=noteRoute(configuration,r)
  title='Notas largas · '+route.length+' notas'
  if(route.length){
   detail=route.map(a=>a.note).join(' → ')
   const first=route[0].note,last=route.at(-1).note,turn=route.find((a,i)=>i>0&&i<route.length-1&&a.note==='Sol3')
   displayVariant=[first,turn?.note,last].filter(Boolean).join(' → ')
   const uniform=key=>route.every(x=>x[key]===route[0][key])
   reference=(uniform('on')?route[0].on+' s':'Duración por nota')+' · '+(uniform('off')?route[0].off+' s de pausa':'Pausas por nota')+(uniform('dynamic')?' · '+route[0].dynamic:'')
  }
 }
 // The normalised display must not hide a distinct personal or corrected identity.
 if(b?.catalogueName||b?.origin==='personal')title=name+(isLong(b)?' · '+noteRoute(configuration,r).length+' notas':'')
 if(b?.origin==='variant'){
  if(!variant)title+=' · Variante personal'
  else if(isLong(b))title+=' · '+variant
  else if(!title.includes(variant))title+=' · '+variant
 }
 if(b?.fragment)title+=' · parte '+b.fragment
 return {method,title,reference,variant:displayVariant,detail,originalReference:ref}
}
export function clarkeStudy(b){
 if(!isClarke(b))return ''
 if(/séptimas disminuidas/i.test(b.name))return 'VIII'
 return text(b.name).match(new RegExp('^(?:Estudio\\s+)?('+romans+')(?=\\s|$|[·.,])','i'))?.[1]?.toUpperCase()||''
}
export function clarkeSteps(b){
 const s=clarkeStudy(b)
 const first={
 I:'Empieza con el cromatismo a la dinámica escrita.',
 II:'Consolida primero el ligado y conserva los acentos escritos.',
 III:'Si aún no dominas los dedos, empieza ligado sin repetir.',
 IV:'Aísla los cambios del trino de tono y trabaja despacio.',
 V:'Mantén los matices escritos, incluso al cambiar la articulación.',
 VI:'Controla la regularidad en la subida y la bajada; consolida la versión escrita antes de variar.'
 }[s]
 if(!first)return []
 return [first,b.variant?'Realiza la variante prevista: '+b.variant.replace(/[.]+$/,'')+'.':'Consolida la versión escrita antes de introducir variantes.', 'Registra el tempo real y el último ejercicio que has completado.']
}
export function longSummary(b,r){
 if(!isLong(b))return null
 const route=noteRoute(b,r)
 return {count:route.length,seconds:routeSeconds(route),first:route[0]?.note,last:route.at(-1)?.note}
}
