// AIRE-010 · Un ejercicio con varias capacidades, sin duplicar tiempo ni carga.
import assert from 'node:assert/strict'
import {readdirSync,readFileSync} from 'node:fs'
import {capacities,capacityView,alsoOf,setAlso,suggest,planned,allowed} from './multidimensional/capacidades.mjs'
import {multiFixture,cases} from './multidimensional/fixture.mjs'
import {validBackup,logs} from '../app/practice.mjs'
import {key,tempoAdvice} from '../app/engine.mjs'
import {copyPlan} from '../app/agenda.mjs'
import {exerciseId} from '../app/identity.mjs'
import {catalogueEntries,savePersonalExercise,cleanCatalogueExercise} from '../app/catalogue.mjs'
import {projection,filterDefaults,sumsForRows} from '../app/evolution.mjs'
import {weekEvidence,proposeWeek} from '../app/week.mjs'
import {loadTrend} from '../app/load-trend.mjs'
import {importV9,reconstruct} from '../app/entities/codec.mjs'
const now='2026-12-27',{d,s}=multiFixture(now),raw=JSON.stringify(d),plain=JSON.parse(raw,(k,v)=>k==='also'?undefined:v)
assert(!JSON.stringify(plain).includes('"also"'))
assert(validBackup(d));assert(validBackup(plain));assert.equal(alsoOf(s.items[0]).join(),'articulacion,registro')
assert.throws(()=>setAlso({c:6},['articulacion']));assert.throws(()=>setAlso({c:6},['otra']));assert(allowed({c:7},'arpegios'))
assert(!('also' in setAlso({c:6,also:'dedos'},[])))
console.log('OK Campo opcional válido sin migración; la capacidad principal no se repite.')

const view=x=>{const p=projection(x,filterDefaults(),now);return {times:p.times,rows:p.rows.map(r=>[r.id,r.j,r.r.elapsed]),effort:p.effort,sum:sumsForRows(p.rows)}}
assert.deepEqual(view(d),view(plain))
const week=x=>{const e=weekEvidence(x,now,now);return [e.done,e.planned,e.days.map(v=>[v.date,v.playing,v.off,v.actual,v.used])]}
assert.deepEqual(week(d),week(plain))
assert.deepEqual(loadTrend(d,{start:'2026-12-21'},now).recent.rows,loadTrend(plain,{start:'2026-12-21'},now).recent.rows)
s.items.forEach((b,i)=>{const o=plain.sessions.find(x=>x.sessionId===s.sessionId).items[i];assert.equal(key(b),key(o));assert.equal(exerciseId(b),exerciseId(o));assert.deepEqual(tempoAdvice(b,logs(d.sessions)),tempoAdvice(o,logs(plain.sessions)))})
const shape=x=>{const w=x.weeklyPlans.at(-1);return JSON.stringify(proposeWeek(x,w,{now,minute:0}).slots.map(v=>[v.date,v.plan?.items.map(b=>[b.c,b.name,b.min])]))}
assert.equal(shape(d),shape(plain))
console.log('OK Tiempo, carga, semana, tempo y propuesta son idénticos con y sin capacidades añadidas.')

const v=capacityView(d,now),p=projection(d,filterDefaults(),now)
assert.equal(v.own.reduce((n,x)=>n+x.play,0),p.rows.reduce((n,x)=>n+sumsForRows([x]).play,0));assert.equal(v.own.reduce((n,x)=>n+x.off,0),p.times.off)
assert.equal(v.integrated.articulacion.length,2);assert.equal(v.integrated.articulacion.filter(x=>x.off).length,1,'digitar sin tocar no es articular con instrumento')
assert.equal(v.integrated.registro.length,1,'el ejercicio previsto y no hecho no cuenta')
assert(Object.values(v.integrated).flat().every(x=>!('minutes' in x)&&!('play' in x)))
const plan=planned(s);assert.deepEqual([plan[3].also,plan[3].done],[['registro'],false]);assert.deepEqual(plan.map(x=>x.done),cases.map(x=>!!x.time))
s.results[0].timedPlay=0;assert.equal(capacityView(d,now).integrated.registro.length,0,'cero minutos tocando no es una ocasión');s.results[0].timedPlay=360
s.items[4].also='capacidad-futura';const future=capacityView(d,now);assert(validBackup(d));assert.equal(future.unknown.length,1);delete s.items[4].also
assert.equal(JSON.stringify(d),raw)
console.log('OK Lo integrado son ocasiones sin minutos; omitido, cero y sin instrumento se distinguen.')

const c=d.cycles.flatMap(x=>x.plans).concat(d.standalone||[]).find(x=>x.items.some(b=>b.also))
assert.equal(copyPlan(c).items[0].also,s.items[0].also);assert.equal(cleanCatalogueExercise(s.items[0]).also,s.items[0].also)
const mine=structuredClone(d),saved=savePersonalExercise(mine,s.items[0]);setAlso(saved,['dedos'])
assert(validBackup(mine));assert.equal(mine.sessions.find(x=>x.sessionId===s.sessionId).items[0].also,'articulacion,registro','cambiar la ficha no reescribe lo estudiado')
const {snapshot}=await importV9(raw).then(x=>x.snapshot?x:{snapshot:x})
const back=await reconstruct(snapshot),again=(back.diary||back.data||back)
assert.equal(JSON.stringify(again).split('"also"').length,raw.split('"also"').length)
console.log('OK Copia de rutina, Biblioteca, copia de seguridad y almacenamiento conservan el dato.')

const entries=catalogueEntries(plain),many=entries.filter(e=>suggest(e).length)
assert(many.length>0&&many.every(e=>suggest(e).every(k=>allowed(e.b,k))&&!e.b.also))
assert.equal(Object.keys(capacities).length,11)
for(const f of readdirSync(new URL('../app',import.meta.url)))if(/\.(mjs|tsx?)$/.test(f))assert(!readFileSync(new URL('../app/'+f,import.meta.url),'utf8').includes('multidimensional/'),f)
console.log('OK '+many.length+' de '+entries.length+' ejercicios tienen una sugerencia; ninguna se aplica sola.')
