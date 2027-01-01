// #206 · Candidatos de ejercicio: consulta aislada y de solo lectura. Datos ficticios; ningún resultado es de Juan.
import assert from 'node:assert/strict'
import {readdirSync,readFileSync} from 'node:fs'
import {addScheduledPlan,findPlan} from '../app/agenda.mjs'
import {catalogueEntries,savePersonalExercise,setCatalogPref} from '../app/catalogue.mjs'
import {exerciseId} from '../app/identity.mjs'
import {proposeWeek,weekOptions} from '../app/week.mjs'
import {exerciseCandidates,limits,scopes,stillCurrent} from '../app/knowledge/exercise-candidates.mjs'
import {cases,longCases,planned as plannedCase,progressDiary,now} from './aire-037-fixture.mjs'

const freeze = x => {if (x && typeof x === 'object' && !Object.isFrozen(x)) {Object.freeze(x);Object.values(x).forEach(freeze)}return x}
const set = (purpose,bpm,ok,attempt,outcome,more = {}) => ({purpose,bpm:String(bpm),ok:String(ok),attempt:String(attempt),...(outcome ? {outcome} : {}),...more})
const entry = (d,method,name) => {const x = catalogueEntries(d).find(e => e.method === method && e.b.name === name && e.origin !== 'configuration');assert(x,method+' / '+name);return x}
const empty = progressDiary([])
const row = (b,days) => ({id:'x',title:b.name,b,days:days.map(([date,...sets]) => [date,{done:true,sets}])})
const diary = (...rows) => progressDiary(rows)
// Cada consulta se hace dos veces sobre un diario congelado: no escribe y siempre responde lo mismo.
function ask(d,request) {
 const before = JSON.stringify(d), frozen = freeze(structuredClone(d)), asked = freeze(structuredClone({now,...request}))
 const answer = exerciseCandidates(frozen,asked)
 assert.equal(JSON.stringify(exerciseCandidates(structuredClone(d),{now,...request})),JSON.stringify(answer),'determinista')
 assert.equal(JSON.stringify(d),before,'no escribe')
 assert.equal(answer.applied,false)
 assert(stillCurrent(d,answer))
 const ids = answer.candidates.filter(x => !['mantener','ampliar'].includes(x.action)).map(x => x.exerciseId)
 assert.equal(new Set(ids).size,ids.length,'un candidato por ejercicio')
 for (const x of answer.candidates) {
  assert(x.reason && x.uncertainty.every(u => limits[u.code] === u.text))
  for (const key of ['score','puntuacion','rank','priority','mastery']) assert(!(key in x))
 }
 return answer
}
const of = (answer,action) => answer.candidates.filter(x => x.action === action)
const find = (answer,name) => answer.candidates.find(x => x.name === name)
const has = (x,code) => x.uncertainty.some(u => u.code === code)
const history = {from:'2026-12-01',to:now}

