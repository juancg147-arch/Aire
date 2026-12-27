import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {reviewFixture} from './b76-fixture.mjs'
import {exerciseParameters,prescriptionSnapshot,prescriptionText,recordedRouteText,secondsText,noteTempo} from '../app/parameters.mjs'
import {cleanCatalogueExercise,displayExercise,setCatalogPref} from '../app/catalogue.mjs'
import {identify,exerciseId} from '../app/identity.mjs'
import {noteRoute,routeSeconds} from '../app/notes.mjs'
import {technicalLabel} from '../app/week-technical.mjs'
import {minimumMinutes} from '../app/week.mjs'
import {key} from '../app/engine.mjs'
import {noteEvidence,conditions} from '../app/evolution.mjs'

const d=reviewFixture(),b=identify({method:'Propio',name:'Notas largas propias',ref:'Referencia personal',variant:'',c:1,kind:'long',min:4,bpm:'60',play:'16',rest:'16',noteRoute:[
 {id:'a',note:'Do4',on:8,off:0,dynamic:'p – mf – p',profile:[{at:0,level:'p'},{at:60,level:'mf'},{at:100,level:'p'}]},
 {id:'b',note:'Re4',on:12,off:5,bpm:72,dynamic:'p – mf – p',profile:[{at:0,level:'p'},{at:40,level:'mf'},{at:100,level:'p'}]},
 {id:'c',note:'Mi4',on:10,off:7,dynamic:'mf'}
]})
const original=JSON.stringify(b),beforeKey=key(b),v=exerciseParameters(b)
assert.equal(v.minutes,4);assert.equal(v.route.play,30);assert.equal(v.route.rest,12);assert.equal(v.route.total,routeSeconds(noteRoute(b)))
assert.equal(v.route.total,42);assert.equal(minimumMinutes(b),1)
assert.equal(v.route.tempo,'60–72 BPM de referencia');assert.equal(v.route.dynamic,'Dinámica por nota')
assert(technicalLabel(b).includes('0–7 s de pausa'));assert(technicalLabel(b).includes('60–72 BPM de referencia'))
assert.equal(secondsText(undefined),'—');assert.equal(secondsText(0),'0 s')
const r={noteRoute:noteRoute(b).map((x,i)=>i===0?{...x,actualOn:7,mark:'Revisar'}:i===1?{...x,on:15,actualOff:0,mark:'Bien'}:x),q:{enabled:true,auto:true,autoRest:true,countdownSeconds:3},sets:[]}
const snapshot=prescriptionSnapshot(b,r),actual=exerciseParameters(b,r)
assert.equal(actual.route.play,33);assert.equal(actual.route.total,45)
assert.equal(snapshot.noteRoute[1].on,15);assert(!('actualOn' in snapshot.noteRoute[0]));assert(!('mark' in snapshot.noteRoute[1]))
assert(prescriptionText(snapshot).includes('Re4 15 s / 5 s'));assert(prescriptionText(snapshot).includes('mf 40%'))
const evidence=recordedRouteText(b,r)
assert(evidence.includes('real 7 s / —'));assert(evidence.includes('real — / 0 s'));assert(!evidence.includes('Mi4:'))
assert.equal(JSON.stringify(b),original);assert.equal(key(b),beforeKey)
const rows=[{b,r,date:'2026-12-25'}],notes=noteEvidence(rows)
assert.equal(notes.length,2);assert.equal(notes[1].referenceTempo,72);assert.equal(notes[1].off,0)
assert(conditions(rows)[0].label.includes('15/5 s'))
const std={method:'Propio',name:'Articulación',c:6,kind:'standard',min:5,bpm:'80',sub:'Corcheas',play:'4',rest:'2',attempt:'3'}
const sv=exerciseParameters(std,{q:{enabled:true,on:6,off:0,count:4}})
assert(sv.compact.includes('4 rep. × 6 s / 0 s de pausa'));assert(sv.details.some(([a,v])=>a==='Total de la serie'&&v==='24 s'))
const legacy=identify({method:'Propio',name:'Notas largas en el centro',c:1,kind:'long',min:5,play:'8',rest:'4'})
const route=noteRoute(legacy),backup=JSON.stringify(legacy)
setCatalogPref(d,'exercise',exerciseId(legacy),{name:'Notas largas corregidas'})
const corrected=displayExercise(d,legacy)
assert.deepEqual(noteRoute(corrected),route);assert.deepEqual(noteRoute(cleanCatalogueExercise(corrected)),route);assert.equal(JSON.stringify(legacy),backup)
console.log('OK parámetros compartidos, tiempos y unidades, dinámica individual, referencia de tempo, configuración final sin resultados, faltante frente a cero e identidad corregida sin alterar recorrido')

