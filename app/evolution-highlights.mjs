import {today} from './model.js'
import {metricValue} from './evolution.mjs'
import {outcomes,returns,purposes,sequence} from './learning.mjs'

// A short account of a single exercise, never a comparison or a grade.
// Keep the original result and its session/index for the jump to the diary.
function explicitResult(r){
 const steps=sequence(r)
 const answer=Object.hasOwn(returns,r.returned)?'Al volver · '+returns[r.returned]:null
 if(steps.length){
  // A general rating does not answer any of the individual series.
  const relevant=steps.filter(x=>Object.hasOwn(outcomes,x.outcome)||x.purpose==='check')
  if(relevant.length){
   const lines=relevant.slice(0,2).map(x=>{
    const goal=Object.hasOwn(purposes,x.purpose)?purposes[x.purpose]:'Serie '+x.order
    const count=Number.isInteger(x.attempt)&&x.attempt>0&&Number.isInteger(x.ok)&&x.ok<=x.attempt?x.ok+'/'+x.attempt+' limpios':null
    const result=Object.hasOwn(outcomes,x.outcome)?outcomes[x.outcome]:count||'Sin valoración'
    return [goal,x.bpm&&x.bpm+' BPM',result].filter(Boolean).join(' · ')
   })
   if(answer)lines.push(answer)
   if(relevant.length>2)lines.push('Ver todas las series')
   return lines
  }
 }
 if(answer)return [answer]
 if(Object.hasOwn(outcomes,r.aimMet))return ['Objetivo general · '+outcomes[r.aimMet]]
 const bpm=metricValue(r.goodBpm,'bpm')
 if(!steps.length&&bpm!==null&&bpm<=1000)return ['Tempo satisfactorio anotado · '+bpm+' BPM']
 const rating=metricValue(r.rating,'rating')
 if(rating!==null)return ['Valoración general · '+rating+'/5']
 return []
}

// The caller already filtered by period and scope. No assumptions about the
// order of two attempts on one date. Equal dates keep the diary order.
export function recentResults(rows,now=today()){
 const latest=[]
 for(const row of rows){
  if(!row.date||row.date>now)continue
  if(latest.length===3&&row.date<=latest[2].row.date)continue
  const lines=explicitResult(row.r)
  if(!lines.length)continue
  const at=latest.findIndex(x=>x.row.date<row.date)
  latest.splice(at<0?latest.length:at,0,{row,lines})
  if(latest.length>3)latest.pop()
 }
 return latest
}
