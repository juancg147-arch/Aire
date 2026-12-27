import {makePortableBackup} from './backup-format.mjs'
import {canonicalJSON,sha256} from './canonical.mjs'
import {ENTITY_FORMAT,verifyEntity,entityRef} from './codec.mjs'
import {CANONICAL_FORMAT} from './canonical.mjs'
const invalid=msg=>{throw Object.assign(Error(msg),{code:'INVALID'})}
const account=(actual,uid)=>{if(actual!==uid)throw Object.assign(Error('La cuenta cambió'),{code:'LOCKED'})}
export function createBackupTransport(uid,{fetcher=fetch,endpoint='/api/v2/backup'}={}){
 async function request(q){
  const r=await fetcher(endpoint+'?'+new URLSearchParams(q),{credentials:'same-origin',cache:'no-store'})
  if(r.redirected)throw Object.assign(Error('La sesión requiere verificación'),{status:401})
  if(!r.ok){let msg;try{msg=(await r.json()).message}catch{}throw Object.assign(Error(msg||'No se pudo comprobar la copia'),{status:r.status})}
  const x=await r.json()
  if(x.uid!==uid)throw Object.assign(Error('La cuenta cambió'),{code:'LOCKED'})
  return x
 }
 return {head:()=>request({action:'head'}),page:(stamp,after)=>request({action:'ledger',stamp,...(after?{after}:{})})}
}
// Use a complete local confirmed snapshot if it matches the fixed server
// revision, comparing every row digest with the immutable server pages.
// Larger / missing rows use the ordinary entity endpoint only if necessary.
export async function collectAccountBackup(uid,remote,backup,{local=null,onProgress=()=>{}}={}){
 const h=await backup.head()
 const m=await remote.manifest(h.rev,null)
 account(h.uid,uid);account(m.uid,uid)
 if(!Number.isSafeInteger(m.count)||m.count<1||m.rev!==h.rev||m.generation!==h.generation||m.base!==null||m.scope!==await sha256(canonicalJSON([uid,h.generation,h.rev,null]))||await sha256(canonicalJSON(m.legacyMap))!==m.mapping)invalid('Cabecera o mapa de copia incorrectos')
 const locallyConfirmed=local?.head?.rev===h.rev&&local?.head?.generation===h.generation?new Map(local.snapshot.rows.map(r=>[entityRef(r.kind,r.key),r])):new Map()
 const rows=[],seen=new Set();let cursor=null
 do{
  const p=await remote.page(h.rev,null,cursor)
  account(p.uid,uid)
  if(p.rev!==h.rev||p.generation!==h.generation||p.scope!==m.scope||p.base!==null||!Array.isArray(p.rows)||p.rows.length>20)invalid('Página de registros incorrecta')
  for(const entry of p.rows){
   const key=entityRef(entry.kind,entry.key)
   if(seen.has(key)||entry.removed)invalid('Registro repetido o eliminado')
   seen.add(key)
   let row=locallyConfirmed.get(key)
   if(row?.digest!==entry.digest)row=entry.row
   if(!row){const e=await remote.entity(h.rev,entry.kind,entry.key);account(e.uid,uid);if(e.rev!==h.rev)invalid('Revisión incorrecta');row=e.row}
   await verifyEntity(row)
   if(row.kind!==entry.kind||row.key!==entry.key||row.digest!==entry.digest)invalid('Registro o huella incorrectos')
   rows.push(row)
  }
  if(p.next&&(!p.rows.length||canonicalJSON(cursor)===canonicalJSON(p.next)||p.next.scope!==m.scope||p.next.kind!==p.rows.at(-1).kind||p.next.key!==p.rows.at(-1).key))invalid('Cursor de registros incorrecto')
  cursor=p.next
  if(rows.length>m.count||(cursor&&rows.length>=m.count))invalid('Recuento incorrecto')
  onProgress({phase:'diary',done:rows.length,total:m.count})
 }while(cursor)
 if(rows.length!==m.count)invalid('Diario incompleto')
 const proposals=[],ids=new Set();let after=null
 do{
  const p=await backup.page(h.stamp,after)
  account(p.uid,uid)
  if(p.stamp!==h.stamp||!Array.isArray(p.proposals)||p.proposals.length>10)invalid('Página de propuestas incorrecta')
  for(const x of p.proposals){if(ids.has(x.id)||after!==null&&x.id<=after)invalid('Propuesta repetida');ids.add(x.id);proposals.push(x)}
  if(p.next&&(!p.proposals.length||p.next!==p.proposals.at(-1).id||p.next===after))invalid('Cursor de propuestas incorrecto')
  after=p.next
  if(proposals.length>h.proposalCount||(after&&proposals.length>=h.proposalCount))invalid('Recuento incorrecto')
  onProgress({phase:'proposals',done:proposals.length,total:h.proposalCount})
 }while(after)
 const b=await makePortableBackup({uid,generation:h.generation,rev:h.rev,snapshot:{format:ENTITY_FORMAT,canonical:CANONICAL_FORMAT,origin:m.origin,legacyMap:m.legacyMap,rows},inbox:{proposals,legacyNote:h.legacyNote}})
 if(b.manifest.stamp!==h.stamp||b.manifest.proposalCount!==h.proposalCount||b.manifest.decisionCount!==h.decisionCount||(await backup.head()).stamp!==h.stamp)invalid('La cuenta cambió durante la descarga. Vuelve a intentarlo.')
 return b
}
