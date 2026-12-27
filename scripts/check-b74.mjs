import assert from 'node:assert/strict'
import {reviewFixture} from './b74-fixture.mjs'
import {weekOptions,weekSettings,weekExercise,proposeWeek,applyWeek,undoWeek,minimumMinutes} from '../app/week.mjs'
import {reviewWeek,carryReview} from '../app/week-review.mjs'
import {validWeek} from '../app/week-config.mjs'
import {recipe,cleanPlannedRoute,technicalLabel} from '../app/week-technical.mjs'
import {frame,freeze,startClock,begin,key} from '../app/engine.mjs'
import {noteRoute,routeSeconds} from '../app/notes.mjs'
import {currentDiary,restoreDiary} from '../app/persistence.mjs'
import {conditions} from '../app/evolution.mjs'
import {importV9,reconstruct} from '../app/entities/codec.mjs'
let n=0
const ok=x=>console.log('OK '+(++n)+' '+x)
const now='2026-12-21',d=reviewFixture(now),old=JSON.stringify(d),w=weekSettings(d,now),opts=weekOptions(d)
const review=(x=d,a=w)=>reviewWeek(x,a,{now}).technical
const set=(a,c,patch)=>({...a,settings:recipe(a,c,patch)})
const advise=review()
assert.equal(advise[1].fields.noteRoute[1].on,11)
assert.equal(advise[6].fields.attempt,4)
assert.equal(advise[4].fields.reg,'Do4 a Sol4')
assert.equal(adviceDays(advise[4]),2)
function adviceDays(t){return new Set(t.days).size}
assert.equal(JSON.stringify(d),old)
ok('Dos días distintos de notas largas, registro declarado e intentos correctos')
const change=(edit)=>{const copy=structuredClone(d);edit(copy,copy.sessions.at(-1));return review(copy)}
assert.equal(change((x,s)=>s.results[0].noteRoute[0].actualOn=1)[1].fields,null)
assert.equal(change((x,s)=>s.results[0].noteRoute[0].mark='Descartada')[1].fields,null)
assert.equal(change((x,s)=>s.results[0].noteRoute[0].mark='Revisar')[1].fields.noteRoute[0].off,10)
assert.equal(change((x,s)=>s.partial=true)[1].fields,null)
assert.equal(change(x=>x.sessions[1].results[0].ok=2)[6],null)
assert.equal(change(x=>x.sessions[1].results[0].rating=1)[6].fields.attempt,2)
assert.equal(change((x,s)=>s.results[1].reg='otro')[4],null)
const alert=change((x,s)=>s.after=8)
assert.equal(alert[1].fields,null);assert.equal(alert[6],null);assert.equal(alert[4],null)
assert.equal(change(x=>x.sessions[1].results[0].roundAttempts=[{mark:'discarded',complete:true,round:1}])[6],null)
const profileChange=change(x=>{for(const s of x.sessions.slice(-2))for(const n of s.results[0].noteRoute){n.dynamic='mp';n.profile=[{at:0,level:'mp'},{at:100,level:'mp'}]}})
assert.equal(profileChange[1].fields.noteRoute[0].dynamic,'mp')
assert.equal(profileChange[1].fields.noteRoute[0].on,8)
assert.equal(change(x=>{for(const s of x.sessions.slice(-2))s.results[0].noteRoute[0].note='Re5'})[1],null)
ok('Dinámica solo con la misma secuencia y sin usar repeticiones descartadas')
ok('Sin aumento por datos insuficientes, intentos descartados, registros distintos o aviso de fatiga')
const updated=set(w,1,advise[1].fields),route=updated.settings[1].noteRoute
assert(validWeek(updated));assert.deepEqual(route.map(x=>x.on),[9,11,9])
assert.deepEqual(route.map(x=>x.off),[8,10,8]);assert(route.every(x=>x.profile[1].at===60))
for(const bad of [{mark:'Bien'},{actualOn:4},{attempts:[]},{id:'nota1'},{on:0},{profile:[{at:0,level:'mf',extra:{}},{at:100,level:'f'}]}]){
 const copy=structuredClone(updated);Object.assign(copy.settings[1].noteRoute[0],bad)
 assert.equal(validWeek(copy),false)
}
assert(!validWeek(set(w,4,{attempt:-1})));assert(!validWeek(set(w,4,{unknown:1})))
const wrong=structuredClone(updated);wrong.exercises[1]='otro';assert(!validWeek(wrong))
assert.equal(cleanPlannedRoute(d.sessions.at(-1).results[0].noteRoute)[0].mark,undefined)
ok('Identidad y perfil individual conservados, sin importar resultados como prescripción')
function planOne(cfg,c){
 const one={...cfg,budgets:[15,0,0,0,0,0,0],targets:cfg.targets.map((_,j)=>j===c?10:0)}
 const preview=proposeWeek(d,one,{now})
 assert.throws(()=>applyWeek(d,preview,[now],{now}))
 const receipt=applyWeek(d,preview,[now],{approved:true,now})
 const {p,o}=receipt.added[0]
 return {receipt,s:begin(null,p,undefined,o)}
}
const {s,receipt}=planOne(updated,1)
assert.equal(routeSeconds(noteRoute(s.items[0])),55)
assert(startClock(s,1000));const middle=frame(s,10000)
assert(middle.q.resting);assert.equal(middle.play,9)
const done=frame(s,56000);freeze(s,done)
assert.equal(done.play,29);assert.equal(done.rest,26);assert.equal(done.q.i,3)
assert.equal(s.results[0].noteRoute[1].actualOn,11)
assert.equal(s.results[0].noteRoute[1].profile[1].at,60)
assert.equal(noteRoute(weekExercise(w,opts,1))[1].on,10)
assert.equal(reviewWeek(d,updated,{now}).technical[1],null)
assert(currentDiary(d))
const {snapshot}=await importV9(JSON.stringify(d))
assert.deepEqual((await reconstruct(snapshot)).weeklyPlans,d.weeklyPlans)
assert.deepEqual(restoreDiary(JSON.parse(JSON.stringify(d))).weeklyPlans,d.weeklyPlans)
assert.deepEqual(carryReview(d,{...w,start:'2026-12-28'}).settings,updated.settings)
undoWeek(d,receipt)
ok('Reloj de tres notas, perfil al 60 %, historial, copia y continuidad entre semanas')
const series=set(w,6,{...advise[6].fields,play:10,rest:7,articulation:'Picado',sub:'Corcheas',dynamic:'mp'})
const row=weekExercise(series,opts,6)
assert.equal(minimumMinutes(row),2);assert(technicalLabel(row).includes('4 rep.'))
const short=proposeWeek(d,{...series,budgets:[1,0,0,0,0,0,0]},{now})
assert.equal(short.goals[6].added,0)
const timed=planOne(series,6)
timed.s.items[0].countdownSeconds=0
assert(startClock(timed.s,1000));const result=frame(timed.s,69000)
assert.equal(result.play,40);assert.equal(result.rest,28);assert.equal(result.roundAttempts.length,4)
assert.equal(timed.s.prescription[0].articulation,'Picado')
assert.notEqual(key(row),key({...row,articulation:'Ligado'}))
assert.notEqual(key(row),key({...row,dynamic:'p'}))
assert(conditions([{b:row,r:{},date:now}])[0].label.includes('Picado'))
assert.equal(JSON.stringify(d.sessions),JSON.stringify(JSON.parse(old).sessions))
undoWeek(d,timed.receipt)
ok('Cuatro repeticiones cronometradas, tiempos mínimos y condiciones diferenciadas en Evolución')
