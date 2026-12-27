import assert from 'node:assert/strict'
import {Miniflare} from 'miniflare'
import {build} from 'esbuild'
import {readFileSync,readdirSync} from 'node:fs'
import {createReplicaTransport,createOfflineReplica} from '../app/entities/offline.mjs'
import {createBackupTransport,collectAccountBackup} from '../app/entities/backup-client.mjs'
import {verifyPortableBackup,makePortableBackup} from '../app/entities/backup-format.mjs'
import {createDiaryRepository} from '../app/entities/diary-view.mjs'
import {memoryStorage} from './b63b3-memory.mjs'
const migrations=readdirSync('drizzle').filter(n=>n.endsWith('.sql')).sort().flatMap(n=>readFileSync('drizzle/'+n,'utf8').split('--> statement-breakpoint').map(x=>x.trim()).filter(Boolean))
const {outputFiles}=await build({entryPoints:['scripts/b63b45-worker.mjs'],bundle:true,format:'esm',target:'es2022',write:false,platform:'browser',external:['cloudflare:workers'],define:{'import.meta.env.DEV':'false',SQL_MIGRATIONS:JSON.stringify(migrations)}})
const mf=new Miniflare({modules:true,script:outputFiles[0].text,d1Databases:['DB'],host:'127.0.0.1',port:0,cf:false,compatibilityDate:'2026-04-01'})
let n=0
async function test(label,fn){await fn();console.log('OK '+(++n)+' '+label)}
try{
 const url=await mf.ready
 const req=(path,opts={},uid='alpha')=>mf.dispatchFetch(new URL(path,url),{...opts,headers:{...opts.headers,...(uid?{'oai-authenticated-user-id':uid}:{})}})
 const rpc=async(name,args={},uid='alpha')=>{const r=await req('/mcp',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/call',params:{name,arguments:args}})},uid);const x=(await r.json()).result;assert(!x.isError,x.content[0].text);return JSON.parse(x.content[0].text)}
 const post=async(path,body,uid='alpha')=>{const r=await req(path,{method:'POST',headers:{'content-type':'application/json','x-aire-proposal':'2'},body:JSON.stringify(body)},uid);return {http:r.status,data:await r.json()}}
 const fetcher=(path,opts)=>req(path,opts)
 const remote=createReplicaTransport({endpoint:'/api/v2/diary',fetcher}),backup=createBackupTransport('alpha',{fetcher})
 const copy=()=>collectAccountBackup('alpha',remote,backup)
 const seed=await req('/seed');assert(seed.ok,await seed.text())
 let source,checkpoint,occ,proposed,review,pending,late
 await test('Exportación paginada incluye diario, catálogo, configuración, todas las propuestas y nota anterior',async()=>{
  for(let i=0;i<12;i++){
   const p=await rpc('proponer_estudio',{texto:'Nota ficticia '+i})
   if(i===0){const r=await post('/api/v2/proposals',{id:p.id,digest:p.digest,decision:'reviewed',selection:[],approved:true});assert.equal(r.http,200)}
  }
  const v=await rpc('consultar_registros',{tipo:'programacion',limite:25});occ=v.registros.find(x=>x.contenido.time==='18:00').contenido
  const base={revision:v.revision,generacion:v.generacion,texto:'Propuesta estructurada',cambios:[{tipo:'programacion',programacion_id:occ.id,fecha:occ.date,hora:'19:00'}]}
  proposed=await rpc('proponer_cambios',{...base,id_propuesta:'b45-propuesta-000001'})
  pending=await rpc('proponer_cambios',{...base,id_propuesta:'b45-propuesta-000002'})
  source=await copy()
  assert.equal(source.rev,1);assert.equal(source.inbox.proposals.length,14);assert.equal(source.manifest.decisionCount,1);assert.equal(source.inbox.legacyNote,'Nota histórica de prueba')
  const vfy=await verifyPortableBackup(JSON.parse(JSON.stringify(source)),'alpha');assert.equal(vfy.summary.sessions,3);assert.equal(vfy.summary.proposals,14)
  assert(source.snapshot.rows.length>20)
 })
 await test('Descarga exige cuenta autenticada, cursor y sello de su cuenta',async()=>{
  const h=await backup.head()
  assert.equal((await req('/api/v2/backup',{},null)).status,401)
  assert.equal((await req('/api/v2/backup?action=ledger&stamp='+h.stamp,{},'beta')).status,409)
  const other=createBackupTransport('alpha',{fetcher:(p,o)=>req(p,o,'beta')})
  await assert.rejects(other.head(),e=>e.code==='LOCKED')
  await assert.rejects(verifyPortableBackup(source,'beta'),/cuenta/)
 })
 await test('Detecta alteración de registro, propuesta, decisión o recuento',async()=>{
  const change=async fn=>{const b=structuredClone(source);fn(b);await assert.rejects(verifyPortableBackup(b,'alpha'))}
  await change(b=>{b.snapshot.rows[0].payload={}})
  await change(b=>{b.inbox.proposals[0].body.texto+=' alterado'})
  await change(b=>{b.inbox.proposals.find(x=>x.decision).decision.selection.push({index:0,valor:30})})
  await change(b=>{b.inbox.proposals.pop()})
  await change(b=>{b.manifest.digest='0'.repeat(64)})
 })
 await test('Alta o decisión sin cambio de revisión invalida una copia iniciada',async()=>{
  const h=await backup.head()
  const p=await backup.page(h.stamp,null);assert(p.next)
  late=await rpc('proponer_estudio',{texto:'Propuesta posterior a la captura'})
  assert.equal((await remote.head()).rev,h.rev)
  await assert.rejects(backup.page(h.stamp,p.next),e=>e.status===409)
  const h2=await backup.head()
  const t=await post('/api/v2/proposals',{id:late.id,digest:late.digest,decision:'rejected',selection:[],approved:true})
  assert.equal(t.http,200);assert.equal((await remote.head()).rev,h2.rev)
  await assert.rejects(backup.page(h2.stamp,null),e=>e.status===409)
 })
 await test('Confirmación de propuesta incluye recibo de una revisión real',async()=>{
  const a={id:proposed.id,digest:proposed.digest,decision:'applied',selection:[{index:0,fecha:occ.date,hora:'19:15'}],approved:true}
  const r=await post('/api/v2/proposals',a);assert.equal(r.http,200,JSON.stringify(r))
  checkpoint=await copy();assert.equal(checkpoint.rev,2)
  const item=checkpoint.inbox.proposals.find(x=>x.id===proposed.id)
  assert.equal(item.decision.kind,'applied');assert.equal(item.decision.receipt.rev,2)
  assert.equal(item.decision.selection[0].hora,'19:15')
  const tampered=structuredClone(checkpoint);tampered.inbox.proposals.find(x=>x.id===proposed.id).decision.receipt.rev=1
  await assert.rejects(verifyPortableBackup(tampered,'alpha'))
 })
 await test('Repositorio bloquea copia de cuenta si quedan borradores locales',async()=>{
  const replica=createOfflineReplica(await memoryStorage({name:'b45'}),remote)
  const grant=await replica.grant('alpha',true),repo=createDiaryRepository(replica,grant,{backupTransport:backup,backupRemote:remote})
  const opened=await repo.open()
  const b=await repo.exportAccountBackup();assert.equal(b.manifest.digest,checkpoint.manifest.digest)
  opened.diary.preferences='Borrador sin sincronizar';await repo.commit(opened.diary)
  await assert.rejects(repo.exportAccountBackup(),/Sincroniza/)
  assert.equal((await repo.evidence()).pending.length,1)
  assert.equal((await remote.head()).rev,2)
 })
 await test('Restauración exige revisión y aprobación; archivo recalculado no sustituye evidencia real',async()=>{
  const r=await post('/test/inspect',{source,checkpoint});assert.equal(r.http,200,JSON.stringify(r));review=r.data
  assert.equal(review.policy,'restore-diary-preserve-current-inbox')
  const a={source,checkpoint,reviewDigest:review.reviewDigest,generation:'b45-restauracion-00001',operationId:'b45-operacion-000001',approved:false}
  assert.equal((await post('/test/restore',a)).http,403)
  assert.equal((await post('/test/restore',{...a,approved:true,reviewDigest:'0'.repeat(64)})).http,409)
  const altered=structuredClone(source)
  altered.inbox.legacyNote='Nota inventada'
  const forged=await makePortableBackup({uid:altered.uid,generation:altered.generation,rev:altered.rev,snapshot:altered.snapshot,inbox:altered.inbox})
  assert.equal((await post('/test/inspect',{source:forged,checkpoint})).http,409)
  assert.equal((await remote.head()).rev,2)
 })
 await test('CAS impide restaurar si surge una propuesta durante la preparación',async()=>{
  const r=await post('/test/restore',{source,checkpoint,reviewDigest:review.reviewDigest,approved:true,generation:'b45-restauracion-00002',operationId:'b45-operacion-000002',race:true})
  assert.equal(r.http,409,JSON.stringify(r))
  assert.equal((await remote.head()).rev,2)
  assert.equal((await backup.head()).proposalCount,checkpoint.manifest.proposalCount+1)
  assert.equal((await post('/test/inspect',{source,checkpoint})).http,409)
 })
 await test('Restaura diario como revisión nueva, conserva todas las propuestas actuales y reintento exacto',async()=>{
  checkpoint=await copy()
  review=(await post('/test/inspect',{source,checkpoint})).data
  const a={source,checkpoint,reviewDigest:review.reviewDigest,approved:true,generation:'b45-restauracion-00003',operationId:'b45-operacion-000003'}
  const r=await post('/test/restore',a);assert.equal(r.http,200,JSON.stringify(r));assert.equal(r.data.rev,3)
  const restored=await copy();assert.equal(restored.rev,3);assert.equal(restored.manifest.diaryDigest,source.manifest.diaryDigest);assert.deepEqual(restored.inbox,checkpoint.inbox)
  assert.equal((await rpc('consultar_propuestas')).proposals.find(x=>x.id===pending.id)?.status??(await (await req('/api/v2/proposals?id='+pending.id)).json()).status,'stale')
  const replay=await post('/test/restore',a);assert.equal(replay.http,200,JSON.stringify(replay));assert.equal(replay.data.rev,3)
  assert.equal((await remote.head()).rev,3)
 })
 console.log('TOTAL '+n)
}finally{await mf.dispose()}
