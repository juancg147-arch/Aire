// AIRE-065 · Transición de las reglas antiguas: qué proponen hoy y qué propondrían. Diarios ficticios; la aplicación no cambia.
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {progressDiary,planned} from './aire-037-fixture.mjs'
import {compare,compareCheck,changes} from './entrenador/transicion.mjs'
import {logs} from '../app/practice.mjs'
import {followUps} from '../app/learning.mjs'
import {rowRef} from '../app/evolution.mjs'
import {reviewWeek} from '../app/week-review.mjs'
import {weekOptions} from '../app/week.mjs'
import {validWeek} from '../app/week-config.mjs'
import {exerciseId} from '../app/identity.mjs'

const set=(purpose,outcome,ok=3,more={})=>({purpose,bpm:'96',ok:String(ok),attempt:'3',...(outcome?{outcome}:{}),...more})
const day=(purpose,rating,outcome='yes',more={},ok)=>({done:true,rating,sets:[set(purpose,outcome,ok)],...more})
const b0={c:4,sub:'Corcheas',reg:'Do4–Sol5',articulation:'Ligado',attempt:'3'}
const build=days=>{const c={id:'transicion',title:'Transición ficticia',b:b0,days:days.map((r,i)=>['2026-12-'+(14+2*i),r])};return {d:progressDiary([c]),b:planned(c)}}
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
 ['Dos días consolidando y, después, explorar con esfuerzo alto',[day('consolidate',4),day('consolidate',4),day('explore',4,'yes',{effort:'8'})],down.slice(1),none,'A'],
 ['Registros antiguos, sin intención ni resultado',[0,1].map(()=>({done:true,bpm:'96',attempt:'3',ok:'3',rating:4})),up,up,'']]
for(const [name,days,today,next,why] of cases){
 const {d,b}=build(days),rows=logs(d.sessions),before=JSON.stringify(d)
 assert.deepEqual(compare(b,rows,[]).options,today,name+' · hoy');assert.deepEqual(compare(b,rows).options,next,name+' · propuesta')
 // Cada diferencia se debe solo al cambio indicado: activarlo basta, y sin él no aparece.
 if(why){assert.deepEqual(compare(b,rows,[why]).options,next,name+' · basta '+why);assert.notDeepEqual(compare(b,rows,Object.keys(changes).filter(k=>k!==why)).options,next,name+' · hace falta '+why)}
 assert.equal(compare(b,rows).choose,next.length>1?'una':null,name);assert.equal(JSON.stringify(d),before,'solo lee')
}
// El esfuerzo alto explorando impide subir, anotado en el registro o en la serie y a cualquier tempo; si es anterior a los dos días favorables, ya no.
{const good=[day('consolidate',4),day('consolidate',4)],hard=[day('explore',4,'yes',{effort:'7'}),{done:true,rating:4,sets:[set('explore','yes',3,{effort:'8'})]},{done:true,rating:4,sets:[set('explore','yes',3,{bpm:'116',effort:'8'})]}]
 const next=days=>{const {d,b}=build(days);return compare(b,logs(d.sessions)).options}
 for(const x of hard){assert.deepEqual(next([...good,x]),none);assert.deepEqual(next([good[0],x,good[1]]),none);assert.deepEqual(next([x,...good]),up)}
 assert.deepEqual(next([...good,day('explore',4,'yes',{effort:'6'})]),up)}
// Lo de «hoy» no es una función suelta: es lo que ofrece la Revisión semanal.
for(const [name,days,today] of cases){
 const {d,b}=build(days.map(r=>({...r,actual:{play:300,rest:0},time:5}))),empty=v=>Array(10).fill(v)
 const w={...structuredClone(d.weeklyPlans.at(-1)),start:'2026-12-21',targets:empty(0),exercises:empty(''),settings:empty(null),tempi:empty(null)}
 w.exercises[4]=exerciseId(b);w.targets[4]=10;assert(validWeek(w))
 const r=reviewWeek(d,w,{now:'2026-12-22',choices:weekOptions(d)}),t=r.tempi[4],q=r.technical[4],n=t?t.to-t.from:0
 assert.deepEqual([n?(n>0?'+':'−')+Math.abs(n)+' BPM':null,q?.fields?q.title:null].filter(Boolean),today,'Revisión semanal · '+name)
}
// E · Lo que responde una comprobación, hoy (`followUps`) y con el cambio.
const at=(purpose,bpm,outcome,ok)=>({purpose,bpm:String(bpm),...(outcome?{outcome}:{}),...(ok==null?{}:{ok:String(ok),attempt:'3'})}),base=at('consolidate',96,'yes',3)
export const checks=[
 ['Consolidar 96, comprobar 96 y sale',[base],[at('check',96,'yes',3)],'held','held'],
 ['Consolidar 96, comprobar 96 y no sale',[base],[at('check',96,'no',0)],'lost','lost'],
 ['Consolidar 96 y explorar 116; comprobar 96 y sale',[base,at('explore',116,'yes',1)],[at('check',96,'yes',3)],'lost','held'],
 ['Consolidar 96, comprobar 90 y sale',[base],[at('check',90,'yes',3)],'lost','due'],
 ['Consolidar 96, comprobar 104 y no sale',[base],[at('check',104,'no',0)],'lost','due'],
 ['Consolidar 96, comprobar 104 y sale',[base],[at('check',104,'yes',3)],'held','held'],
 ['Consolidar 96, comprobar 96 con 3/3 y sin anotar resultado',[base],[at('check',96,null,3)],'due','held'],
 ['Consolidar 96, comprobar 96 con 1/3 y sin anotar resultado',[base],[at('check',96,null,1)],'due','due'],
 ['Solo explorar 116, comprobar 116 y sale',[at('explore',116,'yes',1)],[at('check',116,'yes',3)],'held','held']]
