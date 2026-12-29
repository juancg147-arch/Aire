// AIRE-051 · Vista previa de un ajuste de sesión (T30-06). Datos ficticios; nada se guarda ni se aplica.
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {preview,alternatives,recovery,overrun,secondary,substitution,threeViews,withoutDebt,current,demand,budget} from './periodizacion/ajuste.mjs'
import {reviewFixture} from './b743-fixture.mjs'
import {addScheduledPlan,setOccurrenceState,weekDays} from '../app/agenda.mjs'
import {begin,setup} from '../app/engine.mjs'
import {minimumMinutes,weekOptions,names} from '../app/week.mjs'
import {adaptWeek} from '../app/week-adapt.mjs'
import {periodFacts} from '../app/trainer.mjs'
import {currentDiary} from '../app/persistence.mjs'
import {catalogueEntries} from '../app/catalogue.mjs'
import {isMain,isComplement} from '../app/main-reference.mjs'

const now='2026-12-16',days=weekDays(now),seconds=(play,rest=0)=>({done:true,elapsed:play+rest,timedPlay:play,timedRest:rest,timedOther:0})
const it=(name,c,min,group,more={})=>({c,kind:'standard',method:'Ficticio',name,exerciseId:'f-'+name,min,group,bpm:'',ref:'',variant:'',...more})
const route=['Do4','Mi4','Sol4','Do5'].map((note,i)=>({id:'n'+i,note,on:20,off:20,dynamic:'mp'}))
// 50 min de estudio y 10 de pausas. «Ligados» necesita 10 min enteros; «Largas», 3.
const plan=()=>({title:'Ficticia de 60',groups:[{title:'',pause:5},{title:'',pause:5},{title:'',pause:0}],items:[
 it('Largas',1,10,0,{kind:'long',noteRoute:route,priority:'Prioritario'}),it('Flujo',3,8,0,{priority:'Prioritario'}),
 it('Ligados',4,12,1,{play:'60',rest:'60',attempt:'5',bpm:'96',reg:'Hasta Sol5',also:'registro',priority:'Prioritario'}),it('Picado',6,8,1,{priority:'Complementario'}),
 it('Escala',7,7,2,{also:'articulacion,registro,arpegios',priority:'Complementario'}),it('Agudo',8,5,2,{priority:'Mantenimiento'})]})
function diary(){
 const d=reviewFixture(now);for(const k of ['sessions','agenda','standalone','ensayos','dayLabels','goals'])d[k]=[]
 d.fatigueLimit=null
 d.weeklyPlans=[{start:days[0],budgets:[60,60,60,60,60,60,0],times:Array(7).fill(''),targets:[0,20,0,0,20,0,0,0,0,0],exercises:weekOptions(d).map(x=>x[0]?.id||''),priorities:Array(10).fill(false),block:25,pause:5,cycle:''}]
 return d
}
const put=(d,date,source=plan())=>({p:addScheduledPlan(d,source,null,source.title,date).p,o:d.agenda.at(-1)})
const row=(v,name)=>v.items.find(x=>x.name===name),option=(a,id)=>a.options.find(x=>x.id===id)?.view
const P=plan(),raw=JSON.stringify(P)