// 1 · Clarke: 96 comprobado, 108 explorado. Se conserva 96; 108 no es un logro y nadie hereda tempo.
const clarke = {...entry(empty,'cl','II · ligado y articulación').b,bpm:'96',sub:'Semicorcheas',reg:'Do4–Do5',articulation:'Ligado'}
const clarkeDiary = diary(row(clarke,[['2026-12-01',set('consolidate',96,3,3,'yes')],['2026-12-08',set('check',96,3,3,'yes'),set('explore',108,2,3,'yes')]]))
{
 const answer = ask(clarkeDiary,{scope:'ejercicio',objective:{technique:6},reference:clarke})
 const keep = answer.candidates[0],state = bpm => keep.evidence.conditions.find(x => x.axes.tempo === bpm)
 assert.equal(keep.action,'mantener')
 assert.deepEqual([state(96).state,state(108).state],['comprobada','explorada'])
 assert.deepEqual([state(108).achievements.length,state(108).explored.length],[0,1],'explorar no es conseguir')
 assert.deepEqual(keep.keeps.map(x => x.axes.tempo),[96])
 const [extend] = of(answer,'ampliar')
 assert.deepEqual(extend.keeps.map(x => x.axes.tempo),[96])
 assert.equal(extend.changes[0].to,null,'el contenido nuevo no se decide aquí')
 assert(has(extend,'contenido-nuevo'))
 // 3 · Gekker → Clarke: la dirección es la documentada; sin equivalencia ni tempo copiado.
 const gekker = find(answer,'Fluidez con Clarke II')
 assert.equal(gekker.action,'variante')
 assert.equal(gekker.relations.length,1)
 const [link] = gekker.relations
 assert.deepEqual([link.type,link.from,link.to],['documented-adaptation',gekker.exerciseId,exerciseId(clarke)])
 assert(link.check && has(gekker,'no-sustituye') && has(gekker,'no-traslada') && has(gekker,'sin-registros'))
 assert.deepEqual(gekker.evidence.conditions,[])
 assert.doesNotMatch(gekker.configured.parameters ?? '',/96|108/)
 assert.equal(gekker.changes.find(x => x.what === 'Tempo previsto').from,'96 BPM')
 // Otros métodos de la misma técnica solo si se pregunta por el método, y se dice cuántos quedan fuera.
 assert.equal(of(answer,'otro-metodo').length,0);assert(answer.notShown > 0)
 const wider = ask(clarkeDiary,{scope:'metodo',objective:{technique:6},reference:clarke})
 assert.equal(of(wider,'otro-metodo').length,answer.notShown);assert.equal(wider.notShown,0)
 // Al revés, desde Gekker, el vínculo sigue yendo de Gekker a Clarke.
 const back = ask(clarkeDiary,{scope:'ejercicio',objective:{technique:6},reference:entry(empty,'ge','Fluidez con Clarke II').b})
 const source = back.candidates.find(x => x.exerciseId === exerciseId(clarke))
 assert.deepEqual([source.relations[0].from,source.relations[0].to],[link.from,link.to])
 assert.equal(source.evidence.conditions.length,2,'cada ejercicio conserva sus propios registros')
 assert.deepEqual(back.candidates[0].keeps,[])
}

// 2 · Flexibilidad favorable, poca articulación y margen: complemento justificado, sin retirar Molina.
const molina = {...entry(empty,'mo','Flexibilidad · ejercicios 1–2 (PDF 31)').b,bpm:'72',sub:'Corcheas',reg:'Do4–Sol5',articulation:'Ligado'}
const flexDiary = diary(row(molina,[['2026-12-15',set('consolidate',72,3,3,'yes')],['2026-12-21',set('check',72,3,3,'yes')]]))
const agenda = {from:now,to:'2027-01-03'}
const complementary = {scope:'semana',objective:{technique:6,why:'Poco trabajada según Juan ficticio'},reference:molina,history,agenda,margin:{minutes:20}}
{
 const answer = ask(flexDiary,complementary),keep = answer.candidates[0],extra = of(answer,'complemento')
 assert.deepEqual([keep.action,keep.exerciseId,keep.keeps[0].state],['mantener',exerciseId(molina),'comprobada'])
 assert(extra.length > 1 && extra.every(x => x.technique === 6),'hay alternativas, no una elegida')
 assert(extra.every(x => /sin retirar la referencia/.test(x.reason) && x.fit.state === 'podria-caber' && x.fit.estimate && has(x,'minutos-de-ficha') && has(x,'no-traslada')))
 assert.equal(of(answer,'ampliar').length,0,'el objetivo es otra técnica')
 assert.deepEqual([answer.coverage.objective.state,answer.coverage.reference.days],['sin-registros',2])
 assert.equal(answer.request.objective.why,complementary.objective.why,'el motivo es de quien pregunta')
 assert.deepEqual(answer.planned,[])
 // Arban doble y triple son independientes, también en la evidencia.
 const double = entry(empty,'ar','Doble picado').b
 const tongued = diary(row({...double,bpm:'80',articulation:'Doble'},[['2026-12-10',set('check',80,3,3,'yes')]]))
 const both = ask(tongued,{scope:'semana',objective:{technique:6},reference:molina,history}),by = name => both.candidates.find(x => x.name === name && x.source.locatorStatus)
 assert.equal(by('Doble picado').evidence.conditions.length,1);assert.deepEqual(by('Triple picado').evidence.conditions,[])
 assert.equal(both.coverage.objective.state,'con-registros')
 // Pedir una faceta filtra por perfil y dice cuántos no se pueden valorar.
 const facet = ask(flexDiary,{...complementary,objective:{technique:6,facet:'A3'}})
 assert(of(facet,'complemento').length && of(facet,'complemento').every(x => x.objective && x.source.locatorStatus));assert(facet.unprofiled > 0)
 // Una capacidad secundaria es contexto: Clarke ligado no acredita picado.
 const slurred = {...entry(empty,'cl','III · ligado y digitación').b,bpm:'80',articulation:'Ligado',also:'articulacion'}
 const context = ask(diary(row(slurred,[['2026-12-10',set('consolidate',80,3,3,'yes')]])),complementary).coverage.objective
 assert.deepEqual([context.state,context.days,context.refs.length,context.secondaryRefs.length],['solo-contexto',0,0,1])
 // Un ensayo sin detalle consta como actividad, no como articulación trabajada.
 const rehearsed = structuredClone(flexDiary);rehearsed.ensayos.push({id:'ensayo-ficticio',date:'2026-12-20',minutes:60})
 const after = ask(rehearsed,complementary)
 assert.deepEqual(after.coverage.activities.at(-1),{date:'2026-12-20',type:'Ensayo'});assert.equal(after.coverage.objective.state,'sin-registros')
}

