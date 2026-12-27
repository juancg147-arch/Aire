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
import {migrate,begin} from '../app/engine.mjs'
import {addPlan,schedule,addDays} from '../app/agenda.mjs'
import {today} from '../app/model.js'
import {capacityInfo,checkedHistory,checkedRevision,hashText,diarySummary} from '../app/recovery.mjs'
import {DIARY_LIMIT,bytes} from '../app/persistence.mjs'
import {reconcile} from '../app/reconcile.mjs'
import {fixture} from './b4-fixture.mjs'
import {currentDiary,encodeJournal,readJournal,scanDrafts,draftKey,checkpointKey,loadCheckpoint,flushConnected,SyncError,writeLocalJournal,withDeadline,sendOperation} from '../app/persistence.mjs'
const clone=structuredClone,base=migrate(teacher()),uid='validation-synthetic'
const altered=v=>({...clone(base),preferences:v})
const db=new DatabaseSync(':memory:')
db.exec(readFileSync('drizzle/0000_keen_george_stacy.sql','utf8'));db.exec(readFileSync('drizzle/0001_b61_safety.sql','utf8'));db.exec(readFileSync('drizzle/0002_b63_revisions.sql','utf8'));db.exec(readFileSync('drizzle/0003_b63b2_entities.sql','utf8'))
globalThis.__b63aDB={prepare(sql){const stmt=db.prepare(sql);return{bind(...params){return{first:async()=>stmt.get(...params),all:async()=>({results:stmt.all(...params)}),run:async()=>({meta:{changes:Number(stmt.run(...params).changes)}})}}}}}
const p=mkdtempSync(join(tmpdir(),'aire-b63a-'))
const apiPath=join(p,'route.mjs'),appPath=join(p,'app.mjs')
await build({entryPoints:['app/api/log/route.ts'],platform:'node',bundle:true,format:'esm',outfile:apiPath,define:{'import.meta.env.DEV':'false'},plugins:[{name:'fixture-db',setup(ctx){ctx.onResolve({filter:/^cloudflare:workers$/},()=>({path:'db',namespace:'stub'}));ctx.onLoad({filter:/.*/,namespace:'stub'},()=>({contents:'export const env={get DB(){return globalThis.__b63aDB}}'}))}}]})
await build({entryPoints:['app/page.tsx'],platform:'node',format:'esm',bundle:true,outfile:appPath,jsx:'automatic',define:{'__AIRE_DEMO__':'false','process.env.NODE_ENV':'"production"'},plugins:[{name:'fixture-device',setup(ctx){ctx.onResolve({filter:/^\.\/replica\.mjs$/},x=>x.importer.endsWith('/app/page.tsx')?{path:'device',namespace:'replica-stub'}:null);ctx.onLoad({filter:/.*/,namespace:'replica-stub'},()=>({resolveDir:process.cwd(),contents:"export {deviceStore,deviceRecord} from './app/replica.mjs'; export const openDevice=async()=>globalThis.__b62Txn; export const prepareShell=()=>globalThis.__b62Shell()"}))}},{name:'fixture-hooks',setup(ctx){ctx.onResolve({filter:/^react$/},x=>x.importer.endsWith('/app/page.tsx')?{path:'hooks',namespace:'synthetic'}:null);ctx.onLoad({filter:/.*/,namespace:'synthetic'},()=>({contents:['useState','useRef','useEffect'].map(k=>'export const '+k+'=(...args)=>globalThis.__b63aHooks.'+k+'(...args)').join('\n')}))}}]})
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
globalThis.__b62Shell=async()=>{if(gateShell){gateShell.entered=true;await gateShell.promise}}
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
 function render(){index=0;globalThis.__b63aHooks=hooks;tree=App(props);while(effects.length)effects.shift()();return tree}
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
async function test(label,fn){await fn();console.log('OK B63A.'+String(++n).padStart(2,'0')+' '+label)}
const goOffline=()=>{offline=true;events.offline?.()}
async function goOnline(){offline=false;await events.online?.()}
function remoteChange(u,log){db.prepare('UPDATE diaries SET rev=rev+1,body=?,operation_id=NULL,operation_hash=NULL WHERE uid=?').run(JSON.stringify(log),u)}
async function activate(a){a.settings();await a.click('Activar en este dispositivo');assert(a.button('Desactivar acceso sin conexión'));assert((await device.snapshot()).grant)}
const migration=n=>readFileSync('drizzle/'+n,'utf8')
const priorMigration='0001_b61_safety.sql',revisionMigration='0002_b63_revisions.sql'
let opNum=0
async function post(u,rev,log,op='synthetic-recovery-'+String(++opNum).padStart(6,'0')){
 return api.POST(new Request('https://synthetic.invalid/api/log',{method:'POST',headers:{'oai-authenticated-user-id':u,'x-aire':'1'},body:JSON.stringify({expectedUid:u,rev,operationId:op,log})}))
}
async function q(u,query){return api.GET(new Request('https://synthetic.invalid/api/log?'+query,{headers:u?{'oai-authenticated-user-id':u}:{}}))}
async function revisions(u){const r=await q(u,'history=1');assert.equal(r.status,200);assert.match(r.headers.get('Cache-Control'),/private,no-store/);return checkedHistory(await r.json(),u)}
async function snapshot(u,rev){const r=await q(u,'revision='+rev);assert.equal(r.status,200);return checkedRevision(await r.json(),u,rev)}
async function commit(u,rev,log){const r=await post(u,rev,log);assert.equal(r.status,200,await r.clone().text());return r.json()}
function dbWithOldRows(){
 const old=new DatabaseSync(':memory:');old.exec(migration('0000_keen_george_stacy.sql'))
 const original=JSON.stringify(fixture(),null,2),prev=JSON.stringify(altered('anterior'))
 old.prepare('INSERT INTO diaries VALUES(?,?,?)').run('legacy',original,7)
 old.exec(migration(priorMigration));old.exec(migration('0003_b63b2_entities.sql'));old.prepare('INSERT INTO diary_recovery VALUES(?,?,?)').run('legacy',prev,6)
 return {old,original,prev}
}
await test('Migración aditiva preserva los bytes, revisiones y copia anterior; crea punto protegido',()=>{
 const {old,original,prev}=dbWithOldRows()
 const before=old.prepare('SELECT * FROM diaries').all(),recovery=old.prepare('SELECT * FROM diary_recovery').all()
 old.exec('BEGIN');old.exec(migration(revisionMigration));old.exec('COMMIT')
 assert.deepEqual(old.prepare('SELECT * FROM diaries').all(),before);assert.deepEqual(old.prepare('SELECT * FROM diary_recovery').all(),recovery)
 const rows=old.prepare('SELECT rev,body,protected,reason FROM diary_revisions ORDER BY rev').all()
 assert.deepEqual(rows.map(x=>[x.rev,x.body,x.protected,x.reason]),[[6,prev,0,'previous'],[7,original,1,'migration']])
 old.close()
})
await test('Fallo durante migración revierte el catálogo nuevo sin modificar los diarios',()=>{
 const {old}=dbWithOldRows(),before=old.prepare('SELECT * FROM diaries').all()
 old.exec('BEGIN');assert.throws(()=>old.exec(migration(revisionMigration)+'\nSELECT * FROM tabla_inexistente;'));old.exec('ROLLBACK')
 assert.deepEqual(old.prepare('SELECT * FROM diaries').all(),before);assert.equal(old.prepare("SELECT name FROM sqlite_master WHERE name='diary_revisions'").get(),undefined);old.close()
})
await test('Sin migración de recuperación, no se acepta una escritura como sincronizada',async()=>{
 const {old,original}=dbWithOldRows(),originalDB=globalThis.__b63aDB
 globalThis.__b63aDB={prepare(sql){const stmt=old.prepare(sql);return{bind(...params){return{first:async()=>stmt.get(...params),run:async()=>({meta:{changes:Number(stmt.run(...params).changes)}})}}}}}
 try{assert.equal((await post('legacy',7,altered('no guardar'))).status,503);assert.equal(old.prepare('SELECT body FROM diaries WHERE uid=?').get('legacy').body,original)}
 finally{globalThis.__b63aDB=originalDB;old.close()}
})
await test('Historial de versiones privado y listado de metadatos sin diario embebido',async()=>{
 const u=uid+'-privacy',v=u+'B';seed(u,altered('privado A'));seed(v,altered('privado B'))
 await commit(u,1,altered('A2'));await commit(v,1,altered('B2'));await commit(u,2,altered('A3'))
 const a=await revisions(u),b=await revisions(v);assert.deepEqual(a.revisions.map(x=>x.rev),[2,1]);assert.deepEqual(b.revisions.map(x=>x.rev),[1])
 assert(!JSON.stringify(a).includes('privado A'));assert.equal((await snapshot(u,1)).diary.preferences,'privado A');assert.equal((await snapshot(v,1)).diary.preferences,'privado B')
 assert.equal((await q(v,'revision=2')).status,404);assert.equal((await q(null,'history=1')).status,401)
 for(const x of ['0','-1','1.5','1e1','9007199254740992','1%20OR%201=1'])assert.equal((await q(u,'revision='+x)).status,400)
})
await test('Captura atómica exacta; fallo de trigger o recibo no cambia diario ni historial',async()=>{
 const u=uid+'-atomic';seed(u,altered('original'));const op='synthetic-atomic-1234567'
 const r=await post(u,1,altered('segunda'),op);assert.equal(r.status,200)
 const before=getDB(u),history=await revisions(u)
 assert.equal((await snapshot(u,1)).raw,JSON.stringify(altered('original')))
 assert.throws(()=>db.prepare('UPDATE diaries SET rev=rev+1,body=?,operation_id=?,operation_hash=? WHERE uid=?').run(JSON.stringify(altered('prohibida')),op,'duplicate',u))
 assert.deepEqual(getDB(u),before);assert.deepEqual(await revisions(u),history)
 db.prepare('INSERT INTO diary_revisions(uid,rev,body,captured_at,reason,protected) VALUES(?,?,?,unixepoch(),?,0)').run(u,2,JSON.stringify(altered('inconsistente')),'automatic')
 assert.equal((await post(u,2,altered('no sustituir'))).status,503);assert.deepEqual(getDB(u),before)
})
await test('Retención: últimas doce, una por día reciente, punto de migración protegido y aislamiento',async()=>{
 const u=uid+'-retention',v=u+'B',log=altered('retención'),raw=JSON.stringify(log)
 seed(u,log,40);seed(v,log,2)
 const insert=db.prepare('INSERT INTO diary_revisions(uid,rev,body,captured_at,reason,protected) VALUES(?,?,?,?,?,?)')
 const now=Math.floor(Date.now()/1000)
 for(let i=1;i<40;i++){const days=i===10||i===11?3:i===12?5:40;insert.run(u,i,raw,now-days*86400,i===1?'migration':'automatic',i===1?1:0)}
 insert.run(v,1,raw,now-90*86400,'automatic',0)
 await commit(u,40,altered('siguiente'))
 const list=(await revisions(u)).revisions.map(x=>x.rev)
 assert.deepEqual(list,[...Array.from({length:12},(_,i)=>40-i),12,11,1])
 assert.deepEqual((await revisions(v)).revisions.map(x=>x.rev),[1])
})
await test('Huella del recibo detecta alteración de una revisión; descarga sí, restauración no',async()=>{
 const u=uid+'-hash';seed(u,altered('una'));await commit(u,1,altered('dos'));await commit(u,2,altered('tres'))
 const good=await snapshot(u,2);assert.equal(good.integrity,'verified');assert.equal(good.diary.preferences,'dos')
 const raw=JSON.stringify(altered('alterado'));db.prepare('UPDATE diary_revisions SET body=? WHERE uid=? AND rev=2').run(raw,u)
 const bad=await snapshot(u,2);assert.equal(bad.integrity,'mismatch');assert.equal(bad.diary,null);assert.equal(bad.raw,raw)
 await assert.rejects(checkedRevision({...good,raw:'manipulación en tránsito'},u,2),/huella/)
})
await test('Restauración desde Ajustes requiere vista previa, confirmación y un nuevo número de revisión',async()=>{
 const u=uid+'-ui';reset(new Storage(),u);const initial=fixture();seed(u,initial);const latest=clone(initial);latest.preferences='mantener copia de este estado'
 await commit(u,1,latest);const a=await open();a.settings();await a.click('Consultar revisiones');await a.click('Consultar revisión 1')
 assert.match(a.text(),/Sesiones registradas/);assert.match(a.text(),/Punto|Revisión 1/);const count=postCount
 confirmation=false;await a.click('Restaurar revisión');assert.equal(postCount,count);assert.equal(getDB(u).rev,2);assert.equal(a.value(),latest.preferences)
 confirmation=true;await a.click('Restaurar revisión')
 assert.equal(branches()[0].restoreIntent,true);assert.equal(loadCheckpoint(storage,checkpointKey(u,'unused')).preferences,latest.preferences)
 await until(()=>getDB(u).rev===3,'nueva revisión de restauración');assert.deepEqual(getDB(u).log.sessions,JSON.parse(JSON.stringify(initial.sessions)))
 assert.equal((await snapshot(u,2)).diary.preferences,latest.preferences);assert.equal(getDB(u).log.preferences,initial.preferences)
})
await test('Fallo de punto recuperable bloquea restauración incluso después de elegir versión',async()=>{
 const u=uid+'-quota';reset(new Storage(),u);seed(u,altered('una'));await commit(u,1,altered('dos'));const a=await open();a.settings()
 await a.click('Consultar revisiones');await a.click('Consultar revisión 1')
 storage.fail=k=>k.startsWith('aire-b6-checkpoint:');await a.click('Restaurar revisión')
 assert.match(alerts.at(-1),/copia recuperable/);assert.equal(getDB(u).rev,2);assert.equal(a.value(),'dos');assert.equal(postCount,0)
})
await test('Una revisión remota llegada durante la revisión no se reemplaza',async()=>{
 const u=uid+'-stale';reset(new Storage(),u);seed(u,altered('una'));await commit(u,1,altered('dos'));const a=await open();a.settings()
 await a.click('Consultar revisiones');await a.click('Consultar revisión 1');await commit(u,2,altered('tres'))
 await a.click('Restaurar revisión');assert.match(alerts.at(-1),/cuenta cambió/);assert.equal(postCount,0);assert.equal(getDB(u).log.preferences,'tres')
})
await test('Conflicto posterior a restauración preparada exige diario completo y mantiene versión remota',async()=>{
 const u=uid+'-race';reset(new Storage(),u);const initial=fixture();seed(u,initial);const second=clone(initial);second.preferences='segunda';await commit(u,1,second)
 const a=await open();await activate(a);await a.click('Consultar revisiones');await a.click('Consultar revisión 1');await a.click('Restaurar revisión')
 const remote=clone(second);remote.sessions[0].takeaway='cambio remoto independiente';await commit(u,2,remote)
 await until(()=>a.status().includes('Conflicto'),'conflicto CAS');a.settings();await until(()=>a.text().includes('Restauración de un diario completo'),'selección explícita')
 const stored=await device.snapshot();assert.equal(stored.branches[0].restoreIntent,true);assert.equal(stored.branches[0].baseVerified,false)
 assert(a.button('Aplicar selección').props.disabled);assert.equal(getDB(u).rev,3)
 a.choose('Cuenta');await a.click('Aplicar selección');assert.equal(getDB(u).rev,3);assert.equal(a.value(),'segunda')
})
await test('Una copia con intención de restaurar conserva la decisión tras recargar o reconciliar',async()=>{
 const u=uid+'-intent',a=altered('original'),r=clone(a);r.muted=!a.muted
 const save={uid:u,rev:4,base:a,baseVerified:true,restoreIntent:true,storage:draftKey(u,'restore')}
 const next=altered('restaurar'),raw=encodeJournal(save,next,true)
 assert.equal(readJournal(raw,u).restoreIntent,true);assert(reconcile(a,next,r,{}, {restore:true}).whole)
 reset(new Storage(),u);const g=await device.allow(u,{log:a,rev:4,baseVerified:true})
 await device.commit(g,deviceRecord(save,next,true));const stored=await device.snapshot();assert.equal(stored.branches[0].restoreIntent,true);assert.equal(stored.branches[0].baseVerified,false);assert.equal(stored.head.baseVerified,true)
})
function stress(){
 const d=migrate(teacher()),now=today(),template=d.cycles[0].plans[0];let near,over,summary=[]
 for(let i=0;i<200;i++){
  const p=addPlan(d,template,null,'Sesión sintética '+(i+1)).p,date=addDays(now,-i),o=schedule(d,p.id,date,'09:00'),s=begin(null,p,undefined,o)
  s.done=true;s.date=date;s.before=2;s.after=4;s.results[0].done=true;s.results[0].note='Anotación sintética para medir tamaño de registros. ';s.results[0].timedPlay=120;s.results[0].timedRest=60;s.results[0].rating=4;d.sessions.push(s)
  const size=bytes(d);if((i+1)%10===0||size>DIARY_LIMIT)summary.push({sessions:i+1,bytes:size})
  if(size<=DIARY_LIMIT)near=clone(d);else{over=clone(d);break}
 }
 return {near,over,summary}
}
const large=stress()
await test('Ensayo de crecimiento: diario grande vinculado y completo hasta alcanzar el límite',async()=>{
 const {near,over,summary}=large;assert(near&&over);assert(currentDiary(near));assert(!currentDiary(over));assert.equal(over.sessions.length,near.sessions.length+1)
 assert.equal(capacityInfo(near).level,'urgent');assert.equal(capacityInfo(over).level,'full')
 const u=uid+'-large';const r=await post(u,0,near);assert.equal(r.status,200);const reject=await post(u,1,over);assert([400,413].includes(reject.status));assert.equal(getDB(u).rev,1);assert.deepEqual(getDB(u).log.sessions,JSON.parse(JSON.stringify(near.sessions)))
 const replacement=clone(near);replacement.preferences='edición grande';if(currentDiary(replacement)){await commit(u,1,replacement);assert.deepEqual((await snapshot(u,1)).diary.sessions,JSON.parse(JSON.stringify(near.sessions)))}
 console.log('MEDICIÓN B63A · '+JSON.stringify(summary))
})
await test('Borrador superior al límite se conserva completo para exportar, no se envía al servidor',async()=>{
 const {near,over}=large,u=uid+'-oversize';reset(new Storage(),u);const g=await device.allow(u,{rev:3,log:near,baseVerified:true})
 const save={uid:u,base:near,baseVerified:true,rev:3,storage:draftKey(u,'large')}
 const raw=encodeJournal(save,over,true),parsed=readJournal(raw,u)
 assert(parsed.oversize&&!parsed.ok);assert.equal(parsed.log.sessions.length,over.sessions.length)
 await device.commit(g,deviceRecord(save,over,true));const view=await device.snapshot();assert(view.branches[0].oversize&&!view.branches[0].ok);assert.deepEqual(view.branches[0].log,JSON.parse(JSON.stringify(over)))
 let sent=0;save.pending=over;await flushConnected(save,{persist:()=>true,status:x=>assert.match(x,/supera el límite/),send:async()=>sent++});assert.equal(sent,0);assert.equal(save.pending.sessions.length,over.sessions.length)
})
await test('Capacidad visible y aviso temprano antes del límite en toda la aplicación',async()=>{
 const u=uid+'-warning';reset(new Storage(),u);seed(u,large.near)
 const a=await open();assert.match(a.text(),/Capacidad del diario/);a.settings();assert.match(a.text(),/Almacenamiento/);assert.match(a.text(),/Queda poco margen/)
 assert.equal(postCount,0);assert.equal(getDB(u).log.sessions.length,large.near.sessions.length)
})
console.log('RESUMEN: '+n+' pruebas B6.3a · historial, migración, restauración, privacidad y capacidad, datos sintéticos.')
// Independent validation: reproduce failures missed by the first candidate.
let validationN=0
async function validate(label,fn){await fn();console.log('OK B63AV.'+String(++validationN).padStart(2,'0')+' '+label)}
await validate('Migración parcial: tabla creada sin trigger no autoriza escrituras',async()=>{
 const {old,original}=dbWithOldRows(),dbPrior=globalThis.__b63aDB
 old.exec(migration(revisionMigration).split('CREATE TRIGGER diary_revisions_before_change')[0])
 globalThis.__b63aDB={prepare(sql){const stmt=old.prepare(sql);return{bind(...params){return{first:async()=>stmt.get(...params),run:async()=>({meta:{changes:Number(stmt.run(...params).changes)}})}}}}}
 try{
  assert.equal((await post('legacy',7,altered('no guardar'))).status,503)
  assert.equal(old.prepare('SELECT body FROM diaries WHERE uid=?').get('legacy').body,original)
  assert.equal((await post('nueva-cuenta',0,altered('no crear'))).status,503)
  assert.equal(old.prepare('SELECT rev FROM diaries WHERE uid=?').get('nueva-cuenta'),undefined)
 }finally{globalThis.__b63aDB=dbPrior;old.close()}
})
await validate('Trigger retirado por error: bloqueo sin perder revisión ni confirmar recibo',async()=>{
 const u=uid+'-missing-trigger';seed(u,altered('conservado'))
 const sql=db.prepare("SELECT sql FROM sqlite_master WHERE name='diary_revisions_before_change'").get().sql
 db.exec('DROP TRIGGER diary_revisions_before_change')
 try{assert.equal((await post(u,1,altered('rechazado'))).status,503);assert.equal(getDB(u).rev,1);assert.equal(getDB(u).log.preferences,'conservado')}
 finally{db.exec(sql)}
})
await validate('Revocación simultánea durante arranque online conserva el borrador sin autorizarlo',async()=>{
 const u=uid+'-revoked-loading';reset(new Storage(),u);const initial=altered('cuenta');seed(u,initial)
 const grant=await device.allow(u,{log:initial,rev:1,baseVerified:true})
 const state={uid:u,rev:1,base:initial,baseVerified:true,storage:draftKey(u,'revoked')}
 await device.commit(grant,deviceRecord(state,altered('borrador apartado'),true))
 const gate=gateShell=deferred(),a=makeApp();a.render()
 await until(()=>gate.entered,'inicio de instalación')
 await device.revoke(grant);events.storage?.({key:'aire-b62-revoke',newValue:grant.id})
 gate.resolve();await until(()=>!a.status().includes('Cargando'),'inicio tras revocación')
 a.settings();assert.equal(a.value(),'cuenta');assert.match(a.text(),/Borrador/);assert(a.button('Activar en este dispositivo'))
 assert.equal(postCount,0);assert.equal((await device.snapshot(u)).grant,null)
 assert.equal((await device.snapshot(u)).branches[0].log.preferences,'borrador apartado')
})
await validate('Revocación durante reinstalación del shell tras recuperar conexión no reactiva permiso',async()=>{
 const u=uid+'-revoked-refresh';reset(new Storage(),u);const initial=altered('cuenta');seed(u,initial)
 const grant=await device.allow(u,{log:initial,rev:1,baseVerified:true})
 offline=true;const a=await open();a.settings();assert(a.button('Desactivar acceso sin conexión'))
 const gate=gateShell=deferred(),refresh=goOnline();await until(()=>gate.entered,'reinstalación')
 await device.revoke(grant);events.storage?.({key:'aire-b62-revoke',newValue:grant.id})
 gate.resolve();await refresh;assert(a.button('Activar en este dispositivo'));assert.equal((await device.snapshot(u)).grant,null)
})
await validate('Acuse en vuelo con borrador excedido no crea falso conflicto; reducción reanuda guardado',async()=>{
 const u=uid+'-oversize-ack',base=altered('original'),first=altered('confirmación'),reduced=altered('reducido')
 const save={uid:u,rev:1,base,baseVerified:true,pending:first},gate=deferred(),statuses=[],sent=[]
 const opts={persist:()=>true,status:s=>statuses.push(s),send:async o=>{sent.push(o);if(sent.length===1)await gate.promise;return {uid:u,operationId:o.operationId,rev:o.rev+1,latestRev:o.rev+1}}}
 const sending=flushConnected(save,opts);await until(()=>sent.length===1,'primer envío')
 save.pending=large.over;gate.resolve();await sending
 assert.equal(save.rev,2);assert.equal(save.pending,large.over);assert.equal(!!save.conflict,false);assert.equal(sent.length,1);assert.match(statuses.at(-1),/supera el límite/)
 save.pending=reduced;await flushConnected(save,opts)
 assert.equal(save.rev,3);assert.equal(save.pending,null);assert.equal(sent.length,2);assert.deepEqual(save.base,reduced)
})
await validate('Fallo de IndexedDB entre dos escrituras y acuse posterior retira únicamente rama durable',async()=>{
 const u=uid+'-durable-token';reset(new Storage(),u);const initial=altered('cuenta');seed(u,initial)
 const a=await open();await activate(a);goOffline();a.edit('primer borrador')
 let old;for(let i=0;i<100;i++){old=(await device.snapshot(u)).branches[0];if(old)break;await delay(10)}
 assert.equal(old.log.preferences,'primer borrador')
 quota=true;a.edit('segundo borrador');await until(()=>a.status().includes('exporta ahora'),'fallo de copia')
 const gate=holdPost=deferred(),sending=goOnline();await until(()=>postCount===1,'envío del segundo borrador')
 assert.equal((await device.snapshot(u)).branches[0].token,old.token)
 quota=false;gate.resolve();await sending
 for(let i=0;i<100&&(await device.snapshot(u)).branches.length;i++)await delay(10)
 assert.equal(getDB(u).log.preferences,'segundo borrador')
 assert.equal((await device.snapshot(u)).branches.length,0)
 assert.equal((await device.snapshot(u)).head.rev,2)
})
await validate('Revisión de origen modificada después de la vista previa no se restaura',async()=>{
 const u=uid+'-preview-mutated';reset(new Storage(),u);seed(u,altered('una'));await commit(u,1,altered('dos'))
 const a=await open();a.settings();await a.click('Consultar revisiones');await a.click('Consultar revisión 1')
 db.prepare('UPDATE diary_revisions SET body=?,body_hash=NULL WHERE uid=? AND rev=1').run(JSON.stringify(altered('copia cambiada')),u)
 await a.click('Restaurar revisión');assert.match(alerts.at(-1),/copia cambió/);assert.equal(postCount,0);assert.equal(getDB(u).log.preferences,'dos')
})
await validate('Metadatos y huellas rechazados ante identidad, duplicado o revisión no coincidentes',async()=>{
 const u=uid+'-invalid-list';seed(u,altered('una'));await commit(u,1,altered('dos'))
 const data=await revisions(u),row=data.revisions[0]
 assert.throws(()=>checkedHistory({...data,uid:'otro'},u))
 assert.throws(()=>checkedHistory({...data,revisions:[row,row]},u))
 assert.throws(()=>checkedHistory({...data,revisions:[{...row,rev:2}]},u))
 const res=await q(u,'revision=1'),x=await res.json()
 await assert.rejects(checkedRevision({...x,uid:'otro'},u,1))
 await assert.rejects(checkedRevision({...x,raw:x.raw+' '},u,1))
})
console.log('RESUMEN: '+validationN+' pruebas independientes B6.3a.')
db.close();rmSync(p,{recursive:true,force:true})
