// AIRE-039 · Qué se comprueba en cada PR y cómo se explica un fallo.
import assert from 'node:assert/strict'
import {readFileSync as read,writeFileSync as write,mkdtempSync,mkdirSync,rmSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createServer} from 'node:http'
import {createRequire} from 'node:module'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {scope,changedFiles} from './ci/alcance.mjs'
import {diagnose} from './ci/diagnostico.mjs'
import {summary,screens} from './ci/resumen.mjs'
const of=(...x)=>{const s=scope(x);return [s.name,s.screens,s.chosen.map(y=>y.slice(14,-4))]}
// Alcance: solo se omite lo que no puede verse afectado.
// El nombre va por partes para que esta prueba no cuente como lectora.
const paper='ficticio'+'.md';assert.deepEqual(of('docs/'+paper,paper,'.github/ISSUE_TEMPLATE/'+paper),['documentación',false,[]])
// Un documento que lee una prueba la activa; un texto de la carpeta pública es parte de la aplicación, también si desaparece.
{const [name,view,xs]=of('docs/ficticio-leido.md');assert.deepEqual([name,view,xs],['funcional',false,['aire-039']])}
assert.equal(of('public/version.txt')[1],true);assert.equal(of('public/borrado.txt')[0],'completo');assert.equal(of('vendor/x.md')[0],'completo')
{const [name,view,xs]=of('scripts/check-aire-036.mjs','docs/'+paper);assert.deepEqual([name,view],['funcional',false],'una prueba no cambia ninguna pantalla');assert(xs.includes('aire-036')&&!xs.includes('b5'))}
{const [,view,xs]=of('app/trainer.mjs');assert(view);for(const x of ['aire-006','aire-035','aire-036'])assert(xs.includes(x),x)}
// Datos, acceso y archivos que nadie sabe a qué afectan: siempre todo, aunque ninguna prueba los nombre.
for(const x of ['drizzle/0000_keen_george_stacy.sql','db/schema.ts','worker/index.ts','app/api/log/route.ts','app/mcp/route.ts','app/entities/codec.mjs','app/persistence.mjs','app/identity.mjs','app/model.js','app/chatgpt-auth.ts','postcss.config.mjs','cloudflare-env.d.ts','.gitignore','scripts/build-'+'verified.sh'])for(const s of [scope([x]),scope(['app/Library.tsx',x])]){assert.equal(s.name,'completo',x);assert(s.why.includes(x),x);assert.equal(s.lint,null)}
{const [name,view,xs]=of('app/Library.tsx');assert.deepEqual([name,view],['funcional',true]);assert(xs.length<100,'un cambio funcional no lo comprueba todo')}
for(const x of ['app/globals.css','public/aire.svg','scripts/preview-fixture.mjs','scripts/entorno/recorrido.cjs'])assert.equal(of(x)[1],true,x)
for(const x of ['package-lock.json','eslint.config.mjs','.github/workflows/comprobar.yml','scripts/ci/alcance.mjs','app/borrado.mjs'])assert.equal(of(x)[0],'completo',x)
assert(of('app/engine.mjs')[2].length>100);assert.equal(scope(null).name,'completo')
// Renombrar: la orden de git que usa la automatización da los dos nombres, y el antiguo obliga a comprobarlo todo.
const box=mkdtempSync(join(tmpdir(),'aire-039-')),git=(...x)=>execFileSync('git',['-c','user.name=x','-c','user.email=x@example.com','-c','commit.gpgsign=false',...x],{cwd:box,stdio:'pipe'})
try{
 git('init','-q');mkdirSync(join(box,'app'));write(join(box,'app/anterior-ficticio.json'),'{"dato":1}\n');git('add','.');git('commit','-qm','a');git('mv','app/anterior-ficticio.json','app/válido.json');git('commit','-qm','b')
 const seen=changedFiles('HEAD~1',box);assert.deepEqual(seen.sort(),['app/anterior-ficticio.json','app/válido.json']);assert.equal(scope(seen).name,'completo')
}finally{rmSync(box,{recursive:true,force:true})}
// Diagnóstico: un aserto manda sobre un aviso de red, y un fallo de Aire nunca pasa por infraestructura.
const kind=x=>diagnose(x).kind
for(const x of ['FALLO x · browserType.launch: Executable missing','FALLO x · Error: browserType.launch: Failed','FALLO x · Error: Puerto ocupado: el servidor no pudo empezar'])assert.equal(kind(x),'infraestructura',x)
for(const x of ['FALLO ensayo · fetch failed\nError: fallo sintético de la aplicación al guardar','FALLO x · Error: No ocurrió: guardar · fetch failed','FALLO x · Error: El servidor no contestó en 60 s · ECONNREFUSED','FALLO x · Error: page.click: Target page, context or browser has been closed'])assert.equal(kind(x),'dudoso',x)
for(const x of ['FALLO x · Error: El servidor respondió HTTP 500 al arrancar','FALLO x · Error: El servidor se cerró al arrancar, con código 1','FALLO x · AssertionError [ERR_ASSERTION]: fetch failed','FALLO x · AssertionError [ERR_ASSERTION]: browserType.launch: a','FALLO x · Error: la nota dice browserType.launch: a'])assert.equal(kind(x),'funcional',x)
// El arranque dice qué ocurrió de verdad: un servidor ficticio que falla, se cierra, no está o tiene el puerto ocupado.
const {serverReady,failure}=createRequire(import.meta.url)('./entorno/arranque.cjs'),alive={exitCode:null,signalCode:null},why=async(...x)=>kind(failure('x',await serverReady(...x).then(()=>assert.fail('debía fallar'),e=>e)))
{const s=createServer((q,r)=>{r.statusCode=500;r.end()});await new Promise(r=>s.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+s.address().port
 assert.equal(await why(alive,url,{ms:300}),'funcional');assert.equal((await serverReady(alive,url,{ok:()=>true})).status,500);await new Promise(r=>s.close(r));assert.equal(await why(alive,url,{ms:300}),'dudoso')
 assert.equal(await why({exitCode:1},url),'funcional');assert.equal(await why({exitCode:1},url,{log:()=>'Address already in use (127.0.0.1)'}),'infraestructura')}
try{assert.equal(1,2,'fetch failed')}catch(e){assert.equal(kind(failure('x',e)),'funcional','se conserva el tipo de error')}
assert.equal(kind('FALLO entorno · No ocurrió: la frase «Guardado» · false\nfetch failed'),'funcional')
assert.deepEqual([kind('aviso: fetch failed\nAssertionError [ERR_ASSERTION]: 3 !== 4\n    at file:///x/Aire/scripts/check-aire-036.mjs:34:9'),diagnose('AssertionError: a\n at file:///x/scripts/check-aire-036.mjs:34:9').at],['funcional','scripts/check-aire-036.mjs:34'])
assert.equal(kind('algo\nTiempo agotado: 90 s'),'ejecución')
// Informe: qué falla, dónde y cómo repetirlo.
const report={commit:'0123456789',scope:'funcional',why:'cambia app/x.mjs',available:3,ran:1,skipped:['check-b1','check-b2'],results:[{name:'check-aire-036',ok:false,seconds:1,command:'node scripts/check-aire-036.mjs',...diagnose('AssertionError: esperaba 3\n at file:///x/scripts/check-aire-036.mjs:34:9')}]}
const text=summary({report,changed:['app/x.mjs'],titles:[]})
for(const x of ['## Hay algo que corregir','esperaba 3','Lugar: scripts/check-aire-036.mjs:34','Repetir: node scripts/check-aire-036.mjs','Omitidas: 2'])assert(text.includes(x),x)
const infra={name:'webkit · x',ok:false,command:'c',...diagnose('FALLO x · browserType.launch: a')},doubt={...infra,...diagnose('FALLO x · fetch failed')}
assert.match(screens([infra]),/^No se pudo comprobar del todo/);assert.match(screens([doubt]),/^Hay algo que corregir[^]*sin causa confirmada/);assert.match(screens([infra,{...infra,kind:'funcional'}]),/^Hay algo que corregir/);assert.match(screens([{name:'x',ok:true}]),/^\n/)
// Un PR se compara con el main al que se une: la base guardada por GitHub queda antigua.
const flow=read('.github/workflows/comprobar.yml','utf8');assert(flow.includes('git rev-parse HEAD^1')&&!flow.includes('pull_request.base.sha'))
// El comentario del PR, con el mismo guion y sin GitHub: solo es verde si todo lo exigido terminó y dejó informe.
const script=flow.split('- name: Escribir o actualizar el comentario')[1].split('run: |\n')[1].replace(/^ {10}/gm,'').split('\nid=$(gh api')[0],desk=mkdtempSync(join(tmpdir(),'aire-039-'))
const comment=({head='Todo correcto',screens:view,...env})=>{
 rmSync(desk,{recursive:true,force:true});for(const x of ['informe','pantallas'])mkdirSync(join(desk,x),{recursive:true});if(head)write(join(desk,'informe/resumen.md'),'## '+head+'\n\nDetalle\n');if(view!=null)write(join(desk,'pantallas/resumen.md'),view)
 execFileSync('bash',['-e','-c',script],{cwd:desk,env:{PATH:process.env.PATH,LANG:'C.UTF-8',COMPROBAR:'success',PANTALLAS:'success',NECESARIOS:'si',MOTIVO:'x',EJECUCION:'x',...env}});return read(join(desk,'comentario.md'),'utf8').split('\n')[1]
}
try{
 const fine='\n**Recorridos en pantalla:** 10 de 10\n',off={PANTALLAS:'skipped',NECESARIOS:'no'}
 assert.equal(comment({screens:fine}),'## Todo correcto');assert.equal(comment(off),'## Todo correcto');assert.equal(comment({...off,head:'Solo cambia la documentación'}),'## Solo cambia la documentación')
 for(const x of [{COMPROBAR:'failure',PANTALLAS:'skipped'},{COMPROBAR:'failure',...off},{PANTALLAS:'skipped'},{PANTALLAS:'failure'},{PANTALLAS:'failure',screens:fine},{screens:null},{screens:''},{NECESARIOS:'',PANTALLAS:'skipped'},{...off,COMPROBAR:'failure',head:'Solo cambia la documentación'}])assert.match(comment(x),/^## No se pudo comprobar del todo/,JSON.stringify(x))
 assert.equal(comment({screens:'Hay algo que corregir\n**Recorridos**\n',PANTALLAS:'failure'}),'## Hay algo que corregir');assert.match(comment({COMPROBAR:'failure',head:'Hay algo que corregir',PANTALLAS:'skipped'}),/Hay algo que corregir/);assert.match(comment({head:'',COMPROBAR:'failure'}),/no llegó a terminar/)
}finally{rmSync(desk,{recursive:true,force:true})}
console.log('OK Alcance por dependencias, diagnóstico e informe de los PR.')
