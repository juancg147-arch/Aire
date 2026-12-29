// AIRE-065 · Transición de las reglas antiguas: qué proponen hoy y qué propondrían. Diarios ficticios; la aplicación no cambia.
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {progressDiary,planned} from './aire-037-fixture.mjs'
import {compare,changes} from './entrenador/transicion.mjs'
import {logs} from '../app/practice.mjs'
import {reviewWeek} from '../app/week-review.mjs'
import {weekOptions} from '../app/week.mjs'
import {validWeek} from '../app/week-config.mjs'
import {exerciseId} from '../app/identity.mjs'

const set=(purpose,outcome,ok=3,more={})=>({purpose,bpm:'96',ok:String(ok),attempt:'3',...(outcome?{outcome}:{}),...more})
const day=(purpose,rating,outcome='yes',more={},ok)=>({done:true,rating,sets:[set(purpose,outcome,ok)],...more})
const b0={c:4,sub:'Corcheas',reg:'Do4–Sol5',articulation:'Ligado',attempt:'3'}
const build=days=>{const c={id:'transicion',title:'Transición ficticia',b:b0,days:days.map((r,i)=>['2026-12-'+(15+2*i),r])};return {d:progressDiary([c]),b:planned(c)}}
const up=['+4 BPM','Probar 4 repeticiones en lugar de 3'],down=['−4 BPM','Reducir de 3 a 2 repeticiones'],none=[]
// [caso, días, hoy, propuesta, cambios que lo explican]
export const cases=[
 ['Dos días consolidando, conseguido',[day('consolidate',4),day('consolidate',4)],up,up,''],
 ['Dos días solo explorando',[day('explore',4),day('explore',4)],up,none,'A'],
 ['Un día consolidando y otro explorando',[day('consolidate',4),day('explore',4)],up,none,'A'],
 ['Una exploración que sale mal tras un buen día',[day('consolidate',4),day('explore',2,'no',{},0)],down,none,'A'],
 ['Dos días con la serie «No conseguido»',[day('consolidate',4,'no'),day('consolidate',4,'no')],up,none,'B'],
 ['Dos días con el objetivo «A medias»',[day('consolidate',4,'yes',{aimMet:'partly'}),day('consolidate',4,'yes',{aimMet:'partly'})],up,none,'B'],
 ['Un día flojo y, después, uno bueno',[day('consolidate',2),day('consolidate',5)],down,none,'C'],
 ['Un día bueno y, después, uno flojo',[day('consolidate',5),day('consolidate',2)],down,down,''],
 ['Esfuerzo alto el primer día',[day('consolidate',4,'yes',{effort:'8'}),day('consolidate',4)],down.slice(1),down.slice(1),''],
 ['Registros antiguos, sin intención ni resultado',[0,1].map(()=>({done:true,bpm:'96',attempt:'3',ok:'3',rating:4})),up,up,'']]
for(const [name,days,today,next,why] of cases){
 const {d,b}=build(days),rows=logs(d.sessions),before=JSON.stringify(d)
 assert.deepEqual(compare(b,rows,[]).options,today,name+' · hoy');assert.deepEqual(compare(b,rows).options,next,name+' · propuesta')
 // Cada diferencia se debe solo al cambio indicado: activarlo basta, y sin él no aparece.
 if(why){assert.deepEqual(compare(b,rows,[why]).options,next,name+' · basta '+why);assert.notDeepEqual(compare(b,rows,Object.keys(changes).filter(k=>k!==why)).options,next,name+' · hace falta '+why)}
 assert.equal(compare(b,rows).choose,next.length>1?'una':null,name);assert.equal(JSON.stringify(d),before,'solo lee')
}
// Lo de «hoy» no es una función suelta: es lo que ofrece la Revisión semanal.
for(const [name,days,today] of cases){
 const {d,b}=build(days.map(r=>({...r,actual:{play:300,rest:0},time:5}))),empty=v=>Array(10).fill(v)
 const w={...structuredClone(d.weeklyPlans.at(-1)),start:'2026-12-21',targets:empty(0),exercises:empty(''),settings:empty(null),tempi:empty(null)}
 w.exercises[4]=exerciseId(b);w.targets[4]=10;assert(validWeek(w))
 const r=reviewWeek(d,w,{now:'2026-12-22',choices:weekOptions(d)}),t=r.tempi[4],q=r.technical[4],n=t?t.to-t.from:0
 assert.deepEqual([n?(n>0?'+':'−')+Math.abs(n)+' BPM':null,q?.fields?q.title:null].filter(Boolean),today,'Revisión semanal · '+name)
}
// La aplicación no usa la simulación, y la tabla del documento es la de esta prueba.
for(const f of readdirSync(new URL('../app/',import.meta.url)).filter(f=>/\.(mjs|tsx?|js)$/.test(f)))assert(!readFileSync(new URL('../app/'+f,import.meta.url),'utf8').includes('entrenador/transicion'),f)
const doc=readFileSync(new URL('../docs/TRANSICION_REGLAS.md',import.meta.url),'utf8'),short=xs=>xs.length?xs.map(x=>x.startsWith('Probar')?'+1 repetición':x.startsWith('Reducir')?'−1 repetición':x).join(' y '):'Mantener'
for(const [name,,today,next] of cases)assert(doc.includes('| '+name+' | '+short(today)+' | '+(next.length>1&&next===up?short(next).replace(' y ',' o '):short(next))+' |'),'Falta en el documento: '+name)
console.log('OK '+cases.length+' casos: qué proponen hoy las reglas antiguas y qué propondrían; la aplicación no cambia.')
