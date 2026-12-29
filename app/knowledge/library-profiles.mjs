import {alsoOf} from '../capacities.mjs'
import {catalogueEntries,guideItem,methodId,unitKey,verificationFor} from '../catalogue.mjs'
import {gradeValues} from '../demand.mjs'
import {units} from '../guides.js'
import {exerciseId,legacyKey} from '../identity.mjs'
import {isComplement,isMain} from '../main-reference.mjs'
import {exerciseParameters} from '../parameters.mjs'
import {libraryResearch,researchRelations} from './library-research.mjs'

const guideByKey = new Map(units.map(unit => [unitKey(unit),unit]))
const referenceIds = new Map()
for (const [key,research] of Object.entries(libraryResearch)) {
 const unit = guideByKey.get(unitKey(research.guide))
 if (unit) referenceIds.set(key,exerciseId(guideItem(unit)))
}
const researchById = new Map([...referenceIds].map(([key,id]) => [id,key]))
const textOrNull = value => typeof value === 'string' && value.trim() ? value : null

function matchResearch(entry) {
 if (legacyKey(entry.b) !== legacyKey(entry.base)) return null
 const key = researchById.get(entry.id)
 if (key && entry.source?.exact && entry.origin === 'reference') return {key,match:'guide'}
 // The built-in short Friedrich configurations share the document, while
 // individual phrases and personal variants keep their own identity and scope.
 if (entry.origin === 'configuration' && entry.origins.has('catalogue') &&
     isMain({method:methodId(entry.base),b:entry.base})) return {key:'friedrich',match:'document'}
 return null
}

function configuredConditions(b) {
 const params = exerciseParameters(b)
 const tempo = Number(b.bpm)
 return {
  minutes:params.minutes, bpm:params.kind === 'standard' && Number.isFinite(tempo) && tempo > 0 ? tempo : null,
  pulse:textOrNull(params.pulse), practice:textOrNull(b.practice),
  register:textOrNull(b.reg), articulation:textOrNull(b.articulation),
  dynamics:params.route?.count ? params.route.dynamic : textOrNull(b.dynamic), density:null,
  repetitions:params.count ?? null, playSeconds:params.on ?? null, restSeconds:params.off ?? null,
  routeDuration:params.route?.count ? {playSeconds:params.route.play,restSeconds:params.route.rest} : null
 }
}

export function libraryProfiles(d) {
 const entries = catalogueEntries(d)
 const matches = new Map(entries.map(entry => [entry.id,matchResearch(entry)]))
 return entries.map(entry => {
  const match = matches.get(entry.id)
  const research = match ? libraryResearch[match.key] : null
  const [technical,physical] = gradeValues(entry)
  const guide = entry.source?.unit
  const hypothesis = research ? "aire-hypothesis" : null
  const relations = []
  if (entry.b.parentExerciseId) relations.push({type:'personal-variant',targetId:entry.b.parentExerciseId})
  for (const {from,to,type,evidence,reason,check} of researchRelations) {
   const targetId = referenceIds.get(to)
   if (from === match?.key && matches.get(targetId)?.match === 'guide') {
    relations.push({origin:type === "documented-adaptation" ? type : hypothesis,type,targetId,evidence,reason,check})
   }
  }
  return {
   id:entry.id, methodId:entry.method, name:entry.b.name, category:entry.b.c,
   origin:entry.origin, reference:entry.b.ref || null, variant:entry.b.variant || null,
   mainReference:isMain(entry), complement:isComplement(entry),
   source:{
    guide:guide ? {origin:"guides.js",methodId:guide[0],name:guide[1],locator:guide[2],exact:entry.source.exact} : null,
    personalVerification:verificationFor(d,entry),
    research:research ? {locatorStatus:research.locatorStatus,kind:research.kind,scope:match.match === 'document' ? 'document' : research.scope,
     evidence:research.evidence,anchor:research.anchor,...research.context} : null
   },
   primaryObjective:research ? {...research.primary,origin:hypothesis} : null,
   facetOrigin:hypothesis, facetScope:research?.facetScope ?? research?.scope ?? null,
   secondaryFacets:[...(research?.secondary || [])], also:alsoOf(entry.b),
   technicalDemand:{factorOrigin:hypothesis,personalGrade:technical || null,factors:[...(research?.technical || [])]},
   physicalDemand:{factorOrigin:hypothesis,personalGrade:physical || null,factors:[...(research?.physical || [])]},
   conditions:{configured:configuredConditions(entry.b),documented:research ? {...research.conditions} : null},
   ...(research?.adjustments ? {adjustments:{origin:hypothesis,parameters:[...research.adjustments]}} : {}),
   relations
  }
 })
}
