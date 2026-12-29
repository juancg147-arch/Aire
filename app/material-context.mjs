// Qué documenta Biblioteca de un ejercicio, para leerlo junto a una dificultad anotada varias veces (docs/PROGRESION_TECNICA.md).
// Solo lee `libraryProfiles`. No interpreta el texto de la dificultad, no la explica con el material y no propone cambiarlo.
import {difficulties} from './learning.mjs'
const relation={'task-affinity':'Tarea afín','complement':'Uso complementario','documented-adaptation':'Adaptación documentada'}
const copy={V:'fragmento localizado en la copia estudiada',E:'estructura comprobada, con variantes pendientes',L:'relación declarada, sin cotejo visual'}
const lower=x=>x.charAt(0).toLowerCase()+x.slice(1)
// La misma dificultad, escrita igual, en dos días o más. Dos registros del mismo día no son una repetición.
export const repeatedDifficulties=rows=>difficulties(rows).map(g=>({...g,days:new Set(g.rows.map(x=>x.date)).size})).filter(g=>g.days>1)
export function materialContext(profiles,id){
 const at=x=>profiles.find(p=>p.id===x),own=at(id);if(!own)return null
 const parent=at(own.relations.find(x=>x.type==='personal-variant')?.targetId),research=own.source.research
 if(!research)return parent?.source.research?{lines:[['Variante tuya de',parent.name+'. Lo documentado de ese material no se traslada a tu variante.']],status:''}:null
 const lines=[]
 if(own.primaryObjective)lines.push(['Qué trabaja, según Aire',own.primaryObjective.goal])
 for(const [label,xs] of [['Qué exige en lo técnico',own.technicalDemand.factors],['Qué exige en lo físico',own.physicalDemand.factors]])if(xs.length)lines.push([label,xs.map((x,i)=>i?lower(x):x).join(', ')+'.'])
 for(const x of own.relations)if(relation[x.type]&&at(x.targetId))lines.push([relation[x.type]+' · '+at(x.targetId).name,[x.reason,x.check].filter(Boolean).join(' ')+' No son equivalentes.'])
 if(research.limits)lines.push(['Qué falta por cotejar',research.limits])
 const checked=research.locatorStatus.split('/').map(k=>copy[k]).filter(Boolean).join('; ')
 return {lines,status:'Son hipótesis de Aire a partir de los informes ('+research.evidence+'), no resultados tuyos. '+(checked?'Cotejo: '+checked+'. ':'')
  +{user:'Confirmaste la página en tu copia.',pending:'Falta confirmar la página en tu copia.',personal:''}[own.source.personalVerification]}
}
