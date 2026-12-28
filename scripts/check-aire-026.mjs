// AIRE-026 · Completar la ampliación: limpieza de versiones intermedias. Datos ficticios.
import assert from 'node:assert/strict'
import {memoryD1} from './medir-piezas.mjs'
import {memoryStorage} from './b63b3-memory.mjs'
import {previewFixture} from './preview-fixture.mjs'
import {today} from '../app/model.js'
import {canonicalJSON} from '../app/entities/canonical.mjs'
import {getHead,executeD1,entityAt} from '../app/entities/d1.mjs'
import {exportRevision,verifyBackup} from '../app/entities/migration.mjs'
import {replicaManifest,replicaPage} from '../app/entities/replica-server.mjs'
import {command,putChange,deleteChange,reviseEntity} from '../app/entities/repository.mjs'
import {beginSteps,putStep,finishSteps,migrateFromDevice} from '../app/entities/migration-steps.mjs'
import {KEEP,EVERY,prune} from '../app/entities/retention.mjs'
import {createOfflineReplica} from '../app/entities/offline.mjs'
const u='limpieza-ficticia',{db,n,DB}=memoryD1(),count=(t,w='')=>db.prepare('SELECT count(*) n FROM '+t+' '+w).get().n
const steps={empezar:beginSteps,guardar:putStep,activar:finishSteps},log=previewFixture(today())
log.ensayos.push({...structuredClone(log.ensayos[0]??{}),id:'actividad-ficticia',date:today(),type:'Otra actividad'});const raw=JSON.stringify(log)
db.prepare('INSERT INTO diaries(uid,body,rev) VALUES(?,?,7)').run(u,raw)
await migrateFromDevice({raw,rev:7,send:(a,b)=>steps[a](DB,u,JSON.parse(JSON.stringify(b)))})
const start=await getHead(DB,u),DAY=86400,t0=Math.floor(Date.now()/1000/DAY)*DAY-40*DAY
db.prepare('UPDATE aire_commits SET created=?').run(t0-DAY)
const remote={head:async()=>({uid:u,...await getHead(DB,u)}),manifest:(r,b)=>replicaManifest(DB,u,r,b),page:(r,b,c)=>replicaPage(DB,u,r,b,c),entity:async(rev,k,key)=>({uid:u,rev,row:await entityAt(DB,u,rev,k,key)}),execute:c=>executeD1(DB,u,c)}
const open=async name=>{const r=createOfflineReplica(await memoryStorage({name}),remote,{legacyReader:async()=>null}),g=await r.grant(u,true);return {r,g}}
const old=await open('dormido');await old.r.refresh(old.g)
const half=await open('a-medias');await half.r.refresh(half.g,{maxPages:1});assert((await half.r.state(half.g)).stage)

// 30 días de estudio: 20 envíos de una sesión al día, y una actividad que se crea y se borra.
const base=(await exportRevision(DB,u,start.rev)).rows,key=base.filter(r=>r.kind==='session').at(-1).key
let rev=start.rev,op=0,most=0;const prints=new Map(),days=[]
const print=async r=>verifyBackup(await exportRevision(DB,u,r))
const save=async(changes,at)=>{const a=n.statements,c=command({uid:u,generation:start.generation,baseRev:rev,operationId:'guardar-ficticio-'+String(++op).padStart(6,'0'),changes});rev=(await executeD1(DB,u,c)).rev;most=Math.max(most,n.statements-a);db.prepare('UPDATE aire_commits SET created=? WHERE rev=?').run(at,rev)}
for(let d=0;d<30;d++){
 for(let i=0;i<20;i++){const row=await entityAt(DB,u,rev,'session',key);await save([putChange(await reviseEntity(row,{payload:{...row.payload,takeaway:'Día '+d+', envío '+i}}),row)],t0+d*DAY+i*60)}
 days.push(rev);prints.set(rev,await print(rev))
}
const alive=await getHead(DB,u);assert.equal(alive.rev,start.rev+600)
await prune(DB,u);const left=count('aire_versions',"WHERE k='"+key.replaceAll("'","''")+"'")
assert(left<=KEEP+EVERY+30+1,'versiones de la sesión: '+left);assert.equal(count('aire_payloads'),count('(SELECT DISTINCT body FROM aire_versions UNION SELECT mapping FROM aire_generations)'),'sin contenido suelto ni perdido')
assert.equal(count('(SELECT DISTINCT digest FROM aire_chunks)'),count('aire_payloads'))
for(const r of days)assert.equal(await print(r),prints.get(r),'el cierre del día no cambia');assert.equal(await verifyBackup(await exportRevision(DB,u,start.rev)),await verifyBackup({...(await exportRevision(DB,u,start.rev)),rows:base}))
for(const r of [days[3]-7,days[10]-1])for(const f of [()=>exportRevision(DB,u,r),()=>entityAt(DB,u,r,'session',key),()=>replicaManifest(DB,u,r)])await assert.rejects(f,{status:404})
for(let r=rev;r>rev-KEEP;r-=51)await exportRevision(DB,u,r)
assert.deepEqual(await prune(DB,u,{complete:true}),{versions:0});assert(most<=45,'consultas: '+most)
console.log('OK 600 envíos en 30 días dejan '+left+' versiones; cada cierre de día sigue intacto. '+most+' consultas como máximo.')

// Lo borrado también llega a quien llevaba un mes sin abrir, y una descarga a medias empieza de nuevo.
const gone=(await exportRevision(DB,u,rev)).rows.find(r=>r.kind==='activity');assert(gone);await save([deleteChange(gone)],t0+31*DAY)
await half.r.refresh(half.g)
const now=await exportRevision(DB,u,rev)
for(const x of [old,half]){await x.r.refresh(x.g);const s=await x.r.snapshot(x.g);assert.equal(s.head.rev,rev);assert.equal(canonicalJSON(s.snapshot.rows.map(r=>r.digest).sort()),canonicalJSON(now.rows.map(r=>r.digest).sort()));assert(!s.snapshot.rows.some(r=>r.kind==='activity'&&r.key===gone.key))}
console.log('OK Un dispositivo que llevaba un mes cerrado se pone al día y una descarga a medias se reinicia.')
