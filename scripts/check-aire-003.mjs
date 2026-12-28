import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {writeFileSync} from 'node:fs'
import {build} from 'esbuild'
import {weekComparison} from '../app/week-comparison.mjs'

const period={start:'2026-12-21',end:'2026-12-27'}
const a={c:6,name:'Pulsos',method:'Ficticio',variant:'A',min:2,bpm:80,reg:'Medio'}
const b={...a,variant:'B',reg:'Agudo'}
const good={done:true,rating:5,bpm:84,play:70,rest:20,sets:[]}
const s={title:'Taller',oid:'o',scheduledDate:period.start,date:'2026-12-22',done:true,
 prescription:[a,a,b],items:[{...a,bpm:72,planIndex:0},{...a,planIndex:1},{...b,planIndex:2}],
 results:[{...good,bpm:72,rating:3,play:0,timedPlay:32},good,
  {done:true,sets:[{bpm:64},{bpm:76}],reg:'Medio',min:1}],
 corrections:[{index:0,previousResult:good}]}
const single={...s,items:s.items.slice(0,1),prescription:[a],results:[good],corrections:[],oid:null,scheduledDate:null}
const d={cycles:[],dayLabels:[{date:period.end,label:'Descanso'}],
 standalone:[{id:'p',title:'Ensayo',items:[{...a,bpm:110}]}],
 agenda:[{id:'o',pid:'p',date:period.start,state:'scheduled'},
  {id:'m',pid:'p',date:'2026-12-23',state:'missed'}],
 sessions:[s,{...single,title:'Estudio libre',date:'2026-12-24',results:[{...good,roundAttempts:[{mark:'discarded'}]}]},
  {...single,partial:true,date:'2026-12-25'},
  {...single,done:false,date:'2026-12-26',prescription:undefined,results:[{done:true,sets:[]}]}]}
const before=structuredClone(d)
const view=weekComparison(d,period)
const rows=view.groups[0][1]
assert.deepEqual([view.count,view.timed,view.favorable],[6,5,1])
assert.equal(rows[0].p.bpm,80)
assert.equal(rows[0].record.times.total,20)
assert.equal(rows[1].record.favorable,true)
assert.deepEqual(rows[2].record.tempos,[64,76])
assert.equal(rows[2].record.times.unknown,60)
assert.equal(rows[2].record.changed,true)
assert.equal(rows[3].record.favorable,false)
const shifted={...d,sessions:[{...s,date:'2026-12-28'}]}
assert.equal(weekComparison(shifted,period).count,0)
assert.equal(weekComparison(shifted,{start:'2026-12-28',end:'2027-01-03'}).count,3)
const swap={...single,items:[{...b,planIndex:0},{...a,planIndex:-1}],results:[good,good]}
const swapped=weekComparison({...d,sessions:[swap]},period)
assert.equal(swapped.count,2)
assert.equal(swapped.groups[0][1][0].reason,'Sustituido')
assert.equal(swapped.groups[0][1][0].record,undefined)

const bundle=await build({stdin:{loader:'tsx',resolveDir:process.cwd(),contents:`
 import {renderToStaticMarkup} from 'react-dom/server'
 import {WeekComparison} from './app/WeekComparison'
 module.exports=props=>renderToStaticMarkup(<WeekComparison {...props}/>)
`},bundle:true,platform:'node',jsx:'automatic',write:false})
const mod={}
new Function('module','require',bundle.outputFiles[0].text)(mod,createRequire(import.meta.url))
const html=mod.exports({d,period})
for(const text of ['80 BPM','72 BPM','84 BPM','64 / 76 BPM','Favorable','Sin valoración','Corregido',
 'Abierta','No realizada','Parcial','Estudio libre','Descanso','Sin plan original conservado',
 'Efectivo 0 s','Efectivo —','Sin clasificar 60 s','Sesión de origen','Pulsos · B'])
 assert.ok(html.includes(text),text)
assert.deepEqual(d,before)
if(process.argv[2])writeFileSync(process.argv[2],`<!doctype html><html lang="es"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>Aire · Semana sintética</title>
<style>body{font:16px/1.5 system-ui;color:#203e34;max-width:640px;margin:auto;padding:5vw;background:#f2f7f5}
summary{cursor:pointer;color:#196348;padding:10px 0}article{background:white;padding:16px;margin:12px 0;border-radius:12px}
small{display:block;color:#506960}p{margin:6px 0}span{margin-right:8px}.timeSummaryB3{display:grid;grid-template-columns:1fr 1fr}</style>
<h1>Aire · Revisión semanal</h1><p>21–27 dic 2026 · Datos sintéticos · Solo lectura</p>
${html.replace('<details','<details open')}</html>`)
console.log('OK · Comparación semanal, integridad y presentación')
