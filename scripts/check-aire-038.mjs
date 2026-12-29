// AIRE-037 · Entrega 1A: la lectura individual frente a los resultados exigidos en docs/PROGRESION_TECNICA.md. Solo lectura.
import assert from 'node:assert/strict'
import {cases,longCases,planned,progressDiary,now} from './aire-037-fixture.mjs'
import {exerciseFacts,defaultRules} from '../app/trainer.mjs'
import {exerciseProgress,compareConditions,attemptsOf,families} from '../app/progress.mjs'

const buckets=['explore','learn','correct','consolidate','check','immediate','unordered','unspecified'],id=x=>JSON.stringify([x.sessionId,x.index,x.order])
const plain=x=>Object.fromEntries([...buckets.flatMap(k=>x[k]?[[k,[x[k].ok,x[k].attempts,x[k].days]]]:[]),...(x.uncounted.length?[['uncounted',x.uncounted.length]]:[]),['retention',x.retention.state],
 ...(x.retention.answers.length?[['answers',[...new Set(x.retention.answers.map(a=>a.returned))]]]:[])].sort(([a],[z])=>a<z?-1:1))
const sorted=xs=>xs.map(x=>JSON.stringify(Object.fromEntries(Object.entries(x).sort(([a],[z])=>a<z?-1:1)))).sort()
const all=[...cases,...longCases]
for(const c of all){
 const d=progressDiary([c]),before=JSON.stringify(d),facts=exerciseFacts(d,planned(c),now),copy=JSON.stringify(facts),p=exerciseProgress(facts)
 assert.deepEqual(sorted(p.conditions.map(plain)),sorted(Object.values(c.expected)),c.id)
 // Cada resultado pertenece a su condición: el nombre del caso («96 · Ligado», «sin tempo») tiene que estar en sus ejes.
 if(!c.b.kind)for(const [name,want] of Object.entries(c.expected))assert(p.conditions.some(x=>sorted([plain(x)])[0]===sorted([want])[0]&&name.split(' · ').every(w=>w==='sin tempo'?x.axes.tempo===null:/^\d+$/.test(w)?x.axes.tempo===+w:Object.values(x.axes).some(v=>String(v).includes(w)))),c.id+': '+name)
 for(const x of p.conditions)for(const ref of [...x.exposure.refs,...x.achievements.map(y=>y.ref)]){const own=attemptsOf(facts).find(y=>id(y.ref)===id(ref));assert(own&&Object.entries(x.axes).every(([k,v])=>own.axes[k]===v),c.id+': la referencia es de esa condición')}
 assert.deepEqual([p.conflicts.length,p.unattributed.length,p.off,p.transfer],[c.conflicts||0,c.unattributed||0,!!c.off,null],c.id)
 if(c.content)assert.deepEqual(facts.observations.map(x=>x.content.state),c.content,c.id)
 // Cada intento se cita una sola vez y su registro existe.
 const known=new Set(facts.observations.map(o=>JSON.stringify([o.ref.sessionId,o.ref.index]))),cited=p.conditions.flatMap(x=>[...buckets.flatMap(k=>x[k]?.refs||[]),...x.uncounted])
 assert.equal(new Set(cited.map(id)).size,cited.length,c.id+': ningún intento dos veces')
 assert.deepEqual(cited.map(id).sort(),attemptsOf(facts).map(x=>id(x.ref)).sort(),c.id+': ninguno se pierde')
 assert(cited.every(x=>known.has(JSON.stringify([x.sessionId,x.index]))),c.id)
 if(c.compare){
  const xs=attemptsOf(facts),v=compareConditions(p.family,xs[0],xs.at(-1))
  assert.deepEqual([v.level,...v.differs,...v.oneSided,...v.context],c.compare,c.id)
  if(c.supports)assert.deepEqual(v.supports,c.supports,c.id)
  if('exposure' in c)assert.equal(v.exposure.same,c.exposure,c.id+': un descanso previsto igual no demuestra la misma carga')
 }
 assert.deepEqual([JSON.stringify(d),JSON.stringify(facts)],[before,copy],c.id+': solo lee')
}
assert.equal(Object.keys(families).length,10);assert.equal(defaultRules.length,0)
console.log('OK '+all.length+' casos dan la lectura exigida, citan cada intento una vez y no cambian nada.')

