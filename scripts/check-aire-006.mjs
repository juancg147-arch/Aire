// AIRE-006 · Registro del aprendizaje, multidimensional y base del entrenador. Datos sintéticos.
import assert from 'node:assert/strict'
import {reviewFixture} from './b743-fixture.mjs'
import {openCheck,tempos,sequence,followUps,registerHistory,difficulties,reliability,learningError,learningKeys,learningEvidence,registerNotes,semitone,learningText} from '../app/learning.mjs'
import {exerciseFacts,evaluateRules,defaultRules} from '../app/trainer.mjs'
import {saveResult} from '../app/quick-result.mjs'
import {learned,hasResult} from '../app/clock.mjs'
import {hasWork} from '../app/session-edit.mjs'
import {correctResult} from '../app/identity.mjs'
import {begin} from '../app/engine.mjs'
import {addScheduledPlan} from '../app/agenda.mjs'
import {validBackup} from '../app/practice.mjs'
import {setPractice} from '../app/practice-mode.mjs'
import {rowRef} from '../app/evolution.mjs'
import {weeklySummary} from '../app/weekly-summary.mjs'

assert.deepEqual([...learned].sort(),[...learningEvidence].sort())
assert(learned.every(k=>hasResult({sets:[],[k]:'x'})&&hasWork({sets:[],[k]:'x'})))
assert(!hasResult({sets:[],recheck:'2027-01-01'}))
console.log('OK Un dato de aprendizaje cuenta como registro; una fecha futura, no.')

const chain={sets:[{purpose:'explore',bpm:'90',outcome:'no'},{purpose:'correct',bpm:'60',outcome:'yes'},{purpose:'consolidate',bpm:'66',outcome:'yes'},{purpose:'check',bpm:'72',outcome:'partly'}]}
assert.deepEqual(sequence(chain).map(x=>x.purpose),['explore','correct','consolidate','check'])
assert.deepEqual(tempos(chain),{worked:[90,60,66,72],good:66,source:'steps'})
assert.equal(tempos({...chain,goodBpm:'64'}).good,64)
assert.deepEqual(tempos({bpm:'80',rating:4,sets:[]}),{worked:[80],good:80,source:'result'})
assert.equal(tempos({bpm:'80',rating:3,sets:[]}).good,null)
assert.equal(tempos({bpm:'80',rating:5,sets:[{bpm:'80',outcome:'no'}]}).good,null)
assert.deepEqual(tempos({sets:[]}),{worked:[],good:null,source:null})
console.log('OK Orden de intentos y tempo trabajado separado del satisfactorio.')

for(const bad of [{goodBpm:'0'},{recheck:'2026-02-30'},{aimMet:'x'},{regReached:'H5'},{sets:[{purpose:'x'}]},{sets:[{outcome:'x'}]}])assert(learningError({sets:[],...bad}),JSON.stringify(bad))
assert.equal(learningError({sets:[{purpose:'',outcome:''}],goodBpm:'',recheck:'',aimMet:'',regReached:''}),'')
assert(registerNotes.every((n,i)=>!i||semitone(n)===semitone(registerNotes[i-1])+1))
console.log('OK Validación opcional: vacío siempre permitido, valores incoherentes rechazados.')

