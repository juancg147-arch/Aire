import assert from 'node:assert/strict'
import {teacher} from '../app/model.js'
import {migrate,begin,long,clone} from '../app/engine.mjs'
import {noteRoute,setRoute} from '../app/notes.mjs'
import {exerciseIdentity,clarkeSteps,longSummary} from '../app/presentation.mjs'
import {exKey,validBackup} from '../app/practice.mjs'
const d=migrate(teacher()), c=d.cycles[0],p=c.plans[0],s=begin(c,p)
const n=s.items.findIndex(long),note=s.items[n],r=s.results[n]
const before=JSON.stringify(d),id1=exerciseIdentity(note)
assert.equal(id1.title,'Notas largas · 18 notas')
assert.equal(id1.variant,'Do4 → Sol3 → Do5')
assert.equal(longSummary(note).seconds,576)
assert.equal(JSON.stringify(d),before)
const custom=noteRoute(note,r); custom[0].on=8;custom[0].off=3
setRoute(note,r,custom)
assert.match(exerciseIdentity(note,r).reference,/Duración por nota/)
assert.equal(longSummary(note,r).seconds,555)
assert.equal(longSummary(p.items.find(long)).seconds,576)
assert.equal(exerciseIdentity(note,r).originalReference,note.ref)
const cl=p.items.find(b=>b.method==='Clarke')
const key=exKey(cl),title=exerciseIdentity(cl)
assert.equal(title.title,'Estudio III · nº 46–63'+(cl.fragment?' · parte '+cl.fragment:''))
assert.equal(title.reference,'PDF 12–15')
assert.equal(exKey(cl),key)
assert.equal(exerciseIdentity({...cl,method:'H. L. Clarke'}).method,'Clarke')
assert.equal(exerciseIdentity({method:'H. L. Clarke',name:'Séptimas disminuidas',ref:'PDF 43'}).title,'Estudio VIII')
assert.match(exerciseIdentity({method:'Clarke',name:'V · dinámica y resistencia',ref:'PDF 24–29 · desde nº 87'}).title,/desde nº 87/)
for(const roman of ['I','II','III','IV','V','VI'])assert.equal(clarkeSteps({method:'Clarke',name:'Estudio '+roman,variant:'Picado'}).length,3)
d.sessions.push(s);assert(validBackup(JSON.parse(JSON.stringify(d))))
const copy=structuredClone(d);copy.cycles[0].plans[0].items.find(long).name='Largas · copia'
assert.equal(JSON.stringify(d.sessions[0].items[n]),JSON.stringify(note))
console.log('OK · v8.2: nomenclatura, referencias, pasos Clarke, duración real de ruta vs. plantilla, identidad persistente y backup compatible')
