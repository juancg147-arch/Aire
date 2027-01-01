// Candidatos de ejercicio para una necesidad que indica quien pregunta (#206). Consulta preparatoria: ninguna pantalla,
// regla ni cálculo la usa. Solo lee el diario y los perfiles; no puntúa, no elige, no guarda y no cambia ningún plan.
// El orden de la lista es el del catálogo dentro de cada tipo: no es una recomendación.
import {occurrenceStatus,findPlan,validDay} from '../agenda.mjs'
import {catalogueEntries} from '../catalogue.mjs'
import {parameterChanges} from '../demand.mjs'
import {exerciseId,legacyKey} from '../identity.mjs'
import {exerciseParameters} from '../parameters.mjs'
import {attemptsOf,exerciseProgress} from '../progress.mjs'
import {exerciseFacts,periodFacts} from '../trainer.mjs'
import {minimumMinutes} from '../week.mjs'
import {libraryProfiles} from './library-profiles.mjs'

export const scopes = Object.freeze(['hoy','semana','ejercicio','metodo'])
export const limits = Object.freeze({
 'sin-registros':'No hay registros propios de este ejercicio: no se sabe cómo sale.',
 'sin-resultado':'Hay registros, pero ninguno permite decir si salió.',
 'solo-explorado':'Solo consta explorado. Explorar no demuestra que salga.',
 'no-logrado':'Lo anotado no incluye un resultado conseguido.',
 mixto:'Los resultados de una misma condición no coinciden: no se saca una conclusión.',
 'respuesta-sin-referencia':'Hay una respuesta «al volver» sin un logro anterior que no fuera explorando: se enseña, pero no demuestra nada.',
 'comprobacion-sin-referencia':'Hay una comprobación sin un logro anterior que no fuera explorando: no dice si se mantiene.',
 'comprobacion-sin-orden':'Alguna comprobación siguió a otro trabajo, o no consta si fue antes: no confirma que se mantenga.',
 'otro-material':'Hay registros con otra edición, variante o fragmento: no acreditan este material.',
 contradictorio:'Algún recuento no cuadra con su total y no se usa.',
 'sin-atribuir':'Hay datos generales que no se pueden asignar a una sola condición.',
 'sin-perfil':'Biblioteca no describe este material. Eso no lo hace peor.',
 hipotesis:'Lo que trabaja es una hipótesis de Aire, no un resultado.',
 'sin-localizador':'No consta una página o un número comprobados, y no se deducen.',
 'copia-pendiente':'Falta confirmar la página en tu copia.',
 'configuracion-distinta':'Lo previsto no coincide con la ficha. Lo documentado en ella va aparte y no se le atribuye.',
 'referencia-distinta':'El vínculo es con la ficha de la referencia, que no coincide con lo previsto.',
 'no-traslada':'El tempo, el registro y la valoración de otro ejercicio no se trasladan a este.',
 'contenido-nuevo':'Lo conseguido no acredita un fragmento o una tonalidad distintos.',
 'no-sustituye':'La relación no lo hace equivalente ni sustituye a la referencia.',
 'minutos-de-ficha':'Los minutos son los de la ficha, no una dosis recomendada, y no garantizan que quepa.',
 'sin-margen':'No se ha indicado el margen: no se sabe si cabe.',
 'sin-minutos':'La ficha no tiene duración: no se sabe si cabe.'
})
const limit = code => ({code,text:limits[code]})
const refKey = ref => ref.sessionId+'|'+ref.index+'|'+ref.order
const word = v => String(v ?? '').normalize('NFC').trim()
// La misma ficha puede llevar otra edición o variante en una sesión. Un fragmento solo separa si se pide uno.
const sameMaterial = (axes,b) => ['ref','variant'].every(k => word(axes[k]) === word(b[k])) && (typeof b.fragment !== 'string' || !word(b.fragment) || word(axes.fragment) === word(b.fragment))
const ordinary = x => x.purpose !== 'explore'

function checkRequest({now,scope,objective,reference,history,agenda,margin,instruction}) {
 if (!validDay(now)) throw Error('La consulta necesita una fecha válida.')
 if (!scopes.includes(scope)) throw Error('Indica el alcance de la consulta.')
 if (objective && !(Number.isInteger(objective.technique) && objective.technique >= 0 && objective.technique <= 9)) throw Error('El objetivo necesita una técnica de Aire.')
 if (!reference && !objective) throw Error('Indica una referencia o un objetivo.')
 for (const range of [history,agenda]) if (range && !(validDay(range.from) && validDay(range.to) && range.from <= range.to)) throw Error('El periodo necesita fechas válidas.')
 if (margin && !(Number.isFinite(margin.minutes) && margin.minutes >= 0)) throw Error('El margen necesita minutos válidos.')
 if (instruction && !(instruction.by && instruction.text)) throw Error('La indicación necesita autor y texto.')
}

