import assert from 'node:assert/strict'
import {teacher} from '../app/model.js'
import {migrate,begin,notes,key,progressNotes,setup} from '../app/engine.mjs'
import {adapt,validBackup,minutes} from '../app/practice.mjs'
import {total,ready} from '../app/blocks.mjs'
import {dossiers,checks} from '../app/knowledge/methods.js'
import {sources} from '../app/knowledge/sources.js'
import {learning} from '../app/knowledge/manual-learning.js'
import {technique} from '../app/knowledge/manual-technique.js'
import {planning} from '../app/knowledge/manual-planning.js'
import {examples} from '../app/knowledge/manual-examples.js'
import {books,units} from '../app/guides.js'
const manual=[...learning,...technique,...planning]
assert.deepEqual(manual.map(x=>x[0]),['I','II','III','IV','V','VI'])
for(const [id,title,lead,chapters] of manual){
 assert(chapters.length>3)
 for(const [name,body,how,evaluate,ids] of chapters){
  assert(name&&body.length>100&&how.length>100&&evaluate.length>80)
  for(const id of ids)assert(sources[id],id)
 }
}
for(const [id,d] of Object.entries(dossiers)){
 assert(books[id]&&units.some(x=>x[0]===id))
 assert(d.scope&&d.principles.length&&d.pedagogy&&d.evaluate)
 for(const rel of d.related)assert(dossiers[rel],rel)
 for(const source of d.sources)assert(sources[source],source)
}
for(const id of Object.keys(books).filter(i=>i!=='pr'))assert(dossiers[id])
for(const k of Object.keys(checks))assert(units.some(x=>x[0]+'|'+x[1]===k),k)
const expected=[20,30,60,90,60,15,20,20,45,90]
examples.forEach((e,i)=>assert.equal(e.groups.reduce((s,g)=>s+g.pause+g.items.reduce((z,x)=>z+x[1],0),0),expected[i],e.title))
const d=migrate(teacher()),c=d.cycles[0]
assert(validBackup(d))
for(const p of c.plans){
 const before=JSON.stringify(p)
 for(const m of [1,2,3])for(const duration of [1,5,12,17,45,90,110]){
  const a=adapt(p,m,duration)
  assert(minutes(a)<=duration)
  assert(ready(a))
  assert(total(a)>=minutes(a))
  assert(JSON.stringify(p)===before)
  assert(a.items.every(x=>Number.isInteger(x.index)&&p.items[x.index]))
  const z=begin(c,p,a);assert(ready(z))
  const b=z.items.find(x=>x.name==='Notas largas en el centro')
  if(b){assert.equal(notes(b).length,8);assert.equal(setup(b).count,8)}
 }
}
const p=c.plans[0],b=p.items.find(x=>/largas/i.test(x.name))
assert.notEqual(key(b),key({...b,play:17}))
assert.notEqual(key(b),key(b,{q:{...setup(b),on:33}}))
assert.equal(key(b),key(b,{q:setup(b)}))
for(const date of ['2026-01-01','2026-01-03']){
 const ss=begin(c,p);ss.done=true;ss.date=date
 Object.assign(ss.results[ss.items.findIndex(x=>x.name===b.name)],{done:true,rating:5,bpm:b.bpm,q:setup(b)})
 d.sessions.push(ss)
}
assert(progressNotes(d,c).some(x=>x.k===key(b)&&x.pair.length===2))
assert(validBackup(d))
console.log('OK ·',Object.keys(dossiers).length,'dossiers,',manual.reduce((s,x)=>s+x[3].length,0),'capítulos,',examples.length,'ejemplos con duración comprobada, 126 adaptaciones, condiciones de comparación y revisión de calidad')
