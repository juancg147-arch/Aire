import {findPlan,occurrenceStatus,statusText,validDay} from './agenda.mjs'
import {hasResult,resultTimes,timeCoverage} from './clock.mjs'
import {key} from './engine.mjs'
import {filterDefaults,metricValue,originalComparison} from './evolution.mjs'
import {reliable,cautionFor} from './goal-quality.mjs'
import {measurements} from './result-data.mjs'
import {offInstrument} from './practice-mode.mjs'
import {today} from './model.js'

function recorded(s,j,p){
 const b=s.items[j],r=s.results[j]
 const tempos=[...new Set([r,...(r.sets||[])].map(x=>metricValue(x.bpm,'bpm')).filter(Boolean))]
 const m=measurements(r)
 const attempts=m.warnings.length?null:metricValue(m.values.attempt,'attempt')
 const present=hasResult(r),off=offInstrument(b)
 const favorable=!!(!off&&s.done&&!s.partial&&r.done&&reliable({r}))
 return {b,r,j,off,attempts,tempos,present,favorable,warning:cautionFor(r),
  changed:!!p&&key(p)!==key(b,r),times:resultTimes(r),coverage:timeCoverage(r),
  corrected:s.corrections?.filter(x=>x.index===j).length||0}
}

// A scheduled slot belongs to its agenda week. Only the execution week owns its evidence.
export function weekComparison(d,{start,end},now=today()){
 const inside=date=>validDay(date)&&date>=start&&date<=end
 const rows=[],linked=new Set()
 const agenda=new Map((d.agenda||[]).map(o=>[o.id,o]))
 for(const s of d.sessions){
  const o=agenda.get(s.oid),planned=s.scheduledDate||o?.date
  if(o)linked.add(o.id)
  const actual=inside(s.date)
  if(!actual&&!inside(planned))continue
  const base={s,planned,title:s.title,status:!s.done?'Abierta':s.partial?'Parcial':'Completada'}
  const original=originalComparison(d,s,filterDefaults())
  const used=new Set()
  for(const {p,matched,substituted} of original.rows){
   if(!actual||!matched.length){
    rows.push({...base,p,c:p.c,reason:!actual?'Ejecución fuera de semana':substituted.length?'Sustituido':'Retirado'})
   }else for(const {j} of matched){
    used.add(j)
    rows.push({...base,p,c:p.c,record:recorded(s,j,p)})
   }
  }
  // Without a snapshot the planned week still owes an explanation, never an original.
  if(!actual&&!original.known)for(const b of s.items)rows.push({...base,b,c:b.c,reason:'Ejecución fuera de semana · Sin plan original conservado'})
  // Includes substitutions, insertions and legacy sessions without a snapshot.
  if(actual)s.items.forEach((b,j)=>{
   if(!used.has(j))rows.push({...base,c:b.c,record:recorded(s,j),
    reason:!original.known?'Sin plan original conservado':b.planIndex===-1?'Añadido':'Sustitución o vínculo desconocido'})
  })
 }
 for(const o of agenda.values()){
  if(linked.has(o.id)||!inside(o.date)||o.state==='cancelled')continue
  const plan=findPlan(d,o.pid)?.p
  const status=statusText[occurrenceStatus(d,o,now)]
  for(const b of plan?.items||[])rows.push({current:b,c:b.c,title:plan.title,planned:o.date,status})
 }
 const labels=(d.dayLabels||[]).filter(x=>inside(x.date)&&x.label)
 const records=rows.map(x=>x.record).filter(x=>x?.present)
 const groups=new Map()
 for(const row of rows){
  if(!groups.has(row.c))groups.set(row.c,[])
  groups.get(row.c).push(row)
 }
 return {labels,groups:[...groups],
  count:records.length,timed:records.filter(x=>x.times.measured).length,
  favorable:records.filter(x=>x.favorable).length}
}
