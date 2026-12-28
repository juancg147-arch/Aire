import {learned} from './clock.mjs'
import {parts,reschedule} from './blocks.mjs'
import {freeze,clone,jump} from './engine.mjs'
export function hasWork(r){
 return !!(r.done||r.elapsed||r.timedPlay||r.timedRest||r.timedOther||r.roundAttempts?.length||r.rating||r.bpm||r.note||r.min||r.play||r.rest||r.attempt||r.marks||r.noteRoute||r.sets?.length||learned.some(k=>r[k]))
}
export function preservePlan(s){
 s.prescription??=clone(s.items)
 s.items.forEach((b,i)=>{b.planIndex??=i;b.index??=i})
}
// Edits are limited to not-yet-executed entries; move whole item/result pairs.
export function editQueue(s,action,i,group){
 const b=s.items[i],r=s.results[i]
 if(!b||!r)return false
 if(action!=='repeat'&&(hasWork(r)||s.items.filter(x=>x.group===b.group).length===1&&action!=='up'&&action!=='down'))return false
 if(action==='move'&&(!s.groups[group]||group===b.group||group<Math.ceil(s.timer.pos/2)))return false
 if(action==='up'||action==='down'){
  const dest=i+(action==='up'?-1:1)
  if(s.items[dest]?.group!==b.group||hasWork(s.results[dest]))return false
 }
 freeze(s);preservePlan(s)
 const active=s.items[s.focus],old=parts(s)
 let pairs=s.items.map((item,k)=>({item,result:s.results[k]}))
 if(action==='repeat'){
  const target=group??Math.max(b.group,Math.ceil(s.timer.pos/2))
  if(!s.groups[target])return false
  pairs.push({item:{...clone(b),group:target,index:-1,planIndex:-1,adaptIndex:undefined,sourceRev:undefined,slotId:undefined,sourceKey:undefined,original:undefined},result:{sets:[]}})
 }else if(action==='remove')pairs.splice(i,1)
 else if(action==='move')b.group=group
 else if(action==='up'||action==='down'){
  const to=i+(action==='up'?-1:1);[pairs[i],pairs[to]]=[pairs[to],pairs[i]]
 }else return false
 pairs.sort((a,b)=>a.item.group-b.item.group)
 s.items=pairs.map(x=>x.item);s.results=pairs.map(x=>x.result)
 s.focus=s.items.indexOf(active)
 if(s.focus<0)s.focus=Math.min(i,s.items.length-1)
 reschedule(s,old)
 if(s.timer.pos%2===0&&s.items[s.focus].group*2!==s.timer.pos)jump(s,s.items[s.focus].group*2)
 return true
}