// 1 · 60 minutos y solo 40 o 35
assert.deepEqual(budget(P),{work:50,pauses:10,total:60})
for(const available of [40,35]){
 const a=alternatives(P,available);assert.deepEqual(a.options.map(x=>x.id),['mantener','menos','cortos']);assert.equal(option(a,'mantener').fits,false)
 for(const id of ['menos','cortos']){
  const v=option(a,id);assert(v.fits&&v.after.total<=available,'las pausas cuentan');assert.equal(v.after.work+v.after.pauses,v.after.total)
  assert(v.items.every(x=>x.action==='omitir hoy'||x.complete!==false),'ninguna serie queda cortada')
  assert.deepEqual(v.draft.items.map(b=>[b.bpm,b.play,b.rest,b.attempt,b.noteRoute]),v.draft.items.map(b=>P.items[b.index]).map(b=>[b.bpm,b.play,b.rest,b.attempt,b.noteRoute]),'acortar no cambia tempo, series ni descansos')
 }
 assert.equal(option(a,'cortos').after.pauses,10);assert.equal(option(a,'cortos').after.total,available,'el reparto usa todo el tiempo')
}
{
 const v=option(alternatives(P,40),'menos');assert.deepEqual(v.items.filter(x=>x.to).map(x=>x.name),['Largas','Flujo','Ligados'])
 assert.deepEqual([v.after,v.free],[{work:30,pauses:5,total:35},5],'la tanda vacía se va con su pausa; lo que sobra queda libre')
 assert.deepEqual(v.secondary.find(x=>x.capacity==='registro'),{capacity:'registro',name:'Registro',from:2,to:1,minutes:null})
 assert.equal(v.techniques.reduce((n,x)=>n+x.from,0),50,'cada minuto, una sola vez')
 const back=plan();back.groups=[{title:'',pause:0}];back.items=[it('Grande',6,20,0,{priority:'Complementario'}),it('Pequeño',8,3,0,{priority:'Mantenimiento'}),it('Fijo',4,20,0,{priority:'Prioritario'})]
 assert.deepEqual(option(alternatives(back,28),'menos').items.map(x=>x.to),[0,3,20],'vuelve lo que aún cabe')
 const tight=alternatives(P,20);assert(!option(tight,'cortos')&&tight.notes.some(x=>/sin cortar/.test(x)))
 assert.equal(option(alternatives(P,2),'menos'),undefined)
}
{
 // Un plan antiguo puede traer ya una serie con menos minutos de los que necesita.
 const old=(series,free)=>({title:'Antigua',groups:[{title:'',pause:0}],items:[it('Serie',4,5,0,{play:'60',rest:'60',attempt:'5',priority:series}),it('Libre',6,10,0,{priority:free})]})
 const a=alternatives(old('Prioritario','Mantenimiento'),10);assert.deepEqual(a.options.map(x=>x.id),['mantener']);assert.match(a.notes.join(),/«Serie» ya tiene 5 min/)
 const b=alternatives(old('Mantenimiento','Prioritario'),10);assert.deepEqual(b.options.map(x=>x.id),['mantener','menos']);assert.deepEqual(option(b,'menos').items.map(x=>x.to),[0,10])
 assert.equal(preview(old('',''),{1:{min:5}},{available:10}).items[0].complete,false,'a mano se puede, con aviso')
}
console.log('OK 1 De 60 a 40 y 35: dos alternativas que caben con sus pausas, sin cortar series.')

// 2 · Más tiempo del previsto
{
 const a=alternatives(P,90);assert.deepEqual([a.options.length,a.options[0].view.free,a.options[0].view.after.total],[1,30,60]);assert.match(a.notes[0],/No se añade trabajo/)
}
console.log('OK 2 Con más tiempo no se añade trabajo.')

// 3 · Menor recuperación: opciones sin umbral propio
{
 const entries=[['f-Agudo',3],['f-Flujo',1]].map(([id,physicalDemand])=>({id,b:{},pref:{physicalDemand}}))
 const a=recovery(P,{before:6,entries,restStep:15});assert.deepEqual(a.signal,{value:6,limit:null,reached:null},'sin límite de Juan no hay aviso')
 assert.deepEqual(a.options.map(x=>x.id),['mantener','sin-altos','mas-descanso','otro-dia','descansar']);assert.deepEqual(option(a,'sin-altos').items.filter(x=>!x.to).map(x=>x.name),['Agudo'])
 const more=option(a,'mas-descanso');assert.deepEqual([row(more,'Ligados').to,more.after.total],[12,60]);assert.equal(row(more,'Ligados').demand.physical,'menos')
 assert.equal(option(recovery(P,{restStep:60}),'mas-descanso').after.total,63,'más descanso ocupa más tiempo, y se ve')
 assert.equal(recovery(P,{before:6,limit:6}).signal.reached,true);assert.equal(recovery(P).signal,null);assert.match(a.notes[0],/4 de 6/)
 assert.equal(option(recovery(P,{before:9}),'mantener').after.total,60,'un número alto no recorta nada por su cuenta')
}
console.log('OK 3 Menor recuperación: se muestra lo declarado y Juan elige; nada se reduce solo.')

