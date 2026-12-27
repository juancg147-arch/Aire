import assert from 'node:assert/strict'
import {reviewFixture} from './b733-fixture.mjs'
import {addScheduledPlan,occurrenceFor,findPlan,addDays,setOccurrenceState} from '../app/agenda.mjs'
import {begin,duplicate} from '../app/engine.mjs'
import {openRoutine,saveManagedRoutine,reviewSaved} from '../app/saved-routines.mjs'
import {currentDiary,restoreDiary} from '../app/persistence.mjs'
import {importV9,reconstruct} from '../app/entities/codec.mjs'
const now='2026-12-26',ok={approved:true,now}
const fixture=reviewFixture(now)
const init=(dup=false)=>{
 const d=structuredClone(fixture),t=d.templates.at(-1),m=openRoutine(d,t,dup,now)
 const draft=structuredClone(m.initial)
 if(!dup){draft.title='Técnica completa';draft.items[1].min+=2}
 return {d,t,m,draft,ids:m.targets.map(x=>x.p.id)}
}
function unchanged(d,fn){
 const snap=structuredClone(d)
 assert.throws(fn);assert.deepEqual(d,snap)
}
{
 const {d,t,m,draft,ids}=init()
 assert.equal(ids.length,2);assert.equal(m.protectedPlans.length,1)
 const independent=addScheduledPlan(d,structuredClone(t),null,t.title,addDays(now,5)).p
 assert(!independent.routineId)
 assert(!duplicate(d.cycles[0]).plans.some(x=>x.routineId))
 const before=structuredClone(d),p=findPlan(d,ids[0]).p
 unchanged(d,()=>saveManagedRoutine(d,m,draft,ids))
 unchanged(d,()=>saveManagedRoutine(d,m,draft,[ids[0],independent.id],ok))
 unchanged(d,()=>saveManagedRoutine(d,m,draft,[ids[1],ids[1]],ok))
 unchanged(d,()=>saveManagedRoutine(d,m,draft,[m.protectedPlans[0].p.id],ok))
 const next=saveManagedRoutine(d,m,draft,[p.id],ok)
 assert.equal(t.id,next.id);assert.equal(p.title,draft.title)
 assert.equal(p.items[1].min,8);assert.equal(p.items[1].revision,2)
 assert.equal(p.items[1].slotId,m.targets[0].p.items[1].slotId)
 assert.deepEqual(d.sessions,before.sessions);assert.deepEqual(d.agenda,before.agenda)
 assert.deepEqual(d.cycles,before.cycles);assert.deepEqual(d.standalone.filter(x=>x.id!==p.id),before.standalone.filter(x=>x.id!==p.id))
 const restored=restoreDiary(JSON.parse(JSON.stringify(d)))
 assert(currentDiary(restored))
 const replay=await reconstruct((await importV9(JSON.stringify(restored))).snapshot)
 assert.deepEqual(openRoutine(replay,replay.templates.at(-1),false,now).targets.map(x=>x.p.id),[p.id])
 console.log('OK Selección individual, identidad, revisiones y restauración en los dos formatos del diario.')
}
{
 const {d,t,m,draft,ids}=init(),ag=structuredClone(d.agenda)
 draft.items.reverse()
 const next=saveManagedRoutine(d,m,draft,ids,ok)
 const second=findPlan(d,ids[1]).p
 assert.equal(second.title,'Técnica de tarde')
 assert.deepEqual(second.items.map(b=>b.slotId),m.targets[1].p.items.map(b=>b.slotId).reverse())
 assert.deepEqual(d.agenda,ag)
 assert.equal(openRoutine(d,next,false,now).targets.length,2)
 assert.equal(next.id,t.id)
 console.log('OK Dos fechas, orden de ejercicios y título personalizado en el microciclo.')
}
{
 const {d,t,m,draft}=init()
 const before=structuredClone(d)
 saveManagedRoutine(d,m,draft,[],ok)
 assert.deepEqual({...d,templates:before.templates},before)
 assert.equal(openRoutine(d,d.templates.at(-1),false,now).targets.length,0)
 const copy=openRoutine(d,d.templates.at(-1),true,now)
 const clone=saveManagedRoutine(d,copy,copy.initial,[],ok)
 assert.notEqual(clone.id,t.id);assert.notEqual(clone.items[0].slotId,t.items[0].slotId)
 assert.equal(clone.lineage,clone.id);assert(!clone.routineId)
 assert.match(openRoutine(d,d.templates.at(-2),true,now).initial.title,/copia 2$/)
 assert.equal(openRoutine(d,clone,false,now).targets.length,0)
 console.log('OK Guardar solo la plantilla, duplicar sin arrastrar vínculos y asignar nombres independientes.')
}
for(const type of ['time','started','cancelled','missed','local','source','day','partial','done']){
 const {d,t,m,draft,ids}=init()
 const {p,c}=findPlan(d,ids[1]),o=occurrenceFor(d,p.id)
 if(type==='time')o.time='19:30'
 if(type==='local')p.items[0].min=19
 if(type==='source')t.title='Otra edición'
 if(['cancelled','missed'].includes(type))setOccurrenceState(d,o.id,type)
 if(['started','partial','done'].includes(type)){
  const s=begin(c,p,null,o)
  if(type!=='started'){s.done=true;s.partial=type==='partial'}
  d.sessions.push(s)
 }
 const date=type==='day'?o.date:now
 if(!['source','time'].includes(type))assert(!openRoutine(d,t,false,date).targets.some(x=>x.p.id===p.id))
 unchanged(d,()=>saveManagedRoutine(d,m,draft,ids,{...ok,now:date}))
}
console.log('OK Nueve cambios durante la edición. Se rechaza todo el lote sin escrituras parciales.')
{
 const {d,t}=init()
 t.groups=[{title:'Sonido',pause:4},{title:'Técnica',pause:0}]
 t.items[1].group=t.items[2].group=1
 const m=openRoutine(d,t,false,now),draft=structuredClone(m.initial)
 draft.groups[0].pause=7
 assert.equal(reviewSaved(d,m,draft).minutes,22)
 const reject=()=>unchanged(d,()=>saveManagedRoutine(d,m,draft,[],ok))
 draft.title=d.templates[0].title.toUpperCase();reject()
 draft.title='Tandas';draft.groups[0].pause=241;reject()
 draft.groups[0].pause=7;draft.items[0].min=0;reject()
 draft.items[0].min=5;draft.items[0].bpm=10000;reject()
 draft.items[0]=structuredClone(t.items[0])
 const next=saveManagedRoutine(d,m,draft,[],ok)
 assert.deepEqual(next.groups,draft.groups);assert.deepEqual(next.items,t.items)
 console.log('OK Tandas y pausas preservadas, con rechazo de parámetros fuera de rango y nombres repetidos.')
}
