// Explicit, read-only backup export. A single SQL statement pins the head and
// counts of append-only inbox tables (including decisions that don't edit
// the diary). Each page rechecks the stamp: no partial/mixed export succeeds.
import {all,sql,reject} from './d1.mjs'
import {backupStamp,verifyLedgerItem} from './backup-format.mjs'
import {digestOK,parseStrictJSON,byteLength,canonicalJSON} from './canonical.mjs'
export async function backupHead(db,u){
 const h=await sql(db,`SELECT h.gen AS generation,h.rev,
 (SELECT count(*) FROM aire_proposals WHERE uid=h.uid) AS proposalCount,
 (SELECT count(*) FROM aire_proposal_decisions WHERE uid=h.uid) AS decisionCount,
 (SELECT message FROM notes WHERE uid=h.uid) AS legacyNote
 FROM aire_heads h WHERE h.uid=?`,u).first()
 if(!h)reject(409,'Cuenta pendiente de migración')
 const out={uid:u,...h}
 return {...out,stamp:await backupStamp(out)}
}
export async function assertBackupHead(db,u,stamp){
 const h=await backupHead(db,u)
 if(!digestOK(stamp)||h.stamp!==stamp)reject(409,'La cuenta o las propuestas cambiaron. Vuelve a descargar la copia.')
 return h
}
export async function ledgerItem(db,u,h,row){
 const d=await sql(db,'SELECT * FROM aire_proposal_decisions WHERE uid=? AND id=?',u,row.id).first()
 let decision=null
 if(d){
  let r=null
  if(d.operation_id){
   const c=await sql(db,'SELECT gen AS generation,rev,op AS operationId,digest FROM aire_commits WHERE uid=? AND op=?',u,d.operation_id).first()
   if(!c)reject(503,'Falta recibo de una decisión')
   r=c
  }
  decision={kind:d.decision,selection:parseStrictJSON(d.selection),digest:d.digest,created:d.created,rev:d.rev,operationId:d.operation_id,commandDigest:d.command_digest,receipt:r}
 }
 return verifyLedgerItem({id:row.id,generation:row.gen,baseRev:row.base_rev,created:row.created,digest:row.digest,body:parseStrictJSON(row.body),decision},h.rev)
}
export async function backupLedgerPage(db,u,stamp,after=null){
 const h=await assertBackupHead(db,u,stamp)
 if(after!==null&&(typeof after!=='string'||!/^[A-Za-z0-9_-]{16,80}$/.test(after)))reject(400,'Cursor no válido')
 const rows=await all(sql(db,'SELECT * FROM aire_proposals WHERE uid=? AND id>? ORDER BY id LIMIT 11',u,after??''))
 const proposals=[];let bytes=0
 for(const row of rows.slice(0,10)){
  const item=await ledgerItem(db,u,h,row),size=byteLength(canonicalJSON(item))
  if(size>96*1024)reject(413,'Propuesta demasiado extensa para exportar')
  if(proposals.length&&bytes+size>256*1024)break
  proposals.push(item);bytes+=size
 }
 await assertBackupHead(db,u,stamp)
 return {uid:u,stamp,proposals,next:rows.length>proposals.length?proposals.at(-1).id:null}
}
