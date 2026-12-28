// AIRE-007 · Práctica sin instrumento. Solo datos sintéticos.
import assert from 'node:assert/strict'
import {reviewFixture} from './b743-fixture.mjs'
import {setPractice,practiceModes,offInstrument} from '../app/practice-mode.mjs'
import {validBackup,logs} from '../app/practice.mjs'
import {key,begin,tempoAdvice} from '../app/engine.mjs'
import {exerciseId} from '../app/identity.mjs'
import {sessionTimes,addTimes} from '../app/clock.mjs'
import {weekEvidence,proposeWeek,weekOptions} from '../app/week.mjs'
import {loadTrend} from '../app/load-trend.mjs'
import {projection,filterDefaults,periodExport} from '../app/evolution.mjs'
import {qualityWindow} from '../app/week-quality.mjs'
import {addScheduledPlan,copyPlan,routineFromSession} from '../app/agenda.mjs'
import {catalogueEntries} from '../app/catalogue.mjs'
import {exerciseParameters} from '../app/parameters.mjs'

const now='2026-12-27',day='2026-12-24'
const base=reviewFixture(now),d=structuredClone(base)
const source=d.sessions.flatMap(s=>s.items).find(b=>b.c===6&&+b.bpm>0)
const make=(mode,min=10)=>setPractice({...structuredClone(source),min,group:0,slotId:undefined},mode)
assert.equal(exerciseId(make('sing')),exerciseId(source))
assert.notEqual(key(make('sing')),key(source))
assert.notEqual(key(make('sing')),key(make('finger')))
assert.equal(key(make('')),key(source))
assert.throws(()=>setPractice({},'telepatia'))
assert(offInstrument({practice:'codigo-futuro'}))
console.log('OK Misma identidad de ejercicio, condiciones separadas y registros antiguos sin cambios.')

const {p,c}=addScheduledPlan(d,{title:'Canto y digitación',items:[make('sing'),make('finger')],groups:[{title:'',pause:0}]},null,'Canto y digitación',day)
const s=begin(c,p,undefined,d.agenda.at(-1))
Object.assign(s,{date:day,done:true})
s.results.forEach(r=>Object.assign(r,{done:true,elapsed:600,timedPlay:500,timedRest:100,timedOther:0,rating:5,effort:9,bpm:source.bpm}))
const before=weekEvidence(d,day,now),trend=loadTrend(d,{start:'2026-12-21'},now),window=qualityWindow(d.sessions,source,'2026-12-21',now)
const p0=projection(d,filterDefaults(),now)
d.sessions.push(s)
assert(validBackup(d))
const after=weekEvidence(d,day,now)
assert.deepEqual(after.done,before.done)
const at=x=>x.days.find(v=>v.date===day)
assert.equal(at(after).playing,at(before).playing)
assert.equal(at(after).off,1000)
assert.deepEqual(loadTrend(d,{start:'2026-12-21'},now).recent.rows,trend.recent.rows)
assert.deepEqual(qualityWindow(d.sessions,source,'2026-12-21',now),window)
const advice=x=>tempoAdvice(source,logs(x.sessions))
assert.deepEqual(advice(d),advice(base))
console.log('OK No suma minutos, calidad, carga ni progresión de tempo a la práctica con instrumento.')

const t=sessionTimes(s)
assert.deepEqual([t.play,t.off,t.shortRest,t.total],[0,1000,200,1200])
assert.equal(addTimes([s,...base.sessions]).off,1000)
const p1=projection(d,filterDefaults(),now)
assert.equal(p1.times.play,p0.times.play)
assert.equal(p1.times.off,1000)
assert.equal(p1.times.total-p0.times.total,1200)
assert.equal(p1.effort.value,p0.effort.value)
const out=periodExport(p1).records.filter(x=>x.practice==='sing')
assert.equal(out.length,1)
assert.equal(out[0].times.off,500)
console.log('OK Tiempo con instrumento, sin instrumento y descanso separados y con total conservado.')

const future=structuredClone(base),plan=x=>addScheduledPlan(future,{items:x,groups:[{title:'',pause:0}]},null,'Futura','2026-12-29')
const planned=()=>weekEvidence(future,'2026-12-29',now).planned
const z=planned();plan([make('memory',15)])
assert.deepEqual(planned(),z)
assert.equal(weekEvidence(future,'2026-12-29',now).days[1].used-weekEvidence(base,'2026-12-29',now).days[1].used,15)
proposeWeek(future,{...base.weeklyPlans.at(-1)},{now,minute:0})
console.log('OK Lo planificado ocupa la jornada sin descontar el objetivo semanal de la técnica.')

assert.equal(copyPlan(p).items[0].practice,'sing')
assert.equal(routineFromSession(s,'final').items[1].practice,'finger')
assert(catalogueEntries(d).every(e=>!e.b.practice))
assert(weekOptions(d).flat().every(e=>!e.b.practice))
for(const k of Object.keys(practiceModes))assert(exerciseParameters(make(k)).compact.startsWith(practiceModes[k]))
console.log('OK Se conserva en copias y rutinas, y no altera las fichas de Biblioteca.')

// Caso acordado en #15: 12 min = 5 de emisión + 3 de escucha + 2 de descanso + 2 de otros.
const mixed={items:[make(''),make('listen')],results:[{sets:[],elapsed:540,timedPlay:300,timedRest:120,timedOther:120},{sets:[],elapsed:180,timedPlay:180,timedRest:0,timedOther:0}]}
const m=sessionTimes(mixed)
assert.deepEqual([m.play,m.off,m.rest,m.other,m.unknown,m.total],[300,180,120,120,0,720])
const legacy=sessionTimes({items:[make('')],results:[{sets:[],min:'12'}]})
assert.deepEqual([legacy.play,legacy.off,legacy.unknown,legacy.total],[0,0,720,720])
console.log('OK Caso de 12 min desglosado una sola vez; un total antiguo sigue sin clasificar.')