// Qué consta de un ejercicio, condición por condición. Explorar, conseguir y comprobar van aparte, con sus registros.
// `lograda` y `comprobada` siguen los criterios de `progress.mjs`. Aire no registra el dominio, así que no se afirma.
function evidenceOf(d,b,now) {
 const facts = exerciseFacts(d,b,now), progress = exerciseProgress(facts), attempts = attemptsOf(facts)
 const conditions = progress.conditions.map(x => {
  const own = new Set(x.exposure.refs.map(refKey)), xs = attempts.filter(a => own.has(refKey(a.ref)))
  // Un recuento contradictorio no demuestra nada, aunque lleve «Conseguido».
  const valid = new Set(xs.filter(a => !a.conflict).map(a => refKey(a.ref)))
  const achievements = x.achievements.filter(a => ordinary(a) && valid.has(refKey(a.ref))), achieved = new Set(achievements.map(a => refKey(a.ref)))
  const usable = xs.filter(a => ordinary(a) && !a.conflict && (a.counts || a.outcome !== null))
  // Solo consta el orden entre fechas distintas o entre series del mismo registro; la posición de una sesión no lo demuestra.
  const before = (a,b) => a.date < b.date || a.ref.sessionId === b.ref.sessionId && a.ref.index === b.ref.index && a.ref.order < b.ref.order
  const wins = usable.filter(a => achieved.has(refKey(a.ref)))
  // Fallar antes de conseguirlo es aprender. Si no consta que fue antes, el resultado queda en duda.
  const doubt = usable.some(a => !achieved.has(refKey(a.ref)) && !wins.every(win => before(a,win)))
  // Una respuesta «al volver» o una comprobación valen si hay un logro de un día anterior que no sea explorando.
  // Cada vuelta se mide desde el último de esos logros, no desde la referencia de `progress.mjs`, que admite exploraciones.
  const anchor = date => {
   const from = wins.filter(win => win.date < date).sort((a,b) => a.date.localeCompare(b.date) || refKey(a.ref).localeCompare(refKey(b.ref))).at(-1)
   return {counts:!!from,reference:from ? {...from.ref} : null,days:from ? Math.round((Date.parse(date)-Date.parse(from.date))/864e5) : null}
  }
  // Se leen de los registros: `progress.mjs` ya omite las anteriores al primer logro. Con varias condiciones van a `unattributed`.
  const mine = o => {const all = attempts.filter(a => a.ref.sessionId === o.ref.sessionId && a.ref.index === o.ref.index);return all.length > 0 && all.every(a => own.has(refKey(a.ref)))}
  const answers = facts.observations.filter(o => ['held','hard'].includes(o.returned) && mine(o)).map(o => ({returned:o.returned,date:o.date,ref:{...o.ref},...anchor(o.date)}))
  // Todas las comprobaciones anotadas, también la primera, la fallida o la que no se puede ordenar. El resumen de `progress.mjs` omite algunas.
  const checks = xs.filter(a => a.purpose === 'check').map(a => {
   const here = y => y.sessionId === a.ref.sessionId && y.index === a.ref.index
   const order = attempts.some(y => here(y.ref) && y.ref.order < a.ref.order && y.purpose !== 'check') ? 'inmediata'
    : facts.related.some(y => y.date === a.date && y.refs.some(z => !here(z))) ? 'desconocido' : 'primera'
   const from = anchor(a.date),last = xs.map(y => y.date).filter(date => date < a.date).sort().at(-1) ?? null
   return {date:a.date,ref:{...a.ref},ok:a.ok,attempts:a.attempts,outcome:a.outcome,conflict:a.conflict,order,lastPractice:last,...from,counts:from.counts && order === 'primera' && usable.includes(a)}
  })
  const eligible = answers.filter(a => a.counts)
  const good = wins.length > 0, bad = good ? doubt || eligible.some(a => a.returned === 'hard') : usable.length > 0
  const checked = eligible.some(a => a.returned === 'held') || checks.some(a => a.counts && achieved.has(refKey(a.ref)))
  const state = good && bad ? 'mixta' : good ? checked ? 'comprobada' : 'lograda' : bad ? 'no-lograda' : xs.every(a => !ordinary(a)) ? 'explorada' : 'sin-resultado'
  return {
   axes:x.axes, sameMaterial:sameMaterial(x.axes,b), state, days:x.exposure.days, refs:x.exposure.refs,
   explored:xs.filter(a => !ordinary(a)).map(a => a.ref), achievements, checks, answers,
   // El esfuerzo acompaña al resultado; no lo corrige ni lo explica.
   effort:xs.filter(a => a.effort !== null).map(a => ({value:a.effort,ref:a.ref})), general:x.wholeResult
  }
 })
 // Lo de otro material se enseña, pero no dice nada de este.
 const own = conditions.filter(x => x.sameMaterial)
 const has = state => own.some(x => x.state === state), firm = has('comprobada') || has('lograda')
 const codes = !conditions.length ? ['sin-registros'] : [
  ...(own.length < conditions.length ? ['otro-material'] : []),
  ...(has('mixta') ? ['mixto'] : []),
  ...(!own.length || firm || has('mixta') ? [] : has('no-lograda') ? ['no-logrado'] : own.every(x => x.state === 'explorada') ? ['solo-explorado'] : ['sin-resultado']),
  ...(own.some(x => x.answers.some(a => !a.counts)) ? ['respuesta-sin-referencia'] : []), ...(own.some(x => x.checks.some(a => !a.reference)) ? ['comprobacion-sin-referencia'] : []), ...(own.some(x => x.checks.some(a => a.order !== 'primera')) ? ['comprobacion-sin-orden'] : []), ...(progress.conflicts.length ? ['contradictorio'] : []), ...(progress.unattributed.length ? ['sin-atribuir'] : [])
 ]
 return {codes,conditions,conflicts:progress.conflicts,unattributed:progress.unattributed}
}