// 4 · Variante personal: conserva identidad e historial y no recibe lo documentado en el original.
{
 const d = structuredClone(empty),parent = entry(d,'sa','Note Bending · nº 15').b,variant = savePersonalExercise(d,{...parent,name:'Bending ficticio',min:7},parent)
 const answer = ask(d,{scope:'ejercicio',objective:{technique:2},reference:parent}),own = find(answer,'Bending ficticio')
 assert.deepEqual([own.action,own.exerciseId,own.objective,own.source.locatorStatus],['variante',exerciseId(variant),null,null])
 assert(has(own,'sin-perfil'))
 assert.equal(own.relations[0].to,exerciseId(parent))
 // Los vínculos no se encadenan: Moreno B2 → Sachs → Stamp no relaciona B2 con Stamp.
 const chain = ask(d,{scope:'ejercicio',objective:{technique:2},reference:entry(d,'bm','Bending · B2 diatónico').b})
 const related = of(chain,'relacionado').map(x => x.exerciseId)
 assert(related.includes(exerciseId(parent)));assert(!chain.candidates.some(x => x.method === 'Stamp'))
 // Cambiar la referencia de la ficha retira lo documentado.
 setCatalogPref(d,'exercise',exerciseId(parent),{ref:'Otra edición ficticia'})
 const [moved] = ask(d,{scope:'ejercicio',reference:parent}).candidates
 assert.equal(moved.source.locatorStatus,null);assert(has(moved,'sin-localizador') && has(moved,'configuracion-distinta'))
}

// 5 · Sin localizador comprobado no se inventa nada, y la referencia personal se mantiene.
{
 const d = structuredClone(empty),plog = savePersonalExercise(d,{method:'Plog ficticio',name:'Pedales habituales',ref:'',variant:'',c:9,min:5})
 const answer = ask(d,{scope:'semana',objective:{technique:9},reference:plog}),[keep] = answer.candidates
 assert.deepEqual([keep.action,keep.source.reference,keep.source.exact,keep.objective],['mantener',null,false,null])
 assert(has(keep,'sin-localizador') && has(keep,'sin-perfil') && has(keep,'sin-registros'))
 assert.equal(of(answer,'ampliar').length,0)
}
// Cichowicz: la copia larga complementa a Friedrich breve, no lo sustituye, y otra versión sin concretar no hereda su ancla.
{
 const friedrich = entry(empty,'fr','Frases de flujo').b,answer = ask(empty,{scope:'metodo',objective:{technique:3},reference:friedrich})
 const long = answer.candidates.find(x => x.name === 'VC 1 · grupo A' && x.source.locatorStatus),loose = find(answer,'Flujo descendente')
 assert.equal(answer.candidates[0].exerciseId,exerciseId(friedrich))
 assert.equal(long.action,'relacionado');assert.equal(long.relations[0].type,'complement');assert(has(long,'no-sustituye'))
 assert.equal(loose.source.locatorStatus,null);assert.deepEqual(loose.relations,[]);assert(has(loose,'sin-localizador'))
}

