import assert from 'node:assert/strict'
import {catalogueEntries,savePersonalExercise,setCatalogPref,sourceFor} from '../app/catalogue.mjs'
import {exerciseId} from '../app/identity.mjs'
import {libraryProfiles} from '../app/knowledge/library-profiles.mjs'
import {libraryResearch} from '../app/knowledge/library-research.mjs'
import {reviewFixture} from './b743-fixture.mjs'
import {proposeWeek,weekOptions,weekSettings} from '../app/week.mjs'
import {sumsForRows} from '../app/evolution.mjs'

const diary = reviewFixture()
const entries = catalogueEntries(diary)
const before = structuredClone(diary)
let profiles = libraryProfiles(diary)
const profile = (method,name) => profiles.find(p => p.methodId === method && p.name === name)
const byId = id => profiles.find(p => p.id === id)

assert.deepEqual(profiles.map(p => p.id), entries.map(e => e.id))
assert.deepEqual(diary,before,'la consulta no modifica planes, historial ni preferencias')
// Estado del localizador fijado por ficha: un mismo método puede reunir unidades con distinto cotejo.
const statuses = {
 friedrich:'V',cichowiczGroupA:'E/V',baiLinChain:'E/V',baiLinReturn:'E/V',
 molinaFlex76:'V',molinaFlex31:'V',molinaFlex32:'V',
 morenoB1:'V',morenoB2:'V',morenoBase:'E/V',morenoSupplement2a:'V/E',
 stampBending:'V',sachsBending:'V',clarkeSecond:'V',gekkerClarke:'V',gekkerMinute:'V',
 arbanDouble:'E/V',arbanTriple:'E/V',
 morenoA13:'V',morenoAD:'V',morenoBase58:'E/V',molinaRoutine1:'E',molinaExtension1:'E',
 clarkeFirst:'E/V',clarkeThird:'V/E',clarkeFourth:'E/V',arbanScales:'V/E',arbanArpeggios:'V/E',arbanIntervals:'V/E',
 ostFirst:'V',ostSecond:'V',
 baiLinFirst:'E/V',morenoBaiLin:'V',colinEtude1:'V/E',colinEtude4:'E',stampSlur:'V',
 schlossbergLong:'E/V',schlossbergIntervals:'E/V',schlossbergOctaves:'E/V',stampOctaves:'V'
}
assert.deepEqual(Object.keys(libraryResearch).sort(),Object.keys(statuses).sort(),'cada perfil declara su estado esperado')
for (const [key,research] of Object.entries(libraryResearch)) {
 const [method,name,locator] = research.guide
 const matches = profiles.filter(p => p.source.guide?.exact && p.source.guide.methodId === method && p.source.guide.name === name && p.source.guide.locator === locator)
 assert.equal(matches.length,1,`${method} / ${name}`)
 const item = matches[0]
 assert.equal(item.source.research.locatorStatus,statuses[key],key)
 assert.equal(item.source.guide.origin,"guides.js")
 for (const origin of [item.primaryObjective.origin,item.facetOrigin,item.technicalDemand.factorOrigin,item.physicalDemand.factorOrigin]) assert.equal(origin,"aire-hypothesis")
 if (research === libraryResearch.cichowiczGroupA) assert.match(item.facetScope,/A–J/)
 if (research === libraryResearch.baiLinChain) assert.deepEqual(item.relations,[])
 assert.equal(matches[0].primaryObjective.facet,research.primary.facet)
 assert.equal(matches[0].source.research.scope,research.scope)
 assert.equal(matches[0].source.research.anchor,research.anchor)
 assert(!matches[0].secondaryFacets.includes(matches[0].primaryObjective.facet))
}
assert.deepEqual(libraryResearch.stampBending.physical,['Excursión','Sostén'])
assert.match(libraryResearch.stampBending.conditions.pulse,/pulso/)
assert.match(libraryResearch.gekkerClarke.conditions.articulation,/K aislada corresponde a Gekker/)
assert.equal(libraryResearch.baiLinReturn.conditions.density,null)
assert.equal(libraryResearch.arbanDouble.conditions.density,null)
assert.equal(profiles[0].mainReference,true)
assert.equal(profiles[0].methodId,'fr')
assert.equal(profiles[0].source.research.scope,'document')
assert.equal(profiles[0].primaryObjective.facet,'FL')
assert.equal(profile('vc','VC 1 · grupo A').mainReference,false)
assert.equal(profile('vc','VC 1 · grupo A').complement,true)
assert.equal(profile('custom:cichowicz','Flujo descendente').source.research,null)
assert.equal(profile('col','Selección de flexibilidad').source.research,null,'una coincidencia de guía no verifica edición')
assert.equal(profile('bai','Armónicos ligados · fragmento habitual').source.research,null,'una guía orientativa no identifica la unidad')

