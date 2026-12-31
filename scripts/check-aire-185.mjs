// #185 · Métodos: índice por técnica, estado de cada referencia y ajustes personales. Datos ficticios.
import assert from 'node:assert/strict'
import {acceptanceFixture} from './acceptance-fixture.mjs'
import {catalogueEntries,methodsFor,findExercises,savePersonalExercise,setCatalogPref,verificationSignature} from '../app/catalogue.mjs'
import {libraryProfiles} from '../app/knowledge/library-profiles.mjs'
import {methodIndex,rowNote,several,purposes,purposesOf,methodMatches} from '../app/method-index.mjs'
import {exerciseTarget,methodTarget,libraryPush,libraryBack} from '../app/library-navigation.mjs'
import {sessionLine} from '../app/trazo.mjs'
const d=acceptanceFixture(),raw=JSON.stringify(d),entries=catalogueEntries(d),methods=methodsFor(d,entries),profiles=x=>new Map(libraryProfiles(x).map(p=>[p.id,p]))
const flat=g=>g.flatMap(x=>x.rows),at=profiles(d),note=e=>rowNote(e,at.get(e.id))
for(const m of methods){const rows=flat(methodIndex(m.entries));assert.deepEqual(rows.map(e=>e.id).sort(),m.entries.map(e=>e.id).sort(),m.author+': ni falta ni sobra nada')}
console.log('OK El índice de cada método contiene exactamente lo catalogado.')
// Las cinco referencias de Molina del diseño (#180, §9): su sitio, su alcance y su estado, sin dar por cotejado lo que no lo está.
const mo=methods.find(m=>m.id==='mo'),index=methodIndex(mo.entries),by=name=>{const g=index.find(x=>x.rows.some(e=>e.b.name===name)),e=g.rows.find(x=>x.b.name===name);return [g.title,e.b.ref,note(e)]}
const partial='Selección de ejercicios · localizada, con detalles por cotejar',found='Selección de ejercicios · localizada en los informes'
assert.deepEqual(by('Flexibilidad · ejercicio 1 (PDF 76)'),['Flexibilidad','PDF 76','Ejercicio · localizada en los informes'])
assert.deepEqual(by('Flexibilidad · ejercicios 1–2 (PDF 31)'),['Flexibilidad','PDF 31',found])
assert.deepEqual(by('Flexibilidad · ejercicios 3–4 (PDF 32–33)'),['Flexibilidad','PDF 32–33',found])
assert.deepEqual(by('Flexibilidad · rutina I'),['Flexibilidad','PDF 12–15',partial])
assert.deepEqual(by('Extensión · rutina I'),['Agudo','PDF 15–16',partial])
const flex=index.find(g=>g.title==='Flexibilidad').rows
assert.deepEqual(flex.map(e=>e.b.ref),['PDF 12–15','PDF 12 · nº 1','PDF 31','PDF 32–33','PDF 76',''],'por página; lo que no la tiene, al final')
assert.equal(note(flex.at(-1)),'Sin referencia concreta');assert.equal(note(flex[1]),'Referencia sin cotejar')
assert.deepEqual(flex.map(e=>several(at.get(e.id))),[true,false,true,true,false,false],'solo avisa cuando la referencia reúne varios')
console.log('OK Molina: cinco referencias con su alcance y estado, y lo pendiente se dice.')
assert.deepEqual(flat(methodIndex(mo.entries,{query:'32'})).map(e=>e.b.ref),['PDF 32–33']);assert.deepEqual(methodIndex(mo.entries,{query:'inexistente'}),[])
assert.deepEqual(methodIndex(mo.entries,{category:'8'}).map(g=>g.title),['Agudo']);assert(purposesOf(mo.entries).includes('Flexibilidad'))
assert(findExercises(entries,{origin:'mine'}).every(e=>['personal','variant'].includes(e.origin))&&findExercises(entries,{origin:'mine'}).some(e=>e.origin==='variant'))
const listed=o=>methods.filter(m=>methodMatches(m,o)).map(m=>m.id)
assert(!listed({query:'PDF 76',category:'8'}).includes('mo'),'PDF 76 es de flexibilidad, no de agudo');assert(listed({query:'PDF 76',category:'4'}).includes('mo'));assert(listed({query:'PDF 76'}).includes('mo'))
assert(listed({query:'molina',category:'8'}).includes('mo'),'por autor se encuentra si tiene esa técnica');assert(!listed({query:'molina',category:'2'}).includes('mo'));assert.deepEqual(listed({}),methods.map(m=>m.id))
console.log('OK Buscar dentro del método, por técnica y entre lo propio.')
assert.equal(JSON.stringify(d),raw,'consultar no cambia el diario')
// Un ajuste personal es otra ficha: ni la referencia original ni lo ya estudiado cambian.
const source=flex[2],before=JSON.stringify(source.base),sessions=JSON.stringify(d.sessions),own=savePersonalExercise(d,{...source.b,variant:'Solo el ejercicio 1',min:4},source.id)
const after=catalogueEntries(d),mine=after.find(e=>e.id===own.exerciseId),now=profiles(d)
assert.equal(JSON.stringify(after.find(e=>e.id===source.id).base),before);assert.equal(JSON.stringify(d.sessions),sessions)
assert.equal(mine.b.parentExerciseId,source.id);assert.equal(rowNote(mine,now.get(mine.id)),'Variante tuya');assert(!several(now.get(mine.id)),'la variante no hereda el alcance ni el cotejo')
// Contrastarla con el ejemplar propio es lo único que la da por contrastada.
setCatalogPref(d,'method','mo',{edition:'Edición ficticia',documentName:'Documento ficticio'});setCatalogPref(d,'exercise',source.id,{page:31,verified:true,verifiedFor:verificationSignature(d,source.b,31)})
assert.equal(rowNote(source,profiles(d).get(source.id)),'Selección de ejercicios · contrastada por ti')
console.log('OK Una variante no altera el original ni el historial, y solo Juan da una referencia por contrastada.')
// Ir a un método desde un filtro que lo ocultaría lo muestra igual, y volver recupera el filtro.
const start={tab:1,category:'4',search:'flex',exercise:source.id,inside:'31'},there=libraryPush(start,methodTarget('cl'))
assert.deepEqual([there.category,there.inside,there.opened],['','','cl']);assert.deepEqual([libraryBack(there).category,libraryBack(there).search,libraryBack(there).inside],['4','flex','31'])
const list={tab:0,category:'4',opened:'mo',inside:'31'};assert.equal(libraryBack(libraryPush(list,exerciseTarget(source.id))).inside,'31')
// Cada método se dibuja con lo que trabaja: un trazo distinto por técnica, y ninguno vacío.
const strokes=purposes.map((x,c)=>sessionLine([{c,min:1,group:0}],{width:46,high:22})[0].d)
assert(strokes.every(d=>/^M[\d.-]/.test(d)&&!/NaN|undefined/.test(d)));assert.equal(new Set(strokes).size,purposes.length)
for(const m of methods)assert(purposesOf(m.entries).length>0,m.author)
console.log('OK Volver conserva filtro y búsqueda; cada técnica tiene un trazo propio.')
