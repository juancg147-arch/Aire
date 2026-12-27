// Private controlled maintenance only. Never callable via MCP or public API.
// A portable file is not a signature: compare its diary to retained server
// revision and its inbox to the account's append-only evidence. Never import
// a receipt from an untrusted file or rewind a proposal decision.
import {verifyPortableBackup,snapshotDigest} from './backup-format.mjs'
import {backupHead,assertBackupHead,ledgerItem} from './backup-server.mjs'
import {exportRevision,prepareRestore,activate} from './migration.mjs'
import {canonicalJSON,sha256} from './canonical.mjs'
import {sql,reject} from './d1.mjs'
const eq=(a,b)=>canonicalJSON(a)===canonicalJSON(b)
async function compareDiary(db,u,b){
 const c=await sql(db,'SELECT gen FROM aire_commits WHERE uid=? AND rev=?',u,b.rev).first()
 if(!c||c.gen!==b.generation)reject(409,'La revisión de origen no está disponible en esta cuenta')
 if(await snapshotDigest(await exportRevision(db,u,b.rev))!==b.manifest.diaryDigest)reject(409,'La copia no coincide con la revisión de la cuenta')
}
async function compareInbox(db,u,h,b,{checkpoint=false}={}){
 if(b.inbox.legacyNote!==h.legacyNote)reject(409,'La nota anterior no coincide con la cuenta')
 for(const x of b.inbox.proposals){
  const row=await sql(db,'SELECT * FROM aire_proposals WHERE uid=? AND id=?',u,x.id).first()
  if(!row)reject(409,'Falta evidencia de una propuesta. Requiere recuperación asistida.')
  const actual=await ledgerItem(db,u,h,row)
  if(!eq({...actual,decision:null},{...x,decision:null})||((checkpoint||x.decision!==null)&&!eq(actual.decision,x.decision)))reject(409,'La evidencia de la propuesta no coincide')
 }
 // An old undecided proposal may have been decided after the source backup.
 // Current ledger and decisions are kept intact.
 if(checkpoint&&(b.manifest.proposalCount!==h.proposalCount||b.manifest.decisionCount!==h.decisionCount))reject(409,'Bandeja incompleta')
}
async function validated(u,source,checkpoint){
 const s=await verifyPortableBackup(source,u),c=await verifyPortableBackup(checkpoint,u)
 if(source.rev>=checkpoint.rev)reject(409,'Selecciona una revisión anterior a la copia de seguridad actual')
 const reviewDigest=await sha256(canonicalJSON([u,s.manifest.digest,c.manifest.digest,'preserve-inbox']))
 return {source:s,checkpoint:c,reviewDigest}
}
async function verifyAgainstAccount(db,u,source,checkpoint){
 const h=await assertBackupHead(db,u,checkpoint.manifest.stamp)
 if(h.rev!==checkpoint.rev||h.generation!==checkpoint.generation)reject(409,'Descarga una nueva copia actual')
 await compareDiary(db,u,source);await compareDiary(db,u,checkpoint)
 await compareInbox(db,u,h,source);await compareInbox(db,u,h,checkpoint,{checkpoint:true})
 await assertBackupHead(db,u,h.stamp)
 return h
}
export async function inspectVerifiedRestore(db,u,{source,checkpoint}){
 const review=await validated(u,source,checkpoint)
 await verifyAgainstAccount(db,u,source,checkpoint)
 return {...review,policy:'restore-diary-preserve-current-inbox'}
}
export async function restoreVerifiedAccount(db,u,{source,checkpoint,reviewDigest,approved,generation,operationId,afterPage}){
 if(approved!==true)reject(403,'Requiere aprobación expresa')
 const review=await validated(u,source,checkpoint)
 if(review.reviewDigest!==reviewDigest)reject(409,'Revisa el origen y la copia actual antes de confirmar')
 const guard={generation:checkpoint.generation,proposalCount:checkpoint.manifest.proposalCount,decisionCount:checkpoint.manifest.decisionCount,legacyNote:checkpoint.inbox.legacyNote,checkpointDigest:checkpoint.manifest.digest,sourceDigest:source.manifest.digest}
 // A lost response after successful activation can be retried exactly, even
 // though the previous checkpoint is no longer the current account head.
 const prior=await sql(db,'SELECT gen FROM aire_commits WHERE uid=? AND op=?',u,operationId).first()
 if(prior){
  const j=await sql(db,'SELECT base,source_rev,manifest,mode FROM aire_generations WHERE uid=? AND gen=?',u,generation).first()
  if(prior.gen!==generation||!j||j.mode!=='restore'||j.base!==checkpoint.rev||j.source_rev!==source.rev||j.manifest!==source.manifest.diaryDigest)reject(409,'Confirmación ya utilizada')
  return activate(db,u,{generation,manifest:j.manifest,operationId,restoreGuard:guard})
 }
 await verifyAgainstAccount(db,u,source,checkpoint)
 const j=await prepareRestore(db,u,{generation,rev:source.rev,base:checkpoint.rev,backupManifest:checkpoint.manifest.diaryDigest,afterPage})
 // CAS also verifies independent ledger changes atomically at activation.
 return activate(db,u,{generation,manifest:j.manifest,operationId,restoreGuard:guard})
}
