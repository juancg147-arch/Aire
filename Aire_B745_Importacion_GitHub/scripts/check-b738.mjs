import assert from 'node:assert/strict'
import {reviewFixture} from './b737-fixture.mjs'
import {seriesSetup,seriesDraft,previewSeries,saveSeries,weekLine,cycleWeeks} from '../app/week-series.mjs'
import {axisChoices} from '../app/series-axis.mjs'
import {weekOptions,weekExercise,proposeWeek,applyWeek,minimumMinutes} from '../app/week.mjs'
import {noteRoute} from '../app/notes.mjs'
import {restoreDiary,currentDiary} from '../app/persistence.mjs'
import {importV9,reconstruct} from '../app/entities/codec.mjs'
import {begin} from '../app/engine.mjs'
const now='2026-12-27',start='2026-12-28',ok={approved:true,now}
const fixture=reviewFixture(now)
function init(c=6,axis='bpm',custom=()=>{}){
 const d=structuredClone(fixture),base=d.weeklyPlans.at(-1)
 custom(d,base)
 const setup=seriesSetup(d,start,now),draft=seriesDraft(d,setup,c,undefined,axis)
 return {d,base,setup,draft}
}
function reject(d,fn,pattern){
 const snap=structuredClone(d)
 assert.throws(fn,pattern)
 assert.deepEqual(d,snap)
}
{
 const {d,base,setup,draft}=init(),snap=structuredClone(d),cycle=d.cycles.at(-1)
 for(const x of draft.weeks)x.cycle=cycle.id
 const v=previewSeries(d,setup,draft,now)
 assert.deepEqual(v.rows.map(x=>x.cfg.tempi[6]),[62,62,60])
 assert.deepEqual(draft.info.evidence,['2026-12-18','2026-12-15'])
 assert(draft.info.different)
 for(const {cfg} of v.rows)for(const k of ['targets','exercises','times','budgets','settings'])assert.deepEqual(cfg[k],base[k])
 assert.deepEqual(d,snap)
 reject(d,()=>saveSeries(d,v))
 saveSeries(d,v,ok)
 assert.deepEqual({...d,weeklyPlans:snap.weeklyPlans},snap)
 assert.match(cycleWeeks(d,cycle.id)[0].changes[0],/60 → 62 BPM/)
 assert.equal(weekLine(d,v.rows[1].cfg).phase,'Consolidación')
 const restored=restoreDiary(JSON.parse(JSON.stringify(d)))
 const replay=await reconstruct((await importV9(JSON.stringify(restored))).snapshot)
 assert(currentDiary(replay))
 const w=replay.weeklyPlans.at(-3),plan=proposeWeek(replay,w,{now})
 const receipt=applyWeek(replay,plan,plan.slots.filter(x=>x.plan).map(x=>x.date),ok)
 const slot=receipt.added.find(x=>x.p.items.some(b=>b.c===6))
 const b=begin(replay.cycles.at(-1),slot.p,null,slot.o).items.find(x=>x.c===6)
 assert.equal(+b.bpm,62);assert.equal(b.sub,'Corcheas');assert.equal(+b.attempt,3)
 assert.equal(+weekExercise(base,weekOptions(d),6).bpm,60)
 console.log('OK Tempo de 60 a 62, consolidación y vuelta a 60. Ciclo, dos formatos de recuperación y parámetros de Estudio.')
}
{
 const {d,base,setup,draft}=init(6,'attempt')
 const v=previewSeries(d,setup,draft,now)
 assert.deepEqual(v.rows.map(r=>r.cfg.settings[6].attempt),[4,4,3])
 for(const r of v.rows){assert.deepEqual(r.cfg.targets,base.targets);assert.equal(+weekExercise(r.cfg,weekOptions(d),6).bpm,60)}
 reject(d,()=>previewSeries(d,setup,{...draft,step:2},now))
 const a=init(6,'attempt',d=>{d.sessions.find(s=>s.title==='Articulación · muestra 1').results[0].ok=2})
 a.draft.weeks[0].phase=1
 reject(a.d,()=>previewSeries(a.d,a.setup,a.draft,now))
 console.log('OK La subida de repeticiones exige resultados limpios sin subir minutos ni pulso.')
}
{
 const {d,setup,draft,base}=init(1,'rest')
 const b=weekExercise(base,weekOptions(d),1)
 assert.deepEqual(axisChoices(base,weekOptions(d),1),['minutes','rest'])
 reject(d,()=>seriesDraft(d,setup,1,undefined,'bpm'))
 draft.weeks[0].phase=1;draft.step=2
 const v=previewSeries(d,setup,draft,now)
 const next=weekExercise(v.rows[0].cfg,weekOptions(d),1)
 assert.deepEqual(noteRoute(next),noteRoute(b).map(x=>({...x,off:x.off+2})))
 assert.deepEqual(v.rows[0].cfg.targets,base.targets)
 saveSeries(d,v,ok)
 assert(currentDiary(d))
 const restored=restoreDiary(JSON.parse(JSON.stringify(d)))
 assert.deepEqual(noteRoute(weekExercise(restored.weeklyPlans.at(-3),weekOptions(restored),1)),noteRoute(next))
 console.log('OK Notas largas con pausas individuales, conservando perfil, altura, duración y objetivos.')
}
{
 const {d,setup,draft}=init(4,'rest')
 draft.weeks[0].phase=2
 reject(d,()=>previewSeries(d,setup,draft,now),/fatiga/)
 draft.weeks[0].phase=1
 const first=previewSeries(d,setup,draft,now).rows[0]
 assert.equal(first.cfg.settings[4].rest,7)
 assert.equal(minimumMinutes(weekExercise(first.cfg,weekOptions(d),4)),1)
 const b=init(4,'bpm')
 b.draft.weeks[0].phase=2
 assert.equal(previewSeries(b.d,b.setup,b.draft,now).rows[0].cfg.tempi[4],58)
 b.draft.weeks[0].phase=1
 reject(b.d,()=>previewSeries(b.d,b.setup,b.draft,now),/fatiga/)
 const a=init(4,'rest',(_,w)=>{w.targets[4]=1})
 a.draft.weeks[0].phase=1;a.draft.step=15
 reject(a.d,()=>previewSeries(a.d,a.setup,a.draft,now),/No cabe/)
 console.log('OK Con aviso de fatiga, se puede ensayar más despacio o ampliar la pausa. Se evita acortarla y se valida la serie mínima.')
}
{
 const {d,setup,draft}=init()
 draft.weeks[1].phase=1
 reject(d,()=>previewSeries(d,setup,draft,now),/volver a aumentar/)
 draft.weeks[1].phase=0
 for(const value of [0,-1,'1',2.2,16])reject(d,()=>previewSeries(d,setup,{...draft,step:value},now))
 const v=previewSeries(d,setup,draft,now)
 const old=structuredClone(v);old.rows[0].cfg.tempi[6]=200
 reject(d,()=>saveSeries(d,old,ok))
 d.sessions.find(s=>s.title==='Articulación · muestra 1').results[0].after=8
 reject(d,()=>saveSeries(d,v,ok))
 const slow=init(6,'bpm',(_,w)=>{w.tempi=w.targets.map((_,c)=>c===6?8:null)})
 slow.draft.step=9;slow.draft.weeks[0].phase=2
 reject(slow.d,()=>previewSeries(slow.d,slow.setup,slow.draft,now),/intervalo/)
 console.log('OK Se rechazan subidas encadenadas, valores fuera de rango y cambios de historial o propuesta.')
}
