// AIRE-005 · Del ejercicio al fragmento del método. Solo documentos ficticios.
import assert from 'node:assert/strict'
import {reviewFixture} from './b743-fixture.mjs'
import {catalogueEntries,methodsFor,methodId,methodPref,exercisePref,setCatalogPref,setMethodSource,confirmPage,sourceAccess,samePage,staleEntries,verificationFor,verificationSignature,savePersonalExercise,sourceFor,findExercises} from '../app/catalogue.mjs'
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
// La variante describe cómo se toca; no cambia de documento.
const played=variant=>methodId({method:'Cichowicz / Friedrich',name:'Long Tone Studies · versión corta',ref:'Friedrich · PDF de 3 páginas',variant})
assert.equal(played('Corto → largo → corto, cómodo.'),'fr');assert.equal(played('Versión larga'),'custom:cichowicz')
console.log('OK El Friedrich breve no se mezcla con otras versiones.')

for(const method of ['Cichowicz','Vincent Cichowicz','Cichowicz / Friedrich'])for(const name of ['VC I · grupo A','VC II · grupo A','VC-II','VC IV']){
 assert.equal(c(method,name),'custom:cichowicz',method+' '+name)
 assert.equal(sourceFor({c:3,method,name,ref:'',variant:''})?.unit??null,null,'sin ficha de Friedrich ni de VC 1')
}

for(const method of ['Vincent Cichowicz','Cichowicz / Friedrich'])for(const [name,ref] of [['VC II','VC 1'],['VC 1','VC II'],['VC \u2161',''],['VC VI',''],['VC 1 y II',''],['VC 1-II','']]){
 assert.equal(c(method,name,ref),'custom:cichowicz',method+' '+name+' '+ref)
 assert.equal(sourceFor({c:3,method,name,ref,variant:''})?.unit??null,null)
}
assert.equal(c('Cichowicz / Friedrich','VC 1, versión habitual'),'vc')

const kinds={'VC 1':'vc','VC 1 · grupo A':'vc','VC1':'vc','VC-01':'vc','VC 10':'custom:cichowicz','VC 11':'custom:cichowicz','VC 11 · grupo A':'custom:cichowicz','VC 2':'custom:cichowicz','VC 1–11':'custom:cichowicz'}
for(const method of ['Cichowicz','Vincent Cichowicz'])for(const [name,id] of Object.entries(kinds)){
 assert.equal(c(method,name),id,method+' '+name)
 const source=sourceFor({c:3,method,name,ref:'',variant:''})
 assert.equal(source?.unit[0]??null,id==='vc'?'vc':null,'la ficha documental coincide con el método')
}
const vc=[1,10,11].map(n=>savePersonalExercise(d,{c:3,min:5,method:'Cichowicz',name:'VC '+n,ref:'',variant:''}))
assert.equal(new Set(vc.map(x=>x.exerciseId)).size,3)
setMethodSource(d,methodsFor(d).find(m=>m.id==='vc'),{edition:'Ficticia',documentName:'VC 1',url:'https://example.com/vc1.pdf'})
assert.deepEqual(vc.map(x=>!!access(x).url),[true,false,false],'el documento de VC 1 no se ofrece para VC 10 ni VC 11')
const found=q=>findExercises(catalogueEntries(d),{query:q}).map(e=>e.b.name)
assert(found('VC 1').includes('VC 1')&&!found('VC 1').some(x=>/VC 1\d/.test(x)));assert.deepEqual(found('VC 10'),['VC 10'])
assert(validBackup(d))
console.log('OK VC 1, VC 10 y VC 11 son distintos en método, ficha, documento y búsqueda.')

const {rehearsalOn}=await import('../app/agenda.mjs'),day='2027-01-08',on=xs=>rehearsalOn({ensayos:xs},day)
assert.deepEqual([on([{date:day,type:'Ensayo'}]),on([{date:day,type:'Ensayo',future:true}]),on([{date:day}])],[true,true,true])
assert.deepEqual([on([]),on([{date:day,type:'Clase'}]),on([{date:day,type:'Actuación'}]),on([{date:'2027-01-09',type:'Ensayo'}])],[false,false,false,false])
console.log('OK El aviso de ensayo sale de la agenda, no del día de la semana.')