const g = profile('ge','Fluidez con Clarke II'),clarke = profile('cl','II · ligado y articulación')
assert.equal(g.source.research.kind,'documented-adaptation')
assert.deepEqual(g.relations.map(r => [r.type,r.targetId]),[['documented-adaptation',clarke.id]])
assert(!clarke.relations.some(r => r.targetId === g.id),'el vínculo de adaptación es dirigido')
assert.equal(profile('fr','Frases de flujo').relations[0].type,'complement')
assert(byId(profile('fr','Frases de flujo').relations[0].targetId).complement)
const sachs = profile('sa','Note Bending · nº 15')
assert.equal(sachs.relations[0].type,'task-affinity')
assert.equal(byId(sachs.relations[0].targetId).methodId,'st')
assert.equal(sachs.source.personalVerification,'pending')
assert.equal(sachs.conditions.documented.register,null)
assert.equal(sachs.physicalDemand.personalGrade,null)

const base = entries.find(e => e.id === sachs.id).b
const variant = savePersonalExercise(diary,{
 ...base,name:'Bending ficticio · variante',min:7,bpm:'60',sub:'Negra',reg:'Zona elegida',dynamic:'p',
 articulation:'Ligado',play:8,rest:16,attempt:3,also:'largas',
},base)
const personal = savePersonalExercise(diary,{...variant,name:'Bending ficticio · propio'})
setCatalogPref(diary,'exercise',sachs.id,{technicalDemand:3,physicalDemand:1})
const withVariant = structuredClone(diary)
profiles = libraryProfiles(diary)
assert.deepEqual(diary,withVariant)
const v = byId(exerciseId(variant)),p = byId(exerciseId(personal))
assert.notEqual(sachs.id,v.id)
assert.notEqual(v.id,p.id)
assert.equal(v.origin,'variant')
assert.equal(p.origin,'personal')
assert.deepEqual(v.relations,[{type:'personal-variant',targetId:sachs.id}])
assert.deepEqual(p.relations,[])
assert.equal(v.primaryObjective,null,'la variante no hereda un objetivo documentado')
assert.equal(v.technicalDemand.personalGrade,null)
assert.equal(v.physicalDemand.personalGrade,null)
assert.deepEqual(v.also,['largas'])
assert.deepEqual(v.conditions.configured,{
 minutes:7,bpm:60,pulse:'Negra',practice:null,register:'Zona elegida',articulation:'Ligado',
 dynamics:'p',density:null,repetitions:3,playSeconds:8,restSeconds:16,routeDuration:null
})
assert.equal(byId(sachs.id).technicalDemand.personalGrade,3)
assert.equal(byId(sachs.id).physicalDemand.personalGrade,1)

setCatalogPref(diary,'exercise',sachs.id,{ref:'Otra edición ficticia'})
setCatalogPref(diary,'exercise',clarke.id,{variant:'Otro fragmento ficticio'})
profiles = libraryProfiles(diary)
assert.equal(byId(sachs.id).source.research,null,'cambiar el localizador no traslada el cotejo')
assert.equal(byId(sachs.id).id,sachs.id)
assert.deepEqual(byId(g.id).relations,[],'un destino sin coincidencia deja de ser un vínculo documentado')
assert.deepEqual(diary.sessions,before.sessions)
assert.deepEqual(diary.cycles,before.cycles)
console.log('OK Biblioteca · perfiles exactos, condiciones y demandas separadas, vínculos dirigidos, Friedrich e historial.')