// 6 · Si no cabe con pausas, queda conservar. No se recorta la duración para que quepa.
{
 const tight = ask(flexDiary,{...complementary,margin:{minutes:3}})
 assert.deepEqual(tight.candidates.map(x => x.action),['mantener'])
 assert(tight.excluded.length && tight.excluded.every(x => x.reason === 'no-cabe' && x.minutes > x.margin))
 // Una ficha de 5 min con series que ocupan 8 con sus pausas necesita 8.
 const d = structuredClone(empty),timed = savePersonalExercise(d,{method:'Ejemplo',name:'Series ficticias',ref:'',variant:'',c:6,min:5,play:'30',rest:'90',attempt:'4'})
 const fits = minutes => ask(d,{scope:'semana',objective:{technique:6},margin:{minutes}})
 assert.deepEqual(fits(7).excluded.filter(x => x.exerciseId === exerciseId(timed)).map(x => x.minutes),[8]);assert.equal(find(fits(8),'Series ficticias').fit.minutes,8)
 const unknown = of(ask(flexDiary,{...complementary,margin:null}),'complemento')
 assert(unknown.every(x => x.fit.state === 'no-consta' && has(x,'sin-margen')))
}

// 7 · Resultado mixto, contradictorio o insuficiente: se enseña el límite y no se propone ampliar.
{
 const mixed = ask(diary(row(molina,[['2026-12-01',set('consolidate',72,3,3,'yes')],['2026-12-08',set('check',72,0,3,'no',{effort:'8'})]])),{scope:'ejercicio',objective:{technique:4},reference:molina})
 const [keep] = mixed.candidates
 assert.equal(keep.evidence.conditions[0].state,'mixta');assert(has(keep,'mixto'))
 assert.deepEqual(keep.evidence.conditions[0].effort.map(x => x.value),[8],'el esfuerzo va aparte')
 assert.equal(of(mixed,'ampliar').length,0);assert(mixed.questions.some(x => x.code === 'resultado-mixto'))
 // Fallar antes de conseguirlo es aprender, no una contradicción.
 const learning = ask(diary(row(molina,[['2026-12-01',set('learn',72,0,3,'no')],['2026-12-08',set('consolidate',72,3,3,'yes')]])),{scope:'ejercicio',objective:{technique:4},reference:molina})
 assert.equal(learning.candidates[0].evidence.conditions[0].state,'lograda');assert.equal(of(learning,'ampliar').length,1)
 const from = id => {const c = cases.find(x => x.id === id),d = progressDiary([c]);return ask(d,{scope:'ejercicio',objective:{technique:plannedCase(c).c},reference:plannedCase(c)})}
 const limited = (id,code) => {const answer = from(id);assert(has(answer.candidates[0],code),id+' · '+code);assert.equal(of(answer,'ampliar').length,0,id)}
 limited('recuento-contradictorio','contradictorio');limited('subida-explorando','solo-explorado');limited('bajada-explorando','solo-explorado')
 limited('solo-valoracion','sin-resultado');limited('cierre-manual','sin-resultado');limited('cero-y-ausente','no-logrado');limited('respuesta-al-volver','mixto')
 // Otra articulación es otra condición: cada una guarda su resultado.
 assert.equal(from('otra-articulacion').candidates[0].evidence.conditions.length,2)
}
// Todos los casos ficticios citan solo registros que existen.
let n = 0
for (const c of [...cases,...longCases]) {
 const d = progressDiary([c]),known = new Set(d.sessions.flatMap(s => s.items.map((_,i) => (s.sessionId || s.id)+'|'+i)))
 const answer = ask(d,{scope:'ejercicio',objective:{technique:plannedCase(c).c},reference:plannedCase(c)})
 const refs = answer.candidates.flatMap(x => x.evidence.conditions.flatMap(y => [...y.refs,...y.explored,...y.achievements.map(a => a.ref)]))
 const noted = d.sessions.flatMap(s => s.items.map((b,i) => exerciseId(b) === exerciseId(plannedCase(c)) ? (s.results[i].sets || []).filter(x => x.purpose === 'check').length : 0)).reduce((a,x) => a+x,0)
 assert.equal(answer.candidates[0].evidence.conditions.flatMap(x => x.checks).length,noted,c.id+': ninguna comprobación se pierde')
 assert(refs.length && refs.every(r => known.has(r.sessionId+'|'+r.index)),c.id);n++
}

