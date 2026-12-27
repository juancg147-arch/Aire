import assert from 'node:assert/strict'
import {reviewFixture} from './b739-fixture.mjs'
import {reviewFixture as previous} from './b737-fixture.mjs'
import {currentDiary,restoreDiary} from '../app/persistence.mjs'
import {importV9,reconstruct} from '../app/entities/codec.mjs'
import {reconcile} from '../app/reconcile.mjs'
import {seriesSetup,seriesDraft,previewSeries} from '../app/week-series.mjs'
import {catalogueEntries,setCatalogPref,savePersonalExercise,findExercises} from '../app/catalogue.mjs'
import {relatives,compareDemand,parameterChanges,gradeValues,demandText} from '../app/demand.mjs'
const d=reviewFixture(),w=d.weeklyPlans.at(-1),entries=catalogueEntries(d)
const base=entries.find(x=>x.id===w.exercises[6]),family=relatives(entries,base)
const slow=family.find(x=>x.b.variant==='Pulso lento'),short=family.find(x=>x.b.variant==='Serie corta')
const compare=(a,b)=>compareDemand(a,b).map(x=>x.change)
assert.equal(family.length,2)
assert.deepEqual(compare(base,slow),[-1,0])
assert.deepEqual(compare(base,short),[0,-1])
assert.deepEqual(compare(slow,short),[1,-1])
assert.deepEqual(parameterChanges(base.b,slow.b),[{label:'Tempo previsto',left:'60 BPM',right:'54 BPM'}])
assert.deepEqual(parameterChanges(base.b,short.b),[{label:'Repeticiones',left:'3',right:'2'}])
assert.deepEqual(findExercises(entries,{query:'pulso lento',technicalDemand:'1',physicalDemand:'2'}),[slow])
assert(!findExercises(entries,{physicalDemand:'1'}).includes(slow))
assert(!findExercises(entries,{technicalDemand:'0'}).includes(base))
console.log('OK Las dos dimensiones se comparan y filtran por separado. Los BPM no asignan niveles.')
const notes=entries.find(x=>x.id===w.exercises[1]),[other]=relatives(entries,notes)
assert.deepEqual(compare(notes,other),[null,null])
assert.equal(demandText(other),'')
assert(findExercises(entries,{technicalDemand:'0',physicalDemand:'0'}).includes(other))
const diff=parameterChanges(notes.b,other.b)
assert.equal(diff.length,3);assert.match(diff[0].left,/pausa 8 s/);assert.match(diff[0].right,/pausa 10 s/)
console.log('OK En notas largas se muestra cada pausa modificada. Los campos ausentes quedan sin valorar.')
const sample=(id,parentExerciseId,c=6)=>({id,b:{parentExerciseId,c,name:'Mismo nombre'}})
const chain=[sample('a'),sample('b','a'),sample('c','b'),sample('d','a'),sample('e','a',5),sample('x','y'),sample('y','x'),sample('z','?'),sample('q')]
assert.deepEqual(relatives(chain,chain[2]).map(x=>x.id),['b','a','d'])
for(const i of [4,5,6,7,8])assert.deepEqual(relatives(chain,chain[i]),[])
console.log('OK Se conservan las ramas vinculadas. Se excluyen ciclos, huérfanos, otras técnicas y coincidencias de nombre.')
const snapshot=structuredClone(d)
for(const invalid of [-1,4,0.5,'1',true,{},null]){
 assert.throws(()=>setCatalogPref(d,'exercise',base.id,{technicalDemand:invalid}))
 const bad=structuredClone(d);bad.libraryPrefs.exercisePrefs[0].physicalDemand=invalid
 assert.throws(()=>restoreDiary(bad))
}
assert.deepEqual(d,snapshot)
const now='2026-12-27'
function progression(d){
 const setup=seriesSetup(d,w.start,now)
 return previewSeries(d,setup,seriesDraft(d,setup,6,undefined,'bpm'),now).rows.map(r=>r.cfg.tempi[6])
}
assert.deepEqual(progression(d),[62,62,60])
setCatalogPref(d,'exercise',base.id,{technicalDemand:0,physicalDemand:3,favorite:true,note:'Mi prueba'})
assert.deepEqual(progression(d),[62,62,60])
assert.deepEqual({...d,libraryPrefs:snapshot.libraryPrefs},snapshot)
const after=catalogueEntries(d).find(x=>x.id===base.id)
assert.deepEqual(compare(after,slow),[null,-1])
const added=savePersonalExercise(d,{...after.b,variant:'Otra'},after.b)
assert.deepEqual(gradeValues(catalogueEntries(d).find(e=>e.id===added.exerciseId)),[0,0])
console.log('OK Sin cambios en sesiones, objetivos ni progresión. Una nueva variante no hereda valoraciones.')
assert(currentDiary(restoreDiary(previous())))
const restored=restoreDiary(JSON.parse(JSON.stringify(d)))
const replay=await reconstruct((await importV9(JSON.stringify(restored))).snapshot)
assert(currentDiary(replay))
assert.deepEqual(replay.libraryPrefs,d.libraryPrefs)
assert.deepEqual(replay.sessions,JSON.parse(JSON.stringify(d.sessions)))
console.log('OK Se admiten diarios anteriores y se conserva la ficha al exportar, restaurar y reconstruir entidades.')
const a=structuredClone(snapshot),b=structuredClone(snapshot)
setCatalogPref(a,'exercise',base.id,{physicalDemand:3})
setCatalogPref(b,'exercise',slow.id,{physicalDemand:1})
const combined=reconcile(snapshot,a,b)
assert(combined.complete)
assert.deepEqual(gradeValues(catalogueEntries(combined.diary).find(x=>x.id===slow.id)),[1,1])
setCatalogPref(b,'exercise',base.id,{physicalDemand:1})
assert.equal(reconcile(snapshot,a,b).complete,false)
console.log('OK Las fichas distintas se combinan. Las valoraciones contradictorias de la misma ficha requieren revisión.')
