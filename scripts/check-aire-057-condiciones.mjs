// AIRE-057 · Qué cambia entre dos condiciones (2A). Datos ficticios.
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {createRequire} from 'node:module'
import {mkdtempSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {cases,longCases,progressDiary,planned,now} from './aire-037-fixture.mjs'
import {exerciseFacts} from '../app/trainer.mjs'
import {attemptsOf,exerciseProgress,conditionChange} from '../app/progress.mjs'
import {progressReading,changeReading} from '../app/progress-text.mjs'
const read=c=>{const d=progressDiary([c]),facts=exerciseFacts(d,planned(c),now),attempts=attemptsOf(facts),progress=exerciseProgress(facts);return {d,facts,attempts,progress}}
const run=(b,days)=>read({id:'suelto',title:'Caso suelto',b,days}),set=(purpose,bpm,ok,attempt,more={})=>({purpose,bpm:String(bpm),ok:String(ok),attempt:String(attempt),...more}),done=(...sets)=>({done:true,sets})
const flex={c:4,sub:'Corcheas',reg:'Do4–Sol5',articulation:'Ligado'},change=(x,a=0,b=1)=>conditionChange(x.progress,x.attempts,a,b),text=(x,a=0,b=1)=>changeReading(x.progress,x.attempts,a,b),short=xs=>xs.map(x=>[x.axis,x.role,x.direction])
let pairs=0
for(const c of [...cases,...longCases]){
 const x=read(c),before=JSON.stringify([x.d,x.facts,x.progress]),n=x.progress.conditions.length
 for(let a=0;a<n;a++)for(let b=0;b<n;b++)if(a!==b){pairs++
  const v=change(x,a,b),back=change(x,b,a),t=text(x,a,b),known=new Set(x.attempts.map(y=>JSON.stringify([y.ref.sessionId,y.ref.index])))
  assert(v.changes.some(y=>y.role==='task'),c.id+': dos condiciones siempre difieren en algo')
  assert.deepEqual(back.changes.map(y=>[y.axis,y.from,y.to,y.direction]),v.changes.map(y=>[y.axis,y.to,y.from,y.direction&&({more:'less',less:'more'})[y.direction]]),c.id+': al revés dice lo contrario')
  assert(t.rows.every(y=>y.cells.some(Boolean)&&y.cells.every(z=>!z||z.refs.length&&z.refs.every(r=>known.has(JSON.stringify([r.sessionId,r.index]))))),c.id+': cada dato abre su registro')
  assert.doesNotMatch(JSON.stringify(t,(k,y)=>k==='refs'?undefined:y).replace('no cuál es mejor',''),/undefined|NaN|\[object|mejor|peor|difícil|dificultad|carga|domin|perdid|%/i,c.id)
 }
 assert.equal(JSON.stringify([x.d,x.facts,x.progress]),before,c.id+': solo lee')
}
assert(pairs>=16)
// Una dimensión sube y otra es distinta: se nombran las dos, sin resumen ni causa.
const two=read(cases.find(c=>c.id==='mas-rapido-menos-registro')),r=text(two)
assert.deepEqual(short(change(two).changes),[['tempo','task','more'],['register','task',null]]);assert.deepEqual(r.changes.map(x=>[x.label,x.detail]),[['Más rápido','96 BPM → 104 BPM'],['Registro · distinto','Do4–Sol5 → Do4–Mi5']]);assert.match(r.several,/no se puede atribuir/)
// El contexto se nombra aparte y con todos sus valores; si cambia dentro de una condición no tiene sentido único.
const rest=run(flex,[['2026-12-01',done(set('consolidate',96,3,3)),{rest:'10'}],['2026-12-04',done(set('consolidate',104,3,3)),{rest:'30'}]])
assert.deepEqual(short(change(rest).changes),[['tempo','task','more'],['rest','context','more']]);assert.deepEqual(text(rest).changes[1],{key:'rest',label:'Más descanso',detail:'10 s → 30 s',context:true})
const mixed=run(flex,[['2026-12-01',done(set('consolidate',96,3,3)),{rest:'10'}],['2026-12-02',done(set('consolidate',96,3,3)),{rest:'20'}],['2026-12-04',done(set('consolidate',104,3,3)),{rest:'30'}]])
assert.deepEqual([change(mixed).changes[1].direction,text(mixed).changes[1].detail],[null,'10 s o 20 s → 30 s'])
// Cero es un valor; ausente, no.
const zero=run({c:8,reg:'Do5'},[['2026-12-01',done(set('explore','',1,1)),{rest:'0'}],['2026-12-02',done(set('explore','',1,1)),{rest:'10'}],['2026-12-03',done(set('explore','',1,1)),{rest:''}]])
assert.deepEqual([change(zero,0,1).changes[0].direction,change(zero,0,1).level],['more','orientativa']);assert.deepEqual([change(zero,0,2).changes[0].oneSided,change(zero,0,2).changes[0].direction,change(zero,0,2).level],[true,null,'parcial']);assert.equal(text(zero,0,2).changes[0].detail,'0 s → sin indicar')
// Notas largas: más duración solo si ninguna nota baja.
const notes=on=>on.map((v,i)=>({id:'n'+i,note:['Do4','Mi4'][i],on:v,off:8,dynamic:'mf'})),long=(...ons)=>run({c:1,kind:'long',bpm:'',noteRoute:notes(ons[0])},ons.map((on,i)=>['2026-12-0'+(i+1),{done:true,noteRoute:notes(on)}]))
const held=long([8,8],[8,12],[12,8]);assert.deepEqual([change(held,0,1).changes[0].direction,change(held,1,2).changes[0].direction],['more',null]);assert.equal(change(held,0,1).reason,'sin-resultado');assert.match(text(held,0,1).note,/Falta un resultado/)
// Un cambio dentro de la dinámica se ve, aunque su forma breve sea la misma.
const swell=at=>[{...notes([8])[0],profile:[{at:0,level:'p'},{at,level:'f'},{at:100,level:'p'}]}],swells=run({c:1,kind:'long',bpm:'',noteRoute:swell(30)},[30,70].map((at,i)=>['2026-12-0'+(i+1),{done:true,noteRoute:swell(at)}]))
assert.deepEqual(text(swells).changes.map(x=>[x.label,x.detail]),[['Dinámica · distinta','p 0%→f 30%→p 100% → p 0%→f 70%→p 100%']])
// Lo contradictorio no compara resultados.
const odd=run(flex,[['2026-12-01',done(set('consolidate',96,3,3))],['2026-12-04',done(set('consolidate',104,5,3))]]);assert.equal(change(odd).reason,'recuento-contradictorio');assert.match(text(odd).note,/no cuadran/)
assert.throws(()=>change(two,0,0));assert.throws(()=>change(two,0,9))
console.log('OK '+pairs+' comparaciones nombran cada cambio, en su sentido y sin veredicto.')

const dir=mkdtempSync(join(process.cwd(),'node_modules/.aire-057-'))
try{
 const outfile=join(dir,'vista.cjs')
 await build({stdin:{contents:"export {createElement as h} from 'react';export {renderToStaticMarkup as render} from 'react-dom/server';export {ConditionChange,IndividualReading} from './app/LearningHistory'",resolveDir:process.cwd(),loader:'tsx'},bundle:true,jsx:'automatic',platform:'node',format:'cjs',outfile,external:['react','react-dom'],define:{'process.env.NODE_ENV':'"production"'}})
 const {h,render,ConditionChange,IndividualReading}=createRequire(import.meta.url)(outfile),view=x=>render(h(ConditionChange,{progress:x.progress,attempts:x.attempts,conditions:progressReading(x.progress,x.attempts).conditions,open:()=>()=>{}}))
 assert.match(view(two),/96 BPM → 104 BPM/,'de la anterior a la más reciente')
 assert.match(view(read(cases.find(c=>c.id==='exploracion-lograda'))),/96 BPM → 116 BPM/,'el mismo día, por orden de aparición');assert.match(view(read(cases.find(c=>c.id==='exploracion-lograda'))),/No consta/)
 const page=id=>{const c=cases.find(c=>c.id===id),d=progressDiary([c]);return render(h(IndividualReading,{d,b:planned(c),now,drill:()=>{}}))}
 assert.match(page('exploracion-lograda'),/<details><summary>Comparar dos condiciones/);assert.doesNotMatch(page('sin-reevaluar'),/Comparar dos/)
 console.log('OK La comparación está plegada y solo aparece si hay dos condiciones.')
}finally{rmSync(dir,{recursive:true,force:true})}
