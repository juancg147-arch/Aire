import {today} from './model.js'
import {metricValue} from './evolution.mjs'
import {outcomes,returns,purposes,sequence} from './learning.mjs'
import {measurements} from './result-data.mjs'

const count=x=>Number.isSafeInteger(x.attempt)&&x.attempt>0&&Number.isSafeInteger(x.ok)&&x.ok<=x.attempt?x.ok+'/'+x.attempt+' limpios':null
const check=x=>x.purpose==='check'
const assessed=x=>Object.hasOwn(outcomes,x.outcome)||count(x)

function stepLine(x){
 const goal=Object.hasOwn(purposes,x.purpose)?purposes[x.purpose]:'Serie '+x.order
 const outcome=Object.hasOwn(outcomes,x.outcome)?outcomes[x.outcome]:null
 return [goal,x.bpm&&x.bpm+' BPM',outcome,count(x)||(!outcome&&'Sin valoración')].filter(Boolean).join(' · ')
}

// Keep individual checks visible before other series. If the checks themselves
// exceed the two-line budget, describe all of them without computing a grade.
function seriesLines(steps){
 const relevant=steps.filter(x=>check(x)||assessed(x))
 const checks=relevant.filter(check)
 if(checks.length>2){
  const summary=[]
  for(const [key,label] of [['yes','Conseguido'],['partly','A medias'],['no','No conseguido'],[null,'Sin valoración']]){
   const n=checks.filter(x=>key?x.outcome===key:!Object.hasOwn(outcomes,x.outcome)).length
   if(n)summary.push(label+' × '+n)
  }
  const example=checks.find(x=>x.outcome==='no')||checks.find(x=>x.outcome==='partly')||checks.find(count)||checks.at(-1)
  return [checks.length+' comprobaciones · '+summary.join(' · '),stepLine(example),'Ver todas las series']
 }
 const others=relevant.filter(x=>!check(x)).slice(0,2-checks.length)
 const lines=relevant.filter(x=>check(x)||others.includes(x)).map(stepLine)
 if(relevant.length>lines.length)lines.push('Ver todas las series')
 return lines
}

function explicitResult(r){
 const steps=sequence(r)
 const answer=Object.hasOwn(returns,r.returned)?'Al volver · '+returns[r.returned]:null
 const bpm=metricValue(r.goodBpm,'bpm')
 const tempo=bpm!==null&&bpm<=1000?'Tempo satisfactorio '+(steps.length?'general':'anotado')+' · '+bpm+' BPM':null
 const lines=seriesLines(steps)
 if(lines.length){
  if(measurements(r).conflict)lines.push('El total y las series no coinciden')
  if(answer)lines.push(answer)
  if(tempo&&!steps.some(assessed))lines.push(tempo)
  return lines
 }
 if(answer)return [answer]
 if(Object.hasOwn(outcomes,r.aimMet))return ['Objetivo general · '+outcomes[r.aimMet]]
 if(tempo)return [tempo]
 const rating=metricValue(r.rating,'rating')
 if(rating!==null)return ['Valoración general · '+rating+'/5']
 return []
}

const failed=x=>x.outcome==='no'
const missed=r=>{const steps=sequence(r);return steps.some(assessed)?steps.some(failed):r.aimMet==='no'}
// Within one date, checks come first and failed checks before the rest.
const rank=r=>{const checks=sequence(r).filter(check);return checks.some(failed)?0:checks.length?1:2}

// The caller already filtered by period and scope. No assumptions about the
// order of two attempts on one date. Remaining ties keep the diary order.
// `rest` holds every result left out, so the view can say so.
export function recentResults(rows,now=today()){
 const all=[]
 for(const row of rows){
  if(!row.date||row.date>now)continue
  const lines=explicitResult(row.r)
  if(lines.length)all.push({row,lines,missed:missed(row.r),rank:rank(row.r)})
 }
 all.sort((a,b)=>a.row.date<b.row.date?1:a.row.date>b.row.date?-1:a.rank-b.rank)
 return {shown:all.slice(0,3),rest:all.slice(3)}
}
