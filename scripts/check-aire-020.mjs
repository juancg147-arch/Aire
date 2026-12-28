// AIRE-020 · Un diario con huella válida no se vuelve a interpretar; cualquier duda sigue pasando por la validación completa.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {DatabaseSync} from 'node:sqlite'
import {build} from 'esbuild'
import {teacher} from '../app/model.js'
import {migrate} from '../app/engine.mjs'
const db=new DatabaseSync(':memory:');for(const f of ['0000_keen_george_stacy','0001_b61_safety','0002_b63_revisions','0003_b63b2_entities'])db.exec(readFileSync('drizzle/'+f+'.sql','utf8'))
globalThis.__db20={prepare(sql){const s=db.prepare(sql);return {bind:(...x)=>({first:async()=>s.get(...x),run:async()=>s.run(...x)})}}}
const {outputFiles:[file]}=await build({entryPoints:['app/api/log/route.ts'],platform:'node',bundle:true,format:'esm',write:false,define:{'import.meta.env.DEV':'false'},plugins:[{name:'db',setup(x){x.onResolve({filter:/^cloudflare:workers$/},()=>({path:'db',namespace:'db'}));x.onLoad({filter:/.*/,namespace:'db'},()=>({contents:'export const env={DB:globalThis.__db20}'}))}}]})
const api=await import('data:text/javascript;base64,'+Buffer.from(file.contents).toString('base64')),uid='ficticia "ñ"'
const who={'oai-authenticated-user-id':encodeURIComponent(uid),'x-aire':'1'},id=who['oai-authenticated-user-id'],url='https://prueba.invalid/api/log'
const post=async(rev,log,op='operacion-ficticia-'+rev)=>(await api.POST(new Request(url,{method:'POST',headers:who,body:JSON.stringify({expectedUid:id,rev,operationId:op,log})})))
const get=async()=>{const r=await api.GET(new Request(url,{headers:who})),text=await r.text();return {status:r.status,type:r.headers.get('content-type'),cache:r.headers.get('cache-control'),data:JSON.parse(text)}}
const diary=x=>({...migrate(teacher()),preferences:x}),one=diary('uno «ñ» "comillas" \\ \n'),two=diary('dos')
assert.equal((await post(0,one)).status,200);assert.equal((await post(1,two)).status,200)
const parses=JSON.parse;let full=0;JSON.parse=(...x)=>{if(typeof x[0]==='string'&&x[0].length>5000)full++;return parses(...x)}
db.prepare('INSERT INTO notes(uid,message) VALUES(?,?)').run(id,'Mensaje "ñ"');const r=await api.GET(new Request(url,{headers:who}));assert.equal(full,0,'leer no interpreta el diario');JSON.parse=parses
assert.deepEqual(await r.json(),{uid:id,rev:2,log:two,message:'Mensaje "ñ"'});const read=await get();assert.match(read.type,/^application\/json/);assert.equal(read.cache,'private,no-store')
// Un cuerpo alterado no coincide con la huella: se valida y se rechaza, al leer y al guardar encima.
const good=db.prepare('SELECT body FROM diaries WHERE uid=?').get(id).body,put=b=>db.prepare('UPDATE diaries SET body=? WHERE uid=?').run(b,id)
for(const bad of ['{"version":1}','{',good.slice(0,-2)]){put(bad);if(bad!=='{'&&bad[0]==='{'&&bad.endsWith('}'))assert.equal((await get()).status,422);else assert.equal((await get()).status,503);assert.equal((await post(2,one)).status,422);assert.equal(db.prepare('SELECT body FROM diaries WHERE uid=?').get(id).body,bad,'no se sustituye')}
// Un diario válido sin huella (anterior, o los ejemplos) sigue funcionando.
put(good);db.prepare('UPDATE diaries SET operation_hash=NULL WHERE uid=?').run(id);assert.deepEqual((await get()).data.log,two);assert.equal((await post(2,one)).status,200);assert.deepEqual((await get()).data.log,one)
// Dos dispositivos con la misma revisión: solo uno guarda.
assert.equal((await post(3,two,'operacion-ficticia-a')).status,200);assert.equal((await post(3,one,'operacion-ficticia-b')).status,409);assert.deepEqual((await get()).data.log,two)
// Los diarios de la medida de consumo son válidos: un rechazo del servidor no se confundirá con falta de capacidad.
const {enlarge}=await import('./entorno/ampliar.mjs'),{previewFixture}=await import('./preview-fixture.mjs'),{today}=await import('../app/model.js'),{currentDiary}=await import('../app/persistence.mjs'),small=previewFixture(today())
for(const k of [400,800,1400]){const x=enlarge(small,k*1000),size=Buffer.byteLength(JSON.stringify(x));assert(currentDiary(x),k+' KB');assert(size>k*970&&size<=k*1000,k+' KB → '+size)}
console.log('OK Leer y guardar sin trabajo repetido, con la misma protección.')
