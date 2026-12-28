import {scale} from './b63b2-scale.mjs'
import {fixture} from './b4-fixture.mjs'
import {sql,all,getHead,readRow,getMeta,entityAt,executeD1,queryWindow,content} from '../app/entities/d1.mjs'
import {prepareInitial,prepareMigration,prepareRestore,activate,exportRevision,verifyBackup} from '../app/entities/migration.mjs'
import {GET,POST} from '../app/api/v2/diary/route.ts'
import {GET as oldGET,POST as oldPOST} from '../app/api/log/route.ts'
import {POST as mcp} from '../app/mcp/route.ts'
import {sha256,canonicalJSON,byteLength} from '../app/entities/canonical.mjs'
import {idKey,reconstruct,makeEntity} from '../app/entities/codec.mjs'
import {command,putChange,reviseEntity,deleteChange} from '../app/entities/repository.mjs'
import {addPlan,schedule} from '../app/agenda.mjs'
import {begin} from '../app/engine.mjs'
const tests=[],test=(label,fn)=>tests.push({label,fn})
const assert=(ok,label='assertion failed')=>{if(!ok)throw Error(label)}
const eq=(a,b)=>assert(canonicalJSON(a)===canonicalJSON(b),'expected equal values')
const fails=async(fn,status)=>{try{await fn()}catch(e){if(status&&e.status!==status)throw e;return}throw Error('operation should fail')}
const u='synthetic-A',g='migration-00000001',op='activation-00000001'
const request=(uid,query='',body,ver='2')=>new Request('https://test.invalid/api/v2/diary?'+query,{method:body?'POST':'GET',headers:{...(uid?{'oai-authenticated-user-id':uid}:{}),'x-aire':ver,'content-type':'application/json'},body:body?JSON.stringify(body):undefined})
const info=(db,uid=u,gen=g)=>sql(db,'SELECT * FROM aire_generations WHERE uid=? AND gen=?',uid,gen).first()
const original=async(db,uid=u)=>{const a=await sql(db,'SELECT body,rev FROM diaries WHERE uid=?',uid).first();return {rev:a.rev,raw:a.body,digest:await sha256(a.body)}}
const start=async(db,uid=u,gen=g,afterPage)=>prepareMigration(db,uid,{generation:gen,backup:await original(db,uid),afterPage})
async function switchTo(db,uid=u,gen=g){
 const {manifest}=await info(db,uid,gen)
 return activate(db,uid,{generation:gen,manifest,operationId:op,sourceRaw:(await original(db,uid)).raw})
}
const current=async db=>{const h=await getHead(db,u);return reconstruct(await exportRevision(db,u,h.rev))}
const first=async(db,kind='session')=>{
 const h=await getHead(db,u),q=await queryWindow(db,u,h,{kind,limit:1})
 return readRow(db,u,q.rows[0])
}
async function cmd(db,changes,operationId,uid=u){const h=await getHead(db,uid);return command({uid,generation:h.generation,baseRev:h.rev,operationId,changes})}
const edit=async(db,s,text,op)=>cmd(db,[putChange(await reviseEntity(s,{payload:{...s.payload,takeaway:text}}),s)],op)
test('Migraciones 0000–0003 en D1 local. Esquema aditivo sin migración automática',async db=>{
 await db.batch(SQL_MIGRATIONS.map(s=>db.prepare(s)))
 const raw=JSON.stringify(fixture(),null,2)
 for(const id of [u,'synthetic-B','stale-source'])await sql(db,'INSERT INTO diaries(uid,body,rev) VALUES(?,?,?)',id,raw,5).run()
 assert(!await getHead(db,u));assert((await oldGET(request(u))).status===200)
 assert((await GET(request(u))).status===409)
})
test('Cuenta autenticada obligatoria, JSON y versión de cliente controlados',async db=>{
 assert((await GET(request(null))).status===401);assert((await POST(request(null,'',{}))).status===401)
 assert((await POST(request(u,'',{},'1'))).status===403)
 assert((await POST(request(u,'',{uid:'synthetic-B'}))).status===403)
})
test('Copia incorrecta bloquea migración y el diario queda intacto',async db=>{
 const b=await original(db)
 await fails(()=>prepareMigration(db,u,{generation:g,backup:{...b,raw:b.raw+' '}}),409)
 assert(!await info(db));eq(b,await original(db))
})
test('Interrupción tras un lote deja visible v1. No se puede activar el trabajo incompleto',async db=>{
 let hit=false;await fails(()=>start(db,u,g,()=>{hit=true;throw Error('corte simulado')}));assert(hit)
 const j=await info(db);assert(j.progress>0&&j.progress<j.count);assert((await oldGET(request(u))).status===200)
 await fails(()=>switchTo(db),409);assert(!await getHead(db,u))
})
test('Reanudación de lotes, contenido y enlaces verificados antes del sellado',async db=>{
 const j=await start(db);assert(j.state==='sealed'&&j.progress===j.count)
 await fails(()=>sql(db,"UPDATE aire_generations SET progress=0 WHERE uid=? AND gen=?",u,g).run())
 assert(!await getHead(db,u))
})
test('Cambio de revisión de origen impide el cambio de formato',async db=>{
 const uid='stale-source',j=await start(db,uid)
 const raw=(await original(db,uid)).raw
 await sql(db,'UPDATE diaries SET rev=rev+1 WHERE uid=?',uid).run()
 await fails(()=>activate(db,uid,{generation:g,manifest:j.manifest,operationId:op,sourceRaw:raw}),409)
 assert(!await getHead(db,uid));assert((await original(db,uid)).rev===6)
})
test('Activación y reintento de la misma operación, preservación de bytes y equivalencia de contenido',async db=>{
 const b=await original(db),a=await switchTo(db);assert(a.rev===6);eq(a,await switchTo(db));eq(b,await original(db));eq(await current(db),JSON.parse(b.raw))
})
test('Clientes anteriores y escrituras INSERT, UPDATE y DELETE quedan bloqueados solo en la cuenta activada',async db=>{
 const b=await original(db)
 assert((await oldGET(request(u))).status===426);assert((await oldGET(request('synthetic-B'))).status===200)
 const r=await oldPOST(request(u,'',{expectedUid:u,rev:5,operationId:'operation-test-01',log:JSON.parse(b.raw)},'1'));assert(r.status===426)
 const out=await mcp(request(u,'',{id:1,method:'tools/call',params:{name:'consultar_agenda',arguments:{}}}))
 // Desde B6.3b4 la conexión lee el diario v2; no vuelve al v1 congelado.
 const read=(await out.json()).result;assert(!read.isError);assert(JSON.parse(read.content[0].text).revision!=null)
 for(const s of ["INSERT OR REPLACE INTO diaries(uid,body,rev) VALUES(?,'{}',1)","UPDATE diaries SET rev=rev+1 WHERE uid=?","DELETE FROM diaries WHERE uid=?"])await fails(()=>sql(db,s,u).run())
 eq(b,await original(db))
})
test('Consulta de entidad, fechas, paginación y relaciones con aislamiento de cuentas',async db=>{
 const h=await getHead(db,u),s=await first(db),q=new URLSearchParams({action:'entity',rev:String(h.rev),kind:s.kind,key:s.key})
 const r=await GET(request(u,q));assert(r.status===200);assert(r.headers.get('cache-control').includes('no-store'));eq((await r.json()).row,s)
 assert((await GET(request('synthetic-B',q))).status===409)
 await fails(()=>content(db,'synthetic-B',s.payloadDigest))
 const p=await queryWindow(db,u,h,{kind:'session',order:'date',limit:1})
 assert(p.next&&!p.rows[0].payload)
 const z=await queryWindow(db,u,h,{kind:'session',order:'date',limit:1,cursor:p.next})
 assert(z.rows[0].key!==p.rows[0].key)
 await fails(()=>queryWindow(db,u,h,{kind:'session',order:'rank',cursor:p.next}),409)
 const a=await queryWindow(db,u,h,{target:'plan',dest:idKey(s.payload.pid)})
 assert(a.rows.some(r=>r.kind==='session')&&a.rows.some(r=>r.kind==='occurrence'))
})
test('Comando por API, idempotencia tras pérdida de respuesta y revisión anterior recuperable',async db=>{
 const s=await first(db),c=await edit(db,s,'edición inicial','edit-000000000001')
 const r=await POST(request(u,'',c));if(!r.ok)throw Error(r.status+' '+await r.text())
 const ack=await r.json();assert(ack.rev===7)
 eq(ack,await (await POST(request(u,'',c))).json())
 eq(await entityAt(db,u,6,s.kind,s.key),s)
 const altered=await edit(db,await first(db),'reutilización',c.operationId);assert((await POST(request(u,'',altered))).status===409)
})
test('Dos comandos simultáneos sobre la misma base. Solo se confirma uno y el otro queda en conflicto',async db=>{
 const s=await first(db)
 const a=await edit(db,s,'A','edit-race-00000001'),b=await edit(db,s,'B','edit-race-00000002')
 const rs=await Promise.all([POST(request(u,'',a)),POST(request(u,'',b))]);eq(rs.map(x=>x.status).sort(),[200,409])
 assert((await getHead(db,u)).rev===8)
})
test('Fallo interno de lote revierte cabecera, versión, recibo y contenido en D1',async db=>{
 const s=await first(db),c=await edit(db,s,'forzar fallo','edit-abort-00000001')
 await db.prepare("CREATE TRIGGER test_fail BEFORE INSERT ON aire_versions WHEN NEW.rev=9 BEGIN SELECT RAISE(ABORT,'fallo de prueba'); END;").run()
 try{await fails(()=>executeD1(db,u,c))}finally{await db.prepare("DROP TRIGGER test_fail").run()}
 eq(await first(db),s);assert((await getHead(db,u)).rev===8)
 assert(!await sql(db,'SELECT rev FROM aire_commits WHERE uid=? AND op=?',u,c.operationId).first())
})
test('Integridad del historial, prescripción y dependencias con agenda',async db=>{
 const s=await first(db),p=await entityAt(db,u,8,'plan',idKey(s.payload.pid))
 const c=await cmd(db,[deleteChange(p)],'broken-link-0000001')
 assert((await POST(request(u,'',c))).status===422)
 const x=structuredClone(s.payload);x.prescription[0].min=110
 const change=await cmd(db,[putChange(await reviseEntity(s,{payload:x}),s)],'rewrite-hist-000001')
 assert((await POST(request(u,'',change))).status===422)
 assert((await getHead(db,u)).rev===8)
})
test('Restauración preparada obsoleta bloqueada por una edición posterior',async db=>{
 const backupManifest=await verifyBackup(await exportRevision(db,u,8))
 const j=await prepareRestore(db,u,{generation:'restore-stale-0001',base:8,rev:6,backupManifest})
 await executeD1(db,u,await edit(db,await first(db),'posterior','later-edit-0000001'))
 await fails(()=>activate(db,u,{generation:j.gen,manifest:j.manifest,operationId:'restore-stale-op-01'}),409);assert((await getHead(db,u)).rev===9)
})
test('Restaurar genera una nueva revisión y conserva la anterior y su contenido',async db=>{
 const backup=await exportRevision(db,u,9),backupManifest=await verifyBackup(backup)
 const j=await prepareRestore(db,u,{generation:'restore-valid-0001',base:9,rev:6,backupManifest})
 const ack=await activate(db,u,{generation:j.gen,manifest:j.manifest,operationId:'restore-valid-op-01'})
 assert(ack.rev===10);eq(await current(db),JSON.parse((await original(db)).raw));eq(await reconstruct(backup),await reconstruct(await exportRevision(db,u,9)))
})
test('Alta conjunta de plan, agenda y sesión, en una sola revisión',async db=>{
 const d=await current(db),p=addPlan(d,d.cycles[0].plans[0],null,'Sintético').p,o=schedule(d,p.id,'2026-12-25','10:00'),s=begin(null,p,undefined,o)
 const changes=[]
 for(const [kind,id,body] of [['plan',p.id,p],['occurrence',o.id,o],['session',s.sessionId,s]])changes.push(putChange(await makeEntity({kind,key:idKey(id),rank:100000,payload:JSON.parse(JSON.stringify(body))})))
 const c=await cmd(db,changes,'create-linked-0001');await executeD1(db,u,c)
 const result=await current(db);assert(result.sessions.at(-1).sessionId===s.sessionId&&result.agenda.at(-1).pid===p.id)
})
test('Baja de actividad conserva la revisión anterior y no resucita en la nueva',async db=>{
 const a=await first(db,'activity'),c=await cmd(db,[deleteChange(a)],'delete-activity-01')
 const ack=await executeD1(db,u,c)
 await fails(()=>entityAt(db,u,ack.rev,a.kind,a.key),404)
 eq(await entityAt(db,u,ack.rev-1,a.kind,a.key),a)
 assert((await current(db)).ensayos.length===0)
})
test('Diario sintético superior a 1,5 MB, fragmentación UTF-8 y lectura exacta',async db=>{
 const uid='empty-account',d=fixture();d.preferences='🎺ñ'.repeat(260000)
 const raw=JSON.stringify(d),gen='large-initial-00001'
 assert(byteLength(raw)>1500000)
 const j=await prepareInitial(db,uid,{generation:gen,raw})
 await activate(db,uid,{generation:gen,manifest:j.manifest,operationId:'activate-large-0001'})
 const root=await entityAt(db,uid,1,'root','$root');assert(root.payload.fields.preferences===d.preferences)
 const q=await sql(db,'SELECT max(length(data)) n FROM aire_chunks WHERE uid=?',uid).first();assert(q.n<=131072)
})
test('Acceso a la copia v1 protegida y restauración en v2 sin sobrescribir las ediciones posteriores',async db=>{
 const b=await original(db)
 const answer=await GET(request(u,'action=legacy&rev=5'));assert(answer.ok);eq((await answer.json()).raw,b.raw)
 const h=await getHead(db,u),backup=await exportRevision(db,u,h.rev),backupManifest=await verifyBackup(backup)
 const opts={generation:'recover-legacy-0001',base:h.rev,rev:5,backupManifest}
 await fails(()=>prepareRestore(db,u,opts),409)
 const j=await prepareRestore(db,u,{...opts,legacyDigest:b.digest})
 await activate(db,u,{generation:j.gen,manifest:j.manifest,operationId:'recover-legacy-op-01'})
 eq(await current(db),JSON.parse(b.raw));eq(await reconstruct(backup),await reconstruct(await exportRevision(db,u,h.rev)))
})
test('Páginas desfasadas, fecha corregida, formato de entrada y aislamiento de las copias anteriores',async db=>{
 const h=await getHead(db,u),s=await first(db),date='2024-12-10',r=await reviseEntity(s,{payload:{...s.payload,date}})
 const before=await queryWindow(db,u,h,{kind:'session',order:'date',limit:1})
 const ack=await executeD1(db,u,await cmd(db,[putChange(r,s)],'correct-date-op-001'))
 const newer=await getHead(db,u)
 await fails(()=>queryWindow(db,u,newer,{kind:'session',order:'date',limit:1,cursor:before.next}),409)
 eq((await entityAt(db,u,h.rev,s.kind,s.key)).payload.date,s.payload.date)
 const page=await queryWindow(db,u,newer,{kind:'session',from:date,to:date,order:'date'})
 assert(page.rows.length===1&&page.rows[0].key===s.key&&ack.rev===newer.rev)
 const empty=await GET(request('empty-account','action=legacy&rev=1'));assert(empty.status===404)
 const invalid=await POST(new Request('https://test.invalid/api/v2/diary',{method:'POST',headers:{'oai-authenticated-user-id':u,'x-aire':'2','content-type':'application/json'},body:'{"uid":"synthetic-A","uid":"synthetic-B"}'}));assert(invalid.status===400)
})
test('Fallos de integridad en fragmentos y bloqueo de migración sin los tres protectores',async db=>{
 const id='broken-guard',b=await original(db)
 await sql(db,'INSERT INTO diaries(uid,body,rev) VALUES(?,?,5)',id,b.raw).run()
 await start(db,id)
 await db.prepare('DROP TRIGGER aire_lock_v1_delete').run()
 await fails(()=>switchTo(db,id),503);assert(!await getHead(db,id))
 const s=await first(db)
 await sql(db,'UPDATE aire_chunks SET data=? WHERE uid=? AND digest=? AND seq=0',new Uint8Array([128,127]).buffer,u,s.payloadDigest).run()
 await fails(()=>content(db,u,s.payloadDigest))
 const r=await GET(request(u,new URLSearchParams({action:'entity',kind:s.kind,key:s.key,rev:String((await getHead(db,u)).rev)})));assert(r.status===503)
})
export default {async fetch(req,env){
 const path=new URL(req.url).pathname
 if(path.startsWith('/scale/')){
  try{return new Response(await scale(env.DB,Number(path.split('/')[2])))}catch(e){return new Response(e.stack+' '+e.cause,{status:500})}
 }
 const t=tests[Number(new URL(req.url).pathname.slice(1))]
 if(!t)return new Response(null,{status:204})
 try{await t.fn(env.DB);return new Response(t.label)}catch(e){return new Response(t.label+'\n'+e.stack+'\n'+(e.cause?.message||''),{status:500})}
}}
