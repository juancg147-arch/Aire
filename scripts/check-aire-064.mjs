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
// Explorar primero no impide que una comprobación posterior responda.
assert.equal(read(['2026-12-04',day(set('explore',96,'yes'))],['2026-12-09',day(set('check',96,'yes'))]),'held')
console.log('OK Explorar o practicar deja la comprobación pendiente; comprobar o responder al volver la contesta.')
