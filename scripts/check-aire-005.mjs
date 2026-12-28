// AIRE-005 · Del ejercicio al fragmento del método. Solo documentos ficticios.
import assert from 'node:assert/strict'
import {reviewFixture} from './b743-fixture.mjs'
import {catalogueEntries,methodsFor,methodId,methodPref,exercisePref,setCatalogPref,setMethodSource,confirmPage,sourceAccess,samePage,staleEntries,verificationFor,verificationSignature,savePersonalExercise} from '../app/catalogue.mjs'
import {validBackup} from '../app/practice.mjs'

const d=reviewFixture(),history=JSON.stringify([d.sessions,d.cycles,d.agenda])
const base={c:6,min:5,bpm:'',sub:'',method:'Método ficticio',own:true}
const [a,b,other]=[['Uno','Ejercicio 1, línea 2'],['Dos','Ejercicio 2, línea 5'],['Tres','Ejercicio 9']].map(([name,ref])=>savePersonalExercise(d,{...base,name,ref}))
const entry=x=>catalogueEntries(d).find(e=>e.id===x.exerciseId)
const access=x=>sourceAccess(d,entry(x).b),method=()=>methodsFor(d).find(m=>m.id===entry(a).method)
const page=(x,n)=>setCatalogPref(d,'exercise',x.exerciseId,{page:n,verified:false,verifiedFor:verificationSignature(d,entry(x).b,n)})

assert.deepEqual([access(a).url,access(a).pageUrl,access(a).state],[null,null,'none'])
page(a,12);assert.deepEqual([access(a).page,access(a).pageUrl,access(a).state],[12,null,'pending'])
assert.throws(()=>setMethodSource(d,method(),{url:'http://example.com/a.pdf'}))
assert.throws(()=>setMethodSource(d,method(),{url:'https://yo:clave@example.com/a.pdf'}))
assert.equal(access(a).url,null)
console.log('OK Sin documento o con un enlace no válido queda la referencia y nada falla.')

setMethodSource(d,method(),{edition:'Primera',documentName:'Ficticio',url:'https://example.com/ficticio.pdf'})
assert.equal(access(a).state,'pending','rellenar un dato desconocido no invalida')
page(b,12);page(other,30)
assert.equal(access(a).url,'https://example.com/ficticio.pdf');assert.equal(access(a).pageUrl,'https://example.com/ficticio.pdf#page=12')
assert.deepEqual(samePage(d,catalogueEntries(d),entry(a)).map(e=>e.b.ref),['Ejercicio 2, línea 5'])
assert.notEqual(access(a).ref,access(b).ref)
console.log('OK Método completo, página y dos fragmentos distinguidos por su referencia.')

const variant=savePersonalExercise(d,{...a,variant:'En Re'},a)
assert.deepEqual([access(variant).page,access(variant).inherited,access(variant).state],[12,true,'pending'])
const elsewhere=savePersonalExercise(d,{...a,ref:'Otro pasaje'},a);assert.equal(access(elsewhere).page,null)
console.log('OK La variante usa la página original solo si conserva la referencia.')

const personal=savePersonalExercise(d,{...base,name:'Cuatro',ref:'Ejercicio 4'},a)
setCatalogPref(d,'exercise',personal.exerciseId,{page:40})
page(variant,12);confirmPage(d,entry(variant));assert.equal(verificationFor(d,entry(variant)),'user')
setMethodSource(d,method(),{edition:'Segunda'})
for(const x of [a,b,other,variant,personal]){const v=access(x);assert.equal(v.state,'stale',x.name);assert.equal(v.pageUrl,null);assert(v.url)}
assert.equal(exercisePref(d,a.exerciseId).page,12,'la página anterior se conserva')
assert.equal(verificationFor(d,entry(variant)),'pending');assert.equal(staleEntries(d,method()).length,5)
confirmPage(d,entry(a));assert.equal(access(a).state,'user');assert(access(a).pageUrl)
assert.equal(staleEntries(d,method()).length,4)
assert.equal(JSON.stringify([d.sessions,d.cycles,d.agenda]),history);assert(validBackup(d))
console.log('OK Cambiar de edición deja las páginas por revisar y no toca lo estudiado.')

const c=(method,name,ref='')=>methodId({method,name,ref,variant:''})
assert.equal(c('Cichowicz / Friedrich','Long Tone Studies · versión corta'),'fr')
assert.equal(c('Cichowicz','Flujo','Friedrich · 3 páginas'),'fr');assert.equal(c('Cichowicz','VC 1 · grupo A'),'vc')
for(const x of [c('Cichowicz','Flujo descendente'),c('Cichowicz / Friedrich','Long Tone Studies · versión larga'),c('Cichowicz','Flow Studies')])assert.equal(x,'custom:cichowicz')
assert(methodsFor(d).find(m=>m.id==='custom:cichowicz').summary.includes('Friedrich'))
console.log('OK El Friedrich breve no se mezcla con otras versiones.')
