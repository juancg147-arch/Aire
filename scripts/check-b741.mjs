import assert from 'node:assert/strict'
import {reviewFixture} from './b741-fixture.mjs'
import {seriesSetup,seriesDraft,previewSeries,reviseSeries,saveSeries,cycleWeeks} from '../app/week-series.mjs'
import {replacementMenu,previewReplacement} from '../app/week-replacement.mjs'
import {proposeWeek,applyWeek,weekExercise,weekOptions} from '../app/week.mjs'
import {studyTrace} from '../app/week-trace.mjs'
import {begin} from '../app/engine.mjs'
import {setCatalogPref} from '../app/catalogue.mjs'
import {projection,filterDefaults} from '../app/evolution.mjs'
import {goalHistory} from '../app/goal-history.mjs'
import {restoreDiary,currentDiary} from '../app/persistence.mjs'
import {importV9,reconstruct} from '../app/entities/codec.mjs'
const now='2026-12-27',start='2026-12-28',ok={approved:true,now}
function prepare(axis='exercise',c=6){
 const d=reviewFixture(),setup=seriesSetup(d,start,now),draft=seriesDraft(d,setup,c,undefined,axis)
 for(const x of draft.weeks)x.cycle=d.cycles.at(-1).id
 return {d,view:previewSeries(d,setup,draft,now)}
}
function decision(d,v,index,aim='physical',independent=false){
 const w=v.rows[index].cfg,c=v.draft.c
 const row=replacementMenu(d,w,c,{now}).options.find(x=>x.independent===independent&&x.reasons.includes(aim))
 assert(row)
 return {offer:previewReplacement(d,w,c,row.id,aim,{now}),keepGoal:true,samePurpose:true,approved:true}
}
{
 const {d,view}=prepare(),before=structuredClone(d)
 const input=decision(d,view,0)
 assert.throws(()=>reviseSeries(d,view,0,{...input,keepGoal:false},now))
 assert.throws(()=>reviseSeries(d,view,1,input,now))
 const revised=reviseSeries(d,view,0,input,now)
 assert.deepEqual(revised.rows.map(r=>r.phase),['Sustitución','Retomar ejercicio base','Mismo ejercicio'])
 assert.deepEqual(revised.rows.map(r=>r.cfg.targets[6]),[10,10,10])
 assert.deepEqual(revised.rows.slice(1).map(x=>x.cfg),view.rows.slice(1).map(x=>x.cfg))
 assert.deepEqual(reviseSeries(d,revised,0,null,now),view)
 const extra=decision(d,revised,2,'technical',true)
 assert.throws(()=>reviseSeries(d,revised,2,{...extra,samePurpose:false},now))
 const twice=reviseSeries(d,revised,2,extra,now)
 assert.deepEqual(reviseSeries(d,twice,2,null,now),revised)
 assert.deepEqual(d,before)
 saveSeries(d,revised,ok)
 assert.deepEqual({...d,weeklyPlans:before.weeklyPlans},before)
 assert(!JSON.stringify(d.weeklyPlans).includes('goalLinks'))
 const cycle=cycleWeeks(d,d.cycles.at(-1).id)
 assert(cycle.slice(-3,-1).every(row=>row.changes.some(x=>x.includes('Serie corta'))))
 console.log('OK Dos sustituciones independientes, confirmaciones, deshacer por semana y nombres reales en Ciclos.')
 const restored=restoreDiary(JSON.parse(JSON.stringify(d)))
 const y=await reconstruct((await importV9(JSON.stringify(restored))).snapshot)
 assert(currentDiary(y))
 const w=y.weeklyPlans.at(-3),plan=proposeWeek(y,w,{now})
 const receipt=applyWeek(y,plan,plan.slots.filter(s=>s.plan).map(s=>s.date),ok)
 const slot=receipt.added.find(x=>x.p.items.some(b=>b.c===6))
 const s=begin(y.cycles.at(-1),slot.p,undefined,slot.o),i=s.items.findIndex(x=>x.c===6),b=s.items[i]
 assert.equal(b.exerciseId,input.offer.id);assert.equal(+b.attempt,2)
 assert.match(studyTrace(y,s,b,slot.o.date),/Registro separado/)
 Object.assign(s,{date:slot.o.date,done:true,partial:true})
 Object.assign(s.results[i],{done:true,elapsed:120,timedPlay:90,timedRest:30,attempt:'2',ok:'2',bpm:'60',rating:5})
 y.sessions.push(s)
 const f=filterDefaults(),g=goalHistory(y,projection(y,f,s.date),f,s.date).find(x=>x.c===6)
 assert.equal(g.seconds,120)
 assert.equal(g.parts.find(x=>x.roles.includes('Semana')).seconds,120)
 assert.equal(g.parts.find(x=>x.roles.includes('Meta personal')).rows.length,0)
 assert(currentDiary(y))
 console.log('OK Serie, copia, reconstrucción, agenda, Estudio y Evolución. Los minutos de la variante no pasan al ejercicio de la meta.')
}
{
 const {d,view}=prepare('bpm')
 const revised=reviseSeries(d,view,0,decision(d,view,0,'slower'),now),choices=weekOptions(d)
 assert.deepEqual(revised.rows.map(x=>+weekExercise(x.cfg,choices,6).bpm),[54,62,60])
 assert.equal(revised.rows[0].parameter,null)
 assert.match(revised.rows[0].label,/54 BPM/)
 const bad=structuredClone(revised)
 bad.rows[0].cfg.tempi[6]=100
 assert.throws(()=>saveSeries(d,bad,ok))
 setCatalogPref(d,'exercise',revised.rows[0].cfg.exercises[6],{technicalDemand:3})
 assert.throws(()=>saveSeries(d,revised,ok))
 assert.equal(d.weeklyPlans.at(-1).start,start)
 console.log('OK Tempo de 60 a 54, 62 y 60 sin arrastrar la excepción. Se rechazan cambios de ficha o vista previa.')
}
{
 const {d,view}=prepare('exercise',1)
 const revised=reviseSeries(d,view,0,decision(d,view,0,'rest'),now)
 const pauses=revised.rows.map(r=>weekExercise(r.cfg,weekOptions(d),1).noteRoute.map(n=>n.off))
 assert.deepEqual(pauses,[[10,12,10],[8,10,8],[8,10,8]])
 console.log('OK Las pausas de notas largas vuelven al recorrido inicial en la semana siguiente.')
}
{
 const d=reviewFixture(),f=filterDefaults(),read=()=>goalHistory(d,projection(d,f,now),f,now,true).find(x=>x.c===6)
 const r=read()
 assert.equal(r.delta,0);assert.equal(r.seconds,600)
 assert.deepEqual(r.parts.map(x=>x.seconds),[240,360])
 assert.equal(new Set(r.parts.flatMap(p=>p.rows)).size,r.rows.length)
 const s=d.sessions.at(-1)
 s.results[0]={done:true}
 assert.equal(read().parts[0].missing,1);assert.equal(read().delta,null)
 s.done=false
 assert(read().open);assert.equal(read().parts[0].rows.length,0)
 console.log('OK El desglose reparte diez minutos en cuatro y seis. No duplica registros ni imputa tiempos ausentes.')
}
{
 const {d,view}=prepare()
 const revised=reviseSeries(d,view,0,decision(d,view,0),now)
 const one=structuredClone(revised.draft);one.count=1
 saveSeries(d,previewSeries(d,revised.setup,one,now),ok)
 const setup=seriesSetup(d,d.weeklyPlans.at(-1).start,now)
 const again=previewSeries(d,setup,seriesDraft(d,setup,6,undefined,'exercise'),now)
 assert(again.carry.length)
 assert.throws(()=>saveSeries(d,again,ok),/repetir/)
 saveSeries(d,again,{...ok,repeatBase:true})
 console.log('OK Al usar la semana sustituida como nueva base se pide permiso para repetir la variante.')
}
