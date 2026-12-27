/*
 * Isolated interaction harness. Bundles the real App + API, captures React hook
 * state and invokes the actual rendered element callbacks. No DOM/browser or
 * real account; this tests UI logic, not Safari layout or service worker.
 */
import assert from 'node:assert/strict'
import {readFileSync,mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import vm from 'node:vm'
import {deviceStore,deviceRecord,prepareShell} from '../app/replica.mjs'
import {readRemote} from '../app/persistence.mjs'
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
globalThis.__b62vDB={prepare(sql){const stmt=db.prepare(sql);return{bind(...params){return{first:async()=>stmt.get(...params),run:async()=>({meta:{changes:Number(stmt.run(...params).changes)}})}}}}}
const p=mkdtempSync(join(tmpdir(),'aire-b62v-'))
const apiPath=join(p,'route.mjs'),appPath=join(p,'app.mjs')
await build({entryPoints:['app/api/log/route.ts'],platform:'node',bundle:true,format:'esm',outfile:apiPath,define:{'import.meta.env.DEV':'false'},plugins:[{name:'fixture-db',setup(ctx){ctx.onResolve({filter:/^cloudflare:workers$/},()=>({path:'db',namespace:'stub'}));ctx.onLoad({filter:/.*/,namespace:'stub'},()=>({contents:'export const env={DB:globalThis.__b62vDB}'}))}}]})
await build({entryPoints:['app/page.tsx'],platform:'node',format:'esm',bundle:true,outfile:appPath,jsx:'automatic',define:{'__AIRE_DEMO__':'false','process.env.NODE_ENV':'"production"'},plugins:[{name:'fixture-device',setup(ctx){ctx.onResolve({filter:/^\.\/replica\.mjs$/},x=>x.importer.endsWith('/app/page.tsx')?{path:'device',namespace:'replica-stub'}:null);ctx.onLoad({filter:/.*/,namespace:'replica-stub'},()=>({resolveDir:process.cwd(),contents:"export {deviceStore,deviceRecord} from './app/replica.mjs'; export const openDevice=async()=>globalThis.__b62Txn; export const prepareShell=()=>globalThis.__b62Shell()"}))}},{name:'fixture-hooks',setup(ctx){ctx.onResolve({filter:/^react$/},x=>x.importer.endsWith('/app/page.tsx')?{path:'hooks',namespace:'synthetic'}:null);ctx.onLoad({filter:/.*/,namespace:'synthetic'},()=>({contents:['useState','useRef','useEffect'].map(k=>'export const '+k+'=(...args)=>globalThis.__b62vHooks.'+k+'(...args)').join('\n')}))}}]})
const api=await import(pathToFileURL(apiPath)),App=(await import(pathToFileURL(appPath))).default
class Storage{
 map=new Map();fail=false;get length(){return this.map.size}key(i){return [...this.map.keys()][i]}getItem(k){return this.map.get(k)??null}setItem(k,v){if(this.fail===true||typeof this.fail==='function'&&this.fail(k))throw Error('quota');this.map.set(k,v)}removeItem(k){this.map.delete(k)}
}
const delay=ms=>new Promise(r=>setTimeout(r,ms)),deferred=()=>{let resolve;const promise=new Promise(r=>resolve=r);return {promise,resolve}}
const seed=(u,log,rev=1)=>db.prepare('INSERT INTO diaries(uid,body,rev) VALUES(?,?,?)').run(u,JSON.stringify(log),rev)
const getDB=u=>{const x=db.prepare('SELECT body,rev FROM diaries WHERE uid=?').get(u);return x?{log:JSON.parse(x.body),rev:x.rev}:null}
let account=uid,storage,alerts,downloads,confirmation,postCount,holdGet,holdPost,lostPost,offline,gateShell,events,device,quota
globalThis.location={protocol:'https:',reload(){}}
globalThis.window={scrollY:0,scrollTo(){},addEventListener(k,fn){events[k]=fn},removeEventListener(){}}
Object.defineProperty(globalThis,'navigator',{value:{get onLine(){return !offline}},configurable:true})
function makeDevice(){let data={version:1,grant:null,accounts:[]},queue=Promise.resolve();globalThis.__b62Txn=fn=>{const task=queue.then(()=>{const next=clone(data),r=fn(next);if(r.write){if(quota)throw Error('quota');data=clone(next)}return clone(r.value)});queue=task.catch(()=>{});return task};return deviceStore(globalThis.__b62Txn)}
globalThis.__b62Shell=async()=>{if(gateShell)await gateShell.promise}
globalThis.document={hidden:false,addEventListener(){},removeEventListener(){},createElement(){return {click(){downloads.push({name:this.download,url:this.href})}}}}
globalThis.alert=msg=>alerts.push(String(msg))
globalThis.confirm=()=>confirmation
globalThis.fetch=async(path,opts={})=>{
 if(path==='/version.txt')return new Response('8.3')
 assert(path.startsWith('/api/log'))
 if(offline)throw new TypeError('red interrumpida')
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
function reset(mem=new Storage(),u=uid){storage=mem;globalThis.localStorage=storage;alerts=[];downloads=[];confirmation=true;postCount=0;account=u;holdGet=null;holdPost=null;lostPost=false;offline=false;gateShell=null;events={};quota=false;device=makeDevice()}
function makeApp(props={}){
 const slots=[],effects=[];let index=0,tree
 const hooks={
  useState(init){const i=index++;if(!(i in slots))slots[i]=typeof init==='function'?init():init;return [slots[i],v=>{slots[i]=typeof v==='function'?v(slots[i]):v}]},
  useRef(init){const i=index++;if(!(i in slots))slots[i]={current:init};return slots[i]},
  useEffect(cb,deps){const i=index++;const prior=slots[i];if(!prior||!deps||deps.some((x,j)=>!Object.is(x,prior[j]))){slots[i]=deps||[];effects.push(cb)}}
 }
 function render(){index=0;globalThis.__b62vHooks=hooks;tree=App(props);while(effects.length)effects.shift()();return tree}
 function* walk(node){if(Array.isArray(node)){for(const n of node)yield* walk(n)}else if(node&&typeof node==='object'&&node.props){yield node;yield* walk(node.props.children)}}
 function txt(node){if(Array.isArray(node))return node.map(txt).join('');if(typeof node==='string'||typeof node==='number')return String(node);return node?.props?txt(node.props.children):''}
 function find(test){return [...walk(render())].find(test)}
 function button(text){const e=find(x=>x.type==='button'&&txt(x).trim()===text);assert(e,'Botón no encontrado: '+text+' | '+txt(tree).slice(0,350));return e}
 return {render,button,find,choose(side){const radio=find(x=>x.type==='label'&&txt(x).startsWith(side));assert(radio);const input=[...walk(radio)].find(x=>x.type==='input'&&x.props.type==='radio');assert(input);input.props.onChange()},click(t){const e=button(t);assert(!e.props.disabled,'Botón desactivado: '+t);return e.props.onClick()},text(){return txt(render())},status(){const e=find(x=>x.type==='button'&&x.props.className==='status');return e?txt(e).trim():txt(tree)},settings(){return this.click('Ajustes')},edit(v){const e=find(x=>x.type==='textarea'&&typeof x.props.onChange==='function');assert(e);e.props.onChange({target:{value:v}})},value(){return find(x=>x.type==='textarea'&&typeof x.props.onChange==='function')?.props.value},file(file){const e=find(x=>x.type==='input'&&x.props.type==='file'&&x.props.accept==='.json,application/json');assert(e);assert(!e.props.disabled);e.props.onChange({target:{files:[file],value:'test'}})},fileDisabled(){return !!find(x=>x.type==='input'&&x.props.accept==='.json,application/json')?.props.disabled}}
}
async function until(fn,desc){for(let i=0;i<200;i++){if(fn())return;await delay(10)}throw Error('Tiempo agotado: '+desc)}
async function open(props={}){events={};const a=makeApp(props);a.render();await until(()=>!a.status().includes('Cargando'),'inicio');return a}
const dirtyPrefix='aire-b6-draft:'
function branches(){return [...storage.map].filter(([k])=>k.startsWith(dirtyPrefix)).map(([k,v])=>({k,...JSON.parse(v)}))}
let n=0
async function test(label,fn){await fn();console.log('OK B62V.'+String(++n).padStart(2,'0')+' '+label)}
const goOffline=()=>{offline=true;events.offline?.()}
async function goOnline(){offline=false;await events.online?.()}
function remoteChange(u,log){db.prepare('UPDATE diaries SET rev=rev+1,body=? WHERE uid=?').run(JSON.stringify(log),u)}
async function activate(a){a.settings();await a.click('Activar en este dispositivo');assert(a.button('Desactivar acceso sin conexión'));assert((await device.snapshot()).grant)}
await test('Sin permiso no se abre el diario de una cuenta sin red',async()=>{
 reset();offline=true;const a=await open();assert.match(a.text(),/No se pudo confirmar/);assert.equal(postCount,0)
})
await test('Dos activaciones de la misma cuenta mantienen un único permiso válido',async()=>{
 const u=uid+'-grant';reset(new Storage(),u);seed(u,altered('común'))
 const a=await open();await activate(a);const old=(await device.snapshot()).grant
 const b=await open();b.settings();assert(b.button('Desactivar acceso sin conexión'))
 const renewed=await device.allow(u,{log:altered('común'),rev:1,baseVerified:true});assert.deepEqual(old,renewed)
})
await test('Dos primeras versiones independientes de una cuenta vacía requieren elegir el diario entero',async()=>{
 const u=uid+'-empty';reset(new Storage(),u);const a=await open();await activate(a)
 assert.equal((await device.snapshot()).head.baseVerified,false)
 goOffline();a.edit('local sin base');await until(()=>a.status().includes('guardado en dispositivo'),'copia local')
 assert.equal((await device.snapshot()).branches[0].baseVerified,false)
 seed(u,altered('cuenta independiente'))
 await goOnline();await until(()=>a.text().includes('Elige un diario completo'),'comparación total')
 assert(a.button('Aplicar selección').props.disabled);assert.equal(getDB(u).rev,1)
 a.choose('Este dispositivo');await a.click('Aplicar selección');await until(()=>getDB(u).rev===2,'confirmación elegida');assert.equal(getDB(u).log.preferences,'local sin base')
})
await test('Rama fundada en revisión común se recupera sin red y se combina con cambios remotos independientes',async()=>{
 const u=uid+'-recover';reset(new Storage(),u);const initial=fixture();seed(u,initial)
 const a=await open();await activate(a);goOffline();a.edit('borrador verificado')
 await until(()=>a.status().includes('guardado en dispositivo'),'durabilidad')
 const stored=await device.snapshot();assert.equal(stored.branches[0].baseVerified,true)
 const b=await open();b.settings();assert.equal(b.value(),'borrador verificado');assert.equal(postCount,0)
 const remote=clone(initial);remote.sessions[0].takeaway='resultado remoto';remoteChange(u,remote)
 await goOnline();await until(()=>getDB(u).rev===3,'combinación')
 assert.equal(getDB(u).log.preferences,'borrador verificado');assert.equal(getDB(u).log.sessions[0].takeaway,'resultado remoto')
 await until(()=>b.status()==='Al día','acuse guardado');assert.equal((await device.snapshot()).branches.length,0)
})
await test('La confirmación de una comparación caducada no sobrescribe otra revisión',async()=>{
 const u=uid+'-stale';reset(new Storage(),u);seed(u,altered('común'))
 const a=await open();await activate(a);goOffline();a.edit('local');await until(()=>a.status().includes('guardado en dispositivo'),'copia')
 remoteChange(u,altered('remoto'));await goOnline();await until(()=>a.text().includes('Revisar cambios'),'comparación')
 a.choose('Este dispositivo');remoteChange(u,altered('remoto más reciente'));await a.click('Aplicar selección')
 assert.match(a.status(),/vuelve a comparar/);assert.equal(getDB(u).log.preferences,'remoto más reciente')
 assert.equal((await device.snapshot()).branches[0].log.preferences,'local')
 await a.click('Comparar cambios');a.choose('Cuenta');await a.click('Aplicar selección')
 await until(()=>a.status()==='Al día','decisión cuenta');assert.equal(a.value(),'remoto más reciente');assert.equal(getDB(u).rev,3)
})
await test('Retirar el acceso sin red conserva el borrador y exige volver a verificar la cuenta',async()=>{
 const u=uid+'-revoke';reset(new Storage(),u);seed(u,altered('común'))
 const a=await open();await activate(a);goOffline();a.edit('pendiente de revocar')
 await a.click('Desactivar acceso sin conexión');assert.match(a.text(),/acceso a este diario está bloqueado/)
 assert.equal(await device.snapshot(),null);assert.equal((await device.snapshot(u)).branches[0].log.preferences,'pendiente de revocar')
 const b=await open();assert.match(b.text(),/No se pudo confirmar/)
 offline=false;const c=await open();c.settings();assert.match(c.text(),/Borradores por revisar/);assert.equal(getDB(u).rev,1)
 await c.click('Recuperar');await until(()=>getDB(u).rev===2,'recuperado con cuenta');assert.equal(getDB(u).log.preferences,'pendiente de revocar')
 await until(()=>c.status()==='Al día','acuse de recuperación');await delay(30)
 assert.equal((await device.snapshot(u)).branches.length,0)
 assert.equal(JSON.parse((await device.snapshot(u)).archived[0].raw).log.preferences,'pendiente de revocar')
 c.settings();c.edit('nueva anotación');await until(()=>getDB(u).rev===3,'nueva revisión')
 const d=await open();d.settings();assert.equal(d.value(),'nueva anotación');assert(!d.text().includes('Borradores por revisar'))
})
await test('Fallar las dos memorias impide desactivar el permiso con un borrador no recuperable',async()=>{
 const u=uid+'-quota';reset(new Storage(),u);seed(u,altered('común'))
 const a=await open();await activate(a);goOffline();quota=true;storage.fail=true;a.edit('no persistido')
 await a.click('Desactivar acceso sin conexión');assert.match(alerts.at(-1),/guardar el borrador/);assert((await device.snapshot()).grant);assert.equal(a.value(),'no persistido')
})
await test('Cambiar la cuenta durante la instalación del arranque no concede permiso al diario anterior',async()=>{
 const u=uid+'-race';reset(new Storage(),u);seed(u,altered('privado A'));seed(u+'B',altered('privado B'))
 const a=await open();a.settings();const gate=deferred();gateShell=gate
 const task=a.click('Activar en este dispositivo');await delay(40);account=u+'B';gate.resolve();await task
 assert.match(a.text(),/acceso a este diario está bloqueado/);assert.equal(await device.snapshot(),null);assert.equal(postCount,0)
})
await test('Un acuse recibido mientras existe otra edición avanza la base de IndexedDB sin retirar la rama',async()=>{
 const u=uid+'-ack';reset(new Storage(),u);seed(u,altered('común'));const a=await open();await activate(a)
 const first=deferred();holdPost=first;a.edit('primera');await until(()=>getDB(u).rev===2,'primera escritura')
 a.edit('segunda');const second=deferred();holdPost=second;first.resolve()
 await until(()=>getDB(u).rev===3,'segunda escritura')
 const stored=await device.snapshot();assert.equal(stored.head.rev,2);assert.equal(stored.head.log.preferences,'primera')
 assert.equal(stored.branches[0].baseVerified,true);assert.equal(stored.branches[0].log.preferences,'segunda')
 second.resolve();await until(()=>a.status()==='Al día','acuse segundo');await delay(20);assert.equal((await device.snapshot()).head.rev,3)
})
await test('Una rama sin acreditación antigua no puede promover la base ni archivar con permiso revocado',async()=>{
 const u=uid+'-legacy';reset(new Storage(),u)
 const g=await device.allow(u,{rev:0,log:base,baseVerified:false}),s={uid:u,storage:'vieja',rev:0,base}
 await device.commit(g,deviceRecord(s,altered('viejo'),true))
 const data=await device.snapshot();assert.equal(data.head.baseVerified,false);assert.equal(data.branches[0].baseVerified,false)
 await device.revoke(g);await assert.rejects(device.archive(u,'vieja',data.branches[0].token,g))
 assert.equal((await device.snapshot(u)).branches.length,1)
})
await test('La identidad cambiada mientras se comprueba la conexión impide enviar el borrador privado',async()=>{
 const u=uid+'-privacy';reset(new Storage(),u);seed(u,altered('A'));seed(u+'B',altered('B'))
 const a=await open();await activate(a);goOffline();a.edit('privado pendiente');await until(()=>a.status().includes('guardado en dispositivo'),'copia')
 offline=false;account=u+'B';await events.online();assert.match(a.text(),/acceso a este diario está bloqueado/)
 assert.equal(postCount,0);assert.equal(getDB(u+'B').log.preferences,'B');assert.equal((await device.snapshot(u)).branches[0].log.preferences,'privado pendiente')
})
await test('El service worker rechaza HTML obsoleto y solo usa el arranque neutral para navegación',async()=>{
 const code=readFileSync('public/aire-sw.js','utf8'),listeners={},cache=new Map();let response=new Response('<html data-aire-shell="b744">'),down=false,skipped=0
 const storage={async open(name){assert.equal(name,'aire-b745-shell-1');return {put:async(k,v)=>cache.set(k,v.clone()),match:async k=>cache.get(k)?.clone()}}}
 vm.runInNewContext(code,{URL,Response,location:{origin:'https://synthetic.invalid'},self:{addEventListener:(k,fn)=>listeners[k]=fn,skipWaiting:async()=>skipped++,clients:{claim:async()=>{}}},caches:storage,fetch:async()=>{if(down)throw new TypeError('sin red');return response.clone()}})
 function install(){let p;listeners.install({waitUntil:x=>p=x});return p}
 await assert.rejects(install());assert.equal(cache.size,0)
 const shell=readFileSync('public/offline.html','utf8')
 assert(shell.replaceAll('\\xF3','ó').includes('Siguiente sesión de hoy')&&shell.includes('Ajustar o ampliar la semana')&&shell.includes('Preparar semana personalizada')&&shell.includes('Probar este reparto')&&shell.includes('Deshacer sustituci')&&shell.includes('Buscar alternativa')&&shell.includes('Comparar variantes')&&shell.includes('technicalDemand')&&shell.includes('physicalDemand')&&!shell.includes('Pulso lento'))
 response=new Response(shell);await install();assert.equal(skipped,1);assert.equal(cache.size,1)
 function request(path,mode='navigate',method='GET'){let p;listeners.fetch({request:{url:'https://synthetic.invalid'+path,mode,method},respondWith:x=>p=x});return p}
 down=true;assert.match(await (await request('/')).text(),/b745/);assert.equal(request('/api/log','cors'),undefined);assert.equal(request('/?private=1'),undefined);assert.equal(request('/','navigate','POST'),undefined);assert.equal(cache.size,1)
})
await test('Actualizar un service worker antiguo exige una copia de la versión nueva, no la anterior',async()=>{
 const orig=globalThis.navigator,oldCache=globalThis.caches;let version='b744',updated=0,url
 const registration={active:{state:'activated'},async update(){updated++;version='b745'}}
 Object.defineProperty(globalThis,'navigator',{value:{serviceWorker:{register:async u=>{url=u;return registration}}},configurable:true})
 globalThis.caches={open:async()=>({match:async()=>new Response('<html data-aire-shell="'+version+'">')})}
 try{await prepareShell();assert.equal(updated,1);assert.equal(url,'/aire-sw.js?v=b745');version='b744';registration.update=async()=>{};await assert.rejects(prepareShell())}
 finally{Object.defineProperty(globalThis,'navigator',{value:orig,configurable:true});globalThis.caches=oldCache}
})
console.log('RESUMEN: '+n+' validaciones independientes B6.2 · callbacks y API reales, dispositivo y red simulados.')
db.close();rmSync(p,{recursive:true,force:true})
