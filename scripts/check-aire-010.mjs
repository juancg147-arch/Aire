// AIRE-010 · Un ejercicio con varias capacidades, sin duplicar tiempo ni carga.
import assert from 'node:assert/strict'
import {readdirSync,readFileSync} from 'node:fs'
import {capacities,capacityView,alsoOf,setAlso,suggest,planned,allowed} from './multidimensional/capacidades.mjs'
import {multiFixture,cases} from './multidimensional/fixture.mjs'
import {validBackup,logs} from '../app/practice.mjs'
import {key,tempoAdvice} from '../app/engine.mjs'
import {copyPlan} from '../app/agenda.mjs'
import {exerciseId} from '../app/identity.mjs'
import {catalogueEntries,savePersonalExercise,cleanCatalogueExercise,cardAlso,setCatalogPref,displayExercise} from '../app/catalogue.mjs'
import {projection,filterDefaults,sumsForRows} from '../app/evolution.mjs'
import {weekEvidence,proposeWeek} from '../app/week.mjs'
import {loadTrend} from '../app/load-trend.mjs'
import {toggleAlso,alsoText} from '../app/capacities.mjs'
import {routineEdit,routineExercise} from '../app/routine-draft.mjs'
import {createRequire} from 'node:module'
import {build} from 'esbuild'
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

// «También trabaja» en la aplicación: ficha, edición y Estudio.
const f=JSON.parse(JSON.stringify(plain)),card=()=>catalogueEntries(f).find(e=>e.origin==='reference'&&e.b.c===6),first=card(),closed=JSON.stringify(f.sessions)
const toggleCardAlso=(x,e,k)=>setCatalogPref(x,'exercise',e.id,cardAlso(e,k))
toggleCardAlso(f,first,'dedos');toggleCardAlso(f,card(),'registro');assert.equal(card().b.also,'dedos,registro');assert(validBackup(f))
assert.throws(()=>toggleCardAlso(f,card(),'articulacion'));assert.equal(JSON.stringify(f.sessions),closed,'marcar la ficha no toca lo estudiado')
assert.equal(cleanCatalogueExercise(displayExercise(f,card().b)).also,'dedos,registro','se propone al planificar o estudiar')
assert.equal(displayExercise(f,{...first.base}).also,undefined,'una sesión anterior no adopta lo marcado después')
toggleCardAlso(f,card(),'dedos');toggleCardAlso(f,card(),'registro');assert(!('also' in f.libraryPrefs.exercisePrefs.find(x=>x.id===first.id)),'sin marcas no queda ningún campo nuevo')
const own=savePersonalExercise(f,{...first.b,also:'dedos'}),mineCard=()=>catalogueEntries(f).find(e=>e.id===own.exerciseId)
assert.equal(mineCard().b.also,'dedos');toggleCardAlso(f,mineCard(),'dedos');assert.equal(mineCard().b.also,undefined);assert(validBackup(f))
assert(catalogueEntries(d).filter(e=>e.id.startsWith('ficticio-')).every(e=>!e.b.also),'lo marcado en una sesión no se convierte en ficha')
const keep=toggleAlso({c:6,also:'futura'},'dedos');assert.equal(keep.also,'futura,dedos');assert.equal(alsoText(keep),'Capacidad no reconocida, Clarke · dedos')
const slot={c:6,id:'x',...routineEdit({min:5,practice:undefined})},row=b=>({rows:Object.fromEntries([[6,{options:[{id:'x',b}]}]])})
assert.equal(alsoText(routineExercise(row({c:6,also:'dedos'}),slot)),'','quitarlo en la rutina se respeta')
assert.equal(routineExercise(row({c:6}),{c:6,id:'x',...routineEdit({min:5,also:'registro'})}).also,'registro')
const ui=await build({stdin:{loader:'tsx',resolveDir:process.cwd(),contents:`import {renderToStaticMarkup as r} from 'react-dom/server'
 import {AlsoLine,AlsoPicker} from './app/AlsoFields'
 module.exports={line:b=>r(<AlsoLine b={b}/>),picker:(b,s)=>r(<AlsoPicker b={b} suggested={s} toggle={()=>{}}/>)}`},bundle:true,platform:'node',jsx:'automatic',write:false}),mod={}
new Function('module','require',ui.outputFiles[0].text)(mod,createRequire(import.meta.url))
assert.equal(mod.exports.line({c:6}),'');assert.match(mod.exports.line({c:6,also:'registro'}),/También trabaja · Registro/)
const picker=mod.exports.picker({c:6,also:'registro'},['dedos','registro']);assert.match(picker,/sugiere: Clarke · dedos\./);assert(!/>Articulación</.test(picker));assert.equal(picker.match(/aria-pressed="true"/g).length,1)
console.log('OK Ficha, edición, rutina y Estudio usan el mismo dato; la ficha no reescribe el historial.')
