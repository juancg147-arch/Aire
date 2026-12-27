import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {fixture} from './b4-fixture.mjs'
import {addDays,weekDays,addScheduledPlan} from '../app/agenda.mjs'
import {today,item} from '../app/model.js'
import {restoreDiary,currentDiary} from '../app/persistence.mjs'
import {exerciseId} from '../app/identity.mjs'
import {setCatalogPref,verificationSignature} from '../app/catalogue.mjs'
import {weekOptions,weekSettings,proposeWeek,applyWeek,storeWeek,selectedWeek} from '../app/week.mjs'
import {recentPractice,adviceFor} from '../app/week-advice.mjs'
import {validWeek} from '../app/week-config.mjs'
let group=0
const ok=x=>console.log('OK '+(++group)+' '+x)
const now=today(),start=addDays(weekDays(now)[0],7),week=weekDays(start)
const d=fixture(),w=weekSettings(d,start)
const legacy=structuredClone(w);delete legacy.priorities
assert(validWeek(legacy))
for(const priorities of [true,[],[1,2],Array(10).fill(1),Array(9).fill(false)])assert(!validWeek({...w,priorities}))
const old=structuredClone(d)
storeWeek(old,legacy)
assert.deepEqual(weekSettings(old,start),legacy)
ok('Configuración B7.1 preservada y prioridades validadas')
const demoCode=readFileSync('scripts/b72-demo.mjs','utf8').split('const contents=`')[1].split('const root=document')[0].split('const d=fixture()')[1]
const sample=new Function('fixture','weekSettings','weekOptions','weekDays','addDays','today','setCatalogPref','storeWeek','setDayLabel','const d=fixture()'+demoCode+';return d')(fixture,weekSettings,weekOptions,weekDays,addDays,today,setCatalogPref,storeWeek,(await import('../app/agenda.mjs')).setDayLabel)
assert(currentDiary(sample))
const restored=restoreDiary(JSON.parse(JSON.stringify(sample)))
const sampleW=weekSettings(restored,start)
const preview=proposeWeek(restored,sampleW)
const plain=proposeWeek(restored,{...sampleW,priorities:Array(10).fill(false)})
const full=selectedWeek(preview,week)
assert.equal(full.minutes,130);assert.equal(full.left,20)
for(const c of [4,6])assert(preview.goals[c].added>plain.goals[c].added)
assert.equal(preview.slots[6].minutes,0)
assert.equal(preview.goals[8].added,0)
assert.equal(preview.goals[6].reason.favorite,true)
assert.equal(selectedWeek(preview,week.slice(0,1)).minutes,25)
console.log('Ejemplo / sin prioridad',plain.goals.map(g=>g.added).join(','),'con prioridad',preview.goals.map(g=>g.added).join(','))
ok('Ejemplo de prueba y selección parcial sin aumentar minutos ni ocupar el descanso')
const x=structuredClone(d)
const a=weekSettings(x,start)
a.targets=a.targets.map((_,c)=>c===0||c===4?10:0);a.budgets=[5,0,0,0,0,0,0]
const y=structuredClone(x)
addScheduledPlan(y,{items:[{...item(0,0,5),group:0}],groups:[{title:'',pause:0}]},null,'Prevista',week[1])
assert.equal(proposeWeek(y,a).goals[4].added,5)
ok('Se prioriza el objetivo menos cubierto al descontar la agenda')
const prior=weekSettings(x,addDays(start,-7));prior.targets[4]=20
storeWeek(x,prior)
const session={done:true,date:addDays(start,-1),items:[item(4,0)],results:[{done:true,elapsed:300,rating:5}],after:7}
x.sessions.push(session);x.fatigueLimit=7
const b=proposeWeek(x,a,{now:start})
assert.equal(b.goals[4].prior.gap,.75);assert.equal(b.goals[4].added,5)
assert.equal(b.fatigue.alert,true);assert.equal(b.goals[4].target,10)
assert.equal(proposeWeek(x,a,{now:addDays(start,-1)}).goals[4].prior.gap,0)
session.results.push({done:true});session.items.push(item(4,1))
assert.equal(proposeWeek(x,a,{now:start}).goals[4].prior.gap,0)
ok('Comparación anterior solo con semana cerrada y tiempos disponibles')
session.after=0;x.fatigueLimit=0
assert.equal(recentPractice(x,start,start).fatigue.alert,true)
session.after=99
assert.notEqual(recentPractice(x,start,start).fatigue?.value,99)
const clean=structuredClone(d);clean.sessions=[]
assert.equal(recentPractice(clean,start,start).fatigue,null)
ok('Fatiga opcional con cero válido, valores ausentes y fuera de escala')
const m=structuredClone(d),opts=weekOptions(m),alt=opts[4].find(e=>e.method==='os'&&e.b.ref)
assert(alt)
const log=(offset,rating,done=true)=>({date:addDays(start,offset),done,items:[alt.b],results:[{done:true,rating,elapsed:60}]})
m.sessions.push(log(-28,5),log(1,5),log(-3,4,false))
const choose=()=>adviceFor(m,start,start,weekOptions(m)).options[4]
assert.equal(choose().byId.get(alt.id).last,null)
m.sessions.push(log(-27,4))
assert.equal(choose().best.id,alt.id)
m.sessions.push(log(-1,2))
assert.notEqual(choose().best.id,alt.id)
setCatalogPref(m,'exercise',alt.id,{favorite:true})
assert.equal(choose().best.id,alt.id);assert.equal(choose().best.source,'pending')
ok('Últimos 28 días, valoraciones y favorito explícito sin inventar verificación')
setCatalogPref(m,'method',alt.method,{favorite:true,edition:'Prueba',documentName:'Ejemplo'})
setCatalogPref(m,'exercise',alt.id,{favorite:false,verified:true,page:2,verifiedFor:verificationSignature(m,alt.b,2)})
assert.equal(choose().best.source,'user');assert.equal(choose().best.method,true)
setCatalogPref(m,'method',alt.method,{edition:'Otra edición'})
assert.equal(choose().byId.get(alt.id).source,'pending')
ok('Preferencia por método y caducidad de la comprobación al cambiar de edición')
const z=structuredClone(d)
const manual=weekSettings(z,start)
assert.notEqual(manual.exercises[1],exerciseId(z.sessions[0].items[0]))
manual.priorities[4]=true;manual.exercises[4]=alt.id
storeWeek(z,manual)
const before=JSON.stringify(z),review=proposeWeek(z,manual)
assert.equal(JSON.stringify(z),before)
assert.equal(review.goals[4].reason.id,alt.id)
assert.equal(weekSettings(z,addDays(start,7),undefined,true).priorities[4],true)
const date=review.slots.find(s=>s.chunks[4]).date
const changed=structuredClone(z)
changed.weeklyPlans[0].priorities[4]=false
assert.throws(()=>applyWeek(changed,review,[date],{approved:true}),/cambió/)
const receipt=applyWeek(z,review,[date],{approved:true})
assert.equal(receipt.added[0].p.items.find(b=>b.c===4).exerciseId,alt.id)
assert.deepEqual(z.sessions,d.sessions);assert(currentDiary(z))
ok('Elección manual y aprobación sin cambiar el historial ni aceptar una revisión obsoleta')
