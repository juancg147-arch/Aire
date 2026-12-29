// AIRE-056 · Comprobar una versión concreta: qué versión es y un informe que nunca aprueba lo que falta.
import assert from 'node:assert/strict'
import {commitOf,report,STEPS} from './entorno/comprobar-version.mjs'

assert.match(commitOf('HEAD'),/^[0-9a-f]{40}$/)
for(const x of ['','--exec=rm','HEAD; ls','$(ls)','a b',undefined])assert.throws(()=>commitOf(x),/no válida/,String(x))
assert.throws(()=>commitOf('no-existe-esta-version'),/No existe la versión/)

const version=(sha,text)=>({sha:sha.repeat(40),text,lock:'0123456789ab'}),base={next:version('b','Versión 2'),before:version('a','Versión 1'),migrations:[]}
const all=STEPS.map(name=>({name,ok:true,detail:'bien'})),make=(steps,more)=>report({...base,steps,...more})
const good=make(all);assert.match(good,/^# Apta en local/);assert(good.includes('b'.repeat(40))&&good.includes('a'.repeat(40)));assert.match(good,/No prueba iPhone ni iPad reales, Cloudflare/);assert.match(good,/No autoriza/)
for(const name of STEPS){
 assert.match(make(all.filter(x=>x.name!==name)),/^# Incompleta/,name)
 assert.match(make(all.map(x=>x.name===name?{name}:x)),/^# Incompleta/,name)
 assert.match(make(all.map(x=>x.name===name?{...x,ok:false,detail:'a|b\nc'}:x)),/^# No apta[^]*\*\*Falla\*\* \| a\\\|b c \|/,name)
}
assert.match(make([]),/^# Incompleta/)
assert.match(good,/No cambia la base de datos/);assert.match(make(all,{migrations:['0009_x.sql']}),/Cambia la base de datos:\*\* 0009_x\.sql[^]*autorización de Juan/)
console.log('OK AIRE-056: versión exacta e informe sin aprobar lo que falta')
