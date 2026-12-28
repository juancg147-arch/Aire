// Revisión independiente de AIRE-003: notas largas, unidades, citas fuera de semana y coste.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {build} from 'esbuild'
import {weekComparison} from '../app/week-comparison.mjs'
import {weekEvidence} from '../app/week.mjs'
import {reviewFixture} from './b743-fixture.mjs'

const period={start:'2026-12-21',end:'2026-12-27'},now=period.end
const route=[{id:'a',note:'Do4',on:12,off:20,dynamic:'p'},{id:'b',note:'Sol4',on:8,off:10,dynamic:'mf'}]
const long={c:1,kind:'long',method:'Ficticio',name:'Notas largas de prueba',min:5,play:16,noteRoute:route}
const base={title:'Sonido',date:'2026-12-23',done:true,items:[{...long,planIndex:0}],prescription:[long],results:[{done:true,rating:4,timedPlay:900,timedRest:125,timedOther:0,elapsed:1025,sets:[]}]}
const make=sessions=>({cycles:[],standalone:[],agenda:[],dayLabels:[],sessions})
const bundle=await build({stdin:{loader:'tsx',resolveDir:process.cwd(),contents:`
 import {renderToStaticMarkup} from 'react-dom/server'
 import {WeekComparison} from './app/WeekComparison'
 module.exports=props=>renderToStaticMarkup(<WeekComparison {...props}/>)
`},bundle:true,platform:'node',jsx:'automatic',write:false})
const mod={}
new Function('module','require',bundle.outputFiles[0].text)(mod,createRequire(import.meta.url))
const html=mod.exports({d:make([base]),period})
assert.match(html,/2 notas · 8–12 s por nota · 10–20 s de pausa/)
assert.doesNotMatch(html,/16 s por repetición/)
console.log('OK Las notas largas muestran el recorrido previsto, no la duración genérica.')
assert.match(html,/Total 17 min 5 s · Efectivo 15 min · Pausas 2 min 5 s · Otros 0 s/)
console.log('OK Duraciones legibles sin perder segundos.')

const legacy={...base,prescription:undefined,date:'2026-12-29',scheduledDate:'2026-12-24'}
const out=weekComparison(make([legacy]),period,now)
assert.equal(out.count,0)
assert.equal(out.groups[0][1][0].reason,'Ejecución fuera de semana · Sin plan original conservado')
assert.ok(!mod.exports({d:make([legacy]),period}).includes('Original'))
console.log('OK Una cita realizada otra semana sin instantánea no desaparece de su semana prevista.')

const d=reviewFixture(now),before=JSON.stringify(d)
for(const start of ['2026-12-21','2026-12-14','2026-12-07','2026-11-30']){
 const v=weekComparison(d,{start,end:new Date(Date.parse(start+'T12:00Z')+6*864e5).toISOString().slice(0,10)},now)
 const sums=d.weeklyPlans[0].targets.map(()=>0)
 for(const [c,rows] of v.groups)for(const {record:r} of rows)if(r?.times.measured)sums[c]+=r.times.total
 assert.deepEqual(sums,weekEvidence(d,start,now).done)
}
assert.equal(JSON.stringify(d),before)
console.log('OK Cuatro semanas suman lo mismo que la revisión semanal existente, sin escrituras.')
