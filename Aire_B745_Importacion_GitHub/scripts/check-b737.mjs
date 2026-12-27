import assert from 'node:assert/strict'
import {reviewFixture} from './b737-fixture.mjs'
import {seriesSetup,seriesDraft,previewSeries,saveSeries,phaseLabel,weekLine,cycleWeeks} from '../app/week-series.mjs'
import {addDays,addScheduledPlan,setDayLabel} from '../app/agenda.mjs'
import {weekSettings,proposeWeek,applyWeek,storeWeek} from '../app/week.mjs'
import {currentDiary,restoreDiary} from '../app/persistence.mjs'
import {importV9,reconstruct} from '../app/entities/codec.mjs'
const now='2026-12-27',start='2026-12-28',ok={approved:true,now}
const fixture=reviewFixture(now)
const init=(c=6)=>{
 const d=structuredClone(fixture),setup=seriesSetup(d,start,now)
 return {d,setup,draft:seriesDraft(d,setup,c),cycle:d.cycles.at(-1)}
}
const reject=(d,fn)=>{const before=structuredClone(d);assert.throws(fn);assert.deepEqual(d,before)}
{
 const {d,setup,draft,cycle}=init(),before=structuredClone(d)
 for(const x of draft.weeks)x.cycle=cycle.id
 const v=previewSeries(d,setup,draft,now)
 assert.deepEqual(v.rows.map(x=>x.phase),['Progresión','Consolidación','Descarga'])
 assert.deepEqual(v.rows.map(x=>x.cfg.targets[6]),[11,11,10])
 assert.deepEqual(v.rows.map(x=>x.total),[56,56,55])
 assert.deepEqual(v.rows.map(x=>x.cfg.start),['2027-01-04','2027-01-11','2027-01-18'])
 assert.deepEqual(d,before)
 reject(d,()=>saveSeries(d,v))
 const receipt=saveSeries(d,v,ok)
 assert.equal(receipt.series,3)
 assert.deepEqual({...d,weeklyPlans:before.weeklyPlans},before)
 assert.deepEqual(d.weeklyPlans.slice(0,-3),before.weeklyPlans)
 assert.equal(d.weeklyPlans.at(-1).targets[4],10)
 assert.equal(cycleWeeks(d,cycle.id).length,3)
 assert.equal(seriesSetup(d,start,now).max,0)
 reject(d,()=>saveSeries(d,v,ok))
 const restored=restoreDiary(JSON.parse(JSON.stringify(d)))
 const replay=await reconstruct((await importV9(JSON.stringify(restored))).snapshot)
 assert(currentDiary(replay))
 assert.deepEqual(cycleWeeks(replay,cycle.id),cycleWeeks(d,cycle.id))
 const w=weekSettings(replay,receipt.first),p=proposeWeek(replay,w,{now})
 const r=applyWeek(replay,p,[p.slots.find(x=>x.plan).date],ok)
 assert.equal(r.added[0].cycle,cycle.id)
 assert.deepEqual(replay.sessions,JSON.parse(JSON.stringify(before.sessions)))
 console.log('OK Tres fases, cambio de año, selección de microciclo, restauración y programación semanal independiente.')
}
{
 const {d,setup,draft}=init()
 const v=previewSeries(d,setup,{...draft,count:1},now)
 assert.equal(v.rows.length,1)
 const long=previewSeries(d,setup,{...draft,count:5},now)
 assert.equal(long.rows.length,5)
 for(const step of [0,-1,'1',2.2,16])reject(d,()=>previewSeries(d,setup,{...draft,step},now))
 for(const count of [0,6,1.3])reject(d,()=>previewSeries(d,setup,{...draft,count},now))
 draft.weeks[1].phase=1
 reject(d,()=>previewSeries(d,setup,draft,now))
 draft.weeks[1].phase=0
 draft.weeks[0].phase=2
 reject(d,()=>previewSeries(d,setup,{...draft,step:10},now))
 draft.weeks[0].cycle=d.cycles[2].id;draft.weeks[1].cycle=d.cycles[2].id
 reject(d,()=>previewSeries(d,setup,draft,now))
 const prior=structuredClone(setup.base),next=structuredClone(v.rows[0].cfg)
 next.targets[1]--
 assert.equal(phaseLabel(prior,next),'Reparto mixto')
 console.log('OK Límites de 2 a 6 semanas, pasos enteros, capacidad del ciclo y prohibición de encadenar subidas.')
}
{
 const {d,setup,draft}=init(4)
 assert.equal(draft.weeks[0].phase,2)
 draft.weeks[0].phase=1
 reject(d,()=>previewSeries(d,setup,draft,now))
 const hold=seriesDraft(d,setup,8)
 assert.equal(hold.weeks[0].phase,0)
 hold.weeks[0].phase=1
 reject(d,()=>previewSeries(d,setup,hold,now))
 console.log('OK Avisos de fatiga e historial insuficiente impiden aumentos sin evidencia.')
}
{
 const {d,setup,draft}=init()
 setDayLabel(d,'2027-01-05','Descanso')
 d.ensayos.push({date:'2027-01-06'})
 const v=previewSeries(d,setup,draft,now)
 assert.deepEqual(v.rows[0].cfg.budgets.slice(1,3),[0,0])
 assert.equal(v.rows[0].days[1].minutes,0)
 assert.equal(v.rows[0].days[2].minutes,0)
 assert.equal(v.rows[1].cfg.budgets[1],setup.base.budgets[1])
 const first=v.rows[0].cfg.start
 const plan=proposeWeek(d,v.rows[0].cfg,{now}).slots.find(x=>x.plan).plan
 const b={...plan.items[0],c:6,min:12,group:0}
 addScheduledPlan(d,{title:'Estudio previo',items:[b],groups:[{title:'',pause:0}]},null,'Ya programada',first)
 draft.weeks[0].phase=2
 reject(d,()=>previewSeries(d,setup,draft,now))
 console.log('OK Citas, días de descanso, presupuesto y compromisos previos protegidos.')
}
for(const mode of ['base','agenda','historial','ciclo','nueva','hoy','modificado']){
 const {d,setup,draft,cycle}=init(),v=previewSeries(d,setup,draft,now)
 if(mode==='base')d.weeklyPlans.at(-1).targets[6]++
 if(mode==='agenda')setDayLabel(d,'2027-01-04','Descanso')
 if(mode==='historial')d.sessions.find(s=>s.title==='Articulación · seguimiento').results[0].after=8
 if(mode==='ciclo')cycle.durationWeeks=1
 if(mode==='nueva')storeWeek(d,{...setup.base,start:'2027-01-11'})
 if(mode==='modificado')v.rows[0].cfg.targets[6]=100
 reject(d,()=>saveSeries(d,v,{approved:true,now:mode==='hoy'?start:now}))
}
console.log('OK Siete cambios durante la vista previa se rechazan sin sustituir ni insertar semanas.')

{
 const {d}=init()
 const goal=d.goals.find(g=>g.focusCategory===6)
 goal.focusMode='hold'
 let setup=seriesSetup(d,start,now),draft=seriesDraft(d,setup,6)
 assert.equal(draft.weeks[0].phase,0)
 draft.weeks[0].phase=1
 reject(d,()=>previewSeries(d,setup,draft,now))
 goal.focusMode='progress';goal.focusStep=2
 setup=seriesSetup(d,start,now);draft=seriesDraft(d,setup,6)
 assert.equal(draft.step,2)
 assert.equal(previewSeries(d,setup,draft,now).rows[0].cfg.targets[6],12)
 console.log('OK La meta de consolidación y el paso personal prevalecen en la propuesta inicial.')
}