// Revisión de #207 · Explorar no da una referencia, ni siquiera con una respuesta «al volver».
const back = (purpose,returned) => {
 const d = diary(row(molina,[['2026-12-01',set(purpose,72,3,3,'yes')],['2026-12-08',set('explore',72,3,3,'yes')]]))
 d.sessions.at(-1).results[0].returned = returned
 return ask(d,{scope:'ejercicio',objective:{technique:4},reference:molina})
}
for (const [purpose,returned,state,extend] of [['explore','held','explorada',0],['explore','hard','explorada',0],['consolidate','held','comprobada',1],['consolidate','hard','mixta',0]]) {
 const answer = back(purpose,returned),[keep] = answer.candidates,label = purpose+' · '+returned
 assert.equal(keep.evidence.conditions[0].state,state,label);assert.equal(of(answer,'ampliar').length,extend,label)
 assert.deepEqual(keep.evidence.conditions[0].answers.map(x => x.returned),[returned],'la respuesta se conserva')
 assert.equal(has(keep,'respuesta-sin-referencia'),purpose === 'explore',label)
}
// También se ve la respuesta si nunca salió o si es del mismo día del primer logro.
for (const [returned,sets,state] of [['hard',[set('explore',72,0,3,'no')],'explorada'],['held',[set('consolidate',72,3,3,'yes')],'lograda'],['hard',[set('consolidate',72,3,3,'yes')],'lograda']]) {
 const d = diary(row(molina,[['2026-12-01',...sets]]));d.sessions.at(-1).results[0].returned = returned
 const [keep] = ask(d,{scope:'ejercicio',objective:{technique:4},reference:molina}).candidates,[condition] = keep.evidence.conditions
 assert.deepEqual([condition.state,condition.answers.map(x => [x.returned,x.counts])],[state,[[returned,false]]]);assert(has(keep,'respuesta-sin-referencia'))
}
// La comprobación se mide desde el logro que la sostiene, no desde una exploración más reciente.
{
 const read = (...days) => ask(diary(row(molina,days)),{scope:'ejercicio',objective:{technique:4},reference:molina}).candidates[0]
 const first = ['2026-12-01',set('consolidate',72,3,3,'yes')],tried = ['2026-12-04',set('explore',72,3,3,'yes')],check = ['2026-12-08',set('check',72,3,3,'yes')]
 const keep = read(first,tried,check),[condition] = keep.evidence.conditions,[seen] = condition.checks
 assert.deepEqual([condition.state,seen.reference,seen.days,seen.lastPractice,seen.counts],['comprobada',condition.achievements[0].ref,7,'2026-12-04',true])
 const loose = read(tried,check),[only] = loose.evidence.conditions
 assert.deepEqual([only.state,only.checks.map(x => [x.date,x.reference,x.days,x.counts])],['lograda',[['2026-12-08',null,null,false]]]);assert(has(loose,'comprobacion-sin-referencia') && !has(keep,'comprobacion-sin-referencia'))
}
// Toda comprobación anotada se ve, aunque no confirme nada: la primera, tras una exploración fallida, inmediata o de orden desconocido.
{
 const read = d => ask(d,{scope:'ejercicio',objective:{technique:4},reference:molina}).candidates[0],seen = x => x.evidence.conditions[0].checks.map(y => [y.date,y.ok,y.order,y.days,y.counts])
 const flex = (...days) => read(diary(row(molina,days)))
 for (const [ok,outcome,state] of [[0,'no','no-lograda'],[3,'yes','lograda']]) for (const before of [[],[['2026-12-04',set('explore',72,0,3,'no')]]]) {
  const keep = flex(...before,['2026-12-08',set('check',72,ok,3,outcome)])
  assert.equal(keep.evidence.conditions[0].state,state);assert.deepEqual(seen(keep),[['2026-12-08',ok,'primera',null,false]])
  assert.equal(keep.evidence.conditions[0].checks[0].reference,null);assert(has(keep,'comprobacion-sin-referencia'))
 }
 const after = flex(['2026-12-01',set('consolidate',72,3,3,'yes')],['2026-12-08',set('correct',72,1,3,'yes'),set('check',72,3,3,'yes')])
 assert.deepEqual([after.evidence.conditions[0].state,seen(after)],['lograda',[['2026-12-08',3,'inmediata',7,false]]]);assert(has(after,'comprobacion-sin-orden'))
 // Una ordenada no tapa otra que no se puede ordenar, y la segunda no confirma nada por sí sola.
 const near = structuredClone(cases.find(c => c.id === 'intervencion-misma-sesion')),[base,loose] = near.days,late = structuredClone(loose);late[0] = '2026-12-09'
 const both = days => {const c = {...near,days},d = progressDiary([c]);return ask(d,{scope:'ejercicio',objective:{technique:4},reference:plannedCase(c)}).candidates[0]}
 const mixed = both([base,loose.slice(0,2),late]),alone = both([base,late])
 assert.deepEqual(mixed.evidence.conditions[0].checks.map(x => [x.date,x.order,x.counts]),[['2026-12-04','primera',true],['2026-12-09','desconocido',false]])
 assert.deepEqual([mixed.evidence.conditions[0].state,alone.evidence.conditions[0].state,alone.evidence.conditions[0].checks.length],['comprobada','lograda',1]);assert(has(alone,'comprobacion-sin-orden'))
}
// Entre sesiones del mismo día no consta el orden: cambiarlas de sitio no cambia la lectura.
{
 const good = set('consolidate',72,3,3,'yes'),bad = set('consolidate',72,0,3,'no')
 const read = d => {const answer = ask(d,{scope:'ejercicio',objective:{technique:4},reference:molina});return {state:answer.candidates[0].evidence.conditions[0].state,codes:answer.candidates[0].uncertainty.map(x => x.code),list:answer.candidates.map(x => x.action+x.exerciseId),questions:answer.questions}}
 const state = (...days) => {
  const d = diary(row(molina,days)),turned = structuredClone(d);turned.sessions.reverse()
  const result = read(d);assert.deepEqual(read(turned),result,'el orden de la lista no decide');return result.state
 }
 assert.equal(state(['2026-12-01',good],['2026-12-01',bad]),'mixta')
 assert.equal(state(['2026-12-01',bad],['2026-12-02',good]),'lograda','otra fecha sí da orden')
 assert.equal(state(['2026-12-01',good],['2026-12-02',bad]),'mixta')
 assert.equal(state(['2026-12-01',bad,good]),'lograda','las series de un registro tienen orden')
 assert.equal(state(['2026-12-01',good,bad]),'mixta')
}
// Mismo identificador con otra edición en la sesión: lo documentado queda aparte y no se atribuye.
{
 const changed = {...clarke,ref:'Otra edición ficticia, página 91',variant:'Fragmento ficticio'}
 const answer = ask(clarkeDiary,{scope:'ejercicio',objective:{technique:6},reference:changed}),[keep] = answer.candidates
 assert.deepEqual([keep.exerciseId,keep.source.reference,keep.source.exact,keep.source.locatorStatus,keep.objective],[exerciseId(clarke),changed.ref,false,null,null])
 assert.deepEqual([keep.card.source.reference,keep.card.source.exact],['PDF 10',true]);assert(keep.card.objective)
 assert(has(keep,'configuracion-distinta') && has(keep,'sin-localizador') && !has(keep,'hipotesis'))
 // El logro de PDF 10 se ve, pero ni se conserva ni se amplía como si fuera de la edición nueva.
 assert.deepEqual([keep.keeps,of(answer,'ampliar').length],[[],0]);assert(has(keep,'otro-material') && !has(keep,'sin-registros'))
 assert(keep.evidence.conditions.length === 2 && keep.evidence.conditions.every(x => !x.sameMaterial && x.axes.ref === 'PDF 10'))
 // Con un logro propio de esa edición, solo se conserva y amplía ese.
 const both = structuredClone(clarkeDiary);both.sessions.push(...diary(row(changed,[['2026-12-15',set('consolidate',84,3,3,'yes')]])).sessions)
 const own = ask(both,{scope:'ejercicio',objective:{technique:6},reference:changed})
 assert.deepEqual([own.candidates[0],of(own,'ampliar')[0]].map(x => x.keeps.map(y => [y.axes.ref,y.axes.tempo])),[[[changed.ref,84]],[[changed.ref,84]]])
 assert.deepEqual(ask(both,{scope:'ejercicio',objective:{technique:6},reference:clarke}).candidates[0].keeps.map(x => x.axes.tempo),[96],'y al revés')
 assert(has(find(answer,'Fluidez con Clarke II'),'referencia-distinta'),'el vínculo es con la ficha')
 assert.equal(ask(clarkeDiary,{scope:'ejercicio',reference:clarke}).candidates[0].card,null)
}
// Un alcance que necesita referencia lo dice; «hoy» y «semana» responden sin ella.
for (const scope of scopes) {
 const answer = ask(empty,{scope,objective:{technique:4}}),needs = ['ejercicio','metodo'].includes(scope)
 assert.equal(answer.questions.some(x => x.code === 'sin-referencia'),needs,scope);assert.equal(answer.candidates.length > 0,!needs,scope)
 if (needs) assert(ask(empty,{scope,objective:{technique:6},reference:molina}).questions.some(x => x.code === 'otra-tecnica'),scope)
}