// El lote conserva fichas legadas, separa modalidades de bending y no altera la semana predeterminada.
const now = '2026-12-13'
const sample = reviewFixture(now)
const completeCatalogue = catalogueEntries(sample)
const fresh = libraryProfiles(sample)
const additions = [
 ['mo','Flexibilidad · ejercicio 1 (PDF 76)','76',4,'F1',['F2']],
 ['bm','Bending · B1 cromático','19',2,'B',['R2','S']],
 ['bm','Bending · B2 diatónico','20',2,'B',['R2','S']],
 ['mo','Flexibilidad · ejercicios 1–2 (PDF 31)','31',4,'F2',['F3','F4'],'V','selection'],
 ['mo','Flexibilidad · ejercicios 3–4 (PDF 32–33)','32–33',4,'F3',['F4'],'V','selection'],
 ['bm','Centro · base 1–4','36–40',1,'R1',['S','R7'],'E/V','selection'],
 ['bm','Centro · suplemento 2a','63',1,null,[],'V/E','exercise'],
 ['bm','Bending · A1–A3','18',2,'B',['R2','S'],'V','selection'],
 ['bm','Bending · A–D (PDF 21)','21',2,'B',['R2','S'],'V','selection'],
 ['bm','Centro · base 5–8','41–45',1,'R4',['R3','R6'],'E/V','selection'],
 ['bai','I · nº 1','6',4,'F1',['S','FL'],'E/V'],
 ['bm','Flexibilidad Bai Lin · sesión I','131',4,'FL',['R4'],'V','selection'],
 ['col','I · Étude I','3 · impresa 1',4,'F1',['S','FL'],'V/E'],
 ['col','I · Étude IV','13 · impresa 11',4,'F4',['F2','RES'],'E'],
 ['st','Ligaduras · slur exercises','19',4,'F1',['F2','FL'],'V','selection'],
 ['sc','I · Notas mantenidas nº 1–8','6–7',1,'S',['R1','R5','FL'],'E/V','selection'],
 ['sc','II · Intervalos nº 38–43','16',7,'INT',['R4','R5'],'E/V','selection'],
 ['sc','III · Octavas nº 49–53','19–20',8,'R4',['INT','FL'],'E/V','selection'],
 ['st','Octavas · selección','23',8,'R4',['INT','R6','CO'],'V','selection']
]
const newIds = new Set(additions.map(([method,name,page,category,facet,secondaries,status = 'V',scope = 'exercise']) => {
 const p = fresh.find(x => x.methodId === method && x.name === name)
 assert.equal(p.reference,'PDF '+page)
 assert.equal(p.category,category)
 assert.equal(p.source.research.kind,'method-material')
 assert.equal(p.source.research.locatorStatus,status)
 assert.equal(p.source.research.scope,scope)
 assert.equal(p.source.personalVerification,'pending')
 assert.equal(p.primaryObjective.facet,facet)
 assert.deepEqual(p.secondaryFacets,secondaries)
 assert.deepEqual(p.also,[],'las hipótesis no se asignan al ejercicio guardado')
 assert.equal(p.adjustments.origin,'aire-hypothesis')
 assert.equal(p.conditions.configured.bpm,null)
 assert(p.source.research.edition)
 for (const link of p.relations) {
  assert.equal(link.type,'task-affinity')
  assert.equal(link.origin,'aire-hypothesis')
 }
 return p.id
}))
assert.equal(newIds.size,19)
for (const [page,name] of [['19','bending · b1 cromático'],['20','bending · b2 diatónico']]) {
 const id = JSON.stringify(['benjamín moreno',name,'pdf '+page,''])
 assert(newIds.has(id),'el crédito de sección no forma parte del identificador del libro')
 const p = fresh.find(x => x.id === id)
 assert.match(p.source.research.family,/Moreno\/Aubier/)
}
const molina76 = fresh.find(p => p.source.guide?.locator === '76' && newIds.has(p.id))
assert.match(molina76.source.research.pattern,/cambios de posición/)
assert.equal(molina76.conditions.documented.density,null)

