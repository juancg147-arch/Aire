import assert from 'node:assert/strict'
import {teacher} from '../app/model.js'
import {begin,migrate,frame,freeze,setup,key,long} from '../app/engine.mjs'
import {noteRoute,setRoute,flagNote,validRoute,routeSeconds} from '../app/notes.mjs'
import {editQueue,hasWork} from '../app/session-edit.mjs'
import {validBackup} from '../app/practice.mjs'
import {parts,ready} from '../app/blocks.mjs'
const d=migrate(teacher()),c=d.cycles[0],p=c.plans[0],s=begin(c,p)
d.sessions.push(s)
const snapshot=JSON.stringify(p)
s.focus=s.items.findIndex(long)
const b=s.items[s.focus],r=s.results[s.focus]
const base=noteRoute(b,r)
assert(validRoute(base));assert.equal(routeSeconds(base),base.length*(base[0].on+base[0].off))
r.q=setup(b)
r.marks={0:'Bien',1:'Revisar'}
const old=noteRoute(b,r)
assert.equal(old[0].mark,'Bien')
assert.equal(old[1].mark,'Revisar')
let route=[{...old[1],on:2,off:1},{...old[0],on:3,off:2},{...old[1],id:'repeat',mark:'',on:1,off:0}]
r.elapsed=4;r.timedPlay=2;r.timedRest=2
setRoute(b,r,route)
assert.equal(r.q.i,1);assert.equal(r.q.count,3)
assert.equal(r.elapsed,4);assert.equal(r.timedPlay,2);assert.equal(r.noteRoute[0].mark,'Revisar')
assert(!r.marks);assert.equal(JSON.stringify(p),snapshot)
assert.notEqual(key(b,r),key(b))
flagNote(b,r,2,'Omitida');assert.equal(r.noteRoute[2].mark,'Omitida')
r.q.i=0;r.q.sec=0;r.q.resting=false;s.timer.at=1000
const v=frame(s,1000+9000)
assert.equal(v.q.i,3);assert.equal(v.elapsed,13);assert.equal(v.play,8);assert.equal(v.rest,5)
freeze(s,v);assert.equal(r.elapsed,13)
const planCount=s.items.length
assert.equal(editQueue(s,'remove',s.focus),false)
assert(editQueue(s,'repeat',s.focus,s.items[s.focus].group))
assert.equal(s.items.length,planCount+1);assert.equal(s.results.length,s.items.length)
assert(s.items.some((x,i)=>x.index===-1&&!hasWork(s.results[i])))
const pending=s.items.findIndex((x,i)=>x.group===0&&i!==s.focus&&!hasWork(s.results[i]))
assert(editQueue(s,'move',pending,1))
assert(ready(s));assert.equal(s.items[s.focus],b);assert.equal(s.results[s.focus],r)
assert(editQueue(s,'remove',s.items.findIndex(x=>x.index===-1)))
assert.equal(s.items.length,planCount)
assert(validBackup(JSON.parse(JSON.stringify(d))))
const bad=structuredClone(d);bad.sessions[0].results[s.focus].noteRoute[0].on=-1
assert(!validBackup(bad))
assert(!validRoute([{id:'x',note:'invalid',on:3,off:0,dynamic:'p'}]))
// Every original note, phase, seconds and pause boundary.
for(let on=1;on<=5;on++)for(let off=0;off<=5;off++){
 const z=begin(c,p),i=z.items.findIndex(long);z.focus=i
 const y=z.results[i],a=z.items[i];y.q=setup(a);setRoute(a,y,[{id:'a',note:'Do4',on,off,dynamic:'p'},{id:'b',note:'Re4',on:on+1,off,dynamic:'mf'}])
 z.timer.at=1000
 const v=frame(z,1000+1000*(2*on+1+2*off+7))
 assert.equal(v.q.i,2);assert.equal(v.play,2*on+1);assert.equal(v.rest,2*off);assert.equal(v.elapsed,2*on+1+2*off)
}
console.log('OK · v8: rutas y marcas, duración por nota, 30 combinaciones de reloj, cambios de sesión, preservación del plan, copia y validación')