// Casos de §12 que necesitan varios ejercicios o una pregunta.
const run=(b,days,opt)=>{const c={id:'suelto',title:'Caso suelto',b,days},d=progressDiary([c]),facts=exerciseFacts(d,planned(c),now);return {d,facts,xs:attemptsOf(facts),p:exerciseProgress(facts,opt)}}
const set=(purpose,bpm,ok,attempt,more={})=>({purpose,bpm:String(bpm),ok:String(ok),attempt:String(attempt),...more}),done=(...sets)=>({done:true,sets})
const flex={c:4,sub:'Corcheas',reg:'Do4–Sol5',articulation:'Ligado'},firm=done(set('consolidate',96,3,3,{outcome:'yes'}))
const ends=v=>[v.level,v.reason,...v.differs,...v.oneSided]

// Transferencia: solo con pregunta, sin cerrar la comprobación original y sin deducir vínculos.
const two=run(flex,[['2026-12-01',firm],['2026-12-04',{...done(set('check',96,2,3)),articulationReal:'Simple'}]]),[from,to]=two.xs.map(x=>x.ref)
assert.equal(two.p.transfer,null)
const asked=exerciseProgress(two.facts,{question:{from,to}})
assert.deepEqual([asked.transfer.state,asked.transfer.to.ok,asked.transfer.to.attempts,...asked.transfer.comparison.differs],['observada',2,3,'articulation'])
assert.deepEqual(asked.conditions,two.p.conditions,'preguntar no cierra nada');assert.equal(asked.conditions[0].retention.state,'no-reevaluado')
assert.throws(()=>exerciseProgress(two.facts,{question:{from,to:{...to,index:9}}}),/no existe/)
const again=run(flex,[['2026-12-01',firm],['2026-12-04',firm]]);assert.equal(exerciseProgress(again.facts,{question:{from:again.xs[0].ref,to:again.xs[1].ref}}).transfer.state,'misma-tarea')
const failed=run(flex,[['2026-12-01',done(set('consolidate',96,0,3))],['2026-12-04',done(set('explore',80,3,3))]]);assert.equal(exerciseProgress(failed.facts,{question:{from:failed.xs[0].ref,to:failed.xs[1].ref}}).transfer.state,'sin-referencia')
const variant=run({...flex,exerciseId:'variante-ficticia',variant:'Una octava'},[['2026-12-05',firm]]),ask={from,to:variant.xs[0].ref,facts:variant.facts}
assert.deepEqual([exerciseProgress(two.facts,{question:ask}).transfer.state,exerciseProgress(two.facts,{question:{...ask,linked:true}}).transfer.state],['no-evaluable','observada'])
assert.deepEqual(ends(compareConditions(4,two.xs[0],variant.xs[0])),['insuficiente','otro-ejercicio','material'],'cambiar de ejercicio no se compara')
const linked=compareConditions(4,two.xs[0],variant.xs[0],{linked:true});assert.deepEqual([linked.level,linked.supports.length],['orientativa',0])
console.log('OK La transferencia necesita una pregunta y un vínculo declarado, y no cierra la comprobación original.')

// Con y sin instrumento, historias aparte; el trabajo silencioso del mismo día sí impide saber el orden.
const mute={...flex,practice:'finger'},mixed={id:'mezcla',title:'Mezcla',b:flex,days:[['2026-12-01',firm],['2026-12-04',done(set('check',96,3,3)),{},{},[[{...mute,exerciseId:'caso-mezcla'},done(set('correct',96,9,9))]]]]}
const md=progressDiary([mixed]),played=exerciseProgress(exerciseFacts(md,planned(mixed),now)),silent=exerciseProgress(exerciseFacts(md,{...planned(mixed),...mute},now))
assert.deepEqual([played.off,played.conditions.length,played.conditions[0].correct,played.conditions[0].unordered.ok,played.conditions[0].retention.state],[false,1,null,3,'observado'])
assert.deepEqual([silent.off,silent.practice,silent.conditions[0].correct.ok,silent.conditions[0].consolidate],[true,'finger',9,null])
const [a]=attemptsOf(exerciseFacts(md,planned(mixed),now)),[z]=attemptsOf(exerciseFacts(md,{...planned(mixed),...mute},now));assert.equal(compareConditions(4,a,z,{linked:true}).reason,'otra-modalidad')

