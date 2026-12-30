// AIRE-047 · Los textos semanales hablan del objetivo: ni minutos como deuda ni «cubierto» cuando no lo está. Datos ficticios.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {reviewFixture} from './b729-fixture.mjs'
import {routineContext} from '../app/routine-draft.mjs'
import {adaptWeek} from '../app/week-adapt.mjs'
import {weekDays} from '../app/agenda.mjs'
import {goalCovered,routineGoal,adaptGoal} from '../app/week-words.mjs'
for(const f of ['RoutineDraft','WeekAdapt','WeekBalance','WeekTransfer']){
 const text=readFileSync(new URL('../app/'+f+'.tsx',import.meta.url),'utf8')
 for(const x of [/min(utos)?( enteros)? pendientes/,/faltan minutos/,/'Faltan '\+/,/que recuperar/,/como perdidas/])assert.doesNotMatch(text,x,f+' '+x)
}
console.log('OK Rutina, adaptación, reparto y traspaso hablan del objetivo, no de minutos pendientes')
// Con el cálculo real: objetivo exacto, a 30 segundos y sin objetivo, a partir de lo registrado en la semana.
const now='2026-12-26',start=weekDays(now)[0]
const at=(c,left)=>{ // Deja la técnica c a «left» segundos de su objetivo.
 const d=reviewFixture(now);d.agenda=d.agenda.filter(o=>o.state!=='missed') // Lo no realizado se descuenta aparte (AIRE-067).
 const w=d.weeklyPlans.find(w=>w.start===start),row=()=>routineContext(d,now,now).rows[c]
 const s=d.sessions.find(s=>s.done&&s.date>=start&&s.date<=now&&s.items.some((b,i)=>b.c===c&&s.results[i].done)),r=s.results[s.items.findIndex((b,i)=>b.c===c&&s.results[i].done)]
 const base=row(),goal=Math.ceil(base.done/60)+base.planned+2,extra=goal*60-left-base.planned*60-base.done
 for(const k of ['play','rest','timedPlay','timedRest','timedOther','min'])delete r[k]
 r.elapsed=0;r.elapsed=base.done+extra-row().done;w.targets[c]=goal
 return {d,w,row:row()}
}
const c=routineContext(reviewFixture(now),now,now).rows.find(r=>r.done>0&&r.target>0).c
const exact=at(c,0).row,near=at(c,30).row,open=at(c,150).row
assert.deepEqual([exact.remaining,near.remaining,open.remaining],[0,0,2],'el cálculo no cambia: los dos primeros dan cero minutos enteros')
assert.equal(routineGoal(exact),'objetivo semanal cubierto');assert.equal(routineGoal(near),'sin minutos enteros que añadir al objetivo semanal');assert.equal(routineGoal(open),'caben 2 min en el objetivo semanal')
const none=at(c,30);none.w.targets[c]=0;assert.equal(routineGoal(routineContext(none.d,now,now).rows[c]),'sin minutos asignados esta semana')
assert.equal(routineGoal({remaining:null,target:null,done:0,planned:0}),'','sin objetivo no se dice nada')
// Adaptar la semana usa las mismas cuentas.
const r=(done,planned,target,limit=0)=>({done,planned,target,pending:Math.max(0,Math.floor(target-done/60-planned+1e-8)),limit})
assert.equal(adaptGoal(r(1800,0,30)),'Lo estudiado y lo programado cubren el objetivo.');assert.equal(adaptGoal(r(900,15,30)),'Lo estudiado y lo programado cubren el objetivo.')
assert.equal(adaptGoal(r(1770,0,30)),'No hay minutos enteros que añadir al objetivo.');assert.equal(adaptGoal(r(0,0,0)),'No hay minutos enteros que añadir al objetivo.')
assert.match(adaptGoal(r(1200,0,30)),/^No hay minutos enteros que añadir tras contar/);assert.equal(adaptGoal(r(1200,0,30,5)),'')
for(const x of adaptWeek(reviewFixture(now),{now}).rows)if(/cubren/.test(adaptGoal(x)))assert(goalCovered(x)&&x.done/60+x.planned>=x.target-1e-6)
console.log('OK 29:30 de 30 min no se da por cubierto; 30:00 sí; sin objetivo no se afirma nada')
