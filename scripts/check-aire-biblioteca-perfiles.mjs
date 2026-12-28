import assert from 'node:assert/strict'
import {catalogueEntries,savePersonalExercise,setCatalogPref} from '../app/catalogue.mjs'
import {exerciseId} from '../app/identity.mjs'
import {libraryProfiles} from '../app/knowledge/library-profiles.mjs'
import {libraryResearch} from '../app/knowledge/library-research.mjs'
import {reviewFixture} from './b743-fixture.mjs'

const diary = reviewFixture()
const entries = catalogueEntries(diary)
const before = structuredClone(diary)
let profiles = libraryProfiles(diary)
const profile = (method,name) => profiles.find(p => p.methodId === method && p.name === name)
const byId = id => profiles.find(p => p.id === id)

assert.deepEqual(profiles.map(p => p.id), entries.map(e => e.id))
assert.deepEqual(diary,before,'la consulta no modifica planes, historial ni preferencias')
for (const research of Object.values(libraryResearch)) {
 const [method,name,locator] = research.guide
 const matches = profiles.filter(p => p.source.guide?.exact && p.source.guide.methodId === method && p.source.guide.name === name && p.source.guide.locator === locator)
 assert.equal(matches.length,1,`${method} / ${name}`)
 const item = matches[0]
 assert.equal(item.source.research.locatorStatus,["ar","bai","vc"].includes(method) ? "E/V" : "V")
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
