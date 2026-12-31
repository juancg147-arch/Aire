// AIRE-042 · Textos de Evolución y contraste de la paleta. Datos ficticios.
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {createRequire} from 'node:module'
import {readFileSync,mkdtempSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {acceptanceFixture,ACCEPTANCE_DAY} from './acceptance-fixture.mjs'
import {projection,filterDefaults} from '../app/evolution.mjs'
const dir=mkdtempSync(join(process.cwd(),'node_modules/.aire-042-'))
try{
 const outfile=join(dir,'vista.cjs')
 await build({stdin:{contents:"export {createElement as h} from 'react';export {renderToStaticMarkup as render} from 'react-dom/server';export {EvolutionSummary,GoalHistory,timeValue,timeDetail} from './app/Evolution';export {Agenda} from './app/practice'",resolveDir:process.cwd(),loader:'tsx'},bundle:true,jsx:'automatic',platform:'node',format:'cjs',outfile,external:['react','react-dom'],define:{'process.env.NODE_ENV':'"production"'}})
 const {h,render,EvolutionSummary,GoalHistory,Agenda,timeValue,timeDetail}=createRequire(import.meta.url)(outfile),none=()=>{}
 const text=x=>render(x).replace(/<option.*?<\/option>/g,'').replace(/<[^>]+>/g,'|').replace(/\|+/g,'|')
 const d=acceptanceFixture(ACCEPTANCE_DAY),raw=JSON.stringify(d),f=filterDefaults(),p=projection(d,f,ACCEPTANCE_DAY)
 const summary=text(h(EvolutionSummary,{d,p,f,set:none,history:none,openPlan:none,copy:none,download:none,update:none}))
 // Una fila sin tiempo tocado nunca presume de registros con tiempo.
 assert.match(summary,/\|—\|Solo práctica sin instrumento\|/);assert.doesNotMatch(summary,/\|—\|\d+ de \d+ registros? con tiempo/);assert.match(summary,/\|\d+ de \d+ registros? con tiempo\|/)
 const goals=text(h(GoalHistory,{d,p,f,set:none,drill:none}))
 assert.match(goals,/Sin tiempo con instrumento/);assert.match(goals,/se cuenta aparte/)
 // Un hueco de verdad sigue siendo un hueco.
 const bare=text(h(GoalHistory,{d,p:{...p,rows:[]},f,set:none,drill:none}));assert.match(bare,/Sin tiempo registrado/);assert.doesNotMatch(bare,/se cuenta aparte/)
 const agenda=ensayos=>text(h(Agenda,{d:{...d,ensayos},update:none,fields:none,initialDay:'2026-12-25',setDay:none}))
 const empty=agenda([]);assert.match(empty,/Añadir · \|?viernes, 25 de diciembre/);assert.doesNotMatch(empty,/Próximas citas|Realizadas|2026-12-25|Martes de clase/);assert.match(empty,/Sin clases, ensayos ni actuaciones este día/)
 const one=agenda([{id:'x',type:'Clase',date:'2026-12-25',future:false}]);assert.match(one,/Realizadas/);assert.doesNotMatch(one,/Próximas citas|Sin clases/)
 // Cero anotado, tiempo y dato ausente, en cada modalidad.
 for(const [measure,practice,other] of [['off','sing','play'],['play',undefined,'off']]){
  const day={...d,sessions:[{sessionId:'s',done:true,date:ACCEPTANCE_DAY,items:['Cero','Positivo','Sin dato'].map((name,i)=>({c:4,method:'Ficticio',name,min:5,exerciseId:'x'+i,...(practice?{practice}:{})})),results:[{done:true,play:'0'},{done:true,play:'30'},{done:true}]}]}
  const rows=projection(day,f,ACCEPTANCE_DAY).distribution.exercise,seen=Object.fromEntries(rows.map(x=>[x.label.match(/Cero|Positivo|Sin dato/)[0],[timeValue(x,measure),timeDetail(x.rows,measure)]]))
  assert.deepEqual(seen,{Cero:[0,'1 de 1 registro con tiempo'],Positivo:[30,'1 de 1 registro con tiempo'],'Sin dato':[null,'0 de 1 registro con tiempo']},measure)
  assert(rows.every(x=>timeValue(x,other)===null),'una modalidad no respalda la otra')
 }
 assert.equal(JSON.stringify(d),raw,'solo lee')
 console.log('OK Evolución distingue la práctica sin instrumento de un hueco y el calendario no deja títulos vacíos.')
}finally{rmSync(dir,{recursive:true,force:true})}

const css=readFileSync('app/globals.css','utf8'),root=css.match(/:root\{--ink:[^}]+/g).at(-1),token=k=>root.match(new RegExp('--'+k+':(#[0-9a-f]{6})'))[1]
const light=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0)
const contrast=(a,b)=>{const [x,y]=[light(a),light(b)].sort((m,n)=>n-m);return (x+.05)/(y+.05)}
for(const [a,b] of [['green','sage'],['green','paper'],['muted','paper'],['muted','fog'],['muted','sage'],['ink','paper'],['amber','paper'],['ink','field'],['field-text','field'],['ink','key'],['field-text','sage'],['paper','ink'],['ink','track']])assert(contrast(token(a),token(b))>=4.5,a+' sobre '+b+' '+contrast(token(a),token(b)).toFixed(2))
assert(contrast(token('green'),'#ffffff')>=4.5)
console.log('OK El verde y los textos secundarios se leen sobre los fondos de Aire (4,5 o más).')
// Foco: textos cómodos durante horas, en marcha y en descanso (#202, propuesta B). El descanso solo cambia el campo y el trazo.
const base=css.match(/\n\.lean43\{([^}]+)\}/)[1],rest=css.match(/\n\.lean43\.calm200\{([^}]+)\}/)[1]
for(const [name,own] of [['en marcha',''],['en descanso',rest]]){
 const foco=k=>[own,base,root].map(x=>x.match(new RegExp('--'+k+':(#[0-9a-f]{6})'))?.[1]).find(Boolean)
 for(const [a,b] of [['ink','focus'],['field-text','focus'],['ink','key'],['field-text','key'],['paper','ink']])assert(contrast(foco(a),foco(b))>=4.5,'Foco '+name+': '+a+' sobre '+b+' '+contrast(foco(a),foco(b)).toFixed(2))
 // El trazo lleno se distingue del que falta también sin color.
 assert(contrast(foco('ink'),foco('track'))>=3,'Foco '+name+': trazo '+contrast(foco('ink'),foco('track')).toFixed(2))
}
console.log('OK Foco se lee en marcha y en descanso con sus tonos apagados.')
