// AIRE-008 · Dos distribuciones ficticias con el mismo tiempo.
import assert from 'node:assert/strict'
import {readdirSync,readFileSync} from 'node:fs'
import {model,summary,omit,shorten,replaceWindow,setPrimary,setPart,priorities,minutes,contextFrom,contextText,isReturn,fit} from './simulacion/semana.mjs'
import {reviewFixture} from './b743-fixture.mjs'
import {weekEvidence} from '../app/week.mjs'
const A=model('A'),B=model('B'),a=summary(A),b=summary(B),before=JSON.stringify([A,B])
for(const [x,times] of [[a,2],[b,1]]){
 assert.equal(x.priority,70)
 for(const p of priorities)assert.deepEqual([x.byPriority[p].minutes,x.byPriority[p].days.length],[14,times],p)
}
assert.deepEqual(a.parts,b.parts);assert.equal(a.total,b.total)
const rest=w=>w.days.map(d=>[d.kind,d.context,d.blocks.filter(x=>x.kind!=='priority')])
assert.deepEqual(rest(A),rest(B))
console.log('OK 70 min en cada modelo y 14 por objetivo, en dos ocasiones o en una; el resto es idéntico.')

const scale=A.days[0].blocks.find(x=>x.primary==='Coordinación')
assert(scale.also.length&&scale.noTempo&&!('bpm' in scale));assert(a.byPriority.Articulación.also.length)
assert.equal(a.total,A.days.flatMap(d=>d.blocks).reduce((n,x)=>n+minutes(x),0))
assert.equal(a.total,a.days.reduce((n,x)=>n+x.total,0))
console.log('OK Un ejercicio con dos objetivos suma una vez; el ejercicio sin BPM no recibe uno.')

const o=summary(omit(A,1))
assert.equal(o.total,a.total-a.days[1].total)
o.days.forEach((x,i)=>i!==1&&assert.deepEqual(x,a.days[i]))
assert.deepEqual([o.days[5].total,o.days[6].total,o.days[6].kind],[0,0,'rest'])
const ligado=w=>isReturn(w,2,w.days[2].blocks.find(x=>x.primary==='Ligado'))
assert.equal(ligado(A),true);assert.equal(ligado(omit(A,0)),false)
assert(!B.days.some((x,i)=>x.blocks.some(y=>isReturn(B,i,y))))
console.log('OK El día omitido no se compensa; el sexto sigue opcional y el descanso protegido.')

for(const w of [A,B])for(let limit=0;limit<=26;limit++){
 const s=shorten(w,0,limit),day=s.days[0]
 const total=day.blocks.reduce((n,x)=>n+minutes(x),0),old=w.days[0].blocks.reduce((n,x)=>n+minutes(x),0)
 assert(total<=limit);assert.equal(total+day.set.reduce((n,x)=>n+x.minutes,0),old)
 const pause=x=>x.reduce((n,y)=>n+y.rest,0);assert.equal(pause(day.blocks)+pause(day.set),pause(w.days[0].blocks))
 for(const x of day.blocks)assert.equal(x.rest,w.days[0].blocks.find(y=>y.exercise===x.exercise).rest)
}
assert.throws(()=>shorten(A,0,-1));assert.throws(()=>setPart(A,0,0,'rest',1.5))
console.log('OK Al acortar, cada minuto y cada pausa retirados quedan indicados.')

let varied=A;for(const [i,n] of [18,90,25,120,42].entries())varied=fit(varied,i,n)
const v=summary(varied)
varied.days.slice(0,5).forEach((x,i)=>{assert(v.days[i].total<=x.available);assert.equal(x.free,x.available-v.days[i].total)})
assert.deepEqual(varied.days[1].blocks,A.days[1].blocks,'más tiempo no añade trabajo')
assert.throws(()=>fit(A,0,1.5))
assert(!/repertorio|obra|frase de clase/i.test(JSON.stringify([A,B])))
console.log('OK Duraciones distintas cada día: el tiempo sobrante queda libre. Sin repertorio.')

const c=replaceWindow(A,2,'Clase'),e=replaceWindow(A,0,'Ensayo exigente')
assert.equal(c.days[2].context.length,1,'la clase de la agenda no se duplica');assert.match(contextText(c.days[2].context[0]),/no se suma/)
assert.equal(summary(e).total,a.total-14);assert.equal(e.days[0].context[0].planned,null);assert.match(contextText(e.days[0].context[0]),/desconocido/)
assert.equal(summary(setPrimary(A,0,1,'Fraseo')).byPriority.Fraseo.minutes,21)
assert.equal(JSON.stringify([A,B]),before)
console.log('OK Clase o ensayo ocupan el tramo sin inventar minutos; la semana original no cambia.')

const d=reviewFixture();d.ensayos.push({date:'2026-12-23',type:'Ensayo',title:'Ficticio'})
const raw=JSON.stringify(d),real=contextFrom(weekEvidence(d,'2026-12-23','2026-12-27'))
assert.equal(real.length,7);assert.equal(real.find(x=>x.date==='2026-12-23').activities,1);assert.equal(JSON.stringify(d),raw)
for(const f of readdirSync(new URL('../app',import.meta.url)))if(/\.(mjs|tsx?)$/.test(f))assert(!readFileSync(new URL('../app/'+f,import.meta.url),'utf8').includes('simulacion/'),f)
console.log('OK Lee el contexto de un diario ficticio sin modificarlo; la aplicación no usa la simulación.')
