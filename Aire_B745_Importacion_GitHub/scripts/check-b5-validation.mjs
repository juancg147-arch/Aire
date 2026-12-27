import assert from 'node:assert/strict'
import {migrate,begin} from '../app/engine.mjs'
import {teacher} from '../app/model.js'
import {exerciseId} from '../app/identity.mjs'
import {addPlan} from '../app/agenda.mjs'
import {validBackup} from '../app/practice.mjs'
import {catalogueEntries,guideItem,sourceFor,displayExercise,configurationDifference,verificationFor,verificationSignature,setCatalogPref,savePersonalExercise,relatedEntries} from '../app/catalogue.mjs'
import {units} from '../app/guides.js'
import {libraryPush,libraryBack,libraryLeave,exerciseTarget,methodTarget,libraryDestination} from '../app/library-navigation.mjs'
import {projection,filterDefaults,periodExport} from '../app/evolution.mjs'
const test=(name,fn)=>{fn();console.log('OK '+name)}
const base=()=>migrate(teacher()),all={...filterDefaults(),period:'all'}
test('B5V.01 Recorrido de método a ficha relacionada y vuelta conserva búsqueda, filtros y paginación',()=>{
 const initial={tab:0,opened:'cl',search:'clarke',favorite:true,category:'',limit:48}
 const a=libraryPush(initial,exerciseTarget('id')),b=libraryPush(a,methodTarget('ar')),c=libraryPush(b,exerciseTarget('otro'))
 assert.deepEqual(libraryBack(c).opened,'ar');assert.equal(libraryBack(libraryBack(c)).exercise,'id')
 const returned=libraryBack(libraryBack(libraryBack(c)))
 for(const [k,v] of Object.entries(initial))assert.deepEqual(returned[k],v)
})
test('B5V.02 Abrir ficha desde otra pantalla conserva contexto de Biblioteca y puede regresar al origen',()=>{
 const initial={tab:1,search:'largas',favorite:true,category:'1',limit:48}
 const a=libraryPush(initial,exerciseTarget('a'),0),b=libraryPush(a,methodTarget('cl'))
 assert.equal(b.returnTab,0);assert.equal(libraryBack(b).returnTab,0)
 const end=libraryLeave(b);assert.equal(end.search,'largas');assert.equal(end.favorite,true);assert.equal(end.returnTab,null);assert.deepEqual(end.trail,[])
})
test('B5V.03 Destino explícito de sesión y tanda; una elección vieja o ausente no dirige a otra sesión',()=>{
 const d=base(),p=d.cycles[0].plans[0],entry={p,c:d.cycles[0]}
 assert.equal(libraryDestination([entry],{}).entry,null)
 assert.equal(libraryDestination([entry],{p:'new',g:1}).entry,null)
 assert.equal(libraryDestination([entry],{p:'not-existing',g:1}).entry,null)
 assert.equal(libraryDestination([entry],{p:p.id,g:1}).entry,entry)
 assert.equal(libraryDestination([entry],{p:p.id,g:1}).group,1)
 assert.equal(libraryDestination([entry],{p:p.id,g:88}).group,0)
})
test('B5V.04 Referencia corregida no transforma la ficha anterior en evidencia documental exacta',()=>{
 const d=base(),b=guideItem(units.find(u=>u[0]==='cl')),id=exerciseId(b)
 assert(sourceFor(b).exact)
 setCatalogPref(d,'exercise',id,{ref:'Otra referencia'})
 const e=catalogueEntries(d).find(x=>x.id===id)
 assert.equal(e.origin,'reference');assert.equal(e.source.exact,false);assert.equal(sourceFor(displayExercise(d,b)).exact,false)
 assert.equal(sourceFor(b).unit,e.source.unit);assert.equal(b.ref,guideItem(e.source.unit).ref)
})
test('B5V.05 Contraste manual se invalida si cambia nombre, variante, referencia o edición',()=>{
 const d=base(),b=guideItem(units.find(u=>u[0]==='cl')),id=exerciseId(b),entry=()=>catalogueEntries(d).find(x=>x.id===id)
 setCatalogPref(d,'method','cl',{edition:'Edición de prueba',documentName:'Mi PDF'})
 const ok=()=>setCatalogPref(d,'exercise',id,{page:1,verified:true,verifiedFor:verificationSignature(d,displayExercise(d,b),1)})
 ok();assert.equal(verificationFor(d,entry()),'user')
 for(const [k,value] of [['name','Nombre ajustado'],['variant','Otra versión'],['ref','Otra página']]){
  setCatalogPref(d,'exercise',id,{[k]:value})
  assert.equal(verificationFor(d,entry()),'pending')
  ok();assert.equal(verificationFor(d,entry()),'user')
 }
 setCatalogPref(d,'method','cl',{edition:'Edición distinta'});assert.equal(verificationFor(d,entry()),'pending')
})
test('B5V.06 Diferencia explícita de parámetros guardados incluso cuando el campo real estaba vacío',()=>{
 const d=base(),b=d.cycles[0].plans[0].items[0],id=exerciseId(b),local={...b,variant:'',ref:'Pág. original'}
 setCatalogPref(d,'exercise',id,{ref:'Referencia canónica',variant:'Variante canónica'})
 const label=displayExercise(d,local),before=JSON.stringify(local)
 const diff=configurationDifference(local,label)
 assert(diff.includes('Pág. original')&&diff.includes('sin variante'))
 assert.equal(configurationDifference(label,label),'')
 assert.equal(JSON.stringify(local),before)
})
test('B5V.07 Relaciones padre, hijo y hermanos tienen prioridad aunque existan numerosas coincidencias del método',()=>{
 const d=base(),parent=catalogueEntries(d).find(e=>e.method==='ar').b
 const v=savePersonalExercise(d,{...parent,variant:'Primera'},parent),w=savePersonalExercise(d,{...parent,variant:'Segunda'},parent)
 const es=catalogueEntries(d),e=es.find(x=>x.id===exerciseId(v))
 const related=relatedEntries(es,e)
 assert(related.slice(0,2).some(x=>x.id===exerciseId(parent)))
 assert(related.slice(0,2).some(x=>x.id===exerciseId(w)))
})
test('B5V.08 Ciclo copia, estudio libre y exportación conservan la variante y los resultados tras recarga',()=>{
 let d=base(),b=d.cycles[0].plans[0].items[0],v=savePersonalExercise(d,{...b,variant:'Mi variante validada'},b),id=exerciseId(v)
 const p=addPlan(d,{title:'Estudio libre validado',items:[{...v,group:0}],groups:[{title:'',pause:0}]},null).p,s=begin(null,p)
 s.done=true;s.date='2026-12-24';s.results[0].done=true;s.results[0].play=17;d.sessions.push(s)
 const original=JSON.stringify(s)
 setCatalogPref(d,'exercise',id,{name:'Nombre nuevo',favorite:true,note:'Mi ficha'})
 d=migrate(JSON.parse(JSON.stringify(d)));assert(validBackup(d))
 const restored=d.sessions.at(-1),proj=projection(d,{...all,exercise:id},'2026-12-24'),exp=periodExport(proj)
 assert.equal(JSON.stringify(restored),original);assert.equal(proj.times.play,17);assert.equal(exp.records[0].exercise.variant,'Mi variante validada')
 assert.equal(exp.records[0].displayIdentity.name,'Nombre nuevo');assert.equal(catalogueEntries(d).find(e=>e.id===id).pref.note,'Mi ficha')
})
