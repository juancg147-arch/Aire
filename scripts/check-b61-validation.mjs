/*
 * Isolated interaction harness. Bundles the real App + API, captures React hook
 * state and invokes the actual rendered element callbacks. No DOM/browser or
 * real account; this tests UI logic, not Safari layout or service worker.
 */
import assert from 'node:assert/strict'
import {readFileSync,mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {DatabaseSync} from 'node:sqlite'
import {build} from 'esbuild'
import {teacher} from '../app/model.js'
import {migrate} from '../app/engine.mjs'
import {fixture} from './b4-fixture.mjs'
import {currentDiary,encodeJournal,readJournal,scanDrafts,draftKey,checkpointKey,loadCheckpoint,flushConnected,SyncError,writeLocalJournal,withDeadline,sendOperation} from '../app/persistence.mjs'
const clone=structuredClone,base=migrate(teacher()),uid='validation-synthetic'
const altered=v=>({...clone(base),preferences:v})
const db=new DatabaseSync(':memory:')
db.exec(readFileSync('drizzle/0000_keen_george_stacy.sql','utf8'));db.exec(readFileSync('drizzle/0001_b61_safety.sql','utf8'));db.exec(readFileSync('drizzle/0002_b63_revisions.sql','utf8'));db.exec(readFileSync('drizzle/0003_b63b2_entities.sql','utf8'))
globalThis.__b61vDB={prepare(sql){const stmt=db.prepare(sql);return{bind(...params){return{first:async()=>stmt.get(...params),run:async()=>({meta:{changes:Number(stmt.run(...params).changes)}})}}}}}
const p=mkdtempSync(join(tmpdir(),'aire-b61v-'))
const apiPath=join(p,'route.mjs'),appPath=join(p,'app.mjs')
await build({entryPoints:['app/api/log/route.ts'],platform:'node',bundle:true,format:'esm',outfile:apiPath,define:{'import.meta.env.DEV':'false'},plugins:[{name:'fixture-db',setup(ctx){ctx.onResolve({filter:/^cloudflare:workers$/},()=>({path:'db',namespace:'stub'}));ctx.onLoad({filter:/.*/,namespace:'stub'},()=>({contents:'export const env={DB:globalThis.__b61vDB}'}))}}]})
await build({entryPoints:['app/page.tsx'],platform:'node',format:'esm',bundle:true,outfile:appPath,jsx:'automatic',define:{'__AIRE_DEMO__':'false','process.env.NODE_ENV':'"production"'},plugins:[{name:'fixture-hooks',setup(ctx){ctx.onResolve({filter:/^react$/},x=>x.importer.endsWith('/app/page.tsx')?{path:'hooks',namespace:'synthetic'}:null);ctx.onLoad({filter:/.*/,namespace:'synthetic'},()=>({contents:['useState','useRef','useEffect'].map(k=>'export const '+k+'=(...args)=>globalThis.__b61vHooks.'+k+'(...args)').join('\n')}))}}]})
const api=await import(pathToFileURL(apiPath)),App=(await import(pathToFileURL(appPath))).default
class Storage{
 map=new Map();fail=false;get length(){return this.map.size}key(i){return [...this.map.keys()][i]}getItem(k){return this.map.get(k)??null}setItem(k,v){if(this.fail===true||typeof this.fail==='function'&&this.fail(k))throw Error('quota');this.map.set(k,v)}removeItem(k){this.map.delete(k)}
}
const delay=ms=>new Promise(r=>setTimeout(r,ms)),deferred=()=>{let resolve;const promise=new Promise(r=>resolve=r);return {promise,resolve}}
const seed=(u,log,rev=1)=>db.prepare('INSERT INTO diaries(uid,body,rev) VALUES(?,?,?)').run(u,JSON.stringify(log),rev)
const getDB=u=>{const x=db.prepare('SELECT body,rev FROM diaries WHERE uid=?').get(u);return x?{log:JSON.parse(x.body),rev:x.rev}:null}
let account=uid,storage,alerts,downloads,confirmation,postCount,holdGet,holdPost,lostPost
globalThis.location={protocol:'https:',reload(){}}
globalThis.window={scrollY:0,scrollTo(){},addEventListener(){},removeEventListener(){}}
globalThis.document={hidden:false,addEventListener(){},removeEventListener(){},createElement(){return {click(){downloads.push({name:this.download,url:this.href})}}}}
globalThis.alert=msg=>alerts.push(String(msg))
globalThis.confirm=()=>confirmation
globalThis.fetch=async(path,opts={})=>{
 if(path==='/version.txt')return new Response('8.3')
 assert(path.startsWith('/api/log'))
 const r=new Request('https://synthetic.invalid'+path,{...opts,headers:{...opts.headers,'oai-authenticated-user-id':account}})
 if(opts.method==='POST'){
  postCount++
  const response=await api.POST(r)
  if(holdPost){const gate=holdPost;holdPost=null;await gate.promise}
  if(lostPost){lostPost=false;throw Error('response lost')}
  return response
 }
 if(holdGet){const gate=holdGet;holdGet=null;await gate.promise}
 return api.GET(r)
}
const origTimeout=globalThis.setTimeout
globalThis.setTimeout=(fn,ms,...args)=>{const t=origTimeout(fn,ms,...args);if(ms>=30000)t.unref();return t}
function reset(mem=new Storage(),u=uid){storage=mem;globalThis.localStorage=storage;alerts=[];downloads=[];confirmation=true;postCount=0;account=u;holdGet=null;holdPost=null;lostPost=false}
function makeApp(props={}){
 const slots=[],effects=[];let index=0,tree
 const hooks={
  useState(init){const i=index++;if(!(i in slots))slots[i]=typeof init==='function'?init():init;return [slots[i],v=>{slots[i]=typeof v==='function'?v(slots[i]):v}]},
  useRef(init){const i=index++;if(!(i in slots))slots[i]={current:init};return slots[i]},
  useEffect(cb,deps){const i=index++;const prior=slots[i];if(!prior||!deps||deps.some((x,j)=>!Object.is(x,prior[j]))){slots[i]=deps||[];effects.push(cb)}}
 }
 function render(){index=0;globalThis.__b61vHooks=hooks;tree=App(props);while(effects.length)effects.shift()();return tree}
 function* walk(node){if(Array.isArray(node)){for(const n of node)yield* walk(n)}else if(node&&typeof node==='object'&&node.props){yield node;yield* walk(node.props.children)}}
 function txt(node){if(Array.isArray(node))return node.map(txt).join('');if(typeof node==='string'||typeof node==='number')return String(node);return node?.props?txt(node.props.children):''}
 function find(test){return [...walk(render())].find(test)}
 function button(text){const e=find(x=>x.type==='button'&&txt(x).trim()===text);assert(e,'Botón no encontrado: '+text+' | '+txt(tree).slice(0,350));return e}
 return {render,button,click(t){const e=button(t);assert(!e.props.disabled,'Botón desactivado: '+t);return e.props.onClick()},text(){return txt(render())},status(){const e=find(x=>x.type==='button'&&x.props.className==='status');return e?txt(e).trim():txt(tree)},settings(){return this.click('Ajustes')},edit(v){const e=find(x=>x.type==='textarea'&&typeof x.props.onChange==='function');assert(e);e.props.onChange({target:{value:v}})},value(){return find(x=>x.type==='textarea'&&typeof x.props.onChange==='function')?.props.value},file(file){const e=find(x=>x.type==='input'&&x.props.type==='file'&&x.props.accept==='.json,application/json');assert(e);assert(!e.props.disabled);e.props.onChange({target:{files:[file],value:'test'}})},fileDisabled(){return !!find(x=>x.type==='input'&&x.props.accept==='.json,application/json')?.props.disabled}}
}
async function until(fn,desc){for(let i=0;i<200;i++){if(fn())return;await delay(10)}throw Error('Tiempo agotado: '+desc)}
async function open(props={}){const a=makeApp(props);a.render();await until(()=>!a.status().includes('Cargando'),'inicio');return a}
const dirtyPrefix='aire-b6-draft:'
function branches(){return [...storage.map].filter(([k])=>k.startsWith(dirtyPrefix)).map(([k,v])=>({k,...JSON.parse(v)}))}
let n=0
async function test(label,fn){await fn();console.log('OK B61V.'+String(++n).padStart(2,'0')+' '+label)}
await test('Fixture sintética de B4 conserva todos sus registros al cargar',()=>{assert(currentDiary(fixture()))})
await test('Pantalla de carga: diario local corrupto no se sustituye y puede descargarse en bruto',async()=>{
 reset();const raw='{"rev":2,"dirty":true,"log":null}';storage.setItem('aire-local-2',raw)
 const a=await open({local:true});assert.match(a.text(),/Memoria local inválida/);a.click('Descargar memoria sin modificar');assert.equal(await (await fetchBlob(downloads[0].url)).text(),raw);assert.equal(storage.getItem('aire-local-2'),raw);assert.equal(postCount,0)
})
async function fetchBlob(url){return new Response(await (await import('node:buffer')).resolveObjectURL(url).arrayBuffer())}
await test('Restauración local: inválida no cambia el diario; válida produce checkpoint exacto y persiste tras recargar',async()=>{
 reset();const a=await open({local:true});a.settings();a.edit('original local')
 const before=JSON.parse(storage.getItem('aire-local-2')).log
 a.file(new File(['null'],'bad.json'));await until(()=>alerts.length>0,'rechazo importación');assert.equal(a.value(),'original local')
 a.file(new File([JSON.stringify(altered('restaurado'))],'good.json'));await until(()=>a.text().includes('Aire')&&JSON.parse(storage.getItem('aire-local-2')).log.preferences==='restaurado','restauración')
 assert.deepEqual(loadCheckpoint(storage,checkpointKey(null,'aire-local-2')),before)
 const b=await open({local:true});b.settings();assert.equal(b.value(),'restaurado');assert.equal(postCount,0)
})
await test('Fallo de checkpoint bloquea restauración sin sustituir el original',async()=>{
 reset();const a=await open({local:true});a.settings();a.edit('local protegido');const before=storage.getItem('aire-local-2')
 storage.fail=k=>k.startsWith('aire-b6-checkpoint:');a.file(new File([JSON.stringify(altered('reemplazo'))],'good.json'));await until(()=>alerts.length>0,'cuota')
 assert.equal(storage.getItem('aire-local-2'),before);assert.equal(a.value(),'local protegido');assert.match(alerts.at(-1),/punto|copia recuperable/)
})
await test('Dos pestañas locales: la obsoleta no oculta el contenido ajeno y puede exportar sus cambios',async()=>{
 reset();const a=await open({local:true}),b=await open({local:true});a.settings();b.settings();a.edit('pestaña A');b.edit('pestaña B')
 assert.equal(JSON.parse(storage.getItem('aire-local-2')).log.preferences,'pestaña A');assert.match(b.status(),/Conflicto local.*exporta/)
 b.click('Descargar copia JSON');assert.equal((await (await fetchBlob(downloads.at(-1).url)).json()).preferences,'pestaña B')
})
await test('Borrador corrupto conectado queda visible, no inicia escritura ni se recupera',async()=>{
 const u=uid+'-corrupt';reset(new Storage(),u);seed(u,altered('remoto'))
 storage.setItem('aire-cache-v5-'+u,'{"rev":1,"dirty":true,"log":null}')
 const a=await open();a.settings();assert.match(a.text(),/Necesita revisión/);assert(a.fileDisabled());assert.equal(a.value(),'remoto');assert.equal(postCount,0)
 assert.throws(()=>a.button('Recuperar'));assert.equal(getDB(u).rev,1)
})
await test('Recuperación explícita desde misma revisión y descarga del checkpoint',async()=>{
 const u=uid+'-recover';reset(new Storage(),u);const before=altered('remoto');seed(u,before)
 const log=altered('borrador');const key=draftKey(u,'previous');storage.setItem(key,encodeJournal({uid:u,rev:1,restoreIntent:true},log,true))
 const a=await open();a.settings();confirmation=false;await a.click('Recuperar');assert.equal(postCount,0)
 confirmation=true;await a.click('Recuperar');await until(()=>getDB(u).rev===2,'confirmación recuperación')
 assert.deepEqual(getDB(u).log,log);assert.deepEqual(loadCheckpoint(storage,checkpointKey(u,'unused')),before)
 a.settings();assert.equal(a.value(),'borrador');a.click('Descargar punto recuperable local');assert.deepEqual(await (await fetchBlob(downloads.at(-1).url)).json(),before)
})
await test('AIRE-022: un único borrador de la misma revisión continúa solo, con punto recuperable; dos piden revisión',async()=>{
 const u=uid+'-auto';reset(new Storage(),u);const before=altered('remoto');seed(u,before);confirmation=false
 const log=altered('borrador'),key=draftKey(u,'previous');storage.setItem(key,encodeJournal({uid:u,rev:1},log,true))
 const a=await open();await until(()=>getDB(u).rev===2,'borrador enviado');assert.deepEqual(getDB(u).log,log);assert.deepEqual(loadCheckpoint(storage,checkpointKey(u,'unused')),before);assert.equal(storage.getItem(key),null);await until(()=>a.status()==='Al día','al día')
 const v=uid+'-auto2';reset(new Storage(),v);seed(v,before);for(const k of ['uno','dos'])storage.setItem(draftKey(v,k),encodeJournal({uid:v,rev:1},altered(k),true))
 const b=await open();assert.match(b.status(),/Borradores pendientes/);await delay(450);assert.equal(getDB(v).rev,1);assert.deepEqual(getDB(v).log,before)
})
await test('Si cambia el diario mientras se verifica la recuperación, se conserva la edición y no se sustituye',async()=>{
 const u=uid+'-race';reset(new Storage(),u);seed(u,altered('remoto'))
 const key=draftKey(u,'previous');storage.setItem(key,encodeJournal({uid:u,rev:1,restoreIntent:true},altered('borrador'),true))
 const a=await open();a.settings();const gate=deferred();holdGet=gate;const action=a.click('Recuperar')
 // Simulates a queued callback that crosses a pending async action.
 a.edit('edición posterior');gate.resolve();await action;assert.match(alerts.at(-1),/cambió/);assert.equal(a.value(),'edición posterior');assert.equal(getDB(u).rev,1)
 assert(branches().some(x=>x.log.preferences==='edición posterior'));await delay(450);assert.equal(postCount,0)
})
await test('Reintentar desde Ajustes después de perder el acuse no duplica el guardado',async()=>{
 const u=uid+'-retry';reset(new Storage(),u);seed(u,altered('remoto'))
 const a=await open();a.settings();lostPost=true;a.edit('guardado')
 await until(()=>a.status().includes('Pendiente'),'acuse perdido');assert.equal(getDB(u).rev,2);const pending=branches()[0];assert(pending.inflight)
 await a.click('Reintentar guardado');assert.equal(getDB(u).rev,2);assert.equal(a.status(),'Al día');assert.equal(branches().length,0)
})
await test('Conflicto simultáneo y cuota: la pantalla no afirma que exista copia local',async()=>{
 const u=uid+'-quota';reset(new Storage(),u);seed(u,altered('remoto'))
 const a=await open();a.settings();db.prepare('UPDATE diaries SET rev=2,body=? WHERE uid=?').run(JSON.stringify(altered('otro dispositivo')),u)
 storage.fail=true;a.edit('sin copia');await until(()=>a.status().includes('Conflicto'),'server CAS');assert.match(a.status(),/sin copia local.*exporta/)
 assert.equal(getDB(u).log.preferences,'otro dispositivo');assert.equal(a.value(),'sin copia')
})
await test('Envío manual local con dos ediciones posteriores: el acuse no pisa la más reciente',async()=>{
 const u=uid+'-localpush';reset(new Storage(),u);seed(u,altered('remoto'))
 const a=await open({local:true});a.settings();await a.click('Descargar mi cuenta');a.settings();a.edit('enviado')
 const gate=deferred();holdPost=gate;const action=a.click('Enviar cambios a Aire')
 await until(()=>getDB(u).rev===2,'escritura');a.edit('edición 1');a.edit('edición 2');gate.resolve();await action
 assert.equal(getDB(u).log.preferences,'enviado');const rec=JSON.parse(storage.getItem('aire-local-2'))
 assert.equal(rec.rev,2);assert.equal(rec.dirty,true);assert.equal(rec.log.preferences,'edición 2');assert.equal(a.value(),'edición 2')
 await a.click('Enviar cambios a Aire');assert.equal(getDB(u).rev,3);assert.equal(getDB(u).log.preferences,'edición 2')
})
await test('Una respuesta tardía de descarga de cuenta no reemplaza cambios locales nuevos',async()=>{
 const u=uid+'-localpull';reset(new Storage(),u);seed(u,altered('remoto'))
 const a=await open({local:true});a.settings();a.edit('local')
 const gate=deferred();holdGet=gate;const action=a.click('Descargar mi cuenta');a.edit('nuevo local');gate.resolve();await action
 assert.match(alerts.at(-1),/cambió/);assert.equal(a.value(),'nuevo local');assert.equal(JSON.parse(storage.getItem('aire-local-2')).log.preferences,'nuevo local');assert.equal(getDB(u).rev,1)
})
await test('Caché con contenido igual al remoto pero otro envío en vuelo no se oculta',()=>{
 const mem=new Storage(),u=uid+'-edge',log=altered('remoto'),key=draftKey(u,'edge')
 mem.setItem(key,encodeJournal({uid:u,rev:1,inflight:{uid:u,rev:1,operationId:'synthetic-operation-edge',log:altered('otro envío')}},log,true))
 assert.equal(scanDrafts(mem,u,{log}).found.length,1)
})
await test('Diario remoto inválido no se sobreescribe desde una escritura con su revisión exacta',async()=>{
 const u=uid+'-bad-server';seed(u,{version:9,broken:true},3)
 const r=await api.POST(new Request('https://synthetic.invalid/api/log',{method:'POST',headers:{'oai-authenticated-user-id':u,'x-aire':'1'},body:JSON.stringify({expectedUid:u,rev:3,operationId:'synthetic-operation-invalid',log:base})}))
 assert.equal(r.status,422);assert.deepEqual(getDB(u),{rev:3,log:{version:9,broken:true}})
})
await test('Límite de recibos: conserva 256 y snapshot inmediatamente anterior',()=>{
 const u=uid+'-retention';seed(u,base,1)
 const q=db.prepare('UPDATE diaries SET rev=rev+1,operation_id=?,operation_hash=? WHERE uid=?')
 db.exec('BEGIN');for(let i=1;i<=260;i++)q.run('synthetic-operation-'+i,'hash-'+i,u);db.exec('COMMIT')
 const r=db.prepare('SELECT COUNT(*) AS n,MIN(rev) AS first,MAX(rev) AS last FROM diary_operations WHERE uid=?').get(u)
 assert.equal(r.n,256);assert.equal(r.last,261);assert.equal(r.first,6);assert.equal(db.prepare('SELECT rev FROM diary_recovery WHERE uid=?').get(u).rev,260)
})
await test('Petición sin respuesta libera la espera; el identificador de operación permanece pendiente',async()=>{
 const log=altered('timeout'),statuses=[],s={uid,rev:1,pending:log,storage:draftKey(uid,'timeout'),busy:false,conflict:false,inflight:null}
 let signal
 await flushConnected(s,{persist:()=>true,status:v=>statuses.push(v),send:o=>sendOperation(async(_,opts)=>{signal=opts.signal;return new Promise(()=>{})},o,20)})
 assert(signal.aborted);assert(!s.busy);assert(s.inflight);assert.deepEqual(s.pending,log);assert.match(statuses.at(-1),/Pendiente/)
 await assert.rejects(()=>withDeadline(async()=>new Promise(()=>{}),10),/tiempo/)
})
console.log('RESUMEN: '+n+' validaciones de B6.1 superadas, interfaz simulada mediante callbacks reales; ninguna cuenta o navegador real.')
db.close();rmSync(p,{recursive:true,force:true})
