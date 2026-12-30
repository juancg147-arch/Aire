// AIRE-064 · Solo comprobar, o responder «al volver», contesta una comprobación pendiente. Datos ficticios.
import assert from 'node:assert/strict'
import {progressDiary,planned,now} from './aire-037-fixture.mjs'
import {followUps,openCheck} from '../app/learning.mjs'
import {exerciseId} from '../app/identity.mjs'
const set=(purpose,bpm,outcome,more={})=>({purpose,bpm:String(bpm),...(outcome?{outcome}:{}),...more}),day=(...sets)=>({done:true,sets})
const c={id:'volver',title:'Volver ficticio',b:{c:4,sub:'Corcheas',reg:'Do4–Sol5',articulation:'Ligado'}},b=planned(c),start=['2026-12-01',{...day(set('consolidate',96,'yes')),recheck:'2026-12-04'}]
const read=(...later)=>{const d=progressDiary([{...c,days:[start,...later]}]),before=JSON.stringify(d),x=followUps(d,now,exerciseId(b))[0],open=!!openCheck(d,now,b,{sets:[]});assert.equal(JSON.stringify(d),before,'solo lee');assert.equal(open,x.status==='due','Estudio avisa mientras siga pendiente');return x.status}
assert.equal(read(),'due')
// Ninguna otra intención responde, salga bien o mal, ni tampoco practicarlo y valorarlo sin decir para qué.
for(const purpose of ['explore','learn','correct','consolidate',''])for(const outcome of ['yes','no'])assert.equal(read(['2026-12-04',day(set(purpose,96,outcome))]),'due',purpose+' '+outcome)
assert.equal(read(['2026-12-04',{done:true,rating:5,bpm:'96',goodBpm:'100'}]),'due')
// Comprobar responde, también antes de la fecha elegida; la respuesta «al volver» manda, y «Pendiente» no cierra.
for(const date of ['2026-12-03','2026-12-04','2026-12-20']){assert.equal(read([date,day(set('check',96,'yes'))]),'held');assert.equal(read([date,day(set('check',96,'no'))]),'lost')}
for(const [returned,expected] of [['held','held'],['hard','lost'],['pending','due']])assert.equal(read(['2026-12-04',{...day(set('explore',96,'yes')),returned}]),expected,returned)
// En un registro mixto solo habla la serie de comprobar, no lo explorado ni el tempo general.
assert.equal(read(['2026-12-04',day(set('explore',96,'yes'),set('check',96,'no'))]),'lost');assert.equal(read(['2026-12-04',day(set('check',96,'yes'),set('explore',120,'no'))]),'held')
assert.equal(read(['2026-12-04',{...day(set('explore',116,'yes'),set('check',96,'no')),goodBpm:'116',bpm:'116'}]),'lost')
// Tampoco la valoración general: sin resultado ni recuento en la serie de comprobar sigue pendiente, con ella o sin ella, y con cualquier nota. Un 3/3 sí responde (AIRE-065).
for(const general of [{},{rating:5},{rating:1},{rating:5,goodBpm:'96',aimMet:'yes',effort:2,bpm:'96',attempt:'3',ok:'3'}])for(const [own,alone] of [[set('check',96),'due'],[set('check',96,null,{ok:'1',attempt:'3'}),'due'],[set('check',96,null,{ok:'3',attempt:'3'}),'held']]){
 const mixed=day(set('explore',116,'yes'),own);assert.equal(read(['2026-12-04',{...mixed,...general}]),alone,JSON.stringify([general,own]))
 for(const [returned,expected] of [['held','held'],['hard','lost'],['pending','due']])assert.equal(read(['2026-12-04',{...mixed,...general,returned}]),expected,'manda la respuesta: '+returned)
}
// Con resultado en la serie, la valoración general no lo cambia.
for(const rating of [1,5])for(const [outcome,expected] of [['yes','held'],['no','lost']])assert.equal(read(['2026-12-04',{...day(set('explore',116,'yes'),set('check',96,outcome)),rating}]),expected,rating+' '+outcome)
// Si todo el registro es comprobar, su valoración sí es de la comprobación.
assert.equal(read(['2026-12-04',{...day(set('check',96)),rating:5}]),'held')
// Sin tempo con el que comparar y sin valoración propia, vale el resultado anotado en la serie de comprobar.
{const quiet=(outcome,general={},rest=[{purpose:'explore',outcome:'yes'}])=>{const d=progressDiary([{...c,b:{...c.b,bpm:''},days:[['2026-12-01',{done:true,rating:4,sets:[{purpose:'consolidate',outcome:'yes'}],recheck:'2026-12-04'}],['2026-12-04',{done:true,...general,sets:[...rest,{purpose:'check',...(outcome?{outcome}:{})}]}]]}]);return followUps(d,now,exerciseId(b))[0].status}
 for(const general of [{},{rating:1},{rating:5}])assert.deepEqual(['yes','partly','no',''].map(x=>quiet(x,general)),['held','lost','lost','due'],JSON.stringify(general))
 assert.deepEqual(['yes','no',''].map(x=>quiet(x,{},[])),['held','lost','due'])}
// #172 · Con otra articulación realizada es otra condición: ni la mantiene ni la pierde. La respuesta «al volver» sigue mandando.
const staccato={articulationReal:'Picado'}
for(const outcome of ['yes','no'])assert.equal(read(['2026-12-04',{...day(set('check',96,outcome)),...staccato}]),'due',outcome)
for(const [returned,expected] of [['held','held'],['hard','lost']])assert.equal(read(['2026-12-04',{...day(set('check',96,'yes')),...staccato,returned}]),expected,returned)
// Anotar lo mismo que estaba previsto, o una dinámica donde no define la tarea (flexibilidad) o sin nada con qué compararla, no la separa.
for(const same of [{articulationReal:'Ligado'},{articulationReal:' ligado '},{articulationReal:''},{dynamicReal:'pp'}])assert.equal(read(['2026-12-04',{...day(set('check',96,'yes')),...same}]),'held',JSON.stringify(same))
// Donde la dinámica sí define la tarea (técnica 6), otra dinámica la deja pendiente.
{const b6={...c.b,c:6,dynamic:'mf'},status=dynamicReal=>followUps(progressDiary([{...c,b:b6,days:[start,['2026-12-04',{...day(set('check',96,'yes')),dynamicReal}]]}]),now,exerciseId(planned({...c,b:b6})))[0].status
 assert.deepEqual(['pp','mf','MF',''].map(status),['due','held','held','held'])}
// Explorar primero no impide que una comprobación posterior responda.
assert.equal(read(['2026-12-04',day(set('explore',96,'yes'))],['2026-12-09',day(set('check',96,'yes'))]),'held')
console.log('OK Explorar o practicar deja la comprobación pendiente; comprobar o responder al volver la contesta.')
