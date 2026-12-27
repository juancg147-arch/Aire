import assert from 'node:assert/strict'
import {teacher} from '../app/model.js'
import {begin,migrate,frame,freeze,jump,setup,key,long} from '../app/engine.mjs'
import {noteRoute,setRoute,validRoute,cleanNote,dynamicProfile} from '../app/notes.mjs'
import {parts,reschedule} from '../app/blocks.mjs'
import {validBackup} from '../app/practice.mjs'
const d=migrate(teacher()),c=d.cycles[0],p=c.plans[0],s=begin(c,p);s.flexClock=true;d.sessions.push(s)
const i=s.items.findIndex(long),r=s.results[i],b=s.items[i];s.focus=i;s.timer.pos=2*b.group;s.timer.left=3
r.q=setup(b)
const arr=[{id:'a',note:'Do4',on:5,off:2,bpm:60,beats:5,dynamic:'p – mf – p',profile:[{at:0,level:'p'},{at:40,level:'mf'},{at:100,level:'p'}]},{id:'b',note:'Re4',on:8,off:1,dynamic:'mf'}]
assert(validRoute(arr));setRoute(b,r,arr);s.timer.at=1000
let v=frame(s,8000);assert.equal(v.t.left,-4);assert.equal(v.blockOver,4);assert.equal(v.reason,'');assert.equal(v.q.i,1);assert.equal(v.route[0].actualOn,5);assert.equal(v.route[0].actualOff,2)
freeze(s,v);assert.equal(r.noteRoute[0].actualOn,5);assert.equal(r.noteRoute[0].actualOff,2)
const route=noteRoute(b,r);assert.deepEqual(dynamicProfile(route[0]),arr[0].profile);assert(!('actualOn' in cleanNote(route[0])))
setRoute(b,r,[route[0],{...route[1],on:2}]);assert.equal(r.q.i,1);assert.equal(r.noteRoute[0].actualOn,5)
s.timer.at=10000;v=frame(s,30000);assert.equal(v.reason,'Serie terminada');assert.equal(v.route[1].actualOn,2);assert.equal(v.route[1].actualOff,1);freeze(s,v)
assert(validBackup(JSON.parse(JSON.stringify(d))))
const bad=structuredClone(r.noteRoute);bad[0].profile[1].at=100;assert(!validRoute(bad))
const prev=s.timer.pos,left=s.timer.left;jump(s,prev+1);assert.equal(s.timer.saved[prev],left);jump(s,prev);assert.equal(s.timer.left,left)
const old=parts(s);b.min+=2;reschedule(s,old);assert.equal(s.timer.left,left+120)
const normal=s.items.findIndex(x=>!long(x)&&!x.play);s.focus=normal;s.timer.pos=2*s.items[normal].group;s.timer.left=1;s.results[normal].elapsed=s.items[normal].min*60-1;s.timer.at=1000
v=frame(s,6000);assert.equal(v.over,4);assert.equal(v.t.left,-4);assert.equal(v.reason,'')
jump(s,1);s.timer.left=1;s.timer.at=1000;v=frame(s,6000);assert.equal(v.reason,'Descanso terminado');assert.equal(v.t.left,0)
console.log('OK · v8.1: tiempo extra de ejercicio y tanda, descanso absoluto, edición y registro por nota, perfil dinámico, copia compatible')
