// AIRE-029 · Completo, parcial o sin medición (auditoría #70). Datos ficticios.
import assert from 'node:assert/strict'
import {exerciseContent,sessionContent} from '../app/coverage.mjs'
import {begin,setup,startClock,frame,freeze} from '../app/engine.mjs'
import {reviewFixture} from './b743-fixture.mjs'
import {validBackup} from '../app/practice.mjs'

const plan=reviewFixture().cycles[0].plans[0]
// Sesión ficticia nueva con un ejercicio de tres notas y otro por tiempo.
const session=first=>begin(null,{...plan,items:[{group:0,bpm:'',ref:'',variant:'',...first}],groups:[{rest:0}]})
const long=()=>session({c:1,method:'Propio',name:'Notas largas · 3 notas',min:3,play:'8',rest:'4',noteRoute:['C4','D4','E4'].map((note,i)=>({id:'n'+i,note,on:8,off:4}))})
const run=(s,seconds)=>{startClock(s,1e6);freeze(s,frame(s,1e6+seconds*1000));s.timer.at=0;return exerciseContent(s.items[0],s.results[0])}
assert.equal(exerciseContent(long().items[0],{}).state,'sin-medicion')
assert.deepEqual(run(long(),2),{state:'parcial',detail:'0 de 3 notas con la duración prevista'})
assert.deepEqual(run(long(),12),{state:'parcial',detail:'1 de 3 notas con la duración prevista'})
const all=long();assert.equal(run(all,36).state,'completo')
console.log('OK Dos segundos de una nota de tres ya no equivalen a lo previsto.')

const series={c:3,method:'Método ficticio',name:'Serie',min:5,play:'10',rest:'5',attempt:'3',noteRoute:undefined}
assert.equal(run(session(series),15).state,'parcial');assert.equal(run(session(series),45).state,'completo')
// La última vuelta cuenta aunque se termine durante su descanso.
assert.equal(run(session(series),41).state,'completo')
const skipped=session(series);skipped.results[0].q={...setup(skipped.items[0]),i:2};assert.equal(run(skipped,15).detail,'1 de 3 vueltas tocadas','saltar no es tocar')
console.log('OK En las tandas solo cuentan las vueltas tocadas, no las saltadas.')

const timed={name:'Por tiempo',min:5,play:'',rest:'',attempt:'',noteRoute:undefined,c:3,method:'Método ficticio'}
const at=r=>exerciseContent(session(timed).items[0],r).state
const say=r=>exerciseContent(session(timed).items[0],r).detail
assert.deepEqual([at({}),at({elapsed:120}),at({elapsed:300}),at({min:'5'})],['sin-medicion','solo-tiempo','solo-tiempo','solo-tiempo'])
// Revisión de #76: el tiempo total no demuestra el contenido, sea descanso, otros o escrito a mano.
assert.equal(at({done:true,elapsed:300,timedPlay:0,timedRest:300,timedOther:0}),'solo-tiempo');assert.match(say({elapsed:300,timedPlay:0,timedRest:300,timedOther:0}),/^5:00 de 5:00 previstos · reloj · sin ejecución registrada$/)
assert.match(say({elapsed:300,timedPlay:0,timedRest:0,timedOther:300}),/sin ejecución registrada$/);assert.equal(say({elapsed:300,timedPlay:300,timedRest:0,timedOther:0}),'5:00 de 5:00 previstos · reloj')
assert.equal(say({min:'5'}),'5:00 de 5:00 previstos · escrito a mano');assert.equal(say({min:'0'}),'0:00 de 5:00 previstos · escrito a mano','un cero escrito es un dato')
assert.equal(at({elapsed:0,timedPlay:0,timedRest:0,timedOther:0}),'sin-medicion','los ceros iniciales no lo son')
console.log('OK Sin detalle por vuelta se muestra el tiempo y su origen, sin darlo por contenido.')

// Descartar conserva el intento, pero no cuenta como nota hecha; otro intento válido sí.
const note=(...xs)=>{const x=long(),r=x.results[0];r.noteRoute=xs.map((n,i)=>({id:'n'+i,note:['Do4','Re4','Mi4'][i],on:8,off:4,...n}));const copy=JSON.stringify(r),out=exerciseContent(x.items[0],r);assert.equal(JSON.stringify(r),copy);return out}
const good={actualOn:8,mark:'Bien'},bad={actualOn:8,mark:'Descartada'}
assert.deepEqual(note(good,bad,{actualOn:8,mark:'Revisar'}),{state:'parcial',detail:'2 de 3 notas con la duración prevista · 1 solo en intentos descartados'})
assert.equal(note(good,good,{...bad,attempts:[{id:'n2',note:'Mi4',on:8,off:4,attemptId:'a1',actualOn:8}]}).state,'completo')
assert.deepEqual(note(good,good,{mark:'Omitida'}),{state:'parcial',detail:'2 de 3 notas con la duración prevista · 1 omitida'})
const thrown=session(series);run(thrown,45);thrown.results[0].roundAttempts[1].mark='discarded'
assert.deepEqual(exerciseContent(thrown.items[0],thrown.results[0]),{state:'parcial',detail:'2 de 3 vueltas tocadas · 1 solo en intentos descartados'})
console.log('OK Descartado, omitido y hecho se distinguen sin borrar intentos ni valorar la calidad.')

const s=long();run(s,2);s.results[0].done=true;s.done=true
const before=JSON.stringify(s);assert.equal(sessionContent(s),null,'el historial anterior no se reinterpreta')
s.coverage=1;const c=sessionContent(s);assert.deepEqual([c.completo,c.parcial,c.soloTiempo,c.sinMedicion],[0,1,0,0])
delete s.coverage;assert.equal(JSON.stringify(s),before,'no escribe en los resultados')
const diary=reviewFixture(),real=begin(diary.cycles[0],diary.cycles[0].plans[0]);real.done=true;real.coverage=1;diary.sessions.push(real);assert(validBackup(diary))
console.log('OK Solo las sesiones nuevas muestran la distinción y los datos no cambian.')
