// AIRE-004 · Datos de la versión de prueba en días distintos de la semana y del año.
import assert from 'node:assert/strict'
import {previewFixture} from './preview-fixture.mjs'
import {validBackup} from '../app/practice.mjs'
import {restoreDiary,currentDiary} from '../app/persistence.mjs'
import {weekDays,entriesOn} from '../app/agenda.mjs'
for(const now of ['2026-12-28','2027-01-03','2027-02-10','2028-02-29','2027-03-28']){
 const d=previewFixture(now)
 assert(validBackup(d)&&currentDiary(restoreDiary(structuredClone(d),{now:true})),now)
 assert(d.sessions.every(s=>s.date<=now),now)
 assert(d.weeklyPlans.every(w=>weekDays(w.start)[0]===w.start)&&d.weeklyPlans.some(w=>w.start===weekDays(now)[0]))
 assert(entriesOn(d,now,now).some(x=>x.p.title==='Prueba de hoy'&&x.state==='scheduled'))
}
console.log('OK Datos ficticios válidos en cualquier fecha, sin registros futuros.')