// Segundo lote (#104): límites, crédito, indicaciones del autor y parámetros sin rellenar.
const lote = name => fresh.find(p => newIds.has(p.id) && p.name === name)
const flex31 = lote('Flexibilidad · ejercicios 1–2 (PDF 31)'),flex32 = lote('Flexibilidad · ejercicios 3–4 (PDF 32–33)')
const centro = lote('Centro · base 1–4'),apoyo = lote('Centro · suplemento 2a')
for (const [p,id] of [
 [flex31,['tony molina','flexibilidad · ejercicios 1–2 (pdf 31)','pdf 31','']],
 [flex32,['tony molina','flexibilidad · ejercicios 3–4 (pdf 32–33)','pdf 32–33','']],
 [centro,['benjamín moreno','centro · base 1–4','pdf 36–40','']],
 [apoyo,['benjamín moreno','centro · suplemento 2a','pdf 63','']]
]) {
 assert.equal(p.id,JSON.stringify(id),'ni el crédito de sección ni el estado del cotejo forman parte del identificador')
 for (const field of ['register','articulation','dynamics','density']) assert.equal(p.conditions.documented[field],null,field)
 assert.equal(p.technicalDemand.personalGrade,null)
 assert.equal(p.physicalDemand.personalGrade,null)
}
for (const p of [flex31,flex32]) {
 assert.match(p.source.research.limits,/Rutina N/)
 assert.match(p.facetScope,/fila conjunta/)
}
assert.match(flex32.source.research.limits,/4 BPM al día .* indicación del autor/)
assert.equal(flex32.conditions.documented.pulse,null,'el incremento del autor no es una condición ni una pauta')
assert.deepEqual(flex31.relations.map(r => [r.type,r.targetId]),[['task-affinity',molina76.id]])
assert.deepEqual(molina76.relations,[],'la afinidad es dirigida')
assert.match(centro.source.research.family,/atribuida a James Thompson/)
for (const p of [centro,apoyo]) assert(!/Aubier/.test(JSON.stringify(p)),'el crédito Moreno/Aubier es solo del bending')
assert(!/Thompson/.test(JSON.stringify(apoyo)),'los informes no atribuyen el 2a de forma individual')
assert.equal(apoyo.primaryObjective.origin,'aire-hypothesis')
assert.match(apoyo.facetScope,/Capacidad pendiente/)
assert.match(apoyo.source.research.limits,/ejercicio 2, cuya página individual está pendiente/)
assert.deepEqual([...centro.relations,...apoyo.relations],[],'2a → 2 no es navegable mientras el 2 carezca de ancla')
// Las altas van detrás: las fichas genéricas de Molina conservan su guía orientativa.
const generic = completeCatalogue.find(e => e.b.method === 'Tony Molina' && e.b.name === 'Flexibilidad')
assert.equal(generic.source.unit[1],'Flexibilidad · rutina I')

const oldMolina = fresh.find(p => p.methodId === 'mo' && p.name === 'Flexibilidad · rutina I')
assert.equal(oldMolina.reference,'PDF 12–15')
// Lote 2 (#123): homónimos por página, créditos, y perfil sobre dos fichas que ya existían.
const a13 = lote('Bending · A1–A3'),ad = lote('Bending · A–D (PDF 21)'),base58 = lote('Centro · base 5–8')
assert.match(a13.source.research.family,/\(Moreno\/Aubier\)/)
assert.match(ad.source.research.family,/\(Aubier\/Moreno\)/)
assert(!/Thompson/.test(JSON.stringify(base58)),'los informes no atribuyen la base 5–8 de forma expresa')
assert.deepEqual([...a13.relations,...ad.relations,...base58.relations],[])
for (const [p,facet,ref] of [[oldMolina,'F1','12–15'],[fresh.find(p => p.methodId === 'mo' && p.name === 'Extensión · rutina I'),'R4','15–16']]) {
 assert.equal(p.id,JSON.stringify(['tony molina',p.name.toLowerCase(),'pdf '+ref,'']),'la ficha conserva su identidad')
 assert(!newIds.has(p.id))
 assert.equal(p.primaryObjective.facet,facet)
 assert.equal(p.source.research.locatorStatus,'E')
 assert.match(p.source.research.limits,/indicación del autor y Aire no la aplica/)
 assert.equal(p.conditions.documented.pulse,null)
 assert.equal(p.conditions.configured.bpm,null)
}
assert.equal(fresh.find(p => p.name === 'Bending habitual').source.research,null)