// 4 · Más tempo y menos registro
{
 const v=preview(P,{2:{bpm:104,reg:'Hasta Mi5'}}),x=row(v,'Ligados').demand
 assert.deepEqual(x.axes.map(a=>[a.axis,a.technical,a.physical,a.source]),[['bpm',1,null,'orientación'],['reg',null,null,'sin indicar']],'el texto del registro no se interpreta')
 assert.deepEqual([x.technical,x.physical],['sin determinar','sin determinar']);assert.match(x.axes[0].note,/de 96 a 104 pulsos/)
 const told=row(preview(P,{2:{bpm:104,reg:'Hasta Mi5',direction:{reg:{technical:-1,physical:-1}}}}),'Ligados').demand
 assert.deepEqual([told.technical,told.physical],['mixta','sin determinar'],'un eje no compensa a otro')
 const slow=demand(P.items[2],{...P.items[2],bpm:'80'});assert.deepEqual([slow.technical,slow.physical],['menos','sin determinar'],'bajar el tempo no es descargar')
 assert.deepEqual(row(v,'Ligados').changes.map(c=>c.label),['Tempo previsto','Registro'])
 const reps=row(preview(P,{2:{attempt:6}}),'Ligados');assert.deepEqual([reps.needs,reps.to,reps.complete,reps.demand.physical],[12,12,true,'más'])
 assert.equal(row(preview(P,{2:{attempt:7}}),'Ligados').complete,false);assert.match(preview(P,{2:{attempt:7}}).notes[0],/necesita 14 min y quedan 12/)
 const long=ns=>row(preview(P,{0:{noteRoute:ns}}),'Largas'),louder=long(route.map((n,i)=>i?n:{...n,dynamic:'f'}));assert.equal(louder.action,'ajustar')
 assert.deepEqual(louder.demand.axes.map(a=>[a.axis,a.from,a.to,a.source]),[['noteRoute','1. Do4 mp · 20 s y 20 s de descanso','1. Do4 f · 20 s y 20 s de descanso','sin indicar']],'dice qué nota cambia')
 for(const ns of [route.map((n,i)=>i?n:{...n,dynamic:'f'}),route.map((n,i)=>i<3?n:{...n,note:'Do6'}),route.map((n,i)=>({...n,on:[10,30,20,20][i]})),route.toReversed()])
  assert.deepEqual([long(ns).demand.technical,long(ns).demand.physical],['sin determinar','sin determinar'],'los mismos totales no significan la misma demanda')
 assert.deepEqual(long(route.map(n=>({...n,on:25}))).demand.axes.map(a=>[a.axis,a.physical]),[['play',1]])
 assert.equal(row(preview(P,{0:{noteRoute:route.map(n=>({...n,dynamic:'f'})),direction:{noteRoute:{physical:1}}}}),'Largas').demand.physical,'más','solo si Juan lo indica')
}
console.log('OK 4 Tempo, registro, repeticiones y dinámica: cada eje por separado, sin nota de carga.')

// 5 · Descanso más largo de lo previsto
{
 const d=diary(),{p,o}=put(d,now),s=begin(null,p,undefined,o);s.date=now
 Object.assign(s.results[0],seconds(600));Object.assign(s.results[1],seconds(480))
 s.timer={pos:2,left:1200,at:0};s.clockStats={blockRest:720,countdown:0};s.focus=2
 const v=overrun(s,60);assert.deepEqual([v.rest.between,v.rest.extra,v.used,v.left],[{planned:300,measured:720},420,1800,30])
 assert.deepEqual(budget(v.plan),{work:32,pauses:5,total:37});assert(v.next.options.slice(1).every(x=>x.view.fits&&x.view.after.total<=30));assert.match(v.note,/No indica/)
 assert.equal(overrun(s,67).next.options.length,1,'si cabe, no se propone recortar')
 const mid=structuredClone(s);mid.results[2]={sets:[],elapsed:240,timedPlay:120,timedRest:120,roundAttempts:[{id:'a',round:1,on:60,off:90,plannedOn:60,plannedOff:60,mark:'unrated',complete:true}]}
 const w=overrun(mid,60);assert.deepEqual([w.rest.within,w.rest.extra,w.open],[{planned:60,measured:90,extra:30,pending:0},450,480]);assert(!w.plan.items.some(b=>b.name==='Ligados'),'lo empezado no se toca')
 const pause=structuredClone(s);Object.assign(pause.timer,{pos:1,left:60});assert.equal(overrun(pause,60).open,60);assert.deepEqual(overrun(pause,60).rest.between,{planned:240,measured:720})
 // Una pausa que aún no ha ocurrido no borra lo ya excedido.
 const later=structuredClone(mid);later.results[2].roundAttempts.push({id:'b',round:2,on:60,off:0,plannedOn:60,plannedOff:60,mark:'unrated',complete:false})
 assert.deepEqual(overrun(later,60).rest.within,{planned:60,measured:90,extra:30,pending:60});assert.equal(overrun(later,60).rest.extra,450)
 const brief=structuredClone(later);brief.results[2].roundAttempts[1].off=20;assert.deepEqual(overrun(brief,60).rest.within,{planned:80,measured:110,extra:30,pending:40})
 assert.throws(()=>overrun({...s,timer:{...s.timer,at:1}},60),/Pausa/)
}
console.log('OK 5 Descanso prolongado: se mide aparte, no se juzga, y se ve qué cabe todavía.')

