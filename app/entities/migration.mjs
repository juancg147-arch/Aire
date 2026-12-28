// Private maintenance helpers. No route calls these functions. Run from a
// controlled maintenance process, never from an anonymous browser request.
import {importV9,reconstruct,copySnapshot,assemble,ENTITY_FORMAT} from './codec.mjs'
import {canonicalJSON,sha256,CANONICAL_FORMAT,byteLength} from './canonical.mjs'
import {sql,all,getHead,readRows,writeRows,payloadStatements,content,metaColumns,receipt,reject,ref,currentRev} from './d1.mjs'
import {relationsOf} from './repository.mjs'
import {assertKept} from './retention.mjs'
const token=v=>typeof v==='string'&&/^[a-zA-Z0-9_-]{16,80}$/.test(v)
const ordered=rows=>rows.slice().sort((a,b)=>ref(a)<ref(b)?-1:ref(a)>ref(b)?1:0)
export async function fingerprint(s){
 return sha256(canonicalJSON([s.format,s.canonical,s.origin,s.legacyMap,ordered(s.rows).map(r=>[r.kind,r.key,r.digest])]))
}
const job=(db,u,g)=>sql(db,'SELECT * FROM aire_generations WHERE uid=? AND gen=?',u,g).first()
const legacy=(db,u)=>sql(db,'SELECT rev,body FROM diaries WHERE uid=?',u).first()
const pageSize=32
export async function* versionPages(db,u,gen,rev){
 let last=['','']
 for(;;){
  // Resolve latest per key BEFORE filtering tombstones or days.
  const rs=await all(sql(db,`SELECT ${metaColumns} FROM aire_versions AS v WHERE uid=? AND gen=? AND (kind,k)>(?,?) AND rev<=?
  AND rev=(SELECT max(x.rev) FROM aire_versions x WHERE x.uid=v.uid AND x.gen=v.gen AND x.kind=v.kind AND x.k=v.k AND x.rev<=?)
  AND removed=0 ORDER BY kind,k LIMIT ?`,u,gen,...last,rev,rev,pageSize))
  if(!rs.length)return
  yield rs
  if(rs.length<pageSize)return
  last=[rs.at(-1).kind,rs.at(-1).key]
 }
}
async function loadSnapshot(db,u,j,rev,verifyStage=false){
 const rows=[]
 for await(const ms of versionPages(db,u,j.gen,rev)){
  for(const [i,row] of (await readRows(db,u,ms)).entries()){
   const m=ms[i];rows.push(row)
   if(verifyStage){
    const current=await sql(db,'SELECT '+metaColumns+' FROM aire_current WHERE uid=? AND gen=? AND kind=? AND k=?',u,j.gen,m.kind,m.key).first()
    if(canonicalJSON(current)!==canonicalJSON(m))reject(422,'Índice inconsistente')
    const links=await all(sql(db,'SELECT target AS kind,dest AS key,role FROM aire_refs WHERE uid=? AND gen=? AND kind=? AND k=?',u,j.gen,m.kind,m.key))
    const normalized=xs=>canonicalJSON(xs.map(x=>canonicalJSON(x)).sort())
    if(normalized(links)!==normalized(relationsOf(row)))reject(422,'Enlaces inconsistentes')
   }
  }
 }
 const legacyMap=await content(db,u,j.mapping)
 const snapshot={format:ENTITY_FORMAT,canonical:CANONICAL_FORMAT,origin:j.origin,legacyMap,rows}
 assemble(snapshot)
 if(verifyStage){
  const n=await sql(db,'SELECT count(*) AS n FROM aire_current WHERE uid=? AND gen=?',u,j.gen).first()
  if(rows.length!==j.count||n.n!==j.count||await fingerprint(snapshot)!==j.manifest)reject(422,'Manifiesto no válido')
 }
 return snapshot
}
export async function exportRevision(db,u,rev){
 const j=await job(db,u,await assertKept(db,u,rev))
 if(!j||j.state!=='sealed')reject(503,'Generación no válida')
 return loadSnapshot(db,u,j,rev)
}
export async function prepareMigration(db,u,{generation,backup,afterPage}){
 // Require exact verified external source including revision. No implicit
 // activation and no account creation if legacy row is absent or unreadable.
 const l=await legacy(db,u)
 if(!l||!backup||l.rev!==backup.rev||l.body!==backup.raw||backup.digest!==await sha256(l.body))reject(409,'Copia de origen no verificada')
 const {snapshot}=await importV9(l.body)
 return prepare(db,u,{generation,base:l.rev,sourceRev:l.rev,mode:'migration',snapshot,afterPage})
}
export async function prepareRestore(db,u,{generation,rev,base,backupManifest,legacyDigest,afterPage}){
 const head=await getHead(db,u)
 if(!head||head.rev!==base||rev>=base)reject(409,'Base de restauración no válida')
 if(!backupManifest||await fingerprint(await exportRevision(db,u,base))!==backupManifest)reject(409,'Falta copia recuperable del estado actual')
 let snapshot
 const v2=await sql(db,'SELECT gen FROM aire_commits WHERE uid=? AND rev=?',u,rev).first()
 if(v2)snapshot=await exportRevision(db,u,rev)
 else{
  // Legacy downloads with no prior receipt require a separate, explicit
  // verification of the bytes. A mismatched receipt is never overridable.
  const source=await sql(db,'SELECT rev,body,operation_hash AS hash FROM diaries WHERE uid=? AND rev=?',u,rev).first()||
   await sql(db,'SELECT rev,body,body_hash AS hash FROM diary_revisions WHERE uid=? AND rev=?',u,rev).first()
  if(!source)reject(404,'Revisión no disponible')
  if(source.hash&&await sha256((rev-1)+':'+source.body)!==source.hash)reject(422,'Copia antigua con huella incompatible')
  if(!legacyDigest||legacyDigest!==await sha256(source.body))reject(409,'Confirma la huella de la copia antigua')
  snapshot=(await importV9(source.body)).snapshot
 }
 return prepare(db,u,{generation,base,sourceRev:rev,mode:'restore',snapshot,afterPage})
}
export async function verifyBackup(snapshot){const owned=copySnapshot(snapshot);await reconstruct(owned);return fingerprint(owned)}
// Explicitly seed only a confirmed empty account, with an authorized v9 source.
export async function prepareInitial(db,u,{generation,raw,afterPage}){
 if(await legacy(db,u)||await getHead(db,u))reject(409,'La cuenta ya tiene diario')
 const {snapshot}=await importV9(raw)
 return prepare(db,u,{generation,base:0,sourceRev:null,mode:'initial',snapshot,afterPage})
}
// Crea la ficha de una preparación con su correspondencia. Si la cuenta avanza justo antes, la revisión de partida
// queda vacía, no se admite y no se escribe nada.
export async function register(db,u,{generation:g,base,sourceRev,origin,manifest,mapping,count,mode}){
 try{await db.batch([...mapping.writes,sql(db,`INSERT INTO aire_generations(uid,gen,base,source_rev,origin,manifest,mapping,count,progress,state,mode,created)
  VALUES(?1,?2,CASE WHEN ${currentRev('?1')}=?3 THEN ?3 END,?4,?5,?6,?7,?8,0,'preparing',?9,unixepoch()) ON CONFLICT(uid,gen) DO NOTHING`,u,g,base,sourceRev,origin,manifest,mapping.digest,count,mode)])
 }catch(e){await assertBase(db,u,base);throw e}
}
async function assertBase(db,u,base){
 const now=await sql(db,`SELECT ${currentRev('?1')} AS rev`,u).first();if(now.rev!==base)reject(409,'La cuenta cambió')
}
async function prepare(db,u,{generation:g,base,sourceRev,mode,snapshot:s,afterPage}){
 if(!u||!token(g)||!Number.isSafeInteger(base)||base<0||!Number.isSafeInteger(base+1))reject(400,'Trabajo no válido')
 const manifest=await fingerprint(s),mapping=await payloadStatements(db,u,s.legacyMap)
 const rows=ordered(s.rows)
 let j=await job(db,u,g)
 if(!j){await register(db,u,{generation:g,base,sourceRev,origin:s.origin,manifest,mapping,count:rows.length,mode});j=await job(db,u,g)}
 if(j.manifest!==manifest||j.origin!==s.origin||j.base!==base||j.source_rev!==sourceRev||j.mode!==mode||j.mapping!==mapping.digest)reject(409,'La preparación corresponde a otro contenido')
 if(j.state==='sealed')return j
 let offset=j.progress
 while(offset<rows.length){
  const page=[],start=offset
  let size=0
  while(offset<rows.length&&offset-start<40){
   const row=rows[offset],len=byteLength(canonicalJSON(row.payload))
   if(size&&size+len>512*1024)break
   page.push({row});size+=len;offset++
  }
  const writes=await writeRows(db,u,g,base+1,page)
  // An obsolete retry or sealed job fails the entire batch before writing.
  writes.unshift(sql(db,`UPDATE aire_generations SET progress=CASE WHEN progress=? AND state='preparing' AND base=${currentRev('aire_generations.uid')} THEN ? ELSE NULL END WHERE uid=? AND gen=?`,start,offset,u,g))
  try{await db.batch(writes)}catch(e){await assertBase(db,u,base);throw e}
  if(afterPage)await afterPage(offset)
 }
 j=await job(db,u,g)
 await loadSnapshot(db,u,j,base+1,true)
 await sql(db,"UPDATE aire_generations SET state='sealed' WHERE uid=? AND gen=? AND state='preparing' AND progress=count",u,g).run()
 j=await job(db,u,g)
 if(j.state!=='sealed')reject(409,'Preparación incompleta')
 return j
}
export async function activate(db,u,{generation:g,manifest,operationId,sourceRaw,restoreGuard=null}){
 if(!token(g)||!token(operationId)||!u)reject(400,'Confirmación no válida')
 const j=await job(db,u,g)
 if(!j||j.state!=='sealed'||j.manifest!==manifest)reject(409,'Generación sin comprobar')
 const digest=await sha256(canonicalJSON([u,g,j.base,manifest,j.mode,j.source_rev,...(restoreGuard?[restoreGuard.checkpointDigest,restoreGuard.sourceDigest]:[])]))
 const prior=await receipt(db,u,operationId,digest);if(prior)return prior
 const guards=await sql(db,"SELECT count(*) n FROM sqlite_master WHERE type='trigger' AND tbl_name='diaries' AND name IN ('aire_lock_v1_insert','aire_lock_v1_update','aire_lock_v1_delete')").first()
 if(guards.n!==3)reject(503,'Faltan bloqueos de compatibilidad')
 let condition,args
 if(j.mode==='restore'){
  condition='EXISTS(SELECT 1 FROM aire_heads WHERE uid=? AND rev=?)';args=[u,j.base]
  if(restoreGuard){
   condition+=' AND EXISTS(SELECT 1 FROM aire_heads WHERE uid=? AND gen=? AND rev=?) AND (SELECT count(*) FROM aire_proposals WHERE uid=?)=? AND (SELECT count(*) FROM aire_proposal_decisions WHERE uid=?)=? AND (SELECT message FROM notes WHERE uid=?) IS ?'
   args.push(u,restoreGuard.generation,j.base,u,restoreGuard.proposalCount,u,restoreGuard.decisionCount,u,restoreGuard.legacyNote)
  }
 }else{
  condition='NOT EXISTS(SELECT 1 FROM aire_heads WHERE uid=?)';args=[u]
  if(j.mode==='migration'){
   if(typeof sourceRaw!=='string'||await sha256(sourceRaw)!==j.origin)reject(409,'Fuente distinta')
   condition+=' AND EXISTS(SELECT 1 FROM diaries WHERE uid=? AND rev=? AND body=?)'
   args.push(u,j.base,sourceRaw)
  }else if(j.mode==='initial'){condition+=' AND NOT EXISTS(SELECT 1 FROM diaries WHERE uid=?)';args.push(u)}
  else reject(422,'Tipo de trabajo no válido')
 }
 try{
  await db.batch([
   sql(db,`INSERT INTO aire_commits(uid,gen,rev,op,digest,reason,created)
   VALUES(?,?,(SELECT base+1 FROM aire_generations WHERE uid=? AND gen=? AND state='sealed' AND manifest=? AND ${condition}),?,?,?,unixepoch())`,u,g,u,g,manifest,...args,operationId,digest,j.mode),
   sql(db,'INSERT INTO aire_heads(uid,gen,rev) VALUES(?,?,?) ON CONFLICT(uid) DO UPDATE SET gen=excluded.gen,rev=excluded.rev',u,g,j.base+1)
  ])
 }catch(e){
  const prior=await receipt(db,u,operationId,digest);if(prior)return prior
  const head=await getHead(db,u),l=await legacy(db,u)
  if(j.mode==='restore'?head?.rev!==j.base:head||j.mode==='initial'&&l||j.mode==='migration'&&(l?.rev!==j.base||l?.body!==sourceRaw))reject(409,'La cuenta cambió. No se activó la copia.')
  if(restoreGuard){
   const h=await sql(db,`SELECT h.gen AS generation,(SELECT count(*) FROM aire_proposals WHERE uid=h.uid) AS proposalCount,(SELECT count(*) FROM aire_proposal_decisions WHERE uid=h.uid) AS decisionCount,(SELECT message FROM notes WHERE uid=h.uid) AS legacyNote FROM aire_heads h WHERE uid=?`,u).first()
   if(!h||h.generation!==restoreGuard.generation||h.proposalCount!==restoreGuard.proposalCount||h.decisionCount!==restoreGuard.decisionCount||h.legacyNote!==restoreGuard.legacyNote)reject(409,'La bandeja cambió. Descarga una nueva copia antes de restaurar.')
  }
  throw e
 }
 return receipt(db,u,operationId,digest)
}
