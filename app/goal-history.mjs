import {offInstrument} from './practice-mode.mjs'
import {activeGoals,goalTitle} from './personal-goal.mjs'
import {names,weekExercise,weekOptions} from './week.mjs'
import {exerciseId} from './identity.mjs'
import {exerciseCaption,exerciseDescription} from './week-trace.mjs'
import {weekDays} from './agenda.mjs'
import {rowTimes} from './evolution.mjs'

// Disjoint buckets by identity. Missing time stays missing and never counts as zero.
export function exerciseBreakdown(rows,weekly,goals,choices){
 const map=new Map()
 function add(id,label,role){
  if(!id)return
  if(!map.has(id))map.set(id,{id,label,roles:[],rows:[],seconds:null,missing:0})
  const part=map.get(id)
  if(role&&!part.roles.includes(role))part.roles.push(role)
  return part
 }
 if(weekly)add(exerciseId(weekly),exerciseDescription(weekly),'Semana')
 for(const g of goals)if(g.focusExercise){
  const found=choices.find(e=>e.id===g.focusExercise)
  add(g.focusExercise,exerciseCaption(found?.b),'Meta personal')
 }
 for(const x of rows){
  const part=add(exerciseId(x.b),exerciseCaption(x.label||x.b))
  part.rows.push(x)
  const t=rowTimes(x.r)
  if(t.measured)part.seconds=(part.seconds??0)+t.total
  else part.missing++
 }
 return [...map.values()]
}
export function goalHistory(d,p,f,now,includeWeekly=false){
 const range=p.range
 if(!range?.from||f.method||f.cycle||f.exercise)return []
 const days=weekDays(range.from)
 if(days[0]!==range.from||days[6]!==range.to)return []
 const plan=d.weeklyPlans?.find(w=>w.start===range.from)
 const groups=new Map()
 for(const g of activeGoals(d)){
  const c=g.focusCategory
  if(f.category!==''&&Number(f.category)!==c)continue
  if(!groups.has(c))groups.set(c,[])
  groups.get(c).push(g)
 }
 if(includeWeekly&&plan)plan.targets.forEach((v,c)=>{
  if(v>0&&(f.category===''||Number(f.category)===c)&&!groups.has(c))groups.set(c,[])
 })
 const options=groups.size?weekOptions(d):[]
 return Array.from(groups,([c,goals])=>{
  const rows=p.rows.filter(x=>+x.b.c===c&&!offInstrument(x.b)&&x.date<=now)
  const measured=rows.map(x=>rowTimes(x.r)).filter(t=>t.measured)
  const seconds=measured.length?measured.reduce((a,t)=>a+t.total,0):null
  const target=plan?.targets?.[c]??null
  const missing=rows.length-measured.length
  const open=d.sessions.some(s=>!s.done&&s.date>=range.from&&s.date<=range.to&&s.date<=now&&s.items.some(b=>+b.c===c))
  const delta=target>0&&seconds!=null&&!missing&&!open?seconds-target*60:null
  let weekly=null
  if(target>0)try{weekly=weekExercise(plan,options,c)}catch{}
  const parts=exerciseBreakdown(rows,weekly,goals,options[c]||[])
  return {c,parts,unavailable:target>0&&!weekly,title:goals.map(goalTitle).join(' · ')||names[c],name:names[c],rows,seconds,missing,target,delta,open,
   reference:goals.length===1?goals[0].focusMinutes:null}
 })
}