// 8 · Una indicación del profesor se ve en cada alternativa, y un cambio manual posterior deja vieja la respuesta.
{
 const d = structuredClone(flexDiary),instruction = {by:'profesor',text:'Mantener las condiciones (indicación ficticia)'}
 const answer = ask(d,{...complementary,instruction})
 assert.equal(answer.candidates[0].conflict,null);assert(answer.candidates.slice(1).every(x => x.conflict.text === instruction.text))
 assert(answer.questions.some(x => x.code === 'indicacion'))
 const pick = of(answer,'complemento')[0],b = catalogueEntries(d).find(e => e.id === pick.exerciseId).b
 const {p} = addScheduledPlan(d,{title:'Añadida a mano',items:[structuredClone(b)],groups:[{title:'',pause:0}]},null,'Añadida a mano','2026-12-30')
 const manual = JSON.stringify(findPlan(d,p.id))
 assert(!stillCurrent(d,answer),'el plan cambió')
 const again = ask(d,{...complementary,instruction})
 assert.deepEqual(again.excluded.filter(x => x.reason === 'ya-previsto').map(x => [x.exerciseId,x.dates]),[[pick.exerciseId,['2026-12-30']]],'no se duplica')
 d.agenda.at(-1).time = '18:00';assert(!stillCurrent(d,again),'también al cambiar la hora')
 d.agenda.at(-1).time = '';assert(stillCurrent(d,again));assert.equal(JSON.stringify(findPlan(d,p.id)),manual)
}

