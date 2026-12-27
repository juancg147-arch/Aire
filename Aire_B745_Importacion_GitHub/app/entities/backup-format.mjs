// Portable, revision-pinned confirmed account backup. No local pending branch
// or earlier database revisions are silently included or treated as confirmed.
import {canonicalJSON,sha256,digestOK,byteLength} from './canonical.mjs'
import {reconstruct,entityRef} from './codec.mjs'
export const BACKUP_FORMAT='aire-account-backup-1'
const int=x=>Number.isSafeInteger(x)&&x>=0
const text=x=>typeof x==='string'&&x.length>0
const token=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{16,80}$/.test(x)
const exact=(x,keys)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k))
const check=(ok,message='Copia incompleta o no válida')=>{if(!ok)throw Object.assign(Error(message),{code:'INVALID',status:422})}
const hash=x=>sha256(canonicalJSON(x))
export const backupStamp=({uid,generation,rev,proposalCount,decisionCount,legacyNote})=>hash([uid,generation,rev,proposalCount,decisionCount,legacyNote])
export async function snapshotDigest(s){
 const rows=s.rows.map(r=>({ref:entityRef(r.kind,r.key),row:[r.kind,r.key,r.digest]})).sort((a,b)=>a.ref<b.ref?-1:a.ref>b.ref?1:0)
 return hash([s.format,s.canonical,s.origin,s.legacyMap,rows.map(r=>r.row)])
}
export async function verifyLedgerItem(x,maxRev){
 check(exact(x,['id','generation','baseRev','created','digest','body','decision'])&&token(x.id)&&text(x.generation)&&int(x.baseRev)&&x.baseRev>0&&x.baseRev<=maxRev&&int(x.created)&&digestOK(x.digest),'Identidad de propuesta incorrecta')
 check(exact(x.body,['texto','cambios','review'])&&text(x.body.texto)&&x.body.texto.length<=3000&&Array.isArray(x.body.cambios)&&x.body.cambios.length<=12&&Array.isArray(x.body.review)&&x.body.review.length===x.body.cambios.length&&byteLength(canonicalJSON(x.body))<=32768&&await hash(x.body)===x.digest,'Contenido de propuesta alterado')
 const d=x.decision
 if(d!==null){
  check(exact(d,['kind','selection','digest','created','rev','operationId','commandDigest','receipt'])&&['applied','rejected','reviewed'].includes(d.kind)&&Array.isArray(d.selection)&&int(d.created)&&digestOK(d.digest)&&await hash([x.digest,d.kind,d.selection])===d.digest,'Decisión de propuesta alterada')
  if(d.kind==='applied'){
   const r=d.receipt
   check(d.selection.length>0&&d.selection.length<=x.body.cambios.length&&int(d.rev)&&d.rev===x.baseRev+1&&d.rev<=maxRev&&token(d.operationId)&&digestOK(d.commandDigest)&&exact(r,['rev','generation','operationId','digest'])&&r.rev===d.rev&&r.generation===x.generation&&r.operationId===d.operationId&&r.digest===d.commandDigest,'Recibo de decisión no válido')
   const indices=new Set()
   for(const z of d.selection){check(Number.isInteger(z?.index)&&z.index>=0&&z.index<x.body.cambios.length&&!indices.has(z.index),'Selección duplicada o incorrecta');indices.add(z.index)}
  }else check(d.selection.length===0&&d.rev===null&&d.operationId===null&&d.commandDigest===null&&d.receipt===null&&(d.kind!=='reviewed'||!x.body.cambios.length),'Decisión sin aplicación incorrecta')
 }
 return x
}
const desc=x=>[x.id,x.generation,x.baseRev,x.created,x.digest,x.decision]
async function calculate(b,expectedUid){
 check(exact(b,['format','uid','generation','rev','snapshot','inbox','manifest'])&&b.format===BACKUP_FORMAT&&text(b.uid)&&b.uid===expectedUid&&text(b.generation)&&int(b.rev)&&b.rev>0,'Copia de otra cuenta o formato')
 check(exact(b.inbox,['proposals','legacyNote'])&&Array.isArray(b.inbox.proposals)&&(b.inbox.legacyNote===null||typeof b.inbox.legacyNote==='string'),'Bandeja incompleta')
 const diary=await reconstruct(b.snapshot)
 const ids=new Set(),proposals=b.inbox.proposals
 let decisionCount=0
 for(const x of proposals){
  await verifyLedgerItem(x,b.rev)
  check(!ids.has(x.id),'Identidad de propuesta duplicada')
  ids.add(x.id);if(x.decision)decisionCount++
 }
 const stamp=await backupStamp({uid:b.uid,generation:b.generation,rev:b.rev,proposalCount:proposals.length,decisionCount,legacyNote:b.inbox.legacyNote})
 const diaryDigest=await snapshotDigest(b.snapshot)
 const fields={stamp,diaryDigest,entityCount:b.snapshot.rows.length,proposalCount:proposals.length,decisionCount}
 const digest=await hash([b.format,b.uid,b.generation,b.rev,fields,proposals.slice().sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0).map(desc)])
 return {manifest:{...fields,digest},summary:{sessions:diary.sessions.length,plans:diary.cycles.reduce((n,c)=>n+c.plans.length,0)+diary.standalone.length,activities:diary.ensayos.length,proposals:proposals.length,decisions:decisionCount}}
}
export async function makePortableBackup({uid,generation,rev,snapshot,inbox}){
 const b={format:BACKUP_FORMAT,uid,generation,rev,snapshot,inbox,manifest:null}
 const {manifest}=await calculate(b,uid)
 return {...b,manifest}
}
export async function verifyPortableBackup(b,uid){
 const v=await calculate(b,uid)
 check(canonicalJSON(b.manifest)===canonicalJSON(v.manifest),'Huella o recuento de copia incorrecto')
 return {uid,rev:b.rev,generation:b.generation,...v}
}
