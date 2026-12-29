// AIRE-059 · Registro: cinco facetas por separado (2C). Datos ficticios.
import assert from 'node:assert/strict'
import {cases,longCases,progressDiary,planned,now} from './aire-037-fixture.mjs'
import {exerciseFacts,noteFacts} from '../app/trainer.mjs'
import {registerProgress} from '../app/progress.mjs'
import {registerReading} from '../app/progress-text.mjs'
const run=(b,days)=>{const c={id:'reg',title:'Registro ficticio',b,days},d=progressDiary([c]),x=planned(c),before=JSON.stringify(d),facts=exerciseFacts(d,x,now),records=noteFacts(d,x,now),r=registerProgress(facts,records),t=registerReading(facts,records);assert.equal(JSON.stringify(d),before,'solo lee');return {r,t}}
const high={c:8,reg:'Do5–Mi6',bpm:''},done=x=>({done:true,...x})
const {r,t}=run(high,[['2026-12-01',done({regReached:'Mi6',regControlled:'La5'})],['2026-12-03',done({regReached:'Do6'})],['2026-12-05',done({regReached:'Do6',regControlled:'La5'})]])
// Llegar no arrastra controlar, ni al revés; el último no tiene por qué ser el más agudo.
assert.deepEqual(r.facets.map(f=>[f.key,f.last.note,f.notes.map(n=>[n.note,n.days])]),[['regReached','Do6',[['Mi6',1],['Do6',2]]],['regControlled','La5',[['La5',2]]]])
assert.deepEqual(r.absent,['regArticulated','regDynamic','regFunctional'])
assert.deepEqual(t.lines.map(x=>[x.label,x.value,x.refs.length]),[['Alcanzado','Do6',3],['Controlado','La5',2]]);assert.equal(t.absent,'Sin anotar: articulado, dinámico, funcional. No significa que no salga.');assert.match(t.lines[0].detail,/Última vez 5 dic · Mi6, 1 día · Do6, 2 días/)
// Dos registros el mismo día son un día; dos nombres de la misma altura son una nota.
assert.deepEqual(run(high,[['2026-12-01',done({regReached:'Re♯5'})],['2026-12-01',done({regReached:'Mi♭5'})]]).r.facets[0].notes.map(n=>[n.days,n.refs.length]),[[1,2]])
// El texto del registro previsto no es una nota alcanzada.
assert.equal(run(high,[['2026-12-01',done({rating:5})]]).t,null)
// Permanecer sale solo de notas largas a esa altura, sin intentos descartados.
const route=['Do5','Sol5'].map((note,i)=>({id:'n'+i,note,on:10,off:10,dynamic:'mf'})),notes=f=>route.map((x,i)=>({...x,...f[i]})),long={c:1,kind:'long',bpm:'',noteRoute:route}
const held=run(long,[['2026-12-01',done({regReached:'Sol5',noteRoute:notes([{actualOn:10},{actualOn:6}])})],['2026-12-03',done({regReached:'Sol5',regControlled:'La5',noteRoute:notes([{actualOn:10},{actualOn:10,mark:'Descartada'}])})]])
assert.deepEqual(held.r.facets.map(f=>f.notes[0].held&&[f.notes[0].held.seconds,f.notes[0].held.date]),[[6,'2026-12-01'],null]);assert.match(held.t.lines[0].detail,/en notas largas, hasta 6 s, 1 dic/)
// La duración puede venir de otro día sin la faceta: su registro también se abre, y la faceta sigue contando un día.
const apart=run(long,[['2026-12-01',done({regReached:'Sol5',noteRoute:notes([{actualOn:10},{actualOn:6}])})],['2026-12-03',done({noteRoute:notes([{actualOn:10},{actualOn:10}])})]]),shown=apart.r.facets[0].notes[0]
assert.match(apart.t.lines[0].detail,/Sol5, 1 día \(en notas largas, hasta 10 s, 3 dic\)/);assert.deepEqual([shown.days,shown.refs.length],[1,1])
assert.equal(new Set(apart.t.lines[0].refs.map(x=>x.sessionId)).size,2);assert(apart.t.lines[0].refs.some(x=>x.sessionId===shown.held.ref.sessionId&&x.index===shown.held.ref.index))
assert.equal(held.t.lines[0].refs.length,2,'sin repetir registros')
// Muchas notas no llenan la pantalla, y ninguna frase juzga.
const many=run(high,['Do5','Re5','Mi5','Fa5','Sol5','La5','Si5'].map((n,i)=>['2026-12-0'+(i+1),done({regReached:n})]));assert.match(many.t.lines[0].detail,/y 2 notas más$/)
for(const x of [t,held.t,many.t])assert.doesNotMatch(JSON.stringify(x,(k,v)=>k==='refs'?undefined:v),/undefined|NaN|null|\[object|%|domin|perdid|regres/i)
for(const c of [...cases,...longCases]){const d=progressDiary([c]),b=planned(c);assert.doesNotThrow(()=>registerReading(exerciseFacts(d,b,now),noteFacts(d,b,now)),c.id)}
console.log('OK Cada faceta del registro se lee por separado, con su última nota, sus días y lo que no consta.')
