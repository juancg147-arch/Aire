import {checkSummary,weeklySummary} from './weekly-summary.mjs'

const num=x=>Number(x.toFixed(1)).toLocaleString('es-ES')
const duration=x=>x>0&&x<0.1?'menos de 0,1 min':num(x)+' min'
function describe(row,recent,closed){
 const x=row
 if(x.chosen)return [0,'Elegida',x.chosen.title]
 if(x.progress?.alert)return [3,'Revisar','Fatiga tras el ejercicio · '+num(x.progress.alert.value)+'/10. Revisa la carga de esta técnica.']
 if(x.left>0)return [1,'Falta tiempo',duration(x.left)+' sin repartir. '+(!x.exercise?'Elige un ejercicio.':x.left<1?'El reparto usa minutos enteros.':'Revisa los días y las tandas.')]
 if(recent.length)return [2,'Retomar',recent[0].why+' · '+recent[0].name]
 if(x.missing)return [3,'Revisar','Faltan tiempos anteriores. Revisa los registros antes de comparar.']
 if(closed&&x.previous>0&&x.seconds===0)return [3,'Sin registro','No consta tiempo de estudio para el objetivo anterior.']
 if(closed&&x.previous>0&&x.seconds<x.previous*60)return [3,'Revisar',duration(x.previous-x.seconds/60)+' por debajo del objetivo anterior.']
 if(x.options.length)return [4,'Alternativas',x.options[0].title]
 if(!x.target)return [6,'Sin objetivo',x.notes[0]?.reason||'Esta técnica no tiene minutos asignados.']
 return [5,'Mantener',x.notes[0]?.reason||'Se conserva el objetivo del borrador.']
}

// Group existing evidence by category. The order never alters training priorities.
export function focusRows(view,session){
 const categories=new Map(view.rows.map(r=>[r.c,r]))
 for(const {c} of view.revisit)if(!categories.has(c)){
  categories.set(c,{c,target:0,previous:null,actual:0,seconds:0,planned:0,added:0,left:0,options:[],notes:[]})
 }
 return [...categories.values()].map(row=>{
  const c=row.c
  const recent=view.revisit.filter(x=>x.c===c)
  const match=session?recent.find(x=>x.sessionId===session):null
  if(match)recent.unshift(...recent.splice(recent.indexOf(match),1))
  const [rank,label,reason]=describe(row,recent,view.previous.closed)
  const slots=view.week.days.map((d,i)=>({date:d.date,minutes:d.chunks[c],old:view.baseline.days[i].chunks[c]}))
  const actions=row.options.length+recent.reduce((n,x)=>n+Number(!!x.action)+(x.alternatives?.length||0),0)
  return {...row,rank,label,reason,recent,slots,actions,focus:!!match,attention:rank>=1&&rank<=4}
 }).sort((a,b)=>Number(b.focus)-Number(a.focus)||a.rank-b.rank||Number(!!b.priority)-Number(!!a.priority)||b.left-a.left||a.c-b.c)
}

// Rebuild from the original draft and reject a dependent change instead of
// silently dropping it or switching to a different prescription.
export function withoutChoice(d,w,view,id,opts){
 checkSummary(d,w,view,opts)
 const keep=view.chosen.filter(x=>x.id!==id)
 if(keep.length!==view.chosen.length-1)throw Error('No se encuentra el cambio seleccionado.')
 const message='Otro cambio depende de este. Quita primero el último cambio.'
 let next
 try{next=weeklySummary(d,w,keep.map(x=>x.id),opts)}catch{throw Error(message)}
 keep.forEach(({c,title},i)=>{
  if(next.chosen[i].title!==title||['targets','priorities','exercises','tempi','settings'].some(k=>
   JSON.stringify(view.next[k]?.[c]??null)!==JSON.stringify(next.next[k]?.[c]??null)))throw Error(message)
 })
 return next
}
