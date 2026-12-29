// AIRE-065 · Las propuestas de subir o bajar respetan lo que Juan anota (cambios A–E). Diarios ficticios.
// Cada caso guarda qué se proponía antes, para la tabla del documento, y qué se propone ahora.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {progressDiary,planned} from './aire-037-fixture.mjs'
import {tempoAdvice} from '../app/engine.mjs'
import {technicalReview} from '../app/technical-review.mjs'
import {qualityWindow} from '../app/week-quality.mjs'
import {reliable} from '../app/goal-quality.mjs'
import {logs} from '../app/practice.mjs'
import {followUps} from '../app/learning.mjs'
import {reviewWeek} from '../app/week-review.mjs'
import {weekOptions} from '../app/week.mjs'
import {recipe} from '../app/week-technical.mjs'
import {validWeek} from '../app/week-config.mjs'
import {exerciseId} from '../app/identity.mjs'

const set=(purpose,outcome,ok=3,more={})=>({purpose,bpm:'96',ok:String(ok),attempt:'3',...(outcome?{outcome}:{}),...more})
const day=(purpose,rating,outcome='yes',more={},ok)=>({done:true,rating,sets:[set(purpose,outcome,ok)],...more})
const b0={c:4,sub:'Corcheas',reg:'Do4–Sol5',articulation:'Ligado',attempt:'3'}
const build=days=>{const c={id:'transicion',title:'Transición ficticia',b:b0,days:days.map((r,i)=>['2026-12-'+(14+2*i),r])};return {d:progressDiary([c]),b:planned(c)}}
const bpm=n=>n?(n>0?'+':'−')+Math.abs(n)+' BPM':null,offers=(b,rows)=>{const q=technicalReview(b,rows,false);return [bpm(tempoAdvice(b,rows)?.delta||0),q?.fields?q.title:null].filter(Boolean)}
const up=['+4 BPM','Probar 4 repeticiones en lugar de 3'],down=['−4 BPM','Reducir de 3 a 2 repeticiones'],none=[]
// [caso, días, antes, ahora, cambio que lo explica]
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
for(const [name,days,,next] of cases){
 const {d,b}=build(days),before=JSON.stringify(d);assert.deepEqual(offers(b,logs(d.sessions)),next,name);assert.equal(JSON.stringify(d),before,'solo lee')
}
// El esfuerzo alto explorando impide subir, anotado en el registro o en la serie y a cualquier tempo; si es anterior a los dos días favorables, ya no.
{const good=[day('consolidate',4),day('consolidate',4)],hard=[day('explore',4,'yes',{effort:'7'}),{done:true,rating:4,sets:[set('explore','yes',3,{effort:'8'})]},{done:true,rating:4,sets:[set('explore','yes',3,{bpm:'116',effort:'8'})]}]
 const next=days=>{const {d,b}=build(days);return offers(b,logs(d.sessions))}
 for(const x of hard){assert.deepEqual(next([...good,x]),none);assert.deepEqual(next([good[0],x,good[1]]),none);assert.deepEqual(next([x,...good]),up)}
 assert.deepEqual(next([...good,day('explore',4,'yes',{effort:'6'})]),up)}
// Lo mismo en la Revisión semanal, que además mira la fatiga y el resto de la semana.
const empty=v=>Array(10).fill(v),weekly=(days,edit={})=>{
 const {d,b}=build(days.map(r=>({...r,actual:{play:300,rest:0},time:5}))),w={...structuredClone(d.weeklyPlans.at(-1)),start:'2026-12-21',targets:empty(0),exercises:empty(''),settings:empty(null),tempi:empty(null)}
 w.exercises[4]=exerciseId(b);w.targets[4]=10;if(edit.tempi)w.tempi[4]=edit.tempi;if(edit.settings)w.settings=recipe(w,4,edit.settings)
 assert(validWeek(w));const r=reviewWeek(d,w,{now:'2026-12-22',choices:weekOptions(d)}),t=r.tempi[4],q=r.technical[4]
 return {d,b,t,q,options:[bpm(t?t.to-t.from:0),q?.fields?q.title:null].filter(Boolean)}
}
for(const [name,days,,next] of cases)assert.deepEqual(weekly(days).options,next,'Revisión semanal · '+name)
// Una exploración floja o a varios tempos no frena lo consolidado; con esfuerzo alto, sí.
const two=[day('consolidate',4),day('consolidate',4)],mixed={done:true,rating:4,sets:[set('consolidate','yes'),set('explore','yes',1,{bpm:'116'})]}
assert.deepEqual(weekly([...two,day('explore',2,'no',{},0)]).options,up);assert.deepEqual(weekly([...two,mixed]).options,up)
assert.deepEqual(weekly([...two,{...mixed,effort:'8'}]).options,none)
assert.match(weekly([day('consolidate',4,'no'),day('consolidate',4,'no')]).t.reason,/A medias.*No conseguido/)
// D · Con dos subidas, cada una nombra la otra; al usar una, la otra deja de ofrecerse.
{const x=weekly(two);assert.equal(x.t.or,x.q.title);assert.equal(x.q.or,'Probar 100 bpm')
 assert.deepEqual(weekly(two,{tempi:100}).options,none);assert.deepEqual(weekly(two,{settings:x.q.fields}).options,none)
 const lower=weekly([day('consolidate',5),day('consolidate',2)]);assert.equal(lower.t.or,undefined);assert.equal(lower.q.or,undefined)}
