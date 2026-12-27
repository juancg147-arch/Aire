export const sum=xs=>xs.reduce((a,x)=>a+Number(x.min),0)
export const rows=(p,i)=>p.items.filter(x=>x.group===i)
export const parts=p=>p.groups.flatMap((g,i)=>[sum(rows(p,i)),+g.pause]).slice(0,-1)
export const total=p=>parts(p).reduce((a,b)=>a+b,0)
export const ready=p=>p.items.length&&p.groups.every((_,i)=>rows(p,i).length)
export function groupPlan(p){
 if(p.groups)return p
 const groups=[],items=[],results=[],old=p.focus||0
 let left=0,focus=0
 const working=p.results?.some(r=>Object.entries(r).some(([k,v])=>k==='sets'?v.length:!!v))||p.timer?.at||p.timer?.pos||p.timer?.left<1500&&p.timer?.left!==p.pattern?.[0]?.work*60
 for(const [j,x] of p.items.entries()){
  if(j===old)focus=items.length
  let remain=+x.min,n=0
  while(remain>0){
   if(left<=0){
    const rules=p.pattern?.length?p.pattern:[{work:25,pause:5}],rule=rules[Math.min(groups.length,rules.length-1)]
    groups.push({title:'',pause:Math.min(240,Math.round(+rule.pause)||0)});left=Math.max(1,Math.round(+rule.work)||25)
   }
   const min=working?remain:Math.min(left,remain)
   const part={...x,min,group:groups.length-1}
   if(min!==+x.min)part.fragment=++n
   items.push(part)
   if(p.results)results.push(n>1?{sets:[]}:p.results[j])
   left-=min;remain-=min
  }
 }
 if(!groups.length)groups.push({title:'',pause:5})
 p.groups=groups;p.items=items
 if(p.results){
  p.results=results;p.focus=focus;p.baseline=parts(p)
  if(working&&p.timer&&items.length){
   const spans=parts(p),pos=2*items[focus].group
   const elapsed=results.reduce((a,r,i)=>a+(items[i].group===pos/2?r.elapsed||0:0),0)
   p.previousClock=structuredClone(p.timer)
   p.timer={pos,left:Math.max(0,spans[pos]*60-elapsed),at:0}
  }
 }
 return p
}
export function upgrade(d){
 if(d.version>=6)return d
 d.version=6;d.savedGroups=[]
 for(const c of d.cycles)c.plans.forEach(groupPlan)
 d.templates.forEach(groupPlan)
 d.sessions.filter(s=>!s.done).forEach(groupPlan)
 return d
}
export function sortItems(p){p.items.sort((a,b)=>a.group-b.group)}
export function moveGroup(p,i,to){
 const old=p.groups.slice()
 p.groups.splice(to,0,...p.groups.splice(i,1))
 p.items.forEach(b=>b.group=p.groups.indexOf(old[b.group]));sortItems(p)
}
export function resize(xs,target){
 const n=xs.length
 if(!n||!Number.isInteger(target)||target<n||target>120*n)return false
 if(target===sum(xs))return true
 const step=target%5===0&&target>=5*n?5:1
 const a=xs.map(()=>step),base=sum(xs)
 for(let left=target-n*step;left>0;left-=step){
  let best=-1,score=-Infinity
  xs.forEach((b,i)=>{const need=target*b.min/base-a[i];if(a[i]+step<=120&&need>score){best=i;score=need}})
  a[best]+=step
 }
 xs.forEach((x,i)=>x.min=a[i])
 return true
}
export function atGroup(s,g){
 const idx=s.items.findIndex((b,i)=>b.group===g&&!s.results[i].done)
 return idx<0?s.items.findIndex(b=>b.group===g):idx
}
export const sectionName=(p,i)=>p.groups[i]?.title||'Tanda '+(i+1)
export const label=b=>b.name+(b.fragment?' · parte '+b.fragment:'')
export function reschedule(s,old){
 const a=parts(s),t=s.timer
 function left(i,v){const n=a[i]*60-(old[i]*60-v);return s.flexClock&&i%2===0?n:Math.max(0,n)}
 t.left=left(t.pos,t.left)
 for(const i of Object.keys(t.saved||{}))t.saved[i]=left(+i,t.saved[i])
 t.at=0
}
