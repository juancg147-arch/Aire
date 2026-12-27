import assert from 'node:assert/strict'
import {reviewFixture} from './b735-fixture.mjs'
import {transferBalance,transferOptions,applyTransfer,previewTransfer,undoTransfer} from '../app/week-transfer.mjs'
import {findPlan,occurrenceFor,movePlan} from '../app/agenda.mjs'
import {currentDiary,restoreDiary} from '../app/persistence.mjs'
import {importV9,reconstruct} from '../app/entities/codec.mjs'
import {begin} from '../app/engine.mjs'
import {weekEvidence} from '../app/week.mjs'
import {compareRoutine} from '../app/routine-versions.mjs'
import {total} from '../app/blocks.mjs'
const now='2026-12-27',start='2026-12-28',ok={approved:true,now}
const fixture=reviewFixture()
const init=()=>{
 const d=structuredClone(fixture),view=transferOptions(d,start,now),p=findPlan(d,view.offers[0].pid).p
 return {d,view,p,w:d.weeklyPlans.at(-1),o:occurrenceFor(d,p.id)}
}
function reject(d,fn){
 const prior=structuredClone(d)
 assert.throws(fn);assert.deepEqual(d,prior)
}
{
 const {d,view,p,o}=init(),before=structuredClone(d)
 assert.deepEqual(view.offers.map(x=>[x.from,x.to,x.min,x.max]),[[1,4,1,4],[1,4,1,4],[1,6,1,4],[1,6,1,4]])
 assert.equal(view.rows[1].spare,4);assert.equal(view.rows[4].need,4)
 assert.equal(total(previewTransfer(view,0,4)),total(p))
 assert.deepEqual(d,before)
 for(const n of [0,-1,'1',2.5,NaN,5])reject(d,()=>applyTransfer(d,view,0,n,ok))
 reject(d,()=>applyTransfer(d,view,0,4));reject(d,()=>applyTransfer(d,view,99,4,ok))
 const receipt=applyTransfer(d,view,0,4,ok)
 assert.deepEqual(p.items.map(b=>b.min),[1,10,4])
 assert.deepEqual(p.items.map(b=>b.revision),[2,2,1])
 assert.deepEqual(p.items.map(b=>b.slotId),view.offers[0].p.items.map(b=>b.slotId))
 assert.deepEqual({...d,standalone:before.standalone},before)
 assert.deepEqual(d.standalone.filter(x=>x.id!==p.id),before.standalone.filter(x=>x.id!==p.id))
 const evidence=weekEvidence(d,start,now)
 assert.equal(evidence.planned[1],12);assert.equal(evidence.planned[4],22);assert.equal(evidence.planned[6],12)
 assert.equal(evidence.days[0].used,15);assert.equal(transferOptions(d,start,now).offers.length,0)
 assert.equal(compareRoutine(d,p.id,now).rows.length,2)
 assert.equal(begin(null,p,null,o).items[1].min,10)
 reject(d,()=>applyTransfer(d,view,0,4,ok))
 const reloaded=restoreDiary(JSON.parse(JSON.stringify(d)))
 assert(currentDiary(reloaded))
 const restored=await reconstruct((await importV9(JSON.stringify(reloaded))).snapshot)
 assert.deepEqual(weekEvidence(restored,start,now).planned,evidence.planned)
 undoTransfer(d,receipt,now);assert.deepEqual(d,before)
 reject(d,()=>undoTransfer(d,receipt,now))
 console.log('OK Reparto sin aumentar tiempo, revisión, vínculo de rutina, estudio, persistencia y deshacer.')
}
{
 const {d,view}=init(),before=structuredClone(d)
 const r=applyTransfer(d,view,3,2,ok)
 assert.equal(r.first,'2026-12-29');assert.deepEqual(r.transfer.after.items.map(x=>x.min),[3,6,6])
 assert.equal(transferOptions(d,start,now).rows[1].spare,2)
 assert.deepEqual(before.standalone,d.standalone)
 undoTransfer(d,r,now);assert.deepEqual(d,before)
 console.log('OK Reparto parcial en microciclo, alternativa de articulación y recálculo del saldo.')
}
{
 const {d,w}=init()
 w.targets[8]=5
 const v=transferOptions(d,start,now),i=v.offers.findIndex(x=>x.to===8)
 assert(i>=0)
 const r=applyTransfer(d,v,i,v.offers[i].min,ok)
 const {before,after}=r.transfer
 assert.equal(after.items.length,before.items.length+1)
 assert.equal(after.items[1].c,8);assert.equal(after.items[1].exerciseId,w.exercises[8])
 assert.equal(total(after),total(before))
 assert.equal(new Set(after.items.map(x=>x.slotId)).size,4)
 assert(currentDiary(d))
 console.log('OK Alta del ejercicio semanal en la tanda sin alterar pausas ni el resto de parámetros.')
}
{
 const {d,w,p}=init()
 const evidence=weekEvidence(d,start,now)
 evidence.done[1]=59;evidence.done[4]=1
 const rows=transferBalance(w,evidence)
 assert.equal(rows[1].spare,4);assert.equal(rows[4].need,3)
 for(const change of [()=>w.priorities[1]=true,()=>w.targets[1]=0,()=>d.fatigueLimit=1,()=>w.block=10,()=>w.budgets.fill(0)]){
  const copy=structuredClone(d);change()
  assert(!transferOptions(d,start,now).offers.length)
  Object.assign(w,copy.weeklyPlans.at(-1));Object.assign(d,{...copy,weeklyPlans:[...copy.weeklyPlans.slice(0,-1),w]})
 }
 assert(!transferOptions(d,start,start).offers.some(x=>x.pid===p.id))
 const restored=findPlan(d,p.id).p
 delete restored.items[0].priority
 assert(!transferOptions(d,start,now).offers.some(x=>x.pid===p.id))
 console.log('OK Redondeo por segundos, prioridades, metas no fijadas, aviso de fatiga, duración y fechas protegidas.')
}
for(const mode of ['presupuesto','hora','ciclo','activa','cancelada','ejercicio','objetivo','fecha','fatiga','cita','prioridad']){
 const {d,w,p,o,view}=init()
 if(mode==='presupuesto')w.budgets[0]=14
 if(mode==='hora')o.time='19:30'
 if(mode==='ciclo')movePlan(d,p.id,d.cycles[0].id)
 if(mode==='activa')d.sessions.push(begin(null,p,null,o))
 if(mode==='cancelada')o.state='cancelled'
 if(mode==='ejercicio')p.items[0].min=2
 if(mode==='objetivo')w.targets[1]++
 if(mode==='fatiga')d.fatigueLimit=1
 if(mode==='cita')d.ensayos.push({date:start})
 if(mode==='prioridad')p.items[0].priority='Prioritario'
 reject(d,()=>applyTransfer(d,view,0,3,{...ok,now:mode==='fecha'?start:now}))
}
console.log('OK Once cambios simultáneos se rechazan sin escritura parcial.')
for(const mode of ['iniciada','reprogramada','editada','hoy']){
 const {d,p,o,view}=init()
 const receipt=applyTransfer(d,view,0,2,ok)
 if(mode==='iniciada')d.sessions.push(begin(null,p,null,o))
 if(mode==='reprogramada')o.time='16:00'
 if(mode==='editada')p.title+=' personal'
 reject(d,()=>undoTransfer(d,receipt,mode==='hoy'?start:now))
}
console.log('OK Deshacer protege sesiones iniciadas, reprogramadas, editadas o de hoy.')