// 9 · Sin registros, sin objetivo o sin referencia no se rellena nada. La semana propuesta sigue igual.
{
 const options = JSON.stringify(weekOptions(empty)),week = d => JSON.stringify(proposeWeek(d,d.weeklyPlans.at(-1),{now,minute:0}))
 const before = week(empty),alone = ask(empty,{scope:'semana',objective:{technique:6}})
 assert(of(alone,'complemento').length && !of(alone,'mantener').length);assert.equal(alone.coverage,null);assert.equal(alone.planned,null)
 const aimless = ask(empty,{scope:'semana',reference:clarke})
 assert.deepEqual(aimless.candidates.map(x => x.action),['mantener']);assert.deepEqual(aimless.questions.map(x => x.code),['sin-objetivo'])
 assert.equal(JSON.stringify(weekOptions(empty)),options);assert.equal(week(empty),before)
}
for (const bad of [{scope:'semana'},{scope:'mes',objective:{technique:6}},{scope:'hoy',objective:{technique:12}},{scope:'hoy',objective:{technique:6},margin:{minutes:-1}},{scope:'hoy',objective:{technique:6},history:{from:now,to:'2026-01-01'}},{scope:'hoy',objective:{technique:6},now:'ayer'}]) assert.throws(() => exerciseCandidates(empty,{now,...bad}))
assert.deepEqual(scopes,['hoy','semana','ejercicio','metodo'])

// Consulta aislada: nada de la aplicación la importa.
const sources = readdirSync(new URL('../app',import.meta.url),{recursive:true}).filter(x => /\.(mjs|tsx?|js)$/.test(x) && !x.endsWith('exercise-candidates.mjs'))
assert(sources.length > 50 && sources.every(x => !readFileSync(new URL('../app/'+x,import.meta.url),'utf8').includes('exercise-candidates')))
console.log('OK Candidatos de ejercicio · nueve casos de #178 y '+n+' historias ficticias: motivo, registros y límites, sin elegir ni escribir.')
