// AIRE-058 · Notas largas, nota a nota e intento a intento (2B). Datos ficticios.
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {createRequire} from 'node:module'
import {mkdtempSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {cases,longCases,progressDiary,planned,now} from './aire-037-fixture.mjs'
import {exerciseFacts,noteFacts} from '../app/trainer.mjs'
import {attemptsOf,exerciseProgress,noteProgress,noteStates} from '../app/progress.mjs'
import {progressReading} from '../app/progress-text.mjs'
import {historyKey} from '../app/evolution.mjs'
import {contentCounts} from '../app/coverage.mjs'
const route=['Do4','Mi4','Sol4','Do4'].map((note,i)=>({id:'n'+i,note,on:8,off:8,dynamic:'mf'}))
const written=(f,more={})=>({done:true,noteRoute:route.map((x,i)=>({...x,...f[i]})),...more})
const past=(i,x)=>({...route[i],attemptId:'antes-'+i,...x})
const run=(...results)=>{
 const c={id:'larga',title:'Larga ficticia',b:{c:1,kind:'long',bpm:'',noteRoute:route},days:results.map((r,i)=>['2026-12-'+String(i*2+1).padStart(2,'0'),r])}
 const d=progressDiary([c]),b=planned(c),before=JSON.stringify(d),facts=exerciseFacts(d,b,now),records=noteFacts(d,b,now),attempts=attemptsOf(facts),progress=exerciseProgress(facts)
 assert.equal(JSON.stringify(d),before,'solo lee');return {c,d,b,facts,records,attempts,progress,read:()=>progressReading(progress,attempts,records)}
}
const x=run(written([{actualOn:8,actualOff:8,mark:'Bien'},{actualOn:5,actualOff:0},{mark:'Omitida'},{}]),
 written([{actualOn:8,actualOff:0,attempts:[past(0,{actualOn:4,actualOff:3,mark:'Descartada'})]},{actualOn:9},{actualOn:8,mark:'Descartada'},{mark:'Revisar'}]))
const [one,two]=x.records
assert.deepEqual([one,two].map(r=>r.notes.map(n=>n.state)),[['hecha','corta','omitida','no-consta'],['hecha','hecha','descartada','sin-tiempo']])
// Cada intento conserva lo suyo; un descanso de 0 es un dato y uno sin anotar no.
assert.deepEqual(two.notes[0].attempts.map(a=>[a.order,a.on,a.off,a.mark]),[[1,4,3,'Descartada'],[2,8,0,null]])
assert.deepEqual([one.notes[1].attempts[0].off,two.notes[1].attempts[0].off],[0,null])
// Lo previsto no se da por hecho.
assert.deepEqual([one.notes[3].on,one.notes[3].attempts],[8,[]])
const p=noteProgress(x.progress.conditions[0],x.records)
assert.deepEqual(p.records.map(r=>[r.played,r.rested,r.withTime,r.withRest]),[[13,8,2,2],[29,3,3,1]])
// Dos Do4 en el recorrido son dos notas.
assert.deepEqual(p.notes.map(n=>[n.position,n.note,n.states.hecha,n.refs.length]),[[1,'Do4',2,2],[2,'Mi4',1,2],[3,'Sol4',0,2],[4,'Do4',0,1]])
for(const n of p.notes)assert.equal(noteStates.reduce((a,s)=>a+n.states[s],0),2,'cada registro cuenta una vez')
// La misma cuenta que «cuánto de lo previsto consta».
for(const r of x.records){const s=x.d.sessions.find(s=>historyKey(x.d,s)===r.ref.sessionId),c=contentCounts(s.items[r.ref.index],s.results[r.ref.index]),n=k=>r.notes.filter(y=>y.state===k).length;assert.deepEqual([n('hecha'),n('omitida')],[c.done,c.omitted])}
const [seen]=x.read().conditions,line=i=>seen.notes.notes[i]
assert.equal(seen.brief,'3 dic: 2 de 4 notas con la duración prevista · 1 marcada sin tiempo · 1 solo descartada');assert.equal(seen.state,'Se lee nota a nota')
assert.match(line(0).detail,/tocada 4 s, descanso 3 s, descartada \/ tocada 8 s, descanso 0 s/);assert.match(line(1).detail,/tocada 9 s, descanso sin anotar · Por registros: 1 más corta/);assert.match(seen.notes.times,/29 s tocados en 3 notas y 3 s de descanso en 1 nota/)
assert.doesNotMatch(JSON.stringify(seen,(k,v)=>k==='refs'?undefined:v),/undefined|NaN|null|\[object|%|domin|perdid|media/i)
// El tiempo global no se reparte: sin anotación por nota no hay lectura por nota.
const whole=run({done:true,noteRoute:route,secs:300,play:200});assert.equal(noteProgress(whole.progress.conditions[0],whole.records),null);assert(whole.records.every(r=>r.notes.every(n=>n.state==='no-consta')))
// Una nota omitida o descartada no acredita tiempo efectivo de una nota hecha.
const none=run(written([{mark:'Omitida'},{mark:'Omitida'},{mark:'Omitida'},{mark:'Omitida'}]));assert.deepEqual([noteProgress(none.progress.conditions[0],none.records).records[0].played],[null]);assert.match(none.read().conditions[0].notes.times,/ninguno/)
// Fuera de las notas largas no cambia nada.
for(const c of cases){const d=progressDiary([c]);assert.deepEqual(noteFacts(d,planned(c),now),[],c.id)}
for(const c of longCases){const d=progressDiary([c]),b=planned(c),f=exerciseFacts(d,b,now);assert.doesNotThrow(()=>progressReading(exerciseProgress(f),attemptsOf(f),noteFacts(d,b,now)),c.id)}
console.log('OK Cada nota larga se lee por separado, con lo previsto aparte y sin repartir el tiempo global.')

const dir=mkdtempSync(join(process.cwd(),'node_modules/.aire-058-'))
try{
 const outfile=join(dir,'vista.cjs')
 await build({stdin:{contents:"export {createElement as h} from 'react';export {renderToStaticMarkup as render} from 'react-dom/server';export {IndividualReading} from './app/LearningHistory'",resolveDir:process.cwd(),loader:'tsx'},bundle:true,jsx:'automatic',platform:'node',format:'cjs',outfile,external:['react','react-dom'],define:{'process.env.NODE_ENV':'"production"'}})
 const {h,render,IndividualReading}=createRequire(import.meta.url)(outfile),view=y=>render(h(IndividualReading,{d:y.d,b:y.b,now,drill:()=>{}}))
 assert.match(view(x),/<details><summary>Nota a nota/);assert.match(view(x),/no se reparte entre notas/);assert.doesNotMatch(view(whole),/Nota a nota/)
 console.log('OK «Nota a nota» está plegado y solo aparece si hay notas anotadas.')
}finally{rmSync(dir,{recursive:true,force:true})}