function sourceOf(profile) {
 if (!profile) return {codes:['sin-perfil','sin-localizador'],source:null}
 const {guide,research,personalVerification} = profile.source, own = profile.methodId === 'pr'
 const codes = [research ? 'hipotesis' : 'sin-perfil']
 // «Plan personal» o una guía orientativa no identifican una página.
 if (own || !profile.reference || !guide?.exact) codes.push('sin-localizador')
 else if (personalVerification === 'pending') codes.push('copia-pendiente')
 return {codes,source:{reference:profile.reference,origin:profile.origin,exact:!own && !!guide?.exact,
  locatorStatus:research?.locatorStatus ?? null,scope:research?.scope ?? null,evidence:research?.evidence ?? null,personalVerification}}
}

// Vínculos directos de la referencia, en los dos sentidos pero sin invertirlos ni encadenarlos: `from` y `to` son los documentados.
function directRelations(profiles,id) {
 const found = new Map(), add = (other,from,to,x) => found.set(other,[...(found.get(other) || []),{type:x.type,from,to,origin:x.origin ?? null,evidence:x.evidence ?? null,reason:x.reason ?? null,check:x.check ?? null}])
 for (const p of profiles) for (const x of p.relations) {
  if (p.id === id && x.targetId !== id) add(x.targetId,p.id,x.targetId,x)
  else if (x.targetId === id && p.id !== id) add(p.id,p.id,id,x)
 }
 return found
}

// Lo trabajado en el periodo, con sus registros. Un hueco es falta de registro, no falta de estudio ni un déficit.
function coverageOf(d,{history,now,objective,reference}) {
 const facts = periodFacts(d,{...history,now})
 const row = technique => {
  const x = facts.techniques.find(t => t.technique === technique)
  return {technique,state:x?.refs.length ? 'con-registros' : x ? 'solo-contexto' : 'sin-registros',days:x?.days ?? 0,refs:x?.refs ?? [],secondaryRefs:x?.secondaryRefs ?? []}
 }
 return {range:facts.range,objective:objective ? row(objective.technique) : null,reference:reference ? row(reference.c) : null,openSessions:facts.open,
  // Ensayos y otras actividades: consta el día, no qué se trabajó.
  activities:(d.ensayos || []).filter(x => x.date >= history.from && x.date <= history.to && x.date <= now).map(x => ({date:x.date,type:x.type || 'Ensayo'}))}
}

