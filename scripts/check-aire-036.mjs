// AIRE-036 · Hechos compartidos de ejercicio, técnica y semana (#98). Diario ficticio; solo lectura.
import assert from 'node:assert/strict'
import {reviewFixture} from './b743-fixture.mjs'
import {exerciseFacts,periodFacts,weekFacts,evaluateRules,defaultRules} from '../app/trainer.mjs'
import {exerciseContent,contentCounts} from '../app/coverage.mjs'
import {addScheduledPlan} from '../app/agenda.mjs'
import {begin} from '../app/engine.mjs'
import {validBackup} from '../app/practice.mjs'
import {loadTrend} from '../app/load-trend.mjs'
import {projection,filterDefaults} from '../app/evolution.mjs'
import {weekComparison} from '../app/week-comparison.mjs'

// Semana del 7 al 13 de diciembre, sin nada más en el diario ficticio.
const now='2026-12-13',from='2026-12-07',d=reviewFixture(now)
d.sessions=[];d.agenda=[]
const item=(name,c,more={})=>({c,method:'Método ficticio',name,min:5,bpm:'',play:'',rest:'',attempt:'',ref:'',variant:'',group:0,...more})
const plan=(items,date)=>{const {c,p}=addScheduledPlan(d,{title:'Ficticia',items,groups:[{title:'',pause:0}]},undefined,'Ficticia',date);return {c,p,o:d.agenda.at(-1)}}
function session(items,date,results,{planned=date,coverage=1,done=true,edit}={}){
 const {c,p,o}=plan(items,planned),s=begin(c,p,undefined,o)
 s.date=date;edit?.(s)
 results.forEach((r,j)=>{s.results[j]={...s.results[j],sets:[],...r}})
 s.done=done;if(done&&coverage)s.coverage=coverage
 d.sessions.push(s);return s
}
const clock=(play,rest=0,other=0)=>({done:true,elapsed:play+rest+other,timedPlay:play,timedRest:rest,timedOther:other})
const only=(s,j=0)=>periodFacts(d,{from,to:now,now}).observations.find(x=>x.ref.sessionId===s.sessionId&&x.ref.index===j)
const reasons=w=>w.planned.map(x=>[x.exerciseId.includes('"')?JSON.parse(x.exerciseId)[1]:x.exerciseId,x.minutes,x.refs.length,x.reason])

// 6 minutos que trabajan tres capacidades siguen siendo 6 minutos y una observación.
const multi=session([item('Escala articulada',7,{min:6,also:'articulacion,registro,arpegios,futura'}),item('Solo descanso',4)],'2026-12-08',[clock(300,60),clock(0,300)])
multi.clockStats={blockRest:40,countdown:5}
{
 const f=periodFacts(d,{from,to:now,now,rev:12}),by=Object.fromEntries(f.techniques.map(t=>[t.technique,t])),ref={sessionId:multi.sessionId,index:0}
 assert.deepEqual([f.version,f.rev,f.observations.length,Object.keys(by).join()],[1,12,2,'4,6,7,8'])
 assert.deepEqual([by[7].times.play,by[7].times.total,by[7].refs,by[7].secondaryRefs],[300,360,[ref],[]],'la capacidad de la misma técnica no la cita dos veces')
 for(const c of [6,8])assert.deepEqual(by[c],{technique:c,refs:[],secondaryRefs:[ref],days:0,times:null,sources:null},'solo contexto: sin minutos ni cumplimiento')
 assert.deepEqual(only(multi).also,['articulacion','registro','arpegios','futura'],'un código desconocido se conserva')
 assert.deepEqual([by[4].times.play,by[4].times.rest,by[4].sources.play],[0,300,{medido:1}],'300 s de descanso no son ejecución')
 assert.equal(only(multi,1).content.state,'solo-tiempo')
 assert.equal(periodFacts(d,{from,to:now,now}).rev,null)
}
console.log('OK Las capacidades secundarias son contexto: una observación, un solo tiempo.')

const zero=session([item('Cero',5),item('Hueco',5),item('Mixto',5),item('Tempos',5)],'2026-12-09',[{done:true,min:'0'},{done:true},{done:true,play:'200',timedRest:50},{done:true,min:'3',bpm:'96',sets:[{bpm:'96'},{bpm:'112'}]}])
{
 assert.deepEqual([0,1,2,3].map(j=>only(zero,j).provenance.time),['declarado','ausente','mixto','declarado'])
 assert.deepEqual([0,1].map(j=>only(zero,j).content.state),['solo-tiempo','sin-medicion'],'cerrar a mano sin detalle no completa nada')
 assert(only(zero,1).complete,'`complete` se conserva tal como estaba')
 assert.deepEqual(only(zero,3).provenance.tempo.worked,[{bpm:96,declared:true,steps:[1]},{bpm:112,declared:false,steps:[2]}])
 const t=periodFacts(d,{from,to:now,now}).techniques.find(x=>x.technique===5)
 assert.deepEqual([t.refs.length,t.days,t.sources.time],[4,1,{declarado:2,ausente:1,mixto:1}])
}
console.log('OK Cero, ausente, declarado y mixto se distinguen también por técnica.')

