import assert from 'node:assert/strict'
import {teacher} from '../app/model.js'
import {migrate,begin,clone,frame,freeze,futureTargets,applyFuture,duplicate} from '../app/engine.mjs'
import {prepare,undoTransaction,transaction} from '../app/identity.mjs'
import {validBackup,adapt,minutes} from '../app/practice.mjs'
import {flagNote,noteRoute} from '../app/notes.mjs'
import {validDay,validTime,addDays,weekDays,monthDays,stepMonth,planEntries,findPlan,occurrenceFor,occurrenceStatus,schedule,setOccurrenceState,addPlan,addScheduledPlan,entriesOn,canSchedule,movePlan,removePlan,startInfo,setDayLabel,dayLabel,routineFromSession,copyPlan} from '../app/agenda.mjs'
const json=x=>JSON.parse(JSON.stringify(x))
const sample=()=>migrate(teacher())
const test=(message,f)=>{f();console.log('OK',message)}
const day='2026-12-24',next='2026-12-25',past='2026-12-23'
function roundTrip(d){prepare(d);assert(validBackup(json(d)));assert.deepEqual(migrate(json(d)),json(d))}
test('B2.01 Fechas locales, año bisiesto y semana lunes-domingo',()=>{
 assert(validDay('2028-02-29'));assert(!validDay('2026-02-29'));assert(!validDay('2026-04-31'))
 assert(validTime(''));assert(validTime('23:59'));assert(!validTime('24:00'))
 assert.equal(addDays('2026-12-31',1),'2027-01-01')
 assert.deepEqual(weekDays(day),['2026-12-21','2026-12-22','2026-12-23',day,next,'2026-12-26','2026-12-27'])
 assert.equal(stepMonth('2026-01-31',-1),'2025-12-01')
 assert.equal(monthDays('2026-02-01').length,35)
})
test('B2.02 Migración de esquema 7 sin fechas inventadas ni modificación de históricos',()=>{
 const d=sample();d.version=7;delete d.agenda;delete d.standalone;delete d.dayLabels;delete d.macros
 const c=d.cycles[0],s=begin(c,c.plans[0]);s.done=true;s.date=past;d.sessions.push(s)
 const original=json(d),m=migrate(d)
 assert.deepEqual(json(d),original);assert.equal(m.version,9);assert.equal(m.agenda.length,0);assert.deepEqual(json(m.sessions),original.sessions)
 assert.equal(entriesOn(m,past)[0].state,'done');assert.equal(entriesOn(m,day).length,0);roundTrip(m)
})
test('B2.03 Varias sesiones por día, horario opcional, orden estable e Inicio',()=>{
 const d=sample(),c=d.cycles[0],a=schedule(d,c.plans[0].id,day,'18:00'),b=schedule(d,c.plans[1].id,day,'08:30'),z=schedule(d,c.plans[2].id,day)
 assert.deepEqual(entriesOn(d,day,day).map(x=>x.key),[b.id,a.id,z.id]);assert.equal(entriesOn(d,next).length,0)
 assert.equal(occurrenceStatus(d,a,next),'overdue');assert.equal(a.state,'scheduled');roundTrip(d)
})
test('B2.04 Reprogramar, cancelar, no realizada, reactivar: mismo ID y cronología',()=>{
 const d=sample(),p=d.cycles[0].plans[0],o=schedule(d,p.id,day,'09:00'),id=o.id
 setOccurrenceState(d,id,'cancelled');assert.equal(occurrenceStatus(d,o,day),'cancelled');assert(startInfo(d,p.id).error)
 schedule(d,p.id,next,'10:00');assert.equal(o.id,id);assert.equal(o.changes.length,2);assert.equal(o.changes[1].state,'cancelled')
 setOccurrenceState(d,id,'missed');setOccurrenceState(d,id,'scheduled');assert.equal(o.changes.length,4)
 assert.equal(entriesOn(d,day).length,0);assert.equal(entriesOn(d,next)[0].key,id)
 assert(!removePlan(d,p.id));roundTrip(d)
})
test('B2.05 Sesión independiente, incorporación a ciclo sin perder programación',()=>{
 const d=sample(),c=d.cycles[0],initial=planEntries(d).length,e=addScheduledPlan(d,teacher().plans[0],null,'Sesión propia',day,'12:00'),o=occurrenceFor(d,e.p.id),original=json(e.p)
 assert.equal(e.c,null);assert.equal(planEntries(d).length,initial+1);assert.equal(findPlan(d,e.p.id).c,null)
 const moved=movePlan(d,e.p.id,c.id);assert.equal(moved.c,c);assert.equal(moved.p.id,original.id);assert.equal(occurrenceFor(d,e.p.id).id,o.id)
 assert.deepEqual(moved.p,original);assert(!d.standalone.length);roundTrip(d)
 movePlan(d,e.p.id,null);assert.equal(d.standalone[0],e.p);roundTrip(d)
})
test('B2.06 Plan, ocurrencia y ejecución separados al realizar otro día',()=>{
 const d=sample(),e=addScheduledPlan(d,teacher().plans[0],null,'Hoy',next,'12:00'),o=occurrenceFor(d,e.p.id),s=begin(e.c,e.p,undefined,o)
 s.date=day;d.sessions.push(s)
 assert.equal(s.cid,null);assert.equal(s.oid,o.id);assert.equal(s.scheduledDate,next)
 assert.equal(entriesOn(d,next,day)[0].state,'active');assert.equal(entriesOn(d,day,day)[0].actual,true)
 assert.equal(startInfo(d,e.p.id).error,undefined)
 assert(startInfo(d,d.cycles[0].plans[0].id).error);assert.throws(()=>schedule(d,e.p.id,day));assert.throws(()=>movePlan(d,e.p.id,d.cycles[0].id))
 const before=json(s.prescription);e.p.items[0].min=2;assert.deepEqual(s.prescription,before)
 s.timer.at=1000;freeze(s,frame(s,6000));assert.equal(s.results[0].timedPlay,5)
 s.done=true;assert.equal(occurrenceStatus(d,o,day),'done');assert(startInfo(d,e.p.id).error);roundTrip(d)
})
test('B2.07 Incompleta no reaparece como pendiente y se puede duplicar',()=>{
 const d=sample(),e=addScheduledPlan(d,teacher().plans[0],null,'Sesión',day),o=occurrenceFor(d,e.p.id),s=begin(null,e.p,undefined,o);s.done=true;s.partial=true;s.date=day;d.sessions.push(s)
 assert.equal(occurrenceStatus(d,o,day),'partial');assert(startInfo(d,e.p.id).error);assert(!canSchedule(d,e.p.id))
 const copy=addScheduledPlan(d,e.p,null,'Otra sesión',next)
 assert.notEqual(copy.p.id,e.p.id);assert.notEqual(copy.p.items[0].slotId,e.p.items[0].slotId);assert(!startInfo(d,copy.p.id).error);roundTrip(d)
})
test('B2.08 Rutina desde original y configuración final sin datos reales',()=>{
 const d=sample(),e=addPlan(d,teacher().plans[0],null),s=begin(null,e.p,adapt(e.p,2,45))
 const r=s.results[0],b=s.items[0];flagNote(b,r,0,'Bien');r.noteRoute[0].on=8;r.noteRoute[0].actualOn=5;r.rating=4
 const a=routineFromSession(s,'original'),z=routineFromSession(s,'final')
 assert.equal(minutes(a),minutes(e.p));assert.equal(minutes(z),minutes(s))
 assert.equal(z.items[0].noteRoute[0].on,8);assert.equal(z.items[0].noteRoute[0].mark,undefined);assert.equal(z.items[0].noteRoute[0].actualOn,undefined)
 assert(!z.results&&!z.timer&&!z.date&&!z.oid);d.templates.push(a,z);roundTrip(d)
})
test('B2.09 Día de descarga, objetivo cero y ciclos de duración configurable',()=>{
 const d=sample()
 setDayLabel(d,day,'Descanso',0);assert.equal(dayLabel(d,day).target,0);assert.equal(entriesOn(d,day).length,0)
 setDayLabel(d,day,'Descarga',30);assert.equal(dayLabel(d,day).label,'Descarga')
 setDayLabel(d,day,'','');assert.equal(dayLabel(d,day),undefined)
 const mc={id:'macro-test',title:'Temporada',goal:'',durationWeeks:12};d.macros.push(mc);d.mesos[0].macroId=mc.id;d.mesos[0].durationWeeks=4
 d.cycles.push({id:'m-test',title:'Semana autónoma',meso:null,goal:'',durationWeeks:2,plans:[copyPlan()]})
 roundTrip(d);assert.throws(()=>setDayLabel(d,day,'Descanso',-1))
})
test('B2.10 Validación de vínculos inválidos, fechas y sesión huérfana',()=>{
 const d=sample(),e=addScheduledPlan(d,teacher().plans[0],null,'Plan',day),o=occurrenceFor(d,e.p.id)
 const bad=mutate=>{const x=clone(d);mutate(x);assert(!validBackup(json(x)))}
 bad(x=>x.agenda[0].date='2026-02-30');bad(x=>x.agenda[0].time='09:80');bad(x=>x.agenda[0].pid='missing')
 bad(x=>x.agenda.push({...x.agenda[0],id:'copy'}));bad(x=>x.standalone[0].id=x.cycles[0].plans[0].id)
 bad(x=>x.dayLabels.push({date:day,label:'Falsa',target:0}));bad(x=>x.macros.push({id:'bad',title:'a',durationWeeks:-1}))
 bad(x=>{const s=begin(null,x.standalone[0],undefined,x.agenda[0]);s.oid='missing';x.sessions.push(s)})
 bad(x=>{const s=begin(null,x.standalone[0],undefined,x.agenda[0]);delete s.oid;x.sessions.push(s)})
 bad(x=>{const s=begin(null,x.standalone[0],undefined,x.agenda[0]);s.scheduledDate=next;x.sessions.push(s)})
 roundTrip(d)
})
test('B2.11 Deshacer cruza sesiones autónomas; futuras canceladas no reciben cambios',()=>{
 const d=sample(),e=addPlan(d,teacher().plans[0],null),old=e.p.items[0].min,ch=transaction([e.p],()=>e.p.items[0].min=2)
 assert(undoTransaction(d,ch));assert.equal(e.p.items[0].min,old)
 const [c,c2]=d.cycles,p=c.plans[0],o=schedule(d,c2.plans[0].id,day);setOccurrenceState(d,o.id,'cancelled')
 assert(!futureTargets(d,c,p,p.items[0]).some(x=>x.plan===c2.plans[0]))
 roundTrip(d)
})
