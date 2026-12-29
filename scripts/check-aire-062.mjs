// AIRE-062 · Estado de cada ejercicio en la semana (entrega 5). Datos ficticios.
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {createRequire} from 'node:module'
import {mkdtempSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {progressDiary} from './aire-037-fixture.mjs'
import {weekStates,hasWeekStates,stateNames} from '../app/week-states.mjs'
const set=(purpose,bpm,ok,attempt,more={})=>({purpose,bpm:String(bpm),ok:String(ok),attempt:String(attempt),...more}),day=(...sets)=>({done:true,sets}),b={c:4,sub:'Corcheas',reg:'Do4–Sol5',articulation:'Ligado'}
const diary=days=>progressDiary([{id:'semana',title:'Semana ficticia',b,days}]),now='2026-12-27',first={start:'2026-11-30',end:'2026-12-06'},second={start:'2026-12-07',end:'2026-12-13'}
const read=(d,week,at=now)=>weekStates(d,week,at).map(x=>x.conditions.map(c=>[c.title,c.label]).sort())
const d=diary([['2026-11-10',day(set('consolidate',80,3,3))],['2026-12-01',day(set('consolidate',96,3,3),set('explore',116,1,2))],['2026-12-09',day(set('check',96,2,3),set('learn',104,2,4))]]),before=JSON.stringify(d)
// Varios estados a la vez, sin una fase única. Lo de otras semanas se cuenta aparte.
assert.deepEqual(read(d,first),[[['116 BPM','En exploración'],['96 BPM','Por comprobar']]]);assert.equal(weekStates(d,first,now)[0].earlier,1)
// Una semana pasada no sabe que después se comprobó; la siguiente cuenta los días hasta su final.
assert.deepEqual(read(d,second),[[['104 BPM','En aprendizaje'],['96 BPM','Comprobado hace 4 días']]]);assert.deepEqual(read(d,second,'2026-12-09')[0][1],['96 BPM','Comprobado ese mismo día'])
assert.match(weekStates(d,second,now)[0].conditions.find(c=>c.title==='96 BPM').detail,/Comprobado 8 días después: 2\/3 limpios/)
assert.equal(JSON.stringify(d),before,'solo lee')
// Sin registros no aparece, ni se convierte en deuda lo que no se tocó.
const empty={start:'2026-12-14',end:'2026-12-20'};assert.equal(hasWeekStates(d,empty,now),false);assert.deepEqual(weekStates(d,empty,now),[]);assert.equal(hasWeekStates(d,second,'2026-12-08'),false,'no mira al futuro')
const state=(...sets)=>read(diary([['2026-12-01',day(...sets)]]),first)[0][0][1]
assert.equal(state(set('explore',96,2,2,{outcome:'yes'})),'En exploración','un logro explorando sigue siendo exploración')
assert.equal(state(set('consolidate',96,0,3)),'En consolidación');assert.equal(state(set('correct',96,1,2)),'En aprendizaje');assert.equal(state(set('check',96,2,2)),'Comprobación sin resultado anterior');assert.equal(state(set('',96,2,2)),'Sin intención indicada')
// Un recuento contradictorio no deja referencia: se ve la intención y que no cuadra, no «Por comprobar».
const total=(...r)=>{const x=weekStates(diary([['2026-12-01',{...day(set('consolidate',96,2,3,{outcome:'yes'})),...r[0]}]]),first,now)[0].conditions[0];return [x.label,x.detail]}
assert.deepEqual(total({ok:'1',attempt:'3'}),['En consolidación','El recuento no cuadra']);assert.equal(total({ok:'2',attempt:'3'})[0],'Por comprobar');assert.equal(total({})[0],'Por comprobar')
assert.equal(state(set('consolidate',96,null,null,{outcome:'yes'})),'Por comprobar','un logro declarado sin recuento sí es referencia')
// Diario completo de casos: textos legibles, estados conocidos y ninguna orden.
const all=progressDiary(),list=weekStates(all,first,now);assert(list.length>30)
for(const x of list)for(const c of x.conditions){assert(Object.hasOwn(stateNames,c.state));assert.doesNotMatch(c.title+c.label+c.detail,/undefined|NaN|null|\[object|%|domin|perdid|deuda|falta|debe/i,x.b.name)}
console.log('OK '+list.length+' ejercicios dicen su estado por condición, a fecha de su semana y sin deuda.')

const dir=mkdtempSync(join(process.cwd(),'node_modules/.aire-062-'))
try{
 const outfile=join(dir,'vista.cjs')
 await build({stdin:{contents:"export {createElement as h} from 'react';export {renderToStaticMarkup as render} from 'react-dom/server';export {States,WeekStates} from './app/WeekStates'",resolveDir:process.cwd(),loader:'tsx'},bundle:true,jsx:'automatic',platform:'node',format:'cjs',outfile,external:['react','react-dom'],define:{'process.env.NODE_ENV':'"production"'}})
 const {h,render,States,WeekStates}=createRequire(import.meta.url)(outfile),closed=render(h(WeekStates,{d,period:first}))
 assert.match(closed,/^<details class="row715"(?![^>]* open)/);assert.doesNotMatch(closed,/Por comprobar/,'plegado no calcula');assert.equal(render(h(WeekStates,{d,period:empty})),'')
 assert.match(render(h(States,{list:weekStates(d,first,now)})),/96 BPM · <b>Por comprobar<\/b>/)
 console.log('OK Plegado, y ausente si la semana no tiene registros.')
}finally{rmSync(dir,{recursive:true,force:true})}
