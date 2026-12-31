import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createRequire} from 'node:module'
import {build} from 'esbuild'
import {reviewFixture} from './b74-fixture.mjs'
import {filterDefaults,projection} from '../app/evolution.mjs'
import {recentResults} from '../app/evolution-highlights.mjs'
import {today} from '../app/model.js'

const now='2026-12-26'
const row=(date,r)=>({date,r})
const result=r=>recentResults([row(now,r)],now).shown[0]?.lines||[]
assert.deepEqual(recentResults([],now),{shown:[],rest:[]})
for(const r of [{done:true,play:600},{bpm:116},{rating:0},{rating:6},{goodBpm:-1},{aimMet:'missing'}])assert.deepEqual(result(r),[])
assert.deepEqual(result({rating:'4'}),['Valoración general · 4/5'])
assert.deepEqual(result({aimMet:'no'}),['Objetivo general · No conseguido'])
assert.deepEqual(result({goodBpm:92}),['Tempo satisfactorio anotado · 92 BPM'])
const mixed={sets:[{purpose:'explore',bpm:116,outcome:'yes'},{purpose:'check',bpm:96}],rating:5,goodBpm:116,aimMet:'yes'}
const lines=['Exploración · 116 BPM · Conseguido','Comprobación · 96 BPM · Sin valoración']
assert.deepEqual(result(mixed),lines)
assert.deepEqual(result({...mixed,returned:'hard'}),[...lines,'Al volver · Sigue costando'])
assert.deepEqual(result({sets:[{purpose:'check',attempt:4,ok:0}]}),['Comprobación · 0/4 limpios'])
const fail={purpose:'check',bpm:96,outcome:'no'}
const pass={purpose:'learn',bpm:108,outcome:'yes'}
const measure={purpose:'learn',bpm:92,attempt:'10',ok:'8'}
assert.deepEqual(result({sets:[mixed.sets[0],pass,fail]}),[lines[0],'Comprobación · 96 BPM · No conseguido','Ver todas las series'])
for(const rating of [undefined,4])assert.deepEqual(result({sets:[measure],rating}),['Aprendizaje · 92 BPM · 8/10 limpios'])
const multi=result({sets:[{...pass,purpose:'check'},{...pass,purpose:'check'},fail]})
assert.match(multi[0],/3 comprobaciones .*Conseguido × 2 .*No conseguido × 1/)
assert.match(multi[1],/96 BPM · No conseguido/)
assert.deepEqual(result({sets:[{bpm:96}],goodBpm:92}),['Tempo satisfactorio general · 92 BPM'])
assert.deepEqual(result({sets:[mixed.sets[1]],goodBpm:116}),[lines[1],'Tempo satisfactorio general · 116 BPM'])
assert.deepEqual(result({sets:[measure],attempt:10,ok:10}).at(-1),'El total y las series no coinciden')
assert.deepEqual(result({sets:[{...measure,ok:11}]}),[])
const rows=['20','25','25','26','27','24'].map((day,i)=>row('2026-12-'+day,i===3?{done:true}:{rating:4}))
assert.deepEqual(recentResults(rows,now).shown.map(x=>rows.indexOf(x.row)),[1,2,5])
assert.deepEqual(recentResults(rows,now).rest.map(x=>rows.indexOf(x.row)),[0])
// Same day: nothing unsuccessful is left out without saying so, and a failed check is always in view.
const order=(xs,k)=>{const all=xs.map(r=>row(now,r));return recentResults(all,now)[k].map(x=>[all.indexOf(x.row),x.missed])}
const five=['yes','yes','yes','no','no'].map(aimMet=>({aimMet}))
assert.deepEqual(order(five,'shown'),[[0,false],[1,false],[2,false]])
assert.deepEqual(order(five,'rest'),[[3,true],[4,true]])
const checked=['yes','yes','yes','no'].map(outcome=>({sets:[{purpose:'check',outcome}]}))
assert.deepEqual(order([{rating:5},...checked],'shown'),[[4,true],[1,false],[2,false]])
assert.deepEqual(order([{rating:5},...checked],'rest'),[[3,false],[0,false]])
// The date still comes first: an older failed check does not displace a newer result.
const older=[row('2026-12-20',checked[3]),...five.slice(0,3).map(r=>row(now,r))]
assert.equal(recentResults(older,now).rest[0].row,older[0])
// The general answer does not speak for assessed series.
assert.deepEqual(order([{aimMet:'no',sets:[pass]}],'shown'),[[0,false]])

const dir=mkdtempSync(join(tmpdir(),'aire-results-'))
try{
 const outfile=join(dir,'render.cjs')
 const contents=`
  import {RecentResults,EvolutionSummary} from './app/Evolution'
  import {renderToStaticMarkup} from 'react-dom/server'
  export const render=props=>renderToStaticMarkup(<EvolutionSummary {...props}/>)
  export const buttons=props=>RecentResults(props).props.children[1]
  export const more=props=>RecentResults(props).props.children[0].props.children[1]
  export const header=rows=>renderToStaticMarkup(<RecentResults rows={rows}/>)`
 await build({stdin:{contents,loader:'tsx',resolveDir:process.cwd()},bundle:true,
  platform:'node',jsx:'automatic',format:'cjs',outfile,define:{'process.env.NODE_ENV':'"production"'}})
 const {render,buttons,more,header}=createRequire(import.meta.url)(outfile)
 const day=today(),d=reviewFixture(day),f={...filterDefaults(),period:'all'}
 const p=projection(d,f,day),saved=JSON.stringify(d)
 assert.match(header([]),/Aún no hay resultados/)
 assert.match(header([row(day,{done:true})]),/anota una valoración/)
 const html=render({d,p,f})
 assert.ok(html.includes('Resultados del periodo')&&html.indexOf('Resultados del periodo')<html.indexOf('Sesiones y tiempos'))
 assert.match(html,/<details><summary><h2>Sesiones y tiempos<\/h2>.*Descansos y detalle del tiempo/s)
 const expected=recentResults(p.rows,day).shown.map(x=>x.row)
 assert.equal(expected.length,3)
 const selected=projection(d,{...f,method:'Método ausente'},day)
 assert.match(header(selected.rows),/Aún no hay resultados/)
 const source=p.rows.find(x=>x.j>0)
 const singing={...source,b:{...source.b,practice:'sing'},r:mixed}
 const item=header([singing])
 for(const line of ['Canto',...lines])assert.ok(item.includes(line),line)
 const calls=[],history=(session,j)=>calls.push({session,j})
 for(const button of buttons({rows:p.rows,history}))button.props.onClick()
 buttons({rows:[singing],history})[0].props.onClick()
 assert.equal(calls.length,4)
 for(const [i,x] of [...expected,source].entries()){
  assert.equal(calls[i].session,x.session)
  assert.equal(calls[i].j,x.j)
 }
 const today5=five.map((r,j)=>({...source,j,date:day,r})),opened=[]
 assert.match(header(today5),/aria-label="Ver 2 resultados más del periodo".*>2 más<.*Entre los demás hay 2 no conseguidos/s)
 assert.doesNotMatch(header(today5.slice(0,3)),/Ver \d|\d más|Entre los demás/)
 more({rows:today5,history,drill:x=>opened.push(x)}).props.onClick()
 assert.deepEqual(opened[0].rows.map(x=>[x.j,x.display]),[[3,'No conseguido'],[4,'No conseguido']])
 assert.equal(JSON.stringify(d),saved)
 console.log('Evolución · series, fechas, selección, presentación y enlace al ejercicio sin escrituras')
}finally{rmSync(dir,{recursive:true,force:true})}