const now='2026-12-27',d=reviewFixture(now),source=d.sessions.flatMap(s=>s.items).find(b=>b.c===6&&+b.bpm>0)
function record(date,result,change={}){
 const {p,c}=addScheduledPlan(d,{title:'Prueba',items:[{...structuredClone(source),slotId:undefined,exerciseId:'prueba-aprendizaje',min:5,group:0,aim:'Ataque limpio',...change}],groups:[{title:'',pause:0}]},null,'Prueba',date)
 const s=begin(c,p,undefined,d.agenda.at(-1));s.date=date
 const r={...structuredClone(s.results[0]),done:false,sets:[],...result}
 s.timer.at=0;saveResult(s,0,r)
 for(const k of Object.keys(result))assert.deepEqual(s.results[0][k],result[k],k)
 Object.assign(s.results[0],{done:true,elapsed:300});s.done=true;d.sessions.push(s);return s
}
const first=record('2026-12-14',{rating:4,bpm:'60',goodBpm:'60',aimMet:'yes',difficulty:'Lengua',strategy:'Más aire',recheck:'2026-12-18',regReached:'Do6',regControlled:'La5'})
const id='prueba-aprendizaje',status=()=>followUps(d,now,id).map(x=>x.status)
assert.deepEqual(status(),['due'])
assert.equal(followUps(d,'2026-12-15',id)[0].status,'pending')
record('2026-12-16',{rating:4,bpm:'50'})
assert.deepEqual(status(),['due'])
const sung=record('2026-12-19',{rating:5,bpm:'60'},{practice:'sing'})
assert.deepEqual(status(),['due'])
record('2026-12-20',{rating:4,bpm:'60',goodBpm:'63',sets:[{purpose:'check'}],difficulty:' lengua ',strategy:'Sílaba más suave',regReached:'Si5',regControlled:'Si5'})
assert.deepEqual(status(),['held'])
const last=d.sessions.at(-1)
correctResult(last,0,{...last.results[0],goodBpm:'55'})
assert.deepEqual(status(),['lost'])
assert.equal(last.corrections[0].previousResult.goodBpm,'63')
correctResult(last,0,{...last.results[0],goodBpm:'',rating:'',bpm:''})
assert.deepEqual(status(),['due'])
correctResult(last,0,{...last.results[0],goodBpm:'63',rating:4,reg:'Otro registro'})
assert.deepEqual(status(),['due'])
delete last.results[0].reg
// Pregunta única al volver (#14): manda la respuesta y «pendiente» no cierra nada.
for(const [answer,expected] of [['hard','lost'],['pending','due'],['held','held']]){
 correctResult(last,0,{...last.results[0],returned:answer});assert.deepEqual(status(),[expected],answer)
}
const open=structuredClone(d);open.sessions.pop()
const task=open.sessions[0]&&open.sessions.find(s=>s.items[0].exerciseId===id).items[0]
assert(openCheck(open,now,task,{sets:[]}))
assert.equal(openCheck(open,now,{...task,variant:'Otra variante'},{sets:[]}),null)
assert.equal(openCheck(open,now,{...task,ref:'Otro pasaje'},{sets:[]}),null)
assert.match(learningError({returned:'x'}),/volver/)
console.log('OK Comprobación posterior: pendiente, mantenida, no mantenida, respuesta al volver y otros pasajes que no la cierran.')

const rows=d.sessions.filter(s=>s.items[0].exerciseId===id).map(s=>rowRef(d,s,0))
const reached=registerHistory(rows).find(x=>x.k==='regReached')
assert.deepEqual([reached.last.note,reached.highest.note],['Si5','Do6'])
assert.equal(registerHistory(rows).length,2)
const hard=difficulties(rows)
assert.equal(hard.length,1);assert.equal(hard[0].rows.length,2);assert.equal(hard[0].strategies.length,2)
assert.deepEqual(reliability({attempt:'4',ok:'3',sets:[]}),{ok:3,attempts:4,ratio:.75})
assert.equal(reliability({sets:[]}),null)
assert(validBackup(d))
assert.match(learningText(first.results[0]),/Tempo satisfactorio 60 BPM · Dificultad: Lengua/)
weeklySummary(d,d.weeklyPlans.at(-1),[],{now,minute:0})
console.log('OK Registro por situación, dificultades y fiabilidad observada; diario válido.')

const snap=JSON.stringify(d),facts=exerciseFacts(d,first.items[0],now)
assert.equal(facts.observations.length,3)
assert.equal(exerciseFacts(d,sung.items[0],now).observations.length,1)
assert.equal(defaultRules.length,0)
assert.deepEqual(evaluateRules(facts),[])
const rule={id:'ficticia',version:1,enabled:true,params:{n:2},source:{reference:'Fuente ficticia para la prueba',reviewedBy:'Prueba',reviewedOn:'2026-12-01'},
 evaluate:(f,p)=>f.observations.length>=p.n?{reason:'Solo prueba',evidence:[f.observations[0].ref],proposal:{nota:'ficticia'}}:null}
const [out]=evaluateRules(facts,[rule])
assert.equal(out.applied,false);assert.equal(out.evidence.length,1)
assert.deepEqual(evaluateRules(facts,[{...rule,enabled:false}]),[])
assert.throws(()=>evaluateRules(facts,[{...rule,source:{}}]),/fuente revisada/)
assert.throws(()=>evaluateRules(facts,[{...rule,evaluate:()=>({reason:'x',evidence:[]})}]),/citar registros/)
assert.throws(()=>evaluateRules(facts,[{...rule,evaluate:f=>{f.observations.length=0}}]))
assert.equal(JSON.stringify(d),snap)
console.log('OK Entrenador sin reglas propias; exige fuente, cita registros y no escribe.')
