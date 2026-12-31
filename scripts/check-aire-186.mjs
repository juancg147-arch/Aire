// AIRE-186 · Orden personal de los ejercicios en la propuesta semanal. Datos ficticios.
import assert from 'node:assert/strict'
import {reviewFixture} from './b74-fixture.mjs'
import {compose,composeWeek,habitual,proposeWeek,exchangeWeek,applyWeek,undoWeek,weekOptions,weekSettings} from '../app/week.mjs'
import {rhythmOptions} from '../app/week-rhythm.mjs'
import {total} from '../app/blocks.mjs'
import {categories,item} from '../app/model.js'

const same=(a,b,m)=>assert.deepEqual(a,b,m)
const cs=p=>p.items.map(b=>b.c)
const exercises=categories.map((_,c)=>item(c,0)),config={block:25,pause:5}
const day=x=>categories.map((_,c)=>x[c]||0)
const position=c=>habitual.indexOf(c)
const sorted=p=>cs(p).every((c,i,a)=>!i||position(a[i-1])<position(c))

// Todas las técnicas, una sola vez, y el orden que pidió Juan.
same([...habitual].sort((a,b)=>a-b),categories.map((_,c)=>c))
same(habitual.filter(c=>[1,2,3,9,4,5].includes(c)),[1,2,3,9,4,5])
const full=day(categories.map(()=>5)),before=structuredClone(exercises)
same(cs(composeWeek(full,exercises,config)),habitual)
same(exercises,before,'no toca los ejercicios')

// Días incompletos: solo lo que hay, sin añadir nada.
same(cs(composeWeek(day({9:5,4:10}),exercises,config)),[9,4])
same(cs(composeWeek(day({9:5}),exercises,config)),[9])
assert.equal(composeWeek(day({}),exercises,config),null)
const noPedals=day({1:10,3:10,4:15,6:10})
same(composeWeek(noPedals,exercises,config),compose(noPedals,exercises,config),'sin pedales, todo igual que antes')

// Minutos, tandas, pausas, total y título no cambian nunca. Si el orden pide otra tanda, el día se queda como estaba.
const tight=day({4:20,5:15,9:10})
same(composeWeek(tight,exercises,config),compose(tight,exercises,config))
let moved=0,kept=0
const steps=[0,5,10,15,20]
for(const a of steps)for(const b of steps)for(const c of steps)for(const p of steps.slice(1))for(const block of [20,25,30]){
 const chunks=day({3:a,4:b,5:c,9:p}),cfg={block,pause:5}
 const old=compose(chunks,exercises,cfg),now=composeWeek(chunks,exercises,cfg)
 assert.equal(total(now),total(old));same(now.groups,old.groups);assert.equal(now.title,old.title)
 same(now.items.map(x=>[x.c,x.min]).sort((x,y)=>x[0]-y[0]),old.items.map(x=>[x.c,x.min]))
 now.groups.forEach((_,g)=>assert(now.items.filter(x=>x.group===g).reduce((n,x)=>n+x.min,0)<=block))
 if(b||c)sorted(now)?moved++:(same(now,old),kept++)
}
assert(moved>kept&&kept>0)

// En la semana: mismo reparto y mismos totales que con el orden anterior; aplicar y deshacer siguen exactos.
const now='2026-12-28',start='2027-01-11',d=reviewFixture(now),saved=JSON.stringify(d)
const choices=weekOptions(d),w=weekSettings(d,start,choices)
w.exercises=choices.map(x=>x[0]?.id||'')
w.targets=[0,30,10,20,40,30,20,15,10,20];w.budgets=w.budgets.map(()=>60)
const p=proposeWeek(d,w,{now,choices})
const withPedals=p.slots.filter(s=>s.chunks[9]&&s.plan.items.length>1)
assert(withPedals.length>0)
for(const s of p.slots.filter(s=>s.plan)){
 assert.equal(total(s.plan),s.minutes);assert(s.minutes<=s.available);assert(sorted(s.plan))
 same(categories.map((_,c)=>s.plan.items.filter(b=>b.c===c).reduce((n,b)=>n+b.min,0)),s.chunks)
}
same(proposeWeek(d,w,{now,choices}),p,'repetirlo da lo mismo')
assert.equal(JSON.stringify(d),saved,'proponer no escribe')
const dates=p.slots.filter(s=>s.plan).map(s=>s.date)
// Un intercambio también conserva el orden, incluido uno que mueve los pedales de día.
const x=structuredClone(w);x.targets=day({1:20,3:10,4:20,5:20,9:10});x.budgets=x.budgets.map(()=>30)
const q=proposeWeek(d,x,{now,choices}),open=q.slots.filter(s=>s.plan).map(s=>s.date)
const offer=rhythmOptions(q,open).find(o=>o.moves.some(m=>m.c===9))
assert(offer,'hay un intercambio con pedales')
for(const s of exchangeWeek(q,open,offer.id).slots)if(s.plan){assert(sorted(s.plan));assert.equal(total(s.plan),s.minutes)}
const plans=JSON.stringify(d.standalone),sessions=JSON.stringify(d.sessions)
const receipt=applyWeek(d,p,dates,{approved:true,now})
same(receipt.added.map(x=>cs(x.p)),p.slots.filter(s=>s.plan).map(s=>cs(s.plan)),'se guarda el orden revisado')
assert.equal(JSON.stringify(d.sessions),sessions,'las sesiones guardadas no cambian')
undoWeek(d,receipt)
assert.equal(JSON.stringify(d.standalone),plans)
console.log('AIRE-186 · orden personal en la semana · '+moved+' días reordenados y '+kept+' sin cambio para no añadir tandas')