const pair=(first,later)=>{const c={id:'volver',title:'Volver ficticio',b:b0,days:[['2026-12-15',{done:true,sets:first,recheck:'2026-12-22'}],['2026-12-22',{done:true,...later}]]},d=progressDiary([c]);return {d,rows:d.sessions.map(s=>rowRef(d,s,0)),today:followUps(d,'2026-12-27',exerciseId(planned(c)))[0].status}}
for(const [name,first,sets,today,next] of checks){
 const x=pair(first,{sets});assert.equal(x.today,today,name+' · hoy');assert.equal(compareCheck(...x.rows),next,name+' · propuesta')
 // La respuesta de Juan manda siempre, igual que hoy.
 for(const [returned,expected] of [['held','held'],['hard','lost']]){const y=pair(first,{sets,returned});assert.equal(y.today,expected);assert.equal(compareCheck(...y.rows),expected,name+' · al volver')}
}
// Notas largas: los segundos por nota y de descanso siguen los mismos cambios.
const route=['Sol4','Do5'].map((note,i)=>({id:'n'+i,note,on:8,off:8})),more='Probar 1 s más por nota',rest='Añadir 2 s de descanso por nota'
const held=(purpose,rating,outcome='yes',mark='Bien',extra={})=>({done:true,rating,sets:[{purpose,outcome}],noteRoute:route.map(n=>({...n,actualOn:8,actualOff:8,mark})),...extra})
export const longNotes=[
 ['Notas largas: dos días consolidando, conseguido',[held('consolidate',4),held('consolidate',4)],[more],[more],''],
 ['Notas largas: dos días solo explorando',[held('explore',4),held('explore',4)],[more],[],'A'],
 ['Notas largas: una exploración floja tras un buen día',[held('consolidate',4),held('explore',2,'no')],[rest],[],'A'],
 ['Notas largas: dos días «No conseguido»',[held('consolidate',4,'no'),held('consolidate',4,'no')],[more],[],'B'],
 ['Notas largas: un día flojo y, después, uno bueno',[held('consolidate',2),held('consolidate',5)],[rest],[],'C'],
 ['Notas largas: una nota por revisar el primer día',[held('consolidate',4,'yes','Revisar'),held('consolidate',4)],[rest],[rest],''],
 ['Notas largas: esfuerzo alto el primer día',[held('consolidate',4,'yes','Bien',{effort:'8'}),held('consolidate',4)],[rest],[rest],'']]
for(const [name,days,today,next,why] of longNotes){
 const c={id:'largas',title:'Largas ficticias',b:{c:1,bpm:'',noteRoute:route},days:days.map((r,i)=>['2026-12-'+(15+2*i),r])},b=planned(c),rows=logs(progressDiary([c]).sessions)
 assert.deepEqual(compare(b,rows,[]).options,today,name+' · hoy');assert.deepEqual(compare(b,rows).options,next,name+' · propuesta')
 if(why){assert.deepEqual(compare(b,rows,[why]).options,next,name+' · basta '+why);assert.notDeepEqual(compare(b,rows,Object.keys(changes).filter(k=>k!==why)).options,next,name+' · hace falta '+why)}
}
// La aplicación no usa la simulación, y la tabla del documento es la de esta prueba.
for(const f of readdirSync(new URL('../app/',import.meta.url)).filter(f=>/\.(mjs|tsx?|js)$/.test(f)))assert(!readFileSync(new URL('../app/'+f,import.meta.url),'utf8').includes('entrenador/transicion'),f)
const doc=readFileSync(new URL('../docs/TRANSICION_REGLAS.md',import.meta.url),'utf8'),short=xs=>xs.length?xs.map(x=>x.startsWith('Probar')?'+1 repetición':x.startsWith('Reducir')?'−1 repetición':x).join(' y '):'Mantener'
for(const [name,,today,next] of cases)assert(doc.includes('| '+name+' | '+short(today)+' | '+(next.length>1&&next===up?short(next).replace(' y ',' o '):short(next))+' |'),'Falta en el documento: '+name)
const said={held:'Se mantiene',lost:'No se mantiene todavía',due:'Por comprobar'}
for(const [name,,,today,next] of checks)assert(doc.includes('| '+name+' | '+said[today]+' | '+said[next]+' |'),'Falta en el documento: '+name)
const seconds=xs=>xs.length?xs[0]===more?'+1 s por nota':'+2 s de descanso':'Mantener'
for(const [name,,today,next] of longNotes)assert(doc.includes('| '+name+' | '+seconds(today)+' | '+seconds(next)+' |'),'Falta en el documento: '+name)
console.log('OK '+(cases.length+checks.length+longNotes.length)+' casos: qué proponen hoy las reglas antiguas y qué propondrían; la aplicación no cambia.')