// Las diez técnicas y una que Aire aún no conoce.
for(let c=0;c<10;c++){const {p}=run({...flex,c},[['2026-12-01',firm]]);assert.deepEqual([p.family,p.conditions.length,p.conditions[0].retention.state],[c,1,'no-reevaluado'])}
// Los ejes que separan una tarea de otra, uno a uno y por familia (§4). El resto es contexto.
const table={0:'tempo sub register articulation dynamic play rest',2:'tempo register play rest',3:'tempo register articulation dynamic',4:'tempo sub register articulation',5:'tempo sub register articulation',6:'tempo sub register articulation dynamic',7:'tempo sub register articulation',8:'register articulation dynamic play rest',9:'register articulation dynamic play rest',12:'tempo sub register articulation dynamic play rest'}
const change={sub:{sub:'Semicorcheas'},register:{reg:'Do4–Mi5'},articulation:{articulation:'Simple'},dynamic:{dynamic:'pp'},play:{play:'20'},rest:{rest:'30'},repetitions:{attempt:'6'},ref:{ref:'N.º 2'},variant:{variant:'Otra'},route:{route:'Otro'},fragment:{fragment:'Segundo'}}
const full={sub:'Corcheas',reg:'Do4–Sol5',articulation:'Ligado',dynamic:'mf',play:'10',rest:'10',attempt:'4',ref:'N.º 1',variant:'Una',route:'Uno',fragment:'Primero'}
for(const [c,axes] of Object.entries(table))for(const k of ['tempo',...Object.keys(change)]){
 const second=k==='tempo'?done(set('consolidate',104,3,3,{outcome:'yes'})):firm,{p,xs}=run({...full,c:+c},[['2026-12-01',firm],['2026-12-04',second,change[k]||{}]]),decides=axes.split(' ').includes(k)||['ref','variant','route','fragment'].includes(k),v=compareConditions(p.family,...xs)
 assert.equal(p.conditions.length,decides?2:1,'familia '+c+' · '+k)
 assert.equal(v.level,decides?'orientativa':'parcial','familia '+c+' · '+k);assert.deepEqual([...v.differs,...v.context],[['ref','variant','fragment'].includes(k)||k==='route'&&!v.differs.includes('route')?'material':k],'siempre se nombra lo que cambia')
}
const strange=run({...flex,c:12},[['2026-12-01',firm],['2026-12-04',{...firm,dynamicReal:'pp'}]]),warm=run({...flex,c:0},[['2026-12-01',firm]])
assert.deepEqual([strange.p.family,strange.p.technique,strange.p.conditions.length],[null,12,2]);assert.deepEqual(strange.p.conditions[0].unstated,['route','dynamic','play','rest'])
assert.deepEqual([warm.p.family,...warm.p.conditions[0].unstated],[0],'un calentamiento solo decide por lo que consta')
assert.deepEqual([compareConditions(null,strange.xs[0],strange.xs[0]).level,compareConditions(0,warm.xs[0],warm.xs[0]).level],['parcial','directa'],'desconocida no es calentamiento')
console.log('OK La modalidad no se mezcla y una técnica desconocida sigue siendo desconocida.')

// Texto literal, notas largas por recorrido y facetas de registro independientes.
const text=run(flex,[['2026-12-01',firm],['2026-12-04',{...firm,reg:'Do4 a Sol5'}]]);assert.deepEqual(ends(compareConditions(4,...text.xs)),['orientativa',null,'register'])
const notes=['Do4','Mi4'].map((note,i)=>({id:'n'+i,note,on:8,off:8,dynamic:'mf'})),longer=notes.map((x,i)=>i?{...x,on:12}:x),long=run({c:1,kind:'long',bpm:'',noteRoute:notes},[['2026-12-01',{done:true,noteRoute:notes}],['2026-12-04',{done:true,noteRoute:longer}]])
assert.equal(long.p.conditions.length,2);assert.deepEqual([long.p.conditions[0].axes.route,long.p.conditions[1].axes.play],['Do4 · Mi4','8 · 12'])
const high=run({c:8,reg:'Do5–Mi6'},[['2026-12-01',{done:true,regReached:'Mi6',regControlled:'Re6'}]]);assert.deepEqual(high.facts.observations[0].register,{regReached:'Mi6',regControlled:'Re6'});assert.deepEqual([high.p.conditions[0].achievements.length,high.p.conditions[0].retention.state],[0,'sin-referencia'])

