// AIRE-046 · Biblioteca: orden, búsqueda, repertorio aparte y títulos que se distinguen. Datos ficticios.
import assert from 'node:assert/strict'
import {acceptanceFixture} from './acceptance-fixture.mjs'
import {catalogueEntries,methodsFor,findExercises} from '../app/catalogue.mjs'
import {exerciseIdentity} from '../app/presentation.mjs'
import {routineSources} from '../app/routines.mjs'
import {orderMethods,surname,isRepertoire,distinctions,routineDistinction} from '../app/library-view.mjs'
const d=acceptanceFixture(),raw=JSON.stringify(d),entries=catalogueEntries(d),methods=methodsFor(d,entries)
const ids=orderMethods(methods).map(m=>m.id),names=q=>orderMethods(methods,q).map(m=>m.id)
assert.deepEqual([...ids].sort(),methods.map(m=>m.id).sort(),'no falta ni sobra ningún método')
assert.equal(ids[0],'fr');assert(names('clark').indexOf('cl')<names('clark').indexOf('ge'),'Clarke antes que Gekker');assert.equal(names('clark')[0],'cl')
assert.equal(surname({id:'os',author:'Nathan Ost I'}),'Ost Nathan I');assert(ids.indexOf('os')<ids.indexOf('ot'));assert(ids.indexOf('ar')<ids.indexOf('cl'));assert.equal(names('gekker')[0],'ge')
console.log('OK Los métodos se ordenan por apellido y la búsqueda pone delante a quien se llama así.')
assert.deepEqual(methods.filter(m=>isRepertoire(m.id)).map(m=>m.id).sort(),['ch','ma','or'],'sigue en el catálogo')
assert(findExercises(entries,{query:'maurice'}).some(e=>e.method==='ma'),'se encuentra al buscarlo')
console.log('OK El repertorio se conserva en el catálogo y aparece al buscarlo.')
const marks=distinctions(entries),seen=new Map()
for(const e of entries){const x=exerciseIdentity(e.b),k=[x.method,x.title,marks.get(e.id)||''].join('|');assert(!seen.has(k),'se leen igual: '+k+' · '+e.id+' · '+seen.get(k));seen.set(k,e.id)}
assert(marks.size>0&&marks.size<entries.length)
console.log('OK Ningún par de ejercicios se lee igual en la lista.')
// Fichas válidas que repiten también la variante: las distingue la referencia; sin ella, se dice.
const card=(id,variant,ref)=>({id,b:{method:'Ficticio',name:'Ejercicio ficticio',variant,ref,c:0,min:5}})
const twins=[card('x1','En ligado','PDF 1'),card('x2','En ligado.','PDF 2'),card('x3','En ligado',''),card('x4','Picado','PDF 1'),card('x5','','PDF 3')],copy=JSON.stringify(twins)
assert.deepEqual([...distinctions(twins)],[['x1','En ligado · PDF 1'],['x2','En ligado · PDF 2'],['x3','En ligado · Sin referencia'],['x4','Picado'],['x5','Sin variante']])
assert.equal(JSON.stringify(twins),copy);console.log('OK Con el mismo título y la misma variante, los distingue la referencia.')
const routines=routineSources(d),pair=routines.filter(x=>x.p.title==='Agudo y doble picado');assert.equal(pair.length,2)
const [a,b]=pair.map(x=>routineDistinction(x,routines));assert(a&&b&&a!==b);assert.match(a,/Estudio VI/);assert.match(b,/Estudio V /)
assert.equal(routineDistinction(routines.find(x=>x.p.title==='Antes del ensayo'),routines),'')
assert.equal(JSON.stringify(d),raw,'solo lee');console.log('OK Las rutinas con el mismo nombre dicen en qué se diferencian: '+a+' / '+b)
