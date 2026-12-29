// AIRE-044 · Lectura individual en Evolución (1B). Datos ficticios.
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {createRequire} from 'node:module'
import {mkdtempSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {cases,longCases,progressDiary,planned,now} from './aire-037-fixture.mjs'
import {exerciseFacts} from '../app/trainer.mjs'
import {attemptsOf,exerciseProgress} from '../app/progress.mjs'
import {progressReading,hasReading} from '../app/progress-text.mjs'
import {historyKey,resultRows} from '../app/evolution.mjs'
import {exerciseId} from '../app/identity.mjs'
const read=c=>{const d=progressDiary([c]),facts=exerciseFacts(d,planned(c),now),attempts=attemptsOf(facts),before=JSON.stringify([d,facts]),r=progressReading(exerciseProgress(facts),attempts);assert.equal(JSON.stringify([d,facts]),before,c.id+': solo lee');return {d,facts,attempts,r}}
const one=id=>read([...cases,...longCases].find(c=>c.id===id)),state=(id,i=0)=>one(id).r.conditions[i].state,line=(id,key,i=0)=>one(id).r.conditions[i].lines.find(x=>x.key===key)
const ref=x=>x.sessionId+'|'+x.index
for(const c of [...cases,...longCases]){
 const {facts,r}=read(c),known=new Set(facts.observations.map(o=>ref(o.ref))),lines=[...r.conditions.flatMap(x=>[...x.lines,x.exposure]),...r.loose],words=JSON.stringify(r,(k,v)=>k==='refs'?undefined:v)
 assert(lines.every(x=>x.refs.length&&x.refs.every(y=>known.has(ref(y)))),c.id+': cada línea abre registros que existen')
 assert.deepEqual(new Set(r.conditions.flatMap(x=>x.exposure.refs.map(ref))),known,c.id+': ningún registro queda fuera')
 assert.equal(new Set(r.conditions.map(x=>x.title)).size,r.conditions.length,c.id+': cada condición se distingue por su título')
 assert.doesNotMatch(words,/undefined|NaN|null|\[object/,c.id);assert.doesNotMatch(words,/domin|perdid|mejor|empeor|consolidad[oa]\b|satisfactorio|deberías|puntuación|%/i,c.id+': ni veredictos ni notas')
}
// Cada estado con sus palabras. Explorar no consolida y no volver no es perder.
assert.equal(state('exploracion-lograda'),'Pendiente de comprobar otro día');assert(!line('exploracion-lograda','consolidate',1)&&line('exploracion-lograda','explore',1).value==='1/2 limpios')
assert.deepEqual(one('exploracion-lograda').r.conditions.map(x=>x.brief),['Consolidación 3/3','Exploración 1/2'])
assert.equal(state('comprobado-tras-explorar'),'Comprobado 3 días después: 3/3 limpios, conseguido')
assert.equal(state('fatiga'),'Comprobado 3 días después: 1/3 limpios, no conseguido')
assert.equal(state('respuesta-al-volver'),'Comprobado 3 días después: «Sigue costando»')
assert.equal(state('retorno-explorando'),'Pendiente de comprobar: después solo se ha explorado')
assert.equal(state('exploracion-fallida'),'Aún sin resultado favorable que comprobar')
assert.match(state('intervencion-misma-sesion'),/no consta el orden/)
// Cero no es ausencia; lo contradictorio no se suma.
assert.deepEqual([line('cero-y-ausente','consolidate').value,line('cero-y-ausente','uncounted').value],['0/3 limpios','1'])
const odd=one('recuento-contradictorio').r;assert.deepEqual([odd.loose.map(x=>x.key),odd.conditions[0].lines.map(x=>x.key)],[['conflicts'],['uncounted']])
// Dos esfuerzos solo se dan sin aviso si consta la misma carga; el contexto que cambia se nombra.
const warns=id=>/el esfuerzo no se puede comparar/.test(line(id,'consolidate').detail)
assert.deepEqual(['misma-pausa-medida','otra-pausa-medida','pausa-sin-medir','menos-esfuerzo-mas-pausa','regularidad'].map(warns),[false,true,true,true,false])
assert.equal(one('menos-esfuerzo-mas-pausa').r.conditions[0].changes,'descanso');assert.equal(one('otras-repeticiones').r.conditions[0].changes,'repeticiones')
// Lo común se dice una vez y lo que falta se nombra.
assert.deepEqual([one('mas-rapido-menos-registro').r.common,one('mas-rapido-menos-registro').r.conditions.map(x=>x.title)],['Corcheas · Ligado',['104 BPM · Do4–Mi5','96 BPM · Do4–Sol5']])
assert.equal(one('dato-en-un-solo-lado').r.conditions[1].title,'sin indicar dinámica');assert.match(one('largas-dos-dias').r.conditions[0].title,/^Do4 · Mi4 · Sol4 · Duración 8 s · Descanso 8 s · mf$/)
// Solo se muestra si hay recuento, resultado o intención.
assert.deepEqual(['solo-valoracion','solo-descanso','largas-dos-dias','registro-antiguo','recuento-contradictorio'].map(id=>hasReading(one(id).attempts)),[false,false,false,true,true])
console.log('OK Cada caso se lee con sus palabras, cita sus registros y no juzga.')

// Cada título distingue su condición. La forma breve de la dinámica («p→f→p») se amplía si oculta lo que cambia, y solo entonces.
const swell=(...tops)=>{const route=at=>['Do4','Mi4'].map((note,i)=>({id:'n'+i,note,on:10,off:10,dynamic:'p – f – p',profile:[{at:0,level:'p'},{at,level:'f'},{at:100,level:'p'}]}))
 return read({id:'regulador',title:'Regulador ficticio',b:{c:1,kind:'long',bpm:'',noteRoute:route(tops[0])},days:tops.map((at,i)=>['2026-12-0'+(i*3+1),{done:true,noteRoute:route(at),sets:[{purpose:'consolidate',ok:'3',attempt:'3'}]}])}).r.conditions.map(x=>x.title)}
assert.deepEqual(swell(30,70),['p 0%→f 70%→p 100%','p 0%→f 30%→p 100%']);assert.match(swell(30,30)[0],/p→f→p$/)
for(const c of [...cases,...longCases]){const titles=read(c).r.conditions.map(x=>x.title);assert.equal(new Set(titles).size,titles.length,c.id+': títulos repetidos')}

const dir=mkdtempSync(join(process.cwd(),'node_modules/.aire-044-'))
try{
 const outfile=join(dir,'vista.cjs')
 await build({stdin:{contents:"export {createElement as h} from 'react';export {renderToStaticMarkup as render} from 'react-dom/server';export {LearningHistory,IndividualReading} from './app/LearningHistory'",resolveDir:process.cwd(),loader:'tsx'},bundle:true,jsx:'automatic',platform:'node',format:'cjs',outfile,external:['react','react-dom'],define:{'process.env.NODE_ENV':'"production"'}})
 const {h,render,LearningHistory,IndividualReading}=createRequire(import.meta.url)(outfile),none=()=>{},title='Por intención y condición'
 const block=id=>{const c=[...cases,...longCases].find(c=>c.id===id),d=progressDiary([c]),rows=resultRows(d,d.sessions);return {d,rows,b:planned(c),html:render(h(LearningHistory,{d,rows,now,id:exerciseId(rows[0].b),drill:none}))}}
 const shown=block('exploracion-lograda');assert(shown.html.startsWith('<details><summary>'+title+'</summary></details>'),'cerrado y sin calcular hasta abrirlo')
 assert(!block('solo-valoracion').html.includes(title),'sin nada que leer no aparece')
 // Con el periodo de Evolución más corto, la lectura sigue siendo la de todo el historial.
 const c=cases.find(c=>c.id==='comprobado-tras-explorar'),d=progressDiary([c]),last=resultRows(d,d.sessions).slice(-1),whole=render(h(IndividualReading,{d,b:last[0].b,now,drill:none}))
 assert.match(whole,/Usa todo el historial/);assert.match(whole,/Consolidación.*1 dic: 3\/3/);assert.match(whole,/Comprobado 3 días después/)
 // Corregir el registro cambia la lectura: no se guarda ninguna conclusión.
 last[0].r.sets.find(x=>x.purpose==='check').ok='1';last[0].r.sets.find(x=>x.purpose==='check').outcome='no'
 assert.match(render(h(IndividualReading,{d,b:last[0].b,now,drill:none})),/Comprobado 3 días después: 1\/3 limpios, no conseguido/)
 // Cada línea abre sus registros de origen, y solo esos.
 const opened=[],press=el=>{if(Array.isArray(el))el.forEach(press);else if(el?.props){if(el.type==='button')el.props.onClick();press(el.props.children)}}
 press(IndividualReading({d:shown.d,b:shown.b,now,drill:x=>opened.push(x)}))
 assert(opened.length>4&&opened.every(x=>x.rows.length&&x.rows.every(y=>y.session.results[y.j]===y.r&&y.id===historyKey(shown.d,y.session))))
 console.log('OK Plegado, con todo el historial, enlazado a sus registros y al día tras corregir.')
}finally{rmSync(dir,{recursive:true,force:true})}