// Los dos casos centrales, dato a dato.
const read=name=>{const c=cases.find(x=>x.id===name),facts=exerciseFacts(progressDiary([c]),planned(c),now);return {facts,at:bpm=>exerciseProgress(facts).conditions.find(x=>x.axes.tempo===bpm)}},won=read('exploracion-lograda'),turned=read('retorno-explorando'),paused=read('solo-descanso')
const [record]=won.facts.observations;assert.deepEqual([won.at(96).consolidate,won.at(116).explore],[{ok:3,attempts:3,days:1,refs:[{...record.ref,order:1}]},{ok:1,attempts:2,days:1,refs:[{...record.ref,order:2}]}])
assert.deepEqual([won.at(96).explore,won.at(116).consolidate,won.at(116).achievements],[null,null,[{ref:{...record.ref,order:2},order:2,date:'2026-12-01',purpose:'explore',source:'declarado'}]])
assert.deepEqual([turned.at(96).retention.state,turned.at(96).consolidate.ok,turned.at(96).explore.ok,turned.at(96).check,turned.at(96).retention.checks],['solo-explorado',3,2,null,[]])
const rest=paused.at(null);assert.deepEqual([paused.facts.observations[0].times.play,paused.facts.observations[0].times.rest,rest.achievements.length,rest.unspecified,rest.uncounted.length],[0,300,0,null,1],'descansar no es tocar ni lograr')

// Datos ausentes, contradictorios y generales: se muestran, no se rellenan ni se reparten.
const odd=run(flex,[['2026-12-01',{...done(set('consolidate',96,3,3),{purpose:'explore',bpm:'116'}),attempt:'2',ok:'2',rating:4}],['2026-12-04',done(set('consolidate',96,5,3))]])
assert.deepEqual(odd.p.conflicts.map(x=>[x.total,x.series]),[[{ok:2,attempts:2},{ok:3,attempts:3}],[null,{ok:5,attempts:3}]],'un total menor que sus series y más limpios que intentos')
assert.deepEqual(odd.p.unattributed.map(x=>[x.rating,x.reason]),[[4,'varias-condiciones']]);assert(odd.p.conditions.every(x=>x.consolidate===null&&!x.wholeResult.some(y=>y.rating!==null)))
const bare=run(flex,[['2026-12-01',firm],['2026-12-04',done({purpose:'check',bpm:'96'})]]);assert.equal(bare.p.conditions[0].retention.state,'no-reevaluado','comprobar sin resultado no comprueba')
const said=run(flex,[['2026-12-01',firm],['2026-12-04',done({purpose:'check',bpm:'96',outcome:'no'})]]).p.conditions[0];assert.deepEqual([said.retention.state,said.retention.checks[0].outcome,said.retention.checks[0].ok,said.check],['comprobado','no',null,null])
const spread=run(flex,[['2026-12-01',{...done({bpm:''},set('explore',112,1,2)),bpm:'96'}]]);assert.equal(spread.p.conditions[0].axes.tempo,112,'el tempo general no se reparte entre series')
const back=run(flex,[['2026-12-01',firm],['2026-12-03',done(set('learn',96,0,2))],['2026-12-06',done(set('check',96,3,3))]]).p.conditions[0].retention.checks[0];assert.deepEqual([back.days,back.lastPractice],[5,'2026-12-03'])
console.log('OK Lo ausente, lo contradictorio y lo general quedan a la vista sin repartirse.')

