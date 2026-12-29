// AIRE-060 · Un ejercicio a lo largo del tiempo (entrega 3). Datos ficticios.
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {createRequire} from 'node:module'
import {mkdtempSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {cases,longCases,progressDiary,planned,now} from './aire-037-fixture.mjs'
import {exerciseFacts,noteFacts} from '../app/trainer.mjs'
import {attemptsOf,exerciseProgress,periodProgress} from '../app/progress.mjs'
import {progressReading,periodReading} from '../app/progress-text.mjs'
const run=(b,days)=>{
 const c=days?{id:'tiempo',title:'Periodo ficticio',b,days}:b,d=progressDiary([c]),x=planned(c),facts=exerciseFacts(d,x,now),records=noteFacts(d,x,now),attempts=attemptsOf(facts),{conditions}=progressReading(exerciseProgress(facts),attempts,records),before=JSON.stringify([d,facts])
 return {conditions,facts,records,at:(from,to=now)=>{const r=[periodProgress(facts,{from,to}),periodReading(facts,conditions,records,{from,to})];assert.equal(JSON.stringify([d,facts]),before,'solo lee');return r}}
}
const set=(purpose,bpm,ok,attempt,more={})=>({purpose,bpm:String(bpm),ok:String(ok),attempt:String(attempt),...more}),day=(...sets)=>({done:true,sets}),flex={c:4,sub:'Corcheas',reg:'Do4–Sol5',articulation:'Ligado'}
const group=(t,k)=>t.groups.find(g=>g.key===k)
const x=run(flex,[['2026-10-01',day(set('consolidate',80,3,3))],['2026-11-02',day(set('consolidate',96,3,3))],['2026-12-01',day(set('check',96,2,3))],['2026-12-04',day(set('explore',104,1,2))],['2026-12-26',day(set('check',96,3,3,{outcome:'yes'}),set('explore',104,2,3))]])
const [p,t]=x.at('2026-12-02')
// La comprobación se mide desde su referencia; la de 80 BPM es un hueco, no una pérdida.
assert.deepEqual([t.summary,group(t,'checked').lines.map(y=>[y.label,y.value])],['2 días con registro',[['96 BPM','Se mantuvo']]]);assert.match(group(t,'checked').lines[0].detail,/^26 dic, 25 días después: 3\/3 limpios, conseguido$/)
assert.deepEqual(group(t,'untouched').lines.map(y=>[y.label,y.detail,y.value]),[['80 BPM','Última vez 1 oct','Hace 87 días']]);assert.match(group(t,'untouched').note,/hueco/)
assert.deepEqual(group(t,'worked').lines.map(y=>[y.label,y.detail,y.value]),[['104 BPM','Exploración 3/5 · Primera vez en este periodo','2 días']])
// La pausa: días sin registro, y lo de antes y lo de después en la misma condición.
assert.deepEqual([p.pause.left,p.pause.back,p.pause.days],['2026-12-04','2026-12-26',21]);assert.deepEqual(group(t,'pause').lines.map(y=>[y.label,y.detail]).sort(),[['104 BPM','Antes, 4 dic: Exploración 1/2 · Al volver: Exploración 2/3'],['96 BPM','Antes, 1 dic: Comprobación 2/3 · Al volver: Comprobación 3/3']])
// Con recuentos y sin respuesta de Juan se dan los recuentos: no se dice que se mantuvo.
const nov=x.at('2026-11-15','2026-12-02');assert.deepEqual(group(nov[1],'checked').lines[0].value,'2/3')
// Un periodo pasado no sabe lo que vino después.
assert(!nov[0].conditions.some(c=>c.last>'2026-12-02')&&!JSON.stringify(nov[1]).includes('104 BPM'));assert.equal(nov[0].pause.days,28)
// Sin registros en el periodo no hay pausa cerrada ni juicio.
const quiet=x.at('2026-12-27');assert.deepEqual([quiet[0].days,quiet[0].pause,quiet[1].summary],[0,null,'Sin registros de este ejercicio en el periodo. El último es del 26 dic.']);assert.deepEqual(quiet[1].groups.map(g=>g.key),['untouched'])
assert.equal(x.at('','2026-09-01')[1].summary,'Sin registros de este ejercicio en el periodo.')
// Todo el historial no deja huecos, y días seguidos no son una pausa.
assert(x.at('')[0].conditions.every(c=>c.inside));assert.equal(run(flex,[['2026-12-01',day(set('explore',96,1,2))],['2026-12-02',day(set('explore',96,2,2))]]).at('')[0].pause,null)
// «Sigue costando» se cita tal cual.
const hard=run(flex,[['2026-12-01',day(set('consolidate',96,3,3))],['2026-12-10',{...day(set('explore',96,1,2)),returned:'hard'}]]);assert.equal(group(hard.at('2026-12-02')[1],'checked').lines[0].value,'Sigue costando')
// Con otro trabajo relacionado ese día y sin orden conocido no hay comprobación, aunque se anotara «Conseguido».
const said=id=>{const c=structuredClone(cases.find(c=>c.id===id));c.days.at(-1)[1].sets[0].outcome='yes';const y=run(c);return {state:exerciseProgress(y.facts).conditions[0].retention.state,groups:y.at('2026-12-01')[1]}}
const loose=said('intervencion-misma-sesion'),seen=group(loose.groups,'unordered').lines[0];assert.equal(loose.state,'observado');assert.equal(group(loose.groups,'checked'),undefined);assert.doesNotMatch(JSON.stringify(loose.groups),/Se mantuvo/)
assert.equal(seen.value,'4/5');assert.match(seen.detail,/^4 dic, 3 días después: 4\/5 limpios, conseguido$/);assert.equal(seen.refs.length,2)
const firm=said('otra-tecnica-misma-sesion');assert.equal(firm.state,'comprobado');assert.equal(group(firm.groups,'checked').lines[0].value,'Se mantuvo');assert.equal(group(firm.groups,'unordered'),undefined)
// Una vuelta ordenada no tapa otra sin orden conocido, ni en el mismo periodo ni si la ordenada quedó fuera.
{const c=structuredClone(cases.find(c=>c.id==='intervencion-misma-sesion')),[base,near]=c.days,late=structuredClone(near);late[0]='2026-12-09';late[1].sets[0].outcome='yes';c.days=[base,near.slice(0,2),late]
 const y=run(c),[all,both]=y.at('2026-12-01'),[only,alone]=y.at('2026-12-06');assert.deepEqual(all.conditions[0].returns.map(z=>[z.date,z.ordered]),[['2026-12-04',true],['2026-12-09',false]])
 const row=group(both,'checked').lines[0];assert.equal(row.value,'4/5');assert.match(row.detail,/^4 dic, 3 días después: 4\/5 limpios · 9 dic, 5 días después: 4\/5 limpios, conseguido \(sin orden conocido: no cuenta\)$/);assert.equal(new Set(row.refs.map(z=>z.sessionId)).size,3);assert.equal(group(both,'unordered'),undefined)
 assert.deepEqual(only.conditions[0].returns.map(z=>[z.date,z.ordered]),[['2026-12-09',false]]);assert.equal(group(alone,'worked'),undefined);assert.match(group(alone,'unordered').lines[0].detail,/^9 dic, 5 días después: 4\/5 limpios, conseguido$/);assert.equal(new Set(group(alone,'unordered').lines[0].refs.map(z=>z.sessionId)).size,2)
 assert.doesNotMatch(JSON.stringify([both,alone]),/Se mantuvo/)}
// Recuento y respuesta del mismo registro son una sola vuelta, con las dos evidencias; dos registros siguen siendo dos.
{const c=structuredClone(cases.find(c=>c.id==='retorno-explorando')),back=c.days.at(-1)[1];back.sets[0].purpose='check';back.returned='held'
 const [q,r]=run(c).at('2026-12-01'),row=group(r,'checked').lines[0];assert.equal(q.conditions[0].returns.length,2);assert.equal(row.detail.match(/después/g).length,1);assert.match(row.detail,/^4 dic, 3 días después: \d+\/\d+ limpios.* y «Se conserva»$/);assert.equal(row.value,'Se mantuvo')}
let n=0
for(const c of [...cases,...longCases]){const y=run(c);for(const [from,to] of [['',now],['2026-12-01',now],['2026-12-03','2026-12-10'],['2026-12-27',now]]){n++
 const [q,r]=y.at(from,to),known=new Set(y.facts.observations.map(o=>o.ref.sessionId+'|'+o.ref.index))
 assert(q.conditions.every(z=>y.conditions.some(w=>w.key===z.position)),c.id);assert(r.groups.every(g=>g.lines.every(l=>l.refs.length&&l.refs.every(z=>known.has(z.sessionId+'|'+z.index)))),c.id+': cita registros')
 assert.equal(q.conditions.length,new Set(r.groups.filter(g=>g.key!=='pause').flatMap(g=>g.lines.map(l=>l.key))).size,c.id+': cada condición está en un solo grupo')
 assert.doesNotMatch(JSON.stringify(r,(k,v)=>k==='refs'?undefined:v).replace('no dice si se ha perdido',''),/undefined|NaN|null|\[object|%|domin|perdid|retro|empeor|mejor/i,c.id)
}}
console.log('OK '+n+' periodos ficticios: comprobado, trabajado, huecos y pausas, sin juzgar.')

const dir=mkdtempSync(join(process.cwd(),'node_modules/.aire-060-'))
try{
 const outfile=join(dir,'vista.cjs')
 await build({stdin:{contents:"export {createElement as h} from 'react';export {renderToStaticMarkup as render} from 'react-dom/server';export {PeriodProgress} from './app/LearningHistory'",resolveDir:process.cwd(),loader:'tsx'},bundle:true,jsx:'automatic',platform:'node',format:'cjs',outfile,external:['react','react-dom'],define:{'process.env.NODE_ENV':'"production"'}})
 const {h,render,PeriodProgress}=createRequire(import.meta.url)(outfile),view=render(h(PeriodProgress,{facts:x.facts,conditions:x.conditions,records:x.records,now,open:()=>()=>{}}))
 assert.match(view,/Últimas 4 semanas/);assert.match(view,/Se mantuvo/);assert.match(view,/Al volver tras la pausa/)
 console.log('OK El periodo se elige en la propia lectura.')
}finally{rmSync(dir,{recursive:true,force:true})}
