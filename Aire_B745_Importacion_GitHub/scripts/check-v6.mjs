import assert from 'node:assert/strict'
import {migrate,begin,periods,jump,frame,freeze,duplicate,applyFuture} from '../app/engine.mjs'
import {teacher,start} from '../app/model.js'
import {validBackup,minutes,adapt} from '../app/practice.mjs'
import {groupPlan,total,resize,ready,moveGroup,rows,sum,parts,reschedule} from '../app/blocks.mjs'
const t=teacher()
const base=migrate(t)
const raw={...base,version:5}
for(const c of raw.cycles)c.plans=t.plans.map((v,i)=>({...structuredClone(v),id:c.plans[i].id}))
const a=raw.cycles[0]
const s0=start(a.plans[0])
Object.assign(s0,{focus:0,pid:a.plans[0].id,cid:a.id})
s0.timer.saved={0:1500,1:300,2:1500,3:300,4:1500}
raw.sessions=[{...start(a.plans[1]),done:true},s0]
const d=migrate(raw)
const [prior,s]=d.sessions,c=d.cycles[0],p=c.plans[0]
assert.deepEqual(prior,raw.sessions[0])
assert.deepEqual(periods(s),[25,5,25,5,25,5,15])
assert.equal(s.items.length,s.results.length)
assert.deepEqual(s.items.filter(x=>x.fragment).map(x=>x.min),[10,5])
assert.equal(total(s),105);assert.equal(minutes(s),90)
assert(validBackup(d));assert.deepEqual(migrate(d),d)
for(let i=11;i<=180;i++){
 const a=structuredClone(p);assert(resize(a.items,i));assert.equal(minutes(a),i);assert.equal(total(a),i+15)
}
const orig=structuredClone(p);moveGroup(p,3,0);assert.equal(sum(rows(p,0)),15);moveGroup(p,0,3);assert.deepEqual(orig,p)
const plan=duplicate(c).plans[0];plan.items[0].bpm=99;assert.notEqual(plan.items[0].bpm,p.items[0].bpm)
s.timer.at=1000;freeze(s,frame(s,3000));assert.equal(s.timer.left,1498)
jump(s,1);s.timer.at=1000;freeze(s,frame(s,11000))
const old=parts(s);s.groups[0].pause+=5;reschedule(s,old)
assert.equal(s.timer.left,590);assert.equal(p.groups[0].pause,5)
jump(s,2);assert.equal(s.items[s.focus].group,1);jump(s,0);assert.equal(s.timer.left,1498)
assert(validBackup(d))
d.savedGroups.push({title:'T1',pause:5,items:rows(p,0)});assert(validBackup(JSON.parse(JSON.stringify(d))))
for(const x of c.plans)for(const mode of [0,1,2,3]){
 const z=begin(c,x,adapt(x,mode,45));assert(ready(z))
 assert.equal(z.timer.left,periods(z)[0]*60)
}
s0.results[6].elapsed=17;s0.focus=6;s0.timer.pos=2
const migrated=migrate(raw);assert.equal(migrated.sessions[1].results[6].elapsed,17);assert(validBackup(migrated))
s.items[0].group=100;assert(!validBackup(d))
console.log('OK · migración v5, 170 duraciones, pausas, plantillas, navegación y 24 variantes')