// Revisión de Codex sobre b41db9f. Un reloj desactivado en la sesión no conserva la duración ni la pausa previstas.
const clock={c:8,reg:'Do5',play:'10',rest:'10',attempt:'3'},off=run(clock,[['2026-12-01',done(set('consolidate',96,3,3))],['2026-12-04',{...done(set('consolidate',96,3,3)),q:{enabled:false}}],['2026-12-05',{...done(set('consolidate',96,3,3)),q:{enabled:true,on:12,off:20,count:2}}]])
assert.deepEqual(off.facts.observations.map(x=>[x.axes.play,x.axes.rest,x.axes.repetitions]),[[10,10,3],[null,null,null],[12,20,2]]);assert.equal(off.p.conditions.length,3)
// Una serie sin recuento puede explicar la diferencia con el total: solo es contradicción lo que ya es imposible.
const total=(ok,attempt,...sets)=>run(flex,[['2026-12-01',{...done(...sets),ok:String(ok),attempt:String(attempt)}]]).p,two3=set('consolidate',96,2,3)
for(const extra of [{bpm:'96'},{effort:'5'},{purpose:'explore'},{outcome:'partly'}]){const p=total(4,6,two3,extra);assert.equal(p.conflicts.length,0,JSON.stringify(extra));assert.equal(p.conditions.reduce((a,x)=>a+(x.consolidate?.ok||0),0),2)}
for(const [ok,n] of [[1,6],[2,2],[4,4]])assert.equal(total(ok,n,two3,{bpm:'96'}).conflicts.length,1,ok+'/'+n+' no puede contener 2/3')
assert.equal(total(4,6,two3,{}).conflicts.length,1,'una serie vacía no explica nada')
// Un recuento contradictorio no comprueba ni sirve de referencia, aunque se anotara «Conseguido». La respuesta expresa sí vale.
const broken=p=>({...done(set(p,96,3,3,{outcome:'yes'})),ok:'1',attempt:'3'}),state=(...xs)=>run(flex,xs.map((x,i)=>['2026-12-0'+(i+1),x])).p.conditions[0].retention
assert.deepEqual([state(firm,broken('check')).state,state(firm,broken('check')).checks,state(broken('consolidate')).state,state(broken('consolidate'),done(set('check',96,3,3))).reference.date],['no-reevaluado',[],'sin-referencia','2026-12-02'])
assert.equal(state(firm,{...broken('check'),returned:'hard'}).state,'comprobado')
console.log('OK Reloj desactivado, series sin recuento y contradicciones no crean evidencia.')

// Revisión sobre 3290e8c: el esfuerzo solo se sostiene con la misma carga medida; si no, se dan los datos sin concluir.
const timed=(play,rest,effort)=>({...done(set('consolidate',96,3,3,{effort:String(effort)})),timedPlay:play,timedRest:rest,elapsed:play+rest,timedOther:0}),paced={...flex,play:'10',rest:'10'}
const load=(a,b)=>{const r=run(paced,[['2026-12-01',a],['2026-12-04',b]]),v=compareConditions(4,...r.xs);return [v.level,v.supports.join(),v.exposure.same,v.effort]}
assert.deepEqual(load(timed(30,10,7),timed(30,30,5)),['directa','precision',false,[7,5]],'más descanso real')
assert.deepEqual(load(timed(30,10,7),timed(60,10,5)),['directa','precision',false,[7,5]],'más ejecución real')
assert.deepEqual(load(timed(30,10,7),timed(30,11,5)),['directa','precision',false,[7,5]],'sin margen inventado')
assert.deepEqual(load(timed(30,10,7),done(set('consolidate',96,3,3,{effort:'5'}))),['directa','precision',null,[7,5]],'exposición desconocida')
assert.deepEqual(load(timed(30,10,7),timed(30,10,5)),['directa','precision,effort',true,[7,5]])
assert.deepEqual(load(timed(30,10,''),timed(30,10,5)),['directa','precision',true,[null,5]],'sin esfuerzo declarado no hay contraste')
console.log('OK El esfuerzo no se sostiene con otra carga ni con una desconocida.')

// Los hechos anteriores siguen iguales: los campos nuevos solo se añaden.
const old=['ref','date','exerciseId','technique','practice','off','also','complete','content','condition','aim','aimMet','tempo','rating','quality','control','effort','reliability','sequence','provenance','difficulty','strategy','times','register','fatigue']
assert.deepEqual(Object.keys(two.facts.observations[0]).filter(k=>!old.includes(k)).sort(),['axes','conflict','recheck','returned']);assert(old.every(k=>k in two.facts.observations[0]))
const everything=JSON.stringify([...all.map(c=>exerciseProgress(exerciseFacts(progressDiary([c]),planned(c),now))),asked,odd.p,strange.p]);assert.doesNotMatch(everything,/perdid|dominad|puntuaci|score/i)
console.log('OK Los hechos compartidos conservan sus campos y ningún texto juzga.')
