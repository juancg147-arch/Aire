import assert from 'node:assert/strict'
import {migrate,begin} from '../app/engine.mjs'
import {teacher} from '../app/model.js'
import {addPlan,routineFromSession} from '../app/agenda.mjs'
import {exerciseId} from '../app/identity.mjs'
import {validBackup} from '../app/practice.mjs'
import {projection,filterDefaults,periodExport,filteredExerciseOptions,calendarEntries} from '../app/evolution.mjs'
import {catalogueEntries,catalogChoices,methodsFor,findExercises,displayExercise,sourceFor,guideItem,savePersonalExercise,setCatalogPref,validCataloguePrefs,verificationFor,verificationSignature,pdfLink,methodId,relatedEntries} from '../app/catalogue.mjs'
import {exerciseIdentity} from '../app/presentation.mjs'
import {units} from '../app/guides.js'
const test=(name,fn)=>{fn();console.log('OK '+name)}
const base=()=>migrate(teacher()),all={...filterDefaults(),period:'all'},now='2026-12-24'
test('B5.01 Proyección común única por ID; no elimina variantes ni documentos ambiguos',()=>{
 const d=base(),before=JSON.stringify(d),e=catalogueEntries(d)
 const additions=[['mo','Flexibilidad · ejercicio 1 (PDF 76)','76'],['bm','Bending · B1 cromático','19'],['bm','Bending · B2 diatónico','20'],
  ['mo','Flexibilidad · ejercicios 1–2 (PDF 31)','31'],['mo','Flexibilidad · ejercicios 3–4 (PDF 32–33)','32–33'],
  ['bm','Centro · base 1–4','36–40'],['bm','Centro · suplemento 2a','63'],
  ['bm','Bending · A1–A3','18'],['bm','Bending · A–D (PDF 21)','21'],['bm','Centro · base 5–8','41–45'],
  ['bai','I · nº 1','6'],['bm','Flexibilidad Bai Lin · sesión I','131'],['st','Ligaduras · slur exercises','19'],
  ['col','I · Étude I','3 · impresa 1'],['col','I · Étude IV','13 · impresa 11'],
  ['sc','I · Notas mantenidas nº 1–8','6–7'],['sc','II · Intervalos nº 38–43','16'],
  ['sc','III · Octavas nº 49–53','19–20'],['st','Octavas · selección','23']]
 const addedIds=new Set()
 for(const [method,name,page] of additions){
  const matches=e.filter(x=>x.method===method&&x.b.name===name)
  assert.equal(matches.length,1,name)
  assert.equal(matches[0].b.ref,'PDF '+page)
  assert.equal(matches[0].source?.exact,true)
  addedIds.add(matches[0].id)
 }
 assert.equal(addedIds.size,19)
 assert.equal(e.length,151)
 const previous=e.filter(x=>!addedIds.has(x.id))
 assert.equal(new Set(e.map(x=>x.id)).size,e.length)
 assert.equal(previous.length,132)
 assert.equal(methodsFor(d,e).length,26) // 25 métodos previos y El centro tonal
 assert.equal(previous.filter(x=>x.source?.exact).length,56)
 for(const x of e)assert(catalogChoices(d,x.b.c).some(b=>exerciseId(b)===x.id))
 assert.equal(JSON.stringify(d),before)
})
test('B5.02 Busca por método, autor, estudio, referencia y técnica; distingue ediciones',()=>{
 const d=base(),e=catalogueEntries(d)
 assert(findExercises(e,{query:'Clarke III'}).length>=2)
 assert(findExercises(e,{query:'Technical Studies for the Cornet'}).some(x=>x.method==='cl'))
 assert(findExercises(e,{query:'Bai Lin 23'}).some(x=>x.method==='bai'))
 assert(findExercises(e,{query:'flexibilidad'}).length>0)
 assert.notEqual(methodId({method:'Cichowicz',name:'VC 1'}),methodId({method:'Cichowicz / Friedrich',name:'Versión breve'}))
})
test('B5.03 Una ficha documental heredada no está verificada; una asociación aproximada no es identidad exacta',()=>{
 const d=base(),b=guideItem(units.find(u=>u[0]==='cl'))
 assert(sourceFor(b).exact)
 assert.equal(verificationFor(d,catalogueEntries(d).find(e=>e.id===exerciseId(b))),'pending')
 const x={...b,exerciseId:'otra referencia',method:'Clarke',name:'Estudio III · fragmento nuevo'}
 assert.equal(sourceFor(x)?.exact,false)
})
test('B5.04 Favoritos y anotaciones privados se conservan en copia v9',()=>{
 const d=base(),e=catalogueEntries(d)[0]
 setCatalogPref(d,'exercise',e.id,{favorite:true,note:'Mi anotación'})
 setCatalogPref(d,'method',e.method,{favorite:true,note:'Mi método'})
 assert(validBackup(d))
 const restored=migrate(JSON.parse(JSON.stringify(d))),entries=catalogueEntries(restored)
 assert.equal(findExercises(entries,{favorite:true}).length,1)
 assert.equal(methodsFor(restored,entries).find(x=>x.id===e.method).pref.note,'Mi método')
 assert.equal(entries.find(x=>x.id===e.id).pref.note,'Mi anotación')
})
test('B5.05 Corrección canónica mantiene ID, revisión, prescripción y resultados históricos',()=>{
 const d=base(),p=d.cycles[0].plans[0],s=begin(d.cycles[0],p)
 s.done=true;s.date=now;s.results[0].done=true;s.results[0].play=12;d.sessions.push(s)
 const b=s.items[0],id=exerciseId(b),before=JSON.stringify({p,s})
 setCatalogPref(d,'exercise',id,{name:'Nombre corregido',method:'Método corregido',ref:'Ref corregida'})
 assert.equal(displayExercise(d,b).name,'Nombre corregido');assert.equal(exerciseId(displayExercise(d,b)),id)
 assert.equal(JSON.stringify({p,s}),before)
 const f={...all,method:'Método corregido',exercise:id},a=projection(d,f,now)
 assert.equal(a.rows.length,1);assert.equal(a.rows[0].label.name,'Nombre corregido');assert.equal(a.times.play,12)
 assert.equal(filteredExerciseOptions(d,f)[0].b.name,'Nombre corregido')
 assert.equal(calendarEntries(d,now,f).length,1)
 assert.equal(periodExport(a).records[0].exercise.name,b.name);assert.equal(periodExport(a).records[0].displayIdentity.name,'Nombre corregido')
 assert(validBackup(d))
})
test('B5.06 Crear variante copia parámetros, tiene ID distinto y enlace con original sin modificarlo',()=>{
 const d=base(),b=catalogueEntries(d).find(e=>e.base.kind==='long')?.b||d.cycles[0].plans[0].items[0],id=exerciseId(b),before=JSON.stringify(b)
 const v=savePersonalExercise(d,{...b,variant:'Prueba variante',min:9},b)
 assert.notEqual(exerciseId(v),id);assert.equal(v.parentExerciseId,id);assert.equal(v.origin,'variant');assert.equal(JSON.stringify(b),before)
 const e=catalogueEntries(d),entry=e.find(x=>x.id===exerciseId(v))
 assert.equal(entry.origin,'variant');assert.equal(entry.b.min,9)
 assert(relatedEntries(e,entry).some(x=>x.id===id))
 const p=addPlan(d,{title:'Estudio de variante',items:[v]},null).p,s=begin(null,p)
 assert.equal(exerciseId(s.items[0]),exerciseId(v));assert.equal(s.items[0].parentExerciseId,id)
 assert(validBackup(d))
})
test('B5.07 Documento privado y página solo mediante enlace explícito; verificación se invalida al cambiar edición',()=>{
 const d=base(),b=guideItem(units.find(u=>u[0]==='cl')),id=exerciseId(b)
 setCatalogPref(d,'method','cl',{edition:'Edición de prueba',documentName:'PDF ficticio',url:'https://example.test/mi.pdf'})
 setCatalogPref(d,'exercise',id,{page:12,verified:true,verifiedFor:verificationSignature(d,b,12)})
 assert.equal(verificationFor(d,catalogueEntries(d).find(x=>x.id===id)),'user')
 assert.equal(pdfLink('https://example.test/mi.pdf',12),'https://example.test/mi.pdf#page=12')
 assert.equal(pdfLink('javascript:alert(1)',1),null)
 setCatalogPref(d,'method','cl',{edition:'Otra edición'})
 assert.equal(verificationFor(d,catalogueEntries(d).find(x=>x.id===id)),'pending')
 assert.throws(()=>setCatalogPref(d,'method','cl',{url:'file:///tmp/x.pdf'}));assert(validBackup(d))
})
test('B5.08 Rechaza preferencias duplicadas, URL insegura o dato mal tipado; versiones antiguas siguen válidas',()=>{
 const d=base();assert(validBackup(d))
 assert.throws(()=>setCatalogPref(d,'exercise','x',{favorite:'sí'}))
 assert.throws(()=>setCatalogPref(d,'exercise','x',{page:0}))
 assert.throws(()=>setCatalogPref(d,'method','cl',{url:'https://usuario:clave@example.test/'}))
 const p={methodPrefs:[],exercisePrefs:[{id:'a',favorite:true},{id:'a',favorite:false}]}
 assert(!validCataloguePrefs(p));d.libraryPrefs=p;assert(!validBackup(d))
})
test('B5.09 Estudio libre y planificación usan la misma variante; las notas de ficha no contaminan resultados',()=>{
 const d=base(),b=catalogueEntries(d)[0].b,v=savePersonalExercise(d,{...b,name:'Propio de prueba',method:'Propio'},null)
 setCatalogPref(d,'exercise',exerciseId(v),{note:'Mi anotación de biblioteca'})
 const p=addPlan(d,{title:'Estudio libre',items:[{...v,group:0}],groups:[{title:'',pause:0}]},null).p,s=begin(null,p)
 s.done=true;s.date=now;s.results[0].done=true;s.results[0].play=4;d.sessions.push(s)
 assert.equal(projection(d,{...all,exercise:exerciseId(v)},now).times.play,4)
 assert(!JSON.stringify(s).includes('Mi anotación de biblioteca'))
 assert.equal(exerciseId(routineFromSession(s,'final').items[0]),exerciseId(v))
 assert(validBackup(d))
})

test('B5.10 Nombre corregido y variante de notas largas visibles en la identidad compartida',()=>{
 const d=base(),b=catalogueEntries(d).find(e=>e.b.kind==='long').b
 const v=savePersonalExercise(d,{...b,variant:'Variante de prueba B5'},b)
 assert(exerciseIdentity(v).title.includes('Variante de prueba B5'))
 const id=exerciseId(b)
 setCatalogPref(d,'exercise',id,{name:'Largas corregidas'})
 const shown=displayExercise(d,b)
 assert(exerciseIdentity(shown).title.includes('Largas corregidas'))
 assert(!JSON.stringify(shown).includes('catalogueName'))
 assert.equal(exerciseId(shown),id)
 assert.notEqual(exerciseIdentity(v).title,exerciseIdentity(shown).title)
})
