// AIRE-061 · Biblioteca como contexto de una dificultad repetida (entrega 4). Datos ficticios.
import assert from 'node:assert/strict'
import {progressDiary} from './aire-037-fixture.mjs'
import {libraryProfiles} from '../app/knowledge/library-profiles.mjs'
import {materialContext,repeatedDifficulties} from '../app/material-context.mjs'
const d=progressDiary([]),before=JSON.stringify(d),profiles=libraryProfiles(d),find=name=>profiles.find(p=>p.name===name)
const molina=find('Flexibilidad · ejercicios 1–2 (PDF 31)'),x=materialContext(profiles,molina.id)
assert.equal(JSON.stringify(d),before,'solo lee')
assert.deepEqual(x.lines.map(([label])=>label),['Qué trabaja, según Aire','Qué exige en lo técnico','Qué exige en lo físico','Tarea afín · Flexibilidad · ejercicio 1 (PDF 76)','Qué falta por cotejar'])
assert.match(x.lines[3][1],/No son equivalentes\.$/);assert.match(x.status,/hipótesis de Aire/);assert.match(x.status,/Falta confirmar la página en tu copia/)
// Todos los materiales descritos se leen, sin códigos internos, órdenes de cambio ni sustituciones.
let n=0
for(const p of profiles){const y=materialContext(profiles,p.id);assert.equal(!!y,!!p.source.research,p.name);if(!y)continue;n++
 const own=JSON.stringify(y);assert.doesNotMatch(own,/undefined|null|\[object|aire-hypothesis|task-affinity|sustituye|cambia de ejercicio/i,p.name);assert(y.lines.length&&/hipótesis/.test(y.status),p.name)}
assert(n>=18)
// Sin perfil no se inventa contexto; un vínculo a un material que no está no se muestra.
assert.equal(materialContext(profiles,'no-existe'),null);assert(materialContext(profiles.filter(p=>p.name!=='Flexibilidad · ejercicio 1 (PDF 76)'),molina.id).lines.every(([l])=>!l.startsWith('Tarea afín')))
// Una variante propia dice de dónde viene y no hereda lo documentado.
const own=materialContext([...profiles,{...molina,id:'mia',name:'Mi variante',source:{...molina.source,research:null},relations:[{type:'personal-variant',targetId:molina.id}]}],'mia')
assert.deepEqual(own.lines.length,1);assert.match(own.lines[0][1],/no se traslada/)
// Repetida: la misma, en días distintos, sin mirar mayúsculas. No se agrupan textos parecidos.
const row=(date,difficulty)=>({date,r:{difficulty}}),repeated=(...xs)=>repeatedDifficulties(xs).map(g=>[g.label,g.days])
assert.deepEqual(repeated(row('2026-12-01','Lengua'),row('2026-12-03','lengua ')),[['Lengua',2]]);assert.deepEqual(repeated(row('2026-12-01','Lengua'),row('2026-12-01','Lengua')),[]);assert.deepEqual(repeated(row('2026-12-01','Lengua'),row('2026-12-03','Lengua lenta')),[])
console.log('OK '+n+' materiales dan contexto con su verificación, sin explicar la dificultad ni proponer cambios.')
