import assert from 'node:assert/strict'
import {teacher,initial,catalog,item,start,timeline,moveClock} from '../app/model.js'
import {books,units,topics,unitFor} from '../app/guides.js'
import {validBackup,minutes,interval,totals,adapt,logs,recommend} from '../app/practice.mjs'
let d=teacher()
for(const x of [d,initial()])assert(validBackup(x))
assert.deepEqual(d.plans.map(minutes),[90,90,90,50,90,90])
for (const p of d.plans){
 for (const b of p.items)assert(unitFor(b))
 const original=JSON.stringify(p)
 for(const len of [15,30,50,75,90])for(const mode of [1,2,3]){
  const v=adapt(p,mode,len)
  assert(minutes(v)<=len&&minutes(v)>0)
  assert(v.items.every(b=>b.min>0))
  assert.equal(JSON.stringify(p),original)
 }
}
for(const [k,b] of Object.entries(books))assert(units.some(u=>u[0]===k))
for(const u of units)assert(u[5].split(' ').every(t=>topics[t]))
for(const [c,arr] of catalog.entries())arr.forEach((v,i)=>unitFor(item(c,i)))
for(const [on,off,count] of [[16,16,18],[16,16,15],[8,16,7],[2,2,2]]){
 const q={on,off,count,elapsed:0,at:1000}
 for(let i=0;i<=(on+off)*count;i++){
  const v=interval(q,1000+i*1000)
  assert.equal(v.play+v.pause,i)
  if(i===(on+off)*count){assert(v.done);assert.equal(v.play,on*count);assert.equal(v.pause,off*count)}
  else assert.equal(v.phase,i%(on+off)>=on?'Descansa':'Toca')
 }
}
let s=start(d.plans[0]);d.sessions.push(s);s.interval={index:1,on:16,off:16,count:18,elapsed:0,at:0}
s.timer=moveClock({...s.timer,at:1000},timeline(90),1,18000)
assert.equal(moveClock(s.timer,timeline(90),0,23000).left,1483)
s.results[0]={sets:[],min:'10',quality:'4',play:'288',rest:'288',done:true}
s.done=true;d.ensayos.push({type:'Clase',min:'60'});d.goals=[{title:'Flujo'}]
assert(validBackup(JSON.parse(JSON.stringify(d))))
assert.equal(logs(d.sessions).length,1)
assert.equal(totals(d.sessions,d.ensayos)['Min externos'],60)
assert.equal(totals(d.sessions,d.ensayos)['Min registrados'],10)
assert(!validBackup({...d,plans:[]}))
assert.equal(recommend(7,90,90,false),3)
console.log('OK ·',units.length,'fichas, 6 sesiones, 90 adaptaciones, ciclos, navegación, copia, cargas e historial')