const dir=mkdtempSync(join(tmpdir(),'aire-b77-'))
try{
 const path=join(dir,'ui.mjs')
 await build({stdin:{contents:"export {ExerciseEdit} from './app/Plan';export {NoteEditor} from './app/NoteEditor';export {ParameterSummary} from './app/ExerciseIdentity';export {Study} from './app/Study';export {scoreRhythm} from './app/Notation'",resolveDir:process.cwd()},bundle:true,jsx:'automatic',platform:'node',format:'esm',outfile:path,define:{'process.env.NODE_ENV':'"production"'},plugins:[{name:'hooks',setup(ctx){ctx.onResolve({filter:/^react$/},x=>/\/app\/(Plan|NoteEditor|Study)\.tsx$/.test(x.importer)?{path:'hooks',namespace:'mock'}:null);ctx.onLoad({filter:/.*/,namespace:'mock'},()=>({contents:['useState','useRef','useMemo','useEffect'].map(k=>'export const '+k+'=(...a)=>globalThis.b77.'+k+'(...a)').join('\n')}))}}]})
 const {ExerciseEdit,NoteEditor,ParameterSummary,Study,scoreRhythm}=await import(pathToFileURL(path))
 assert.equal(scoreRhythm(b.noteRoute[1],b.bpm).tempo,noteTempo(b.noteRoute[1],b.bpm))
 const text=x=>Array.isArray(x)?x.map(text).join(''):typeof x==='string'||typeof x==='number'?String(x):x?.props?text(x.props.children):''
 function* walk(node){if(Array.isArray(node))for(const x of node)yield* walk(x);else if(node?.props){yield node;yield* walk(node.props.children)}}
 function harness(component,props){let i=0;const cache=[];const hooks={useState(init){const k=i++;if(!(k in cache))cache[k]=typeof init==='function'?init():init;return [cache[k],v=>cache[k]=typeof v==='function'?v(cache[k]):v]},useRef(init){return cache[i++]??={current:init}},useMemo(fn){return fn()},useEffect(){}}
 return {nodes(){i=0;globalThis.b77=hooks;return [...walk(component(props))]}}}
 const editor=harness(ExerciseEdit,{d,original:b,allowReplace:false,fields:()=>null,save(){},close(){}})
 let nodes=editor.nodes()
 assert(!nodes.some(x=>x.type==='label'&&text(x).includes('Tocar por nota (s)')))
 const open=nodes.find(x=>x.type==='button'&&text(x)==='Editar notas · 3');assert(open);open.props.onClick()
 const noteModal=editor.nodes().find(x=>x.type===NoteEditor);assert(noteModal)
 noteModal.props.save(noteRoute(b).map((x,i)=>i?x:{...x,on:9}))
 const summary=editor.nodes().find(x=>x.type===ParameterSummary);assert(summary)
 assert.equal(exerciseParameters(summary.props.b).route.total,43)
 const sessionEdit=harness(ExerciseEdit,{d,original:b,session:true,sessionResult:r,allowReplace:false,fields:()=>null,save(){},close(){}})
 nodes=sessionEdit.nodes();assert(nodes.some(x=>x.type==='p'&&text(x).includes('El recorrido actual se edita en Estudio')))
 assert(!nodes.some(x=>x.type==='button'&&text(x).startsWith('Editar notas ·')))
 assert.equal(exerciseParameters(nodes.find(x=>x.type===ParameterSummary).props.b,nodes.find(x=>x.type===ParameterSummary).props.r).route.total,45)
 const history=harness(NoteEditor,{b,r,history:true,save(){},close(){}})
 nodes=history.nodes()
 assert(nodes.some(x=>x.type==='span'&&text(x)==='Real: 7 s / —'))
 assert(nodes.some(x=>x.type==='b'&&text(x)==='45 s'))
 const summaryUI=[...walk(ParameterSummary({b,r,label:'Configuración actual',expanded:true}))]
 assert(summaryUI.some(x=>x.type==='b'&&text(x)==='45 s'))
 assert(summaryUI.some(x=>x.type==='span'&&text(x).includes('mf 40%')))
 console.log('OK UI simulada: editor personalizado, ruta vigente de Estudio, resumen e historial con los mismos segundos y matices; ninguna fase ausente se muestra como cero')
}finally{rmSync(dir,{recursive:true,force:true})}
