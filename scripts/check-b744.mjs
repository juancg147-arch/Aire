import {build} from 'esbuild'
import {createRequire} from 'node:module'
import {readFileSync as read} from 'node:fs'
import assert from 'node:assert/strict'
import {reviewFixture} from './b743-fixture.mjs'
import {catalogueEntries,setCatalogPref} from '../app/catalogue.mjs'
async function load(contents,plugins=[]){
 const b=await build({stdin:{contents,loader:'tsx',resolveDir:process.cwd()},plugins,bundle:true,jsx:'automatic',platform:'node',format:'cjs',write:false,define:{'process.env.NODE_ENV':'"production"'}})
 const m={exports:{}}
 new Function('module','require',b.outputFiles[0].text)(m,createRequire(import.meta.url))
 return m.exports
}
const fixed={name:'date',setup(b){
 b.onLoad({filter:/\/app\/model\.js$/},args=>({contents:read(args.path,'utf8').replace(/export function today\(\)\{[^\n]+/,"export function today(){return '2026-12-27'}"),loader:'js'}))
}}
const render=await load(`
import {renderToStaticMarkup as render} from 'react-dom/server'
import {Appointment} from './app/AgendaViews'
import {WeekEditor} from './app/WeekPlanner'
import {SessionOutline} from './app/SessionOutline'
import {RecordButton} from './app/Evolution'
export const week=d=>render(<WeekEditor d={d} day="2026-12-28"/>)
export const view=(d,p,compact)=>render(<Appointment d={d} entry={{state:'scheduled',p}} compact={compact} hero={!compact}/>)
export const outline=body=>render(<SessionOutline body={body}/>)
export const evo=s=>render(<RecordButton x={{session:s,j:1,b:s.items[1],r:s.results[1],date:'2026-12-27'}} value="3 min"/>)
`,[fixed,{name:'test-record',setup(b){b.onLoad({filter:/Evolution\.tsx$/},args=>({contents:read(args.path,'utf8')+'\nexport {RecordButton}',loader:'tsx'}))}}])
const d=reviewFixture(),a=render.week(d)
assert.ok(a.indexOf('Preparar semana personalizada')>=0&&a.indexOf('Preparar semana personalizada')<a.indexOf('Ajustar o ampliar la semana'))
assert.match(a,/<details class="tools744">.*Planificar varias semanas.*<\/details>/s)
console.log('OK semana y acciones secundarias')
const p={id:'test',title:'Ensayo',groups:[{title:'Sonido',pause:2},{title:'Fluidez',pause:8}],items:[0,1].map(group=>({method:'Personal',name:'Ejercicio propio',min:3,group,c:4,bpm:72}))}
const before=JSON.stringify(p)
for(const compact of [false,true]){
 const html=render.view(d,p,compact)
 assert.match(html,/8 min previstos/)
 assert.match(html,compact?/Ver ejercicios · 2/:/Qué vas a tocar/)
 assert.match(html,/Sonido · 3 min.*Descanso · 2 min.*Fluidez · 3 min/s)
 assert.doesNotMatch(html,/Descanso · 8 min/)
}
console.log('OK inicio y calendario')
const s={...p,focus:1,results:[{done:true},{done:false}]}
assert.match(render.outline(s),/Hecho.*aria-current="step".*Actual/s)
assert.match(render.evo(s),/Fluidez · Ejercicio 2/)
assert.equal(JSON.stringify(p),before)
console.log('OK progreso, origen histórico y plan intacto')
