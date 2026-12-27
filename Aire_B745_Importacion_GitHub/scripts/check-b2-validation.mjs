import assert from 'node:assert/strict'
import {teacher} from '../app/model.js'
import {migrate,begin} from '../app/engine.mjs'
import {validBackup} from '../app/practice.mjs'
import {addScheduledPlan,occurrenceFor,entriesOn,calendarFlags,setOccurrenceState,addPlan,setDayLabel} from '../app/agenda.mjs'
const day='2026-12-24',next='2026-12-25',other='2026-12-26',d=migrate(teacher())
const {p}=addScheduledPlan(d,teacher().plans[0],null,'Sesión',next,'12:00')
const o=occurrenceFor(d,p.id),s=begin(null,p,undefined,o)
s.date=day;d.sessions.push(s)
assert(calendarFlags(d,day,day).ongoing);assert(!calendarFlags(d,day,day).done)
assert(calendarFlags(d,next,day).pending);assert(!calendarFlags(d,next,day).ongoing)
const row=entriesOn(d,day,day)[0];assert.equal(row.o.id,o.id);assert.equal(row.key,s.sessionId);assert(row.actual)
s.done=true
assert(calendarFlags(d,day,day).done);assert(!calendarFlags(d,day,day).pending)
assert(!calendarFlags(d,next,day).done);assert(calendarFlags(d,next,day).pending)
assert.equal(entriesOn(d,next,day)[0].state,'done')
assert.equal(entriesOn(d,next,day)[0].key,o.id)
console.log('OK B2V.01 Fecha prevista y real diferenciadas, enlace estable y marcador activo/registrado.')
const {p:cancelled}=addScheduledPlan(d,teacher().plans[0],null,'Cancelada',other)
const cancelledO=occurrenceFor(d,cancelled.id);setOccurrenceState(d,cancelledO.id,'cancelled')
assert(calendarFlags(d,other,day).inactive);assert(!calendarFlags(d,other,day).pending)
setOccurrenceState(d,cancelledO.id,'missed');assert(calendarFlags(d,other,day).inactive)
setOccurrenceState(d,cancelledO.id,'scheduled');assert(!calendarFlags(d,other,day).inactive);assert(calendarFlags(d,other,day).pending)
setDayLabel(d,other,'Descarga',0);assert.equal(calendarFlags(d,other,day).label.target,0)
console.log('OK B2V.02 Cancelación, no realizada, reactivación y etiqueta sin pérdida de identidad.')
const {p:unscheduled}=addPlan(d,teacher().plans[1],null)
const t=begin(null,unscheduled);t.date=other;d.sessions.push(t)
assert(calendarFlags(d,other,day).ongoing)
assert(validBackup(JSON.parse(JSON.stringify(d))))
for(const malformed of ['',0,{},'incorrecta']){
 const x=structuredClone(d);x.sessions.at(-1).oid=malformed;assert(!validBackup(JSON.parse(JSON.stringify(x))))
}
assert.deepEqual(migrate(JSON.parse(JSON.stringify(d))),JSON.parse(JSON.stringify(d)))
console.log('OK B2V.03 Sesión libre activa, identificadores erróneos rechazados y persistencia idempotente.')
