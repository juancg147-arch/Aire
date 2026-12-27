import {occupied} from './week-spacing.mjs'

// Shared by the initial allocation and the equal-duration swap check.
// Chunks are packed in the given order, just as in compose().
export function chunkLayout(chunks,config){
 let left=0,work=0,groups=0
 for(const n of chunks)if(n){
  if(n>left){groups++;left=config.block}
  left-=n;work+=n
 }
 return {work,groups,minutes:work+Math.max(0,groups-1)*config.pause}
}

const pairs=(active,gap)=>active.slice(gap).reduce((n,v,i)=>n+Number(v&&active[i]),0)
export function rhythmOptions(p,dates){
 if(p.exchange||dates.length<2)return []
 const selected=new Set(dates)
 const usable=p.slots.map(s=>!!s.plan&&selected.has(s.date)&&!s.locked&&!s.label&&!s.events.length)
 const choices=[]
 const active=p.goals.map(({c})=>p.days79.map((day,k)=>occupied(day.cells[c])||
   (k>0&&k<8&&selected.has(day.date)&&p.slots[k-1].chunks[c]>0)))
 function transfer(c,from,to){
  if(!c||p.spacing.includes(c)||active[c][to+1]||occupied(p.days79[from+1].cells[c]))return null
  const was=active[c],now=was.slice()
  now[from+1]=false;now[to+1]=true
  const before=pairs(was,1),after=pairs(now,1)
  if(after>before)return null
  // With an active personal warning, reject a new adjacent date or an
  // increase in the number of practice pairs separated by one free day.
  if(p.fatigue?.alert&&(now[to]||now[to+2]||pairs(now,2)>pairs(was,2)))return null
  const g=p.goals[c]
  return {c,from,to,before,after,priority:g.priority,gap:g.prior.gap}
 }
 function fits(s,a,b){
  const chunks=[...s.chunks];chunks[b]=chunks[a];chunks[a]=0
  const shape=chunkLayout(chunks,p.config)
  return shape.minutes===s.minutes&&shape.groups===s.plan.groups.length
 }
 for(let i=0;i<6;i++)if(usable[i])for(let j=i+1;j<7;j++)if(usable[j]){
  const x=p.slots[i],y=p.slots[j]
  for(const a of p.goals)if(x.chunks[a.c]){
   const first=transfer(a.c,i,j)
   if(!first)continue
   for(const b of p.goals)if(y.chunks[b.c]===x.chunks[a.c]){
    const second=transfer(b.c,j,i)
    if(!second)continue
    const moves=[first,second],better=moves.filter(m=>m.after<m.before)
    if(!better.length||!fits(x,a.c,b.c)||!fits(y,b.c,a.c))continue
    choices.push({id:[i,j,a.c,b.c].join('-'),minutes:x.chunks[a.c],moves,
     priority:better.some(m=>m.priority),gain:better.reduce((n,m)=>n+m.before-m.after,0),
     gap:Math.max(...better.map(m=>m.gap))})
   }
  }
 }
 return choices.sort((a,b)=>Number(b.priority)-Number(a.priority)||b.gain-a.gain||b.gap-a.gap)
}
