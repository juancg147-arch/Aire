// AIRE-039 · Qué se comprueba en cada PR y cómo se explica un fallo.
import assert from 'node:assert/strict'
import {readFileSync as read} from 'node:fs'
import {scope} from './ci/alcance.mjs'
import {diagnose} from './ci/diagnostico.mjs'
import {summary,screens} from './ci/resumen.mjs'
const of=(...x)=>{const s=scope(x);return [s.name,s.screens,s.chosen.map(y=>y.slice(14,-4))]}
// Alcance: solo se omite lo que no puede verse afectado.
assert.deepEqual(of('docs/CRITERIOS.md','README.md'),['documentación',false,[]])
{const [name,view,xs]=of('scripts/check-aire-036.mjs','docs/CRITERIOS.md');assert.deepEqual([name,view],['relacionado',false],'una prueba no cambia ninguna pantalla');assert(xs.includes('aire-036')&&!xs.includes('b5'))}
{const [,view,xs]=of('app/trainer.mjs');assert(view);for(const x of ['aire-006','aire-035','aire-036'])assert(xs.includes(x),x)}
{const [,view,xs]=of('drizzle/0000_keen_george_stacy.sql');assert(view);for(const x of ['aire-020','aire-025','aire-031'])assert(xs.includes(x),x+' lee las migraciones con rutas construidas al vuelo')}
for(const x of ['worker/index.ts','app/globals.css','public/aire.svg','scripts/preview-fixture.mjs','scripts/entorno/recorrido.cjs'])assert.equal(of(x)[1],true,x)
for(const x of ['package-lock.json','eslint.config.mjs','.github/workflows/comprobar.yml','scripts/ci/alcance.mjs','app/borrado.mjs'])assert.equal(of(x)[0],'completo',x)
assert(of('app/engine.mjs')[2].length>100);assert.equal(scope(null).name,'completo')
// Diagnóstico: un aserto manda sobre un aviso de red, y un fallo de Aire nunca pasa por infraestructura.
const kind=x=>diagnose(x).kind
assert.equal(kind('FALLO diario ampliado · No ocurrió: arranque · fetch failed'),'infraestructura')
assert.equal(kind('FALLO entorno · No ocurrió: la frase «Guardado» · false\nfetch failed'),'funcional')
assert.deepEqual([kind('aviso: fetch failed\nAssertionError [ERR_ASSERTION]: 3 !== 4\n    at file:///x/Aire/scripts/check-aire-036.mjs:34:9'),diagnose('AssertionError: a\n at file:///x/scripts/check-aire-036.mjs:34:9').at],['funcional','scripts/check-aire-036.mjs:34'])
assert.equal(kind('algo\nTiempo agotado: 90 s'),'ejecución')
// Informe: qué falla, dónde y cómo repetirlo.
const report={commit:'0123456789',scope:'relacionado',why:'cambia app/x.mjs',available:3,ran:1,skipped:['check-b1','check-b2'],results:[{name:'check-aire-036',ok:false,seconds:1,command:'node scripts/check-aire-036.mjs',...diagnose('AssertionError: esperaba 3\n at file:///x/scripts/check-aire-036.mjs:34:9')}]}
const text=summary({report,changed:['app/x.mjs'],titles:[]})
for(const x of ['## Hay algo que corregir','esperaba 3','Lugar: scripts/check-aire-036.mjs:34','Repetir: node scripts/check-aire-036.mjs','Omitidas: 2'])assert(text.includes(x),x)
const infra={name:'webkit · x',ok:false,command:'c',...diagnose('FALLO x · fetch failed')}
assert.match(screens([infra]),/^No se pudo comprobar del todo/);assert.match(screens([infra,{...infra,kind:'funcional'}]),/^Hay algo que corregir/);assert.match(screens([{name:'x',ok:true}]),/^\n/)
// Un PR se compara con el main al que se une: la base guardada por GitHub queda antigua.
const flow=read('.github/workflows/comprobar.yml','utf8');assert(flow.includes('git rev-parse HEAD^1')&&!flow.includes('pull_request.base.sha'))
console.log('OK Alcance por dependencias, diagnóstico e informe de los PR.')
