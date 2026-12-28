// AIRE-030 · El Friedrich corto es la referencia principal (preferencia de Juan). Datos ficticios.
import assert from 'node:assert/strict'
import {reviewFixture} from './b743-fixture.mjs'
import {catalogueEntries,methodsFor,setCatalogPref} from '../app/catalogue.mjs'
import {weekOptions} from '../app/week.mjs'
import {exerciseAdvice} from '../app/week-advice.mjs'
import {routineContext} from '../app/routine-draft.mjs'
import {isMain,isComplement} from '../app/main-reference.mjs'
import {today} from '../app/model.js'

const d=reviewFixture(),history=JSON.stringify([d.sessions,d.cycles,d.agenda])
assert(isMain(catalogueEntries(d)[0]),'primero en la biblioteca');assert.equal(methodsFor(d)[0].id,'fr')
const flow=weekOptions(d)[3];assert(isMain(flow[0]));const rest=flow.filter(isComplement);assert(rest.length,'las otras versiones siguen disponibles')
console.log('OK Friedrich corto encabeza Biblioteca y el selector de flujo; las demás versiones siguen ahí.')

const advise=recent=>exerciseAdvice(d,weekOptions(d),{recent})[3].best
const vc=rest[0].id,used=new Map([[vc,{date:today(),rating:5}]])
assert(isMain(catalogueEntries(d).find(e=>e.id===advise(used).id)),'una buena sesión de otra versión no la desplaza')
const onlyNow=()=>weekOptions(d).map((xs,c)=>c===3?xs.filter(isComplement):xs),only=onlyNow()
assert.equal(exerciseAdvice(d,only,{recent:used})[3].best,null,'sin Friedrich no se sustituye sola')
const row=routineContext(d).rows[3];assert(isMain(catalogueEntries(d).find(e=>e.id===row.preferred)));assert(row.options.some(o=>o.id===vc),'se puede elegir a mano')
console.log('OK Ninguna otra versión de Cichowicz entra sola en una propuesta.')

assert.equal(JSON.stringify([d.sessions,d.cycles,d.agenda]),history)
setCatalogPref(d,'exercise',vc,{favorite:true});assert(isMain(weekOptions(d)[3][0]),'un favorito no la desplaza')
assert.equal(exerciseAdvice(d,onlyNow(),{recent:used})[3].best.id,vc,'marcada como favorita, puede proponerse')
console.log('OK Marcar otra versión como favorita es una decisión expresa y se respeta.')