// Lo que queda previsto en el intervalo, tal como está ahora en el calendario. Las ediciones a mano se leen, no se corrigen.
const plannedIn = (d,{from,to},now) => (d.agenda || []).filter(o => o.date >= from && o.date <= to && ['scheduled','active'].includes(occurrenceStatus(d,o,now)))
 .flatMap(o => (findPlan(d,o.pid)?.p.items || []).map(b => ({date:o.date,time:o.time || null,planId:o.pid,exerciseId:exerciseId(b),minutes:exerciseParameters(b).minutes,parameters:exerciseParameters(b).compact,reference:b.ref || null,variant:b.variant || null,fragment:b.fragment ?? null})))
 .sort((a,b) => a.date.localeCompare(b.date))

/**
 * `reference`: el ejercicio habitual, tal como está en el plan o en el catálogo.
 * `objective`: `{technique, facet?, why?}`. `why` es el motivo de quien pregunta: se devuelve, no se comprueba.
 * `history`: periodo que se consulta. `agenda`: intervalo previsto, para no proponer dos veces lo mismo.
 * `margin`: `{minutes}` libres, con pausas incluidas. `instruction`: `{by, text}`, indicación de mantener lo actual.
 */
export function exerciseCandidates(d,{now,scope,objective=null,reference=null,history=null,agenda=null,margin=null,instruction=null}) {
 const request = structuredClone({now,scope,objective,reference,history,agenda,margin,instruction})
 checkRequest(request)
 const entries = catalogueEntries(d), profiles = libraryProfiles(d), profileById = new Map(profiles.map(p => [p.id,p]))
 const planned = agenda ? plannedIn(d,agenda,now) : null
 const candidates = [], excluded = [], questions = []
 const describe = (action,b,profile,evidence,extra) => {
  // Con otra edición o variante, la ficha se enseña aparte (`card`) y lo previsto queda sin verificar.
  const {codes,source} = extra.differs ? {codes:['configuracion-distinta','sin-localizador'],source:{reference:b.ref || null,origin:'configuration',exact:false,locatorStatus:null,scope:null,evidence:null,personalVerification:'pending'}} : sourceOf(profile), {codes:own,...record} = evidence
  const all = [...own,...codes,...extra.codes]
  return {
   action,exerciseId:exerciseId(b),name:b.name,variant:b.variant || null,method:b.method,technique:b.c,reason:extra.reason,
   source,objective:extra.differs ? null : profile?.primaryObjective ?? null,card:extra.differs ? {source:sourceOf(profile).source,objective:profile?.primaryObjective ?? null} : null,relations:extra.relations ?? [],
   configured:{parameters:exerciseParameters(b).compact || null,minutes:exerciseParameters(b).minutes},
   keeps:extra.keeps ?? [],changes:extra.changes ?? [],evidence:record,fit:extra.fit ?? null,
   conflict:action === 'mantener' ? null : request.instruction,uncertainty:[...new Set(all)].map(limit)
  }
 }

 const referenceId = reference && exerciseId(reference), card = entries.find(e => e.id === referenceId)
 const differs = !!card && legacyKey(reference) !== legacyKey(card.b)
 const own = reference && evidenceOf(d,reference,now)
 if (reference) {
  const profile = profileById.get(referenceId)
  const firm = own.conditions.filter(x => x.sameMaterial && ['lograda','comprobada'].includes(x.state)).map(({axes,state,refs}) => ({axes,state,refs}))
  candidates.push(describe('mantener',reference,profile,own,{codes:[],differs,keeps:firm,reason:'Es la referencia. Mantenerla es siempre una opción.'}))
  if (firm.length && (!objective || objective.technique === reference.c)) {
   const parameters = differs ? [] : profile?.adjustments?.parameters ?? []
   candidates.push(describe('ampliar',reference,profile,own,{codes:['contenido-nuevo'],differs,keeps:firm,changes:[{what:'Fragmento, tonalidad o recorrido',from:null,to:null,options:parameters}],
    reason:'Hay un resultado conseguido: se puede llevar a otro contenido del mismo ejercicio. El contenido lo eliges tú.'}))
  }
  if (own.conditions.some(x => x.sameMaterial && x.state === 'mixta')) questions.push({code:'resultado-mixto',text:'¿Qué ocurrió cuando no salió? Cambia lo que conviene comprobar.'})
 }

 let notShown = 0, unprofiled = 0
 if (objective) {
  const links = reference ? directRelations(profiles,referenceId) : new Map(), sameTechnique = reference?.c === objective.technique
  const method = reference && profileById.get(referenceId)?.methodId
  for (const e of entries) {
   const profile = profileById.get(e.id)
   if (e.id === referenceId || e.b.c !== objective.technique) continue
   if (objective.facet) {
    if (!profile.primaryObjective && !profile.secondaryFacets.length) {unprofiled++;continue}
    if (profile.primaryObjective?.facet !== objective.facet && !profile.secondaryFacets.includes(objective.facet)) continue
   }
   const relations = links.get(e.id)
   const action = relations ? relations.some(x => ['personal-variant','documented-adaptation'].includes(x.type)) ? 'variante' : 'relacionado'
    : sameTechnique ? method && method !== 'pr' && profile.methodId === method ? 'mismo-metodo' : scope === 'metodo' ? 'otro-metodo' : null
    : ['hoy','semana'].includes(scope) ? 'complemento' : null
   if (!action) {notShown++;continue}
   const label = {exerciseId:e.id,name:e.b.name,method:e.b.method,action}
   const dates = (planned || []).filter(x => x.exerciseId === e.id).map(x => x.date)
   if (dates.length) {excluded.push({...label,reason:'ya-previsto',dates:[...new Set(dates)]});continue}
   // Si las series o las notas piden más que la ficha, manda lo que ocupan con sus pausas. No se recortan para que quepan.
   const card = exerciseParameters(e.b).minutes,least = minimumMinutes(e.b),minutes = card === null ? null : Math.max(card,least)
   if (margin && (minutes ?? least) > margin.minutes) {excluded.push({...label,reason:'no-cabe',minutes:minutes ?? least,margin:margin.minutes});continue}
   const fit = {state:margin && minutes !== null ? 'podria-caber' : 'no-consta',minutes,margin:margin?.minutes ?? null,estimate:true}
   const codes = [...(reference ? ['no-traslada'] : []),...(reference && action !== 'complemento' ? ['no-sustituye'] : []),...(relations && differs ? ['referencia-distinta'] : []),minutes === null ? 'sin-minutos' : 'minutos-de-ficha',...(margin ? [] : ['sin-margen'])]
   const reason = {
    variante:'Está vinculado directamente a la referencia como variante o adaptación.',
    relacionado:'Tiene un vínculo directo con la referencia, sin ser equivalente.',
    'mismo-metodo':'Es del mismo método y la misma técnica. Su lugar en el método no es un paso obligado.',
    'otro-metodo':'Trabaja la misma técnica en otro método. Cambiar de método lo decides tú.',
    complemento:'Trabaja la técnica pedida. Se añadiría'+(reference ? ', sin retirar la referencia.' : '.')
   }[action]
   // Entre técnicas distintas, comparar parámetros no dice nada útil.
   const changes = reference && action !== 'complemento' ? parameterChanges(reference,e.b).map(x => ({what:x.label,from:x.left === '—' ? null : x.left,to:x.right === '—' ? null : x.right})) : []
   candidates.push(describe(action,e.b,profile,evidenceOf(d,e.b,now),{codes,reason,relations,changes,fit}))
  }
  if (['ejercicio','metodo'].includes(scope)) {
   if (!reference) questions.push({code:'sin-referencia',text:'¿De qué ejercicio partes? Este alcance busca a partir de él.'})
   else if (!sameTechnique) questions.push({code:'otra-tecnica',text:'El objetivo es otra técnica. ¿Quieres añadirla hoy o esta semana?'})
  }
 } else questions.push({code:'sin-objetivo',text:'¿Qué quieres trabajar? Sin un objetivo no se buscan otros ejercicios.'})
 const order = ['mantener','ampliar','variante','relacionado','mismo-metodo','complemento','otro-metodo']
 candidates.sort((a,b) => order.indexOf(a.action)-order.indexOf(b.action))
 if (instruction && candidates.some(x => x.conflict)) questions.push({code:'indicacion',text:'Hay una indicación de mantener lo actual. ¿Sigue vigente?'})
 return structuredClone({version:1,request,applied:false,candidates,excluded,notShown,unprofiled,questions,planned,
  coverage:history ? coverageOf(d,request) : null})
}

// Una respuesta solo vale mientras el diario, el plan y el catálogo digan lo mismo. Si no, se vuelve a consultar.
export const stillCurrent = (d,answer) => JSON.stringify(exerciseCandidates(d,answer.request)) === JSON.stringify(answer)