const notes=['Do4','Re4','Mi4'].map((note,i)=>({id:'n'+i,note,on:8,off:4,dynamic:''})),long=item('Tres notas',1,{min:3,play:'8',rest:'4',noteRoute:notes})
const heard=[{actualOn:8,mark:'Bien'},{actualOn:8,mark:'Descartada'},{mark:'Omitida'}].map((x,i)=>({...notes[i],...x}))
const partial=session([long,item('Canto',3,{practice:'sing'})],'2026-12-10',[{done:true,noteRoute:heard},clock(120)]),old=session([long],'2026-12-10',[{done:true,noteRoute:heard}],{coverage:null})
{
 assert.deepEqual(only(partial).content,{version:1,state:'parcial',unit:'notas',done:1,total:3,discarded:1,omitted:1})
 assert.equal(exerciseContent(partial.items[0],partial.results[0]).detail,'1 de 3 notas con la duración prevista · 1 solo en intentos descartados · 1 omitida')
 assert.deepEqual(only(old).content,{version:null,state:'no-evaluado',unit:null,done:null,total:null,discarded:null,omitted:null},'el historial no se reinterpreta')
 const round={bpm:'',play:'10',rest:'5',attempt:'2'},attempt=(n,mark)=>({id:'a'+n,round:n,on:10,plannedOn:10,mark})
 assert.deepEqual(contentCounts(item('Serie',3,round),{roundAttempts:[attempt(1,'valid'),attempt(2,'unrated')]}),{state:'completo',unit:'vueltas',done:2,total:2,discarded:0,omitted:null})
 const t=periodFacts(d,{from,to:now,now}).techniques.find(x=>x.technique===3)
 assert.deepEqual([t.times.play,t.times.off,t.sources.play,t.sources.off],[0,120,{},{medido:1}],'sin instrumento no es tocar')
}
console.log('OK Contenido con versión y recuento; sin instrumento, siempre aparte.')

// Previsto, hecho en dos partes, sustituido, retirado, añadido, en otra semana, sin empezar y sin plan original.
session([item('Partido',2,{min:8}),item('Cambiado',2),item('Retirado',2),item('Sin tocar',2)],'2026-12-11',[],{edit(s){
 const [a,b,,z]=s.items,swap={...structuredClone(b),name:'Sustituto',exerciseId:'sustituto'},extra={...item('Añadido',2),planIndex:-1}
 s.items=[a,structuredClone(a),swap,extra,z];s.results=[clock(100),clock(50),clock(60),clock(30),{}].map(r=>({sets:[],...r}))
}})
session([item('Adelantado',2)],'2026-12-04',[clock(60)],{planned:'2026-12-12'})
session([item('Atrasado',2)],'2026-12-12',[clock(70)],{planned:'2026-12-03'})
const legacy=session([item('Antiguo',2)],'2026-12-12',[clock(80)],{coverage:null});for(const k of ['prescription','sessionId'])delete legacy[k]
plan([item('Sin empezar',2)],'2026-12-13')
session([item('En curso',2)],'2026-12-13',[{elapsed:20}],{done:false})
const snapshot=JSON.stringify(d),week=weekFacts(d,{start:'2026-12-10',now,rev:3})
{
 assert.deepEqual(week.range,{from,to:now});assert.equal(week.open,1)
 const own=reasons({planned:week.planned.filter(x=>x.technique===2)})
 for(const row of [['Partido',8,2,null],['Cambiado',5,0,'Sustituido'],['Retirado',5,0,'Retirado'],['Sin tocar',5,0,'Sin registro'],['Adelantado',5,0,'Ejecución fuera de semana'],['Sin empezar',5,0,'Planificada'],['En curso',5,0,'Sesión abierta']])
  assert.deepEqual(own.filter(x=>x[0].toLowerCase()===row[0].toLowerCase()).map(x=>x.slice(1)),[row.slice(1)],row[0])
 assert.equal(own.length,7,'cada previsto, una vez')
 assert.deepEqual(week.unplanned.map(x=>x.reason).sort(),['Añadido','Previsto en otra semana','Sin plan original conservado','Sustitución o vínculo desconocido'])
 // Cada observación se explica una sola vez y toda referencia existe.
 const all=week.observations.map(x=>JSON.stringify(x.ref)).sort(),cite=xs=>xs.map(x=>JSON.stringify(x)).sort()
 assert.equal(new Set(all).size,all.length)
 assert.deepEqual(cite([...week.planned.flatMap(x=>x.refs),...week.unplanned.map(x=>x.ref)]),all)
 assert.deepEqual(cite(week.techniques.flatMap(t=>t.refs)),all)
}
console.log('OK Lo previsto, lo cambiado y lo hecho otro día se explican sin repetir minutos.')

