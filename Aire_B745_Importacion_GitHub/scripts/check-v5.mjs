import assert from 'node:assert/strict'
import {start,teacher,item} from '../app/model.js'
import {validBackup,minutes,adapt} from '../app/practice.mjs'
import {begin,migrate,periods,frame,freeze,jump,notes,key,invalid,suggestions,duplicate,applyFuture,proposeForExisting,completed,recommendPlan,setup} from '../app/engine.mjs'
const source=teacher()
source.sessions.push(start(source.plans[0]))
source.sessions[0].timer.saved={0:1500,1:300,2:1500,3:300,4:1500}
let raw=JSON.stringify(source)
const d=migrate(source),c=d.cycles[0],s=d.sessions[0],p=c.plans[0]
assert.equal(raw,JSON.stringify(source))
assert.equal(s.pid,p.id);assert.equal(d.cycles.length,4)
assert.deepEqual(migrate(d),d)
assert(validBackup(d))
assert.deepEqual(periods(s),[25,5,25,5,25,5,15])
assert.deepEqual(periods({...s,patternOverride:true,pattern:[{work:10,pause:3},{work:35,pause:7}]}),[10,3,35,7,35,7,10])
assert.deepEqual(periods(c.plans[3]),[25,5,25])
assert.equal(notes(s.items[0]).length,18)
assert.equal(notes(c.plans[1].items[0]).length,15)
for(const plan of c.plans){
 let a=begin(c,plan);a.timer.at=1000
 for(let sec=0;sec<=610;sec++){
  const t=frame(a,(sec+1)*1000),len=notes(a.items[0]).length*32
  assert.equal(t.elapsed,Math.min(sec,len));assert.equal(t.play+t.rest,t.elapsed)
  assert.equal(t.t.left,1500-t.elapsed)
  if(sec>=len)assert(t.reason&&t.t.at===0)
 }
}
s.timer.at=1000;let v=frame(s,17000)
assert(v.q.resting&&v.play===16&&v.rest===0)
freeze(s,v);jump(s,1);s.timer.at=1000
v=frame(s,601000)
assert.equal(v.t.left,0);assert.equal(v.elapsed,16)
freeze(s,v);jump(s,0)
assert.equal(s.timer.left,1484)
jump(s,0,true);assert.equal(s.timer.left,1500)
s.results[0].q.auto=false;s.timer.at=1000
v=frame(s,600000);assert.equal(v.elapsed,32);assert.equal(v.t.left,1484);assert(!v.t.at)
freeze(s,v);s.timer.left=32;s.timer.at=1000
v=frame(s,900000);assert.equal(v.reason,'Tanda terminada');assert.equal(v.elapsed,64);assert.equal(v.q.i,2)
freeze(s,v);s.results[0].marks={1:'Bien',2:'Revisar'}
assert(validBackup(JSON.parse(JSON.stringify(d))))
const a=begin(c,p);a.focus=1;a.timer.at=1000;v=frame(a,400000)
assert.equal(v.remaining,0);assert.equal(v.t.left,1200);assert.equal(v.reason,'Tiempo de ejercicio cumplido')
assert(invalid(s.items[0],{sets:[],rating:4}));assert(invalid(s.items[0],{sets:[],bpm:'60'}))
assert.equal(invalid(s.items[3],{rating:4,sets:[]}),'')
s.done=true;s.partial=true;assert(!completed(d,p));assert.equal(recommendPlan(d).p.id,p.id)
for(let i of [4,2]){
 const session=begin(c,c.plans[i]);session.date='2026-12-0'+i;session.done=true
 d.sessions.push(session)
 Object.assign(session.results[6],{bpm:'80',rating:5,done:true})
}
assert.equal(recommendPlan(d).p.id,p.id)
const k=key(p.items[6])
let rows=suggestions(d,c)
assert.equal(rows.find(x=>x.k===k).tempo,84)
const dup=duplicate(c,rows,[k+'@80'])
assert.equal(dup.plans[0].items[6].bpm,'84')
assert.equal(p.items[6].bpm,'80')
assert.notEqual(dup.plans[0].id,p.id)
d.sessions.at(-1).results[6].sub='Negra'
assert.equal(suggestions(d,c).find(x=>x.k===k).tempo,80)
d.templates.push(dup.plans[0]);d.presets.push({title:'Estudio',pattern:[{work:20,pause:5}]})
assert(validBackup(JSON.parse(JSON.stringify(d))))
assert(!validBackup({...d,cycles:[]}))
console.log('OK · migración, 3666 comprobaciones de reloj, pausas, marcas, cierre parcial, orden, propuestas y copias')
assert.equal(applyFuture(d,c,p,6,p.items[6]),3)
assert.equal(proposeForExisting(d,c,d.cycles[1],rows,[k+'@80'],true),5)
assert.equal(d.cycles[1].plans[0].items[6].bpm,'84')
assert.equal(applyFuture(d,c,p,6,p.items[6]),2)
assert.equal(d.cycles[0].plans[0].items[6].bpm,'80')