// Los minutos por técnica no cambian: sin `progress`, explorar y «No conseguido» se leen como siempre.
for(const days of [[day('explore',4),day('explore',4)],[day('consolidate',4,'no'),day('consolidate',4,'no')]]){
 const {d,b}=weekly(days),q=on=>qualityWindow(d.sessions,b,'2026-12-14','2026-12-20',on&&{progress:true});assert.equal(q(false).ready,true);assert.equal(q(true).ready,false);assert(d.sessions.every(s=>reliable({r:s.results[0]})))
}
// E · Lo que responde una comprobación. [caso, partida, vuelta, antes, ahora]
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
const reply=(first,later,general={})=>followUps(progressDiary([{id:'volver',title:'Volver ficticio',b:b0,days:[['2026-12-15',{done:true,sets:first,...general,recheck:'2026-12-22'}],['2026-12-22',{done:true,...later}]]}]),'2026-12-27')[0].status
for(const [name,first,sets,,next] of checks){
 assert.equal(reply(first,{sets}),next,name)
 for(const [returned,expected] of [['held','held'],['hard','lost'],['pending','due']])if(returned!=='pending'||next==='due')assert.equal(reply(first,{sets,returned}),expected,name+' · al volver '+returned)
}
// En la partida mixta, un tempo satisfactorio general no sustituye a lo consolidado; si no se consiguió nada sin explorar, sí es la única referencia.
for(const goodBpm of ['','96','116'])for(const [bpm,outcome,expected] of [[96,'yes','held'],[96,'no','lost'],[90,'yes','due'],[116,'no','due']])assert.equal(reply([base,at('explore',116,'yes',1)],{sets:[at('check',bpm,outcome,outcome==='yes'?3:0)]},{goodBpm}),expected,[goodBpm,bpm,outcome].join(' '))
assert.equal(reply([at('consolidate',96,'no',0),at('explore',116,'yes',1)],{sets:[at('check',100,'yes',3)]},{goodBpm:'100'}),'held')
assert.equal(reply([base],{sets:[at('check',96,'yes',3)]},{goodBpm:'100'}),'due','sin exploración, manda el tempo que escribió Juan')
// Un recuento que no cuadra con el total no responde por sí solo; lo que Juan declara, sí.
for(const [over,expected] of [[{},'due'],[{returned:'held'},'held'],[{returned:'hard'},'lost'],[{rating:5},'held'],[{rating:2},'lost']])assert.equal(reply([base],{sets:[at('check',96,'',3)],attempt:'3',ok:'1',...over}),expected,'recuento contradictorio '+JSON.stringify(over))
assert.equal(reply([base],{sets:[at('check',96,'yes',3)],attempt:'3',ok:'1'}),'held');assert.equal(reply([base],{sets:[at('check',96,'',3)],attempt:'3',ok:'3'}),'held')
// Sin resultado ni recuento, la valoración de un registro solo de comprobar habla de su tempo, y un tempo satisfactorio escrito por Juan también vale.
for(const [n,rating,expected] of [[96,5,'held'],[96,2,'lost'],[104,5,'held'],[104,2,'due'],[90,5,'due']])assert.equal(reply([base],{sets:[at('check',n)],rating}),expected,n+' '+rating)
assert.equal(reply([base],{sets:[at('check',104,'no',0)],goodBpm:'96'}),'held')
assert.equal(reply([base],{sets:[at('check',96,'yes',3),at('check',104,'no',0)]}),'held');assert.equal(reply([base],{sets:[at('check',96,'no',0),at('check',90,'yes',3)]}),'lost')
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
for(const [name,days,,next] of longNotes){
 const c={id:'largas',title:'Largas ficticias',b:{c:1,bpm:'',noteRoute:route},days:days.map((r,i)=>['2026-12-'+(15+2*i),r])}
 assert.deepEqual(offers(planned(c),logs(progressDiary([c]).sessions)),next,name)
}
// La tabla del documento es la de esta prueba.
const doc=readFileSync(new URL('../docs/TRANSICION_REGLAS.md',import.meta.url),'utf8'),short=xs=>xs.length?xs.map(x=>x.startsWith('Probar')?'+1 repetición':x.startsWith('Reducir')?'−1 repetición':x).join(' y '):'Mantener'
for(const [name,,today,next] of cases)assert(doc.includes('| '+name+' | '+short(today)+' | '+(next.length>1&&next===up?short(next).replace(' y ',' o '):short(next))+' |'),'Falta en el documento: '+name)
const said={held:'Se mantiene',lost:'No se mantiene todavía',due:'Por comprobar'}
for(const [name,,,today,next] of checks)assert(doc.includes('| '+name+' | '+said[today]+' | '+said[next]+' |'),'Falta en el documento: '+name)
const seconds=xs=>xs.length?xs[0]===more?'+1 s por nota':'+2 s de descanso':'Mantener'
for(const [name,,today,next] of longNotes)assert(doc.includes('| '+name+' | '+seconds(today)+' | '+seconds(next)+' |'),'Falta en el documento: '+name)
console.log('OK '+(cases.length+checks.length+longNotes.length)+' casos: explorar no cuenta, manda lo anotado y el último día, una sola subida y cada comprobación habla de su tempo.')