// 6 · Capacidad secundaria sin evidencia
{
 const d=diary(),{p,o}=put(d,days[1]),s=begin(null,p,undefined,o);Object.assign(s,{date:days[1],done:true,coverage:1});s.timer.at=0
 s.items.forEach((b,j)=>Object.assign(s.results[j],seconds(+b.min*60),{rating:5}));d.sessions.push(s)
 const facts=()=>periodFacts(d,{from:days[0],to:now,now}),v=secondary(facts(),'registro')
 assert.deepEqual([v.occasions.length,v.explicit.length,v.minutes,v.credit],[2,0,null,null]);assert.match(v.state,/solo oportunidad/,'terminar con un 5 no acredita la secundaria')
 s.results[2].regControlled='Mi5';assert.match(secondary(facts(),'registro').state,/por revisar/);assert.equal(secondary(facts(),'registro').credit,null)
 assert.equal(secondary(facts(),'pedales').state,'sin ocasiones');assert.match(secondary(facts(),'articulacion').state,/solo oportunidad/)
 assert.equal(secondary(facts(),'arpegios').occasions.length,1,'arpegios y escalas se distinguen aunque compartan técnica')
 assert.equal(facts().techniques.find(t=>t.technique===8).times.total,300,'Registro conserva solo sus 5 min propios')
}
console.log('OK 6 Capacidad secundaria: ocasiones y observaciones propias; ni minutos ni cumplimiento.')

// 7 · Sustitución
{
 const entries=catalogueEntries(diary()),short=entries.find(isMain),long=entries.find(isComplement),v=substitution(entries,short.id,long.id)
 assert.deepEqual([v.equivalent,v.habitual,v.needsReason,v.keepsMain],[false,true,true,true]);assert.notEqual(v.relation,'variante vinculada')
 const e=(id,c,b={},pref={})=>({id,b:{...it(id,c,5,0,b),exerciseId:id},pref}),list=[e('a',4,{also:'registro',bpm:'96'},{physicalDemand:2}),e('b',4,{also:'intervalos',bpm:'72'},{physicalDemand:3}),e('c',6),e('d',4,{parentExerciseId:'a',rest:'9'})]
 const s=substitution(list,'a','b');assert.deepEqual([s.relation,s.lost,s.gained.length,s.needsReason],['relacionados, sin equivalencia acreditada',['Registro'],1,true])
 assert.equal(s.ratings.find(x=>x.key==='physicalDemand').change,1);assert.equal(s.ratings.find(x=>x.key==='technicalDemand').change,null,'sin valorar no es igual')
 assert.equal(s.exercise.bpm,'72','no hereda el tempo');assert.equal(substitution(list,'a','c').relation,'sin relación registrada')
 assert.deepEqual([substitution(list,'a','d').relation,substitution(list,'a','d').equivalent],['variante vinculada',false])
 // Escalas, arpegios e intervalos comparten técnica, pero cambiar una por otra es un cambio.
 const seven=[e('x',4,{also:'escalas'}),e('y',4,{also:'arpegios'}),e('z',7),e('w',7,{also:'intervalos'})],swap=(a,b)=>{const v=substitution(seven,a,b);return [v.relation,v.shared,v.lost,v.gained,v.keepsMain]}
 assert.deepEqual(swap('x','y'),['relacionados, sin equivalencia acreditada',['Flexibilidad'],['Escalas'],['Arpegios'],true])
 assert.deepEqual(swap('x','z'),['relacionados, sin equivalencia acreditada',[],['Flexibilidad','Escalas'],[names[7]],false])
 assert.deepEqual(swap('w','z').slice(1,4),[[names[7]],['Intervalos'],[]])
 const used=preview(P,{2:{replace:s.exercise}});assert.deepEqual([row(used,'Ligados').action,used.draft.items[2].name,used.draft.items[2].min,used.draft.items[2].bpm],['sustituir','b',12,'72'])
}
console.log('OK 7 Sustitución: relación, pérdidas y motivo; nunca equivalencia ni parámetros heredados.')