{
 const sum=(xs,k)=>xs.reduce((a,x)=>a+(x.times?.[k]||0),0),sessions=week.sessions.reduce((a,s)=>a+s.times.total,0)
 assert.equal(sum(week.techniques,'total')+sum(week.sessions,'blockRest')+5,sessions,'técnicas + descansos entre bloques + cuentas atrás')
 const p=projection(d,{...filterDefaults(),period:'custom',from,to:now},now)
 assert.deepEqual([p.rows.length,p.times.play,p.times.off,p.times.total],[week.observations.length,sum(week.techniques,'play'),sum(week.techniques,'off'),sessions],'mismos totales que Evolución')
 // El ejercicio y el periodo leen exactamente la misma observación.
 for(const s of d.sessions.filter(s=>s.done&&s.date>=from))s.items.forEach((b,j)=>{const x=only(s,j);if(x)assert.deepEqual(exerciseFacts(d,b,now).observations.find(o=>o.ref.sessionId===s.sessionId&&o.ref.index===j),x)})
 loadTrend(d,{start:from},now);weekComparison(d,{start:from,end:now},now)
 assert.equal(JSON.stringify(d),snapshot,'solo lee');assert(validBackup(d))
 week.techniques[0].refs[0].index=99;assert(week.observations.every(x=>x.ref.index!==99),'las referencias no comparten objeto')
 assert.deepEqual([defaultRules.length,evaluateRules(week).length],[0,0],'ninguna regla activa')
 assert.deepEqual(periodFacts(d,{from:'2026-11-02',to:'2026-11-08',now}).techniques,[],'sin registros no hay técnicas a cero')
 assert.throws(()=>periodFacts(d,{from:now,to:from,now}));assert.throws(()=>weekFacts(d,{start:'2026-02-30',now}))
}
console.log('OK Los totales cuadran con Evolución y el diario no cambia.')

// Una sesión antigua sin identidad y otra llamada como su posición: aunque el índice coincida, son dos registros.
for(const done of [false,true]){
 d.sessions=[];d.agenda=[]
 const bare=session([item('Antigua',2)],'2026-12-08',[clock(12)],{coverage:null}),named=session([item('Con nombre',2)],'2026-12-09',[clock(20)],{done})
 for(const k of ['prescription','sessionId'])delete bare[k]
 named.sessionId='legacy-0';assert(validBackup(d))
 const before=JSON.stringify(d),w=weekFacts(d,{start:from,now}),cite=xs=>xs.map(x=>JSON.stringify(x)),all=cite(w.observations.map(x=>x.ref)).sort(),cited=cite([...w.planned.flatMap(x=>x.refs),...w.unplanned.map(x=>x.ref)])
 assert.equal(all.length,done?2:1);assert.equal(new Set(all).size,all.length,'cada registro, su referencia')
 assert.equal(new Set(cited).size,cited.length,'ninguna se cita dos veces');assert.deepEqual(cited.sort(),all);assert.deepEqual(cite(w.techniques.flatMap(t=>t.refs)).sort(),all)
 assert.deepEqual(w.unplanned.map(x=>x.reason),['Sin plan original conservado'])
 assert.deepEqual(w.planned.map(x=>[x.refs.length,x.reason]),[done?[1,null]:[0,'Sesión abierta']])
 for(const s of d.sessions.filter(s=>s.done))assert.deepEqual(exerciseFacts(d,s.items[0],now).observations.map(x=>x.ref),w.observations.filter(x=>x.date===s.date).map(x=>x.ref),'la misma referencia por ejercicio y por semana')
 assert.equal(new Set(w.sessions.map(x=>x.sessionId)).size,w.sessions.length);assert.equal(JSON.stringify(d),before)
}
console.log('OK Cada registro tiene una referencia propia, también en sesiones antiguas.')

// Un código de práctica desconocido no es tocar, aunque se llame «instrument»; omitirlo sí lo es.
{
 d.sessions=[];d.agenda=[]
 const same=item('Misma tarea',2),odd={...same,practice:'instrument'},s=session([odd,same],'2026-12-08',[clock(23),clock(31)]);assert(validBackup(d))
 const t=periodFacts(d,{from,to:now,now}).techniques[0]
 assert.deepEqual([t.times.off,t.times.play,t.sources.off,t.sources.play],[23,31,{medido:1},{medido:1}])
 assert.deepEqual(s.items.map((b,j)=>[only(s,j).off,only(s,j).provenance.off,only(s,j).provenance.play]),[[true,'medido','ausente'],[false,'ausente','medido']])
 assert.deepEqual([odd,same].map(b=>exerciseFacts(d,b,now).observations.map(x=>x.ref.index)),[[0],[1]],'no se mezclan en la historia del ejercicio')
 assert.deepEqual(weekFacts(d,{start:from,now}).planned.map(x=>x.off),[true,false])
}
console.log('OK La procedencia sigue a la modalidad real, no a su nombre.')