// Lote 4: flexibilidad. La variación declarada de Bai Lin no se convierte en vínculo de identidad.
const bl = lote('I · nº 1'),blm = lote('Flexibilidad Bai Lin · sesión I')
assert.match(blm.source.research.limits,/sin igualdad nota a nota/)
assert.deepEqual(blm.relations,[])
assert.deepEqual(bl.relations.map(r => [r.type,r.targetId]),[['task-affinity',molina76.id]])
assert.deepEqual(lote('I · Étude I').relations.map(r => r.targetId),[bl.id])
assert.match(lote('I · Étude IV').source.research.limits,/adaptación de Aire/)

// Lote 5 (#208): muestras de sonido, intervalos y octavas; sin trasladar cotejos.
const sh1 = lote('I · Notas mantenidas nº 1–8'),sh2 = lote('II · Intervalos nº 38–43'),sh3 = lote('III · Octavas nº 49–53'),stOct = lote('Octavas · selección')
for (const p of [sh1,sh2,sh3,stOct]) {
 assert.deepEqual(Object.values(p.conditions.documented),[null,null,null,null,null])
 assert.equal(p.technicalDemand.personalGrade,null)
 assert.equal(p.physicalDemand.personalGrade,null)
 assert.equal(p.primaryObjective.origin,'aire-hypothesis')
 assert.equal(p.source.research.scope,'selection')
 assert.equal(p.conditions.configured.routeDuration,null,'las muestras no heredan el recorrido personal de notas largas')
 assert.equal(p.conditions.configured.playSeconds,null)
 assert.equal(p.conditions.configured.restSeconds,null)
 assert.equal(p.conditions.configured.repetitions,null)
}
assert.equal(completeCatalogue.find(x=>x.id===sh1.id).b.kind,'standard')
assert.match(sh1.source.research.limits,/no acreditan bending/)
assert.match(stOct.source.research.limits,/PDF 24 queda fuera.*Hoffmann/)
assert.match(sh3.source.research.anchor,/impresas 14–15/)
assert.deepEqual(sh1.relations,[])
const arbanInt = fresh.find(p=>p.methodId==='ar'&&p.name==='Intervalos'&&p.source.research)
assert.deepEqual(sh2.relations.map(r=>[r.type,r.targetId]),[['task-affinity',arbanInt.id]])
assert.deepEqual(sh3.relations.map(r=>[r.type,r.targetId]),[['task-affinity',stOct.id]])
assert.deepEqual(stOct.relations.map(r=>[r.type,r.targetId]),[['task-affinity',sh3.id]])
assert(!arbanInt.relations.some(r=>r.targetId===sh2.id))
for (const c of [1,4,7,8]) {
 const source = sourceFor({method:'Schlossberg',name:'Referencia histórica sin identificar',c})
 assert.equal(source.exact,false)
 assert.equal(source.unit[1],'Selección de ejercicios diarios')
}
assert.equal(sourceFor({method:'Stamp',name:'Octavas antiguas sin identificar',c:8}).exact,false)
const sh3base = completeCatalogue.find(x=>x.id===sh3.id).b
const octDiary = reviewFixture(now)
const octVariant = savePersonalExercise(octDiary,{...sh3base,variant:'Fragmento ficticio'},sh3base)
const octProfile = libraryProfiles(octDiary).find(x=>x.id===exerciseId(octVariant))
assert.equal(octProfile.source.research,null)
assert.deepEqual(octProfile.relations,[{type:'personal-variant',targetId:sh3.id}])

