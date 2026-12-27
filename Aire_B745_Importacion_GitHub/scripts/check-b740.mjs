import assert from 'node:assert/strict'
import {reviewFixture} from './b740-fixture.mjs'
import {replacementMenu,previewReplacement,acceptReplacement,checkReplacements} from '../app/week-replacement.mjs'
import {weekOptions,weekExercise,proposeWeek,applyWeek,storeWeek} from '../app/week.mjs'
import {setCatalogPref,savePersonalExercise} from '../app/catalogue.mjs'
import {restoreDiary,currentDiary} from '../app/persistence.mjs'
import {importV9,reconstruct} from '../app/entities/codec.mjs'
import {begin} from '../app/engine.mjs'
import {recipe} from '../app/week-technical.mjs'
const now='2026-12-27',opts={now},ok={now,approved:true,keepGoal:true,samePurpose:true}
const d=reviewFixture(),w=d.weeklyPlans.at(-1),snap=structuredClone(d)
const choices=(c=6,week=w,diary=d)=>replacementMenu(diary,week,c,opts).options
function offer(aim,c=6,independent=false,week=w,diary=d){
 const row=choices(c,week,diary).find(x=>x.independent===independent&&x.reasons.includes(aim))
 assert(row,aim)
 return previewReplacement(diary,week,c,row.id,aim,opts)
}
const short=offer('physical'),slow=offer('slower'),other=offer('technical',6,true),pause=offer('rest',1)
assert.equal(short.target,10);assert.equal(short.added,10)
assert.match(short.right,/Serie corta/);assert.match(slow.right,/Pulso lento/)
assert.equal(short.minimum[1],1);assert.equal(slow.diff[0].right,'54 BPM')
assert.deepEqual(short.goalLinks,['Articulación regular'])
assert.deepEqual(pause.diff.map(x=>x.label),['Nota 1','Nota 2','Nota 3'])
assert(!pause.goalLinks.length)
assert.throws(()=>acceptReplacement(d,w,short,opts),/Confirma/)
assert.throws(()=>acceptReplacement(d,w,short,{now,approved:true}),/objetivo personal/)
assert.throws(()=>acceptReplacement(d,w,other,{now,approved:true,keepGoal:true}),/objetivo técnico/)
assert.throws(()=>acceptReplacement(d,w,{...short,goalLinks:[]},ok),/ha cambiado/)
assert.throws(()=>previewReplacement(d,w,6,slow.id,'physical',opts),/ha cambiado/)
assert.throws(()=>previewReplacement(d,w,6,pause.id,'rest',opts))
assert.deepEqual(d,snap)
console.log('OK Las cuatro búsquedas respetan el criterio. El objetivo vinculado y el cambio de familia requieren confirmación explícita.')
for(const v of [short,slow,other,pause]){
 const x=structuredClone(d),before=structuredClone(x)
 const next=acceptReplacement(x,w,v,ok)
 assert.deepEqual(x,before);checkReplacements(x,next,[v.guard])
 assert.equal(next.exercises[v.c],v.id)
 assert.deepEqual({...next,exercises:w.exercises},w)
 storeWeek(x,next)
 assert.deepEqual({...x,weeklyPlans:before.weeklyPlans},before)
 const restored=restoreDiary(JSON.parse(JSON.stringify(x)))
 const y=await reconstruct((await importV9(JSON.stringify(restored))).snapshot)
 assert(currentDiary(y))
 const future=y.weeklyPlans.at(-1)
 const p=proposeWeek(y,future,opts)
 const allDates=p.slots.filter(s=>s.plan).map(s=>s.date)
 const receipt=applyWeek(y,p,allDates,ok)
 const slot=receipt.added.find(x=>x.p.items.some(b=>b.c===v.c))
 const b=begin(y.cycles.at(-1),slot.p,null,slot.o).items.find(x=>x.c===v.c)
 assert.equal(b.exerciseId,v.id)
 assert.equal(b.technicalDemand,undefined)
 if(v===pause)assert.deepEqual(b.noteRoute.map(n=>n.off),[10,12,10])
 if(v===slow)assert.equal(+b.bpm,54)
 if(v===short)assert.equal(+b.attempt,2)
 if(v===other)assert.equal(b.sub,'Negras')
}
console.log('OK Guardar ajustes conserva agenda e historial. Tras copia y restauración, las nuevas sesiones llevan el ejercicio elegido a Estudio.')
{
 const x=structuredClone(d),week=structuredClone(w)
 week.tempi=week.targets.map((_,c)=>c===6?64:c===4?66:null)
 week.settings=recipe(week,6,{attempt:3})
 const rows=choices(6,week,x)
 assert.deepEqual(rows.flatMap(r=>r.reasons),['slower'])
 const v=offer('slower',6,false,week,x)
 assert(v.reset&&v.changed);assert.equal(v.diff[0].left,'64 BPM')
 const n=acceptReplacement(x,week,v,ok)
 assert.equal(n.tempi[6],null);assert.equal(n.settings[6],null);assert.equal(n.tempi[4],66)
 assert.equal(+weekExercise(n,weekOptions(x),6).bpm,54)
 console.log('OK Compara el tempo actual y retira solo los ajustes de la técnica sustituida. Sin trasladar la valoración de otra configuración.')
}
{
 const x=structuredClone(d)
 x.sessions.find(s=>s.date===now).after=x.fatigueLimit
 assert(choices(6,w,x).every(o=>o.reasons.every(k=>k==='physical')))
 assert(choices(1,w,x).some(o=>o.reasons.includes('rest')))
 assert.throws(()=>acceptReplacement(x,w,slow,ok))
 const y=structuredClone(d)
 const src=weekExercise(w,weekOptions(y),6)
 const bad=savePersonalExercise(y,{...src,bpm:'50',sub:'Semicorcheas'},src)
 assert(!choices(6,w,y).some(o=>o.id===bad.exerciseId))
 setCatalogPref(y,'exercise',bad.exerciseId,{technicalDemand:1,physicalDemand:3})
 assert(!choices(6,w,y).some(o=>o.id===bad.exerciseId))
 const ungraded=savePersonalExercise(y,{...src,attempt:'1'},src)
 assert(!choices(6,w,y).some(o=>o.id===ungraded.exerciseId))
 console.log('OK Con aviso de fatiga solo se ofrecen menor esfuerzo valorado y más descanso. Se excluyen falsas comparaciones de pulso y valoraciones desfavorables.')
}
{
 const y=structuredClone(d)
 const n=acceptReplacement(y,w,short,ok)
 setCatalogPref(y,'exercise',short.id,{physicalDemand:3})
 assert.throws(()=>acceptReplacement(y,w,short,ok))
 assert.throws(()=>checkReplacements(y,n,[short.guard]))
 const x=structuredClone(d)
 x.weeklyPlans.at(-1).budgets[0]+=1
 assert.throws(()=>acceptReplacement(x,w,short,ok))
 assert.throws(()=>checkReplacements(x,n,[short.guard]))
 const tiny=structuredClone(d)
 tiny.custom.find(x=>x.exerciseId===short.id).play='900'
 assert.throws(()=>previewReplacement(tiny,w,6,short.id,'physical',opts),/no cabe/)
 const noTime={...w,budgets:w.budgets.map(()=>0)}
 assert.throws(()=>previewReplacement(d,noTime,6,short.id,'physical',opts),/hueco/)
 const p=proposeWeek(d,w,opts),full=structuredClone(d)
 applyWeek(full,p,p.slots.filter(s=>s.plan).map(s=>s.date),ok)
 const before=structuredClone(full)
 assert.throws(()=>previewReplacement(full,w,6,short.id,'physical',opts),/cubierto/)
 assert.deepEqual(full,before)
 const partial=structuredClone(d)
 applyWeek(partial,p,[short.before[0][0]],ok)
 const saved=structuredClone(partial.agenda)
 const v=previewReplacement(partial,w,6,short.id,'physical',opts)
 assert.equal(v.planned,5);assert.equal(v.added,5)
 const config=acceptReplacement(partial,w,v,ok)
 const proposed=proposeWeek(partial,config,opts)
 applyWeek(partial,proposed,proposed.slots.filter(s=>s.plan).map(s=>s.date),ok)
 for(const o of saved)assert.deepEqual(partial.agenda.find(x=>x.id===o.id),o)
 assert.deepEqual(d,snap)
 console.log('OK Se rechazan ofertas caducadas, series imposibles y objetivos cubiertos. Una semana parcial conserva sus sesiones previas.')
}