// 8 · Sesión omitida y recorte acordado: sin deuda
{
 const d=diary(),{p,o}=put(d,days[0]);setOccurrenceState(d,o.id,'missed')
 const second=put(d,days[1]),view=option(alternatives(second.p,40),'cortos'),s=begin(null,second.p,view.draft,second.o)
 assert.deepEqual(s.prescription,second.p.items,'el plan original se conserva');assert.deepEqual(s.items.map(b=>+b.min),view.items.map(x=>x.to))
 Object.assign(s,{date:days[1],done:true,coverage:1});s.timer.at=0;s.items.forEach((b,j)=>Object.assign(s.results[j],seconds(+b.min*60)));s.clockStats={blockRest:600,countdown:0};d.sessions.push(s)
 assert(currentDiary(d),'el recorrido actual de Estudio admite el ajuste');const before=JSON.stringify(d)
 const t=threeViews(s);assert.deepEqual([t.original.total,t.agreed.total,t.done.total,t.adapted],[60,40,40,true])
 const w=withoutDebt(d,adaptWeek(d,{now,minute:420}));assert.equal(w.added,0);assert.equal(w.missed.length,1);assert.equal(w.agreed.length,1)
 assert(w.today.added>0,'el cálculo actual sí añade minutos: se muestra para compararlo, no se cambia')
 assert.equal(JSON.stringify(d),before);assert(p.items.length===6)
}
console.log('OK 8 Sesión omitida y recorte acordado: original, vigente y realizado, sin minutos pendientes.')

// Garantías
assert.equal(JSON.stringify(P),raw,'la sesión no cambia')
{
 const v=preview(P,{0:{min:9}}),moved=plan();moved.items[0].min=11;assert(current(P,v)&&!current(moved,v),'una vista antigua deja de valer')
 for(const bad of [{0:{bpm:80}},{0:{play:10}},{2:{bpm:0}},{2:{min:1.5}},{2:{nada:1}},{9:{min:5}}])assert.throws(()=>preview(P,bad))
 assert.throws(()=>preview(P,{},{available:-1}));assert.throws(()=>alternatives(P,0))
 const none=preview(P,Object.fromEntries(P.items.map((_,i)=>[i,{omit:true}])));assert.equal(none.draft,null)
 // En cualquier tiempo, lo que se ofrece cabe, no parte series y la referencia prioritaria no sale antes que otra.
 for(let n=1;n<=70;n++)for(const {id,view} of alternatives(P,n).options){if(id==='mantener')continue
  assert(view.fits,n+' '+id);assert(view.draft.items.every(b=>!setup(b).enabled||+b.min>=minimumMinutes(b)))}
 const text=JSON.stringify([alternatives(P,35),recovery(P,{before:8}),v]).replaceAll(raw,'');assert(!/deuda|recuperar min|compensar|dominad|perdid/i.test(text))
 const friedrich=catalogueEntries(diary()).find(isMain).b,home=plan();home.items[1]={...friedrich,min:8,group:0,priority:'Mantenimiento'}
 for(let n=8;n<60;n++)assert(option(alternatives(home,n),'menos').items.find(y=>y.main).to,'la referencia habitual sale la última')
 for(const f of readdirSync(new URL('../app',import.meta.url)))if(/\.(mjs|tsx?)$/.test(f))assert(!readFileSync(new URL('../app/'+f,import.meta.url),'utf8').includes('periodizacion/'),f)
 assert(!/localStorage|fetch\(|update\(|\.push\(p\)/.test(readFileSync(new URL('./periodizacion/ajuste.mjs',import.meta.url),'utf8')))
}
console.log('OK Garantías: no escribe, caduca si el plan cambia, rechaza valores no válidos y la aplicación no lo usa.')