// Lote 3 (#123): perfil sobre ocho fichas que ya existían, sin identidades ni parámetros nuevos.
const usadas = [
 ['cl','I · cromatismos','ESC',['DIG','FL']],['cl','III · ligado y digitación','CO',['ARP','DIG']],['cl','IV · trino de tono','DIG',['CO']],
 ['ar','Escalas mayores','ESC',['DIG','CO']],['ar','Arpegios mayores','ARP',['DIG','R6']],['ar','Intervalos','INT',['R4','CO']],
 ['os','Volumen I · primera melodía','F5',['F3','FL']],['ot','Volumen II · primer diseño','F4',['F5','RES']]
].map(([method,name,facet,secondaries]) => {
 const p = fresh.find(x => x.methodId === method && x.name === name && x.source.research)
 const [,idName,idReference,idVariant] = JSON.parse(p.id)
 assert.deepEqual([idName,idReference,idVariant],[name.toLowerCase(),p.reference.toLowerCase(),''],'la ficha conserva su identidad')
 assert(!newIds.has(p.id))
 assert.equal(p.primaryObjective.facet,facet)
 assert.deepEqual(p.secondaryFacets,secondaries)
 assert.equal(p.source.personalVerification,'pending')
 for (const field of ['register','articulation','dynamics','density','pulse']) assert.equal(p.conditions.documented[field],null,name+' '+field)
 assert.equal(p.conditions.configured.bpm,null)
 return p
})
assert.deepEqual(usadas[1].relations.map(r => [r.type,r.targetId]),[['task-affinity',usadas[4].id]])
assert.match(usadas[2].source.research.limits,/no un trino de labios/)
assert.match(usadas[4].source.research.limits,/no cotejan la 144/)

for (const d of [sample,{...reviewFixture(now),sessions:[],cycles:[],agenda:[],custom:[],weeklyPlans:[],libraryPrefs:undefined}]) {
 const choices = weekOptions(d)
 const previousChoices = choices.map(group => group.filter(x => !newIds.has(x.id)))
 const config = weekSettings(d,now,choices)
 assert.deepEqual(config,weekSettings(d,now,previousChoices))
 assert.deepEqual(proposeWeek(d,config,{now,minute:0,choices}),proposeWeek(d,config,{now,minute:0,choices:previousChoices}))
}
const [molina,b1,b2] = [...newIds].map(id => completeCatalogue.find(x => x.id === id).b)
const snapshot = structuredClone(sample.sessions)
const personalB1 = savePersonalExercise(sample,{...b1,variant:'Con pausa personal',rest:'9'},b1)
const flexBase = completeCatalogue.find(x => x.id === flex32.id).b
const personalFlex = savePersonalExercise(sample,{...flexBase,variant:'Tramo personal',bpm:'66'},flexBase)
const flexProfile = libraryProfiles(sample).find(x => x.id === personalFlex.exerciseId)
assert.equal(flexProfile.source.research,null)
assert.equal(flexProfile.conditions.configured.bpm,66)
assert.deepEqual(flexProfile.relations,[{type:'personal-variant',targetId:flex32.id}])
const personalProfile = libraryProfiles(sample).find(x => x.id === personalB1.exerciseId)
assert.equal(personalProfile.source.research,null)
assert.deepEqual(personalProfile.relations,[{type:'personal-variant',targetId:exerciseId(b1)}])
assert.deepEqual(sample.sessions,snapshot)
const rows = [molina,b1,b2].map(b => ({b,r:{timedPlay:120,elapsed:120}}))
assert.deepEqual([4,2,8,1].map(c => sumsForRows(rows.filter(r => r.b.c === c)).play),[120,240,0,0])
const loteRows = [flex31,flex32,centro,apoyo].map(p => ({b:completeCatalogue.find(x => x.id === p.id).b,r:{timedPlay:60,elapsed:60}}))
assert.deepEqual([4,1,8,2].map(c => sumsForRows(loteRows.filter(r => r.b.c === c)).play),[120,120,0,0],'cada minuto cuenta una vez, en su categoría')
console.log('OK Molina PDF 31–33 y Moreno base 1–4 y 2a: límites, crédito, parámetros y vínculos.')
console.log('OK Molina PDF 76 y Moreno B1/B2: identidad, fuentes, variante, tiempos y propuestas semanales.')
