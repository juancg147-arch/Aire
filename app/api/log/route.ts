import {validBackup} from '../../practice.mjs'
import {DIARY_LIMIT,bytes,currentDiary,operationIdOK,revisionOK} from '../../persistence.mjs'
import {hashText,revisionNumber} from '../../recovery.mjs'
import {env} from 'cloudflare:workers'
export const dynamic='force-dynamic'
const headers={'Cache-Control':'private,no-store'}
function reply(data:any,status=200){return Response.json(data,{status,headers})}
function authenticated(req:Request){return req.headers.get('oai-authenticated-user-id') || (import.meta.env.DEV?'preview':null)}
async function digest(text:string){
 const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))
 return Array.from(new Uint8Array(b),n=>n.toString(16).padStart(2,'0')).join('')
}
// Un diario que coincide con la huella de su último guardado ya se validó entonces: no hace falta
// volver a interpretarlo entero. Sin huella, o si no coincide, se valida como siempre.
async function sealed(row:{rev:number,body:string,operation_hash?:string|null}|null){return !!row&&revisionOK(row.rev)&&row.rev>0&&!!row.operation_hash&&await digest((row.rev-1)+':'+row.body)===row.operation_hash}
export async function GET(req:Request){
 const u=authenticated(req)
 if(!u)return reply({message:'Inicia sesión'},401)
 try{
  const db=env.DB!
  if(await db.prepare('SELECT rev FROM aire_heads WHERE uid=?').bind(u).first())return reply({message:'Actualiza Aire para consultar este diario.'},426)
  const query=new URL(req.url).searchParams
  if(query.has('history')||query.has('revision')){
   // History never returns another user's metadata or body. Keep list small.
   const active=await db.prepare('SELECT rev FROM diaries WHERE uid=?').bind(u).first<any>()
   const currentRev=active?.rev||0
   if(!revisionOK(currentRev))return reply({message:'Revisión de cuenta no válida.'},422)
   if(query.has('history')){
    if(query.get('history')!=='1'||query.has('revision'))return reply({message:'Consulta no válida.'},400)
    const result=await db.prepare('SELECT rev,captured_at AS capturedAt,reason,protected,length(CAST(body AS BLOB)) AS bytes FROM diary_revisions WHERE uid=? AND rev>0 AND rev<? ORDER BY rev DESC LIMIT 100').bind(u,currentRev).all<any>()
    return reply({uid:u,currentRev,revisions:result.results.map(r=>({...r,protected:r.protected===1}))})
   }
   const rev=revisionNumber(query.get('revision'))
   if(rev===null)return reply({message:'Revisión no válida.'},400)
   const r=await db.prepare('SELECT rev,body,body_hash FROM diary_revisions WHERE uid=? AND rev=? AND rev<?').bind(u,rev,currentRev).first<any>()
   if(!r)return reply({message:'Revisión no disponible.'},404)
   const raw=r.body,digest=await hashText(raw)
   const integrity=r.body_hash?(await hashText((rev-1)+':'+raw)===r.body_hash?'verified':'mismatch'):'unchecked'
   let restorable=false
   try{restorable=integrity!=='mismatch'&&bytes(raw)<=DIARY_LIMIT&&validBackup(JSON.parse(raw))}catch{}
   // Return the exact bytes even when verification fails, for a manual recovery.
   return reply({uid:u,currentRev,rev,raw,digest,restorable,integrity})
  }
  if(query.get('recovery')==='1'){
   const r=await db.prepare("SELECT body,rev FROM diary_recovery WHERE uid=?").bind(u).first<any>()
   if(!r)return reply({uid:u,log:null,rev:null})
   const log=JSON.parse(r.body)
   if(!validBackup(log)||!revisionOK(r.rev)||r.rev===0)return reply({message:'La copia anterior requiere revisión.'},422)
   return reply({uid:u,rev:r.rev,log})
  }
  const r=await db.prepare("SELECT body,rev,operation_hash FROM diaries WHERE uid=?").bind(u).first<any>(),m=await db.prepare("SELECT message FROM notes WHERE uid=?").bind(u).first<any>()
  if(await sealed(r)){
   const text='{"uid":'+JSON.stringify(u)+',"rev":'+r.rev+',"log":'+r.body+(m?.message===undefined?'':',"message":'+JSON.stringify(m.message))+'}'
   return new Response(text,{headers:{...headers,'Content-Type':'application/json'}})
  }
  const log=r?JSON.parse(r.body):null
  if(r&&(!log||!validBackup(log)||!revisionOK(r.rev)||r.rev===0))return reply({message:'El diario de la cuenta requiere revisión. No se sustituirá.'},422)
  return reply({uid:u,rev:r?.rev||0,log,message:m?.message})
 }catch{return reply({message:'No se pudo leer el diario de la cuenta.'},503)}
}
export async function POST(req:Request){
 const u=authenticated(req)
 if(!u||req.headers.get('x-aire')!=='1')return reply({message:'Cuenta no confirmada.'},403)
 let data:any
 try{
  const raw=await req.text()
  if(new TextEncoder().encode(raw).length>DIARY_LIMIT+4096)return reply({message:'La copia supera el límite.'},413)
  data=JSON.parse(raw)
 }catch{return reply({message:'Petición no válida.'},400)}
 if(!data||data.expectedUid!==u)return reply({message:'La cuenta cambió o la versión de Aire no es compatible. No se guardó.'},403)
 const {rev,log,operationId}=data
 if(!revisionOK(rev)||!revisionOK(rev+1)||!operationIdOK(operationId)||!currentDiary(log))return reply({message:'Diario, revisión u operación no válidos.'},400)
 const body=JSON.stringify(log),hash=await digest(rev+':'+body),db=env.DB!
 const receipt=()=>db.prepare('SELECT digest,base_rev,rev FROM diary_operations WHERE uid=? AND operation_id=?').bind(u,operationId).first<any>()
 // Return a prior receipt if the same operation reached the server despite loss of its response.
 async function acknowledge(prior:any){
  if(prior.digest!==hash||prior.base_rev!==rev)return reply({message:'Identificador de operación incompatible.'},409)
  const r=await db.prepare('SELECT rev FROM diaries WHERE uid=?').bind(u).first<any>()
  if(!r||!revisionOK(r.rev)||r.rev<prior.rev)return reply({message:'No se pudo confirmar la revisión.'},503)
  return reply({uid:u,operationId,rev:prior.rev,latestRev:r.rev})
 }
 try{
  if(await db.prepare('SELECT rev FROM aire_heads WHERE uid=?').bind(u).first())return reply({message:'Actualiza Aire. Conserva tu borrador anterior.'},426)
  // Refuse to acknowledge a write when the additive recovery migration was not installed.
  await db.prepare('SELECT rev FROM diary_revisions WHERE uid=? LIMIT 1').bind(u).first()
  // The trigger is the last statement of migration 0002. A table alone
  // is not sufficient: interrupted installation must fail closed.
  const trigger=await db.prepare("SELECT name FROM sqlite_master WHERE type='trigger' AND name=? AND tbl_name='diaries'").bind('diary_revisions_before_change').first<any>()
  if(!trigger)return reply({message:'La protección de revisiones no está instalada. Conserva tu borrador.'},503)
  const prior=await receipt()
  if(prior)return await acknowledge(prior)
  if(rev===0)await db.prepare('INSERT OR IGNORE INTO diaries(uid,body,rev,operation_id,operation_hash) VALUES(?,?,1,?,?)').bind(u,body,operationId,hash).run()
  else{
   // A concurrent retry can already have committed; check its receipt below.
   // Do not replace even syntactically valid but schema-invalid server data.
   const before=await db.prepare("SELECT body,rev,operation_hash FROM diaries WHERE uid=?").bind(u).first<any>()
   if(before&&before.rev===rev){
    let previous
    const trusted=await sealed(before)
    if(!trusted)try{previous=JSON.parse(before.body)}catch{return reply({message:'El diario existente requiere revisión. No se sustituyó.'},422)}
    if(!trusted&&(!validBackup(previous)||bytes(previous)>DIARY_LIMIT))return reply({message:'El diario existente requiere revisión. No se sustituyó.'},422)
    await db.prepare("UPDATE diaries SET body=?,rev=rev+1,operation_id=?,operation_hash=? WHERE uid=? AND rev=? AND body=?").bind(body,operationId,hash,u,rev,before.body).run()
   }
  }
  // Trigger creates receipt and prior revision atomically, including concurrent replays.
  const stored=await receipt()
  if(stored)return await acknowledge(stored)
  return reply({message:'La cuenta tiene otra revisión. Conserva tu borrador.'},409)
 }catch{
  // Fail closed on missing migration, unexpected SQL error or malformed old data.
  return reply({message:'El servidor no pudo confirmar el guardado. Conserva tu borrador.'},503)
 }
}
