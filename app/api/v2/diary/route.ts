import {env} from 'cloudflare:workers'
import {getHead,queryWindow,entityAt,executeD1,all,sql} from '../../../entities/d1.mjs'
import {replicaManifest,replicaPage} from '../../../entities/replica-server.mjs'
import {parseStrictJSON} from '../../../entities/canonical.mjs'
import {MAX_INLINE_BYTES} from '../../../entities/repository.mjs'
export const dynamic='force-dynamic'
const headers={'Cache-Control':'private, no-store'}
const reply=(data:any,status=200)=>Response.json(data,{headers,status})
async function run(req:Request,write:boolean){
 const uid=req.headers.get('oai-authenticated-user-id')
 if(!uid)return reply({message:'Inicia sesión'},401)
 const db=env.DB!
 try{
  if(write){
   if(req.headers.get('x-aire')!=='2'||!/^application\/json(?:;|$)/i.test(req.headers.get('content-type')||''))return reply({message:'Petición no válida'},403)
   const reader=req.body?.getReader()
   if(!reader)return reply({message:'Falta el comando'},400)
   const decoder=new TextDecoder('utf-8',{fatal:true})
   let size=0,raw='',command
   try{
    while(true){
     const {value,done}=await reader.read()
     if(done)break
     size+=value.length
     if(size>MAX_INLINE_BYTES){await reader.cancel();return reply({message:'Requiere preparación por lotes'},413)}
     raw+=decoder.decode(value,{stream:true})
    }
    command=parseStrictJSON(raw+decoder.decode())
    if(!command||typeof command!=='object')throw Error()
   }catch{return reply({message:'Comando no válido'},400)}
   return reply(await executeD1(db,uid,command))
  }
  const h=await getHead(db,uid)
  if(!h)return reply({message:'Cuenta pendiente de migración'},409)
  const q=new URL(req.url).searchParams,action=q.get('action')||'head'
  if(action==='head')return reply({uid,...h})
  const rev=Number(q.get('rev'))
  if(!Number.isSafeInteger(rev)||rev<1||rev>h.rev)return reply({message:'Revisión inválida'},400)
  if(action==='legacy'){
   const source=await sql(db,'SELECT body FROM diaries WHERE uid=? AND rev=?',uid,rev).first() as any
   const past=source||await sql(db,'SELECT body FROM diary_revisions WHERE uid=? AND rev=?',uid,rev).first() as any
   if(!past)return reply({message:'Copia no disponible'},404)
   return reply({uid,rev,raw:past.body,format:'legacy',downloadOnly:true})
  }
  if(action==='replica-manifest'||action==='replica-page'){
   const base=q.has('base')?Number(q.get('base')):null
   let cursor=null
   try{if(q.has('cursor')){cursor=parseStrictJSON(q.get('cursor'));if(!cursor||typeof cursor!=='object'||Array.isArray(cursor))throw Error()}}catch{return reply({message:'Cursor inválido'},400)}
   return reply(action==='replica-manifest'?await replicaManifest(db,uid,rev,base as any):await replicaPage(db,uid,rev,base as any,cursor))
  }
  if(action==='entity')return reply({uid,rev,row:await entityAt(db,uid,rev,q.get('kind'),q.get('key'))})
  if(rev!==h.rev)return reply({message:'Actualiza la consulta'},409)
  if(action==='history'){
   const before=Number(q.get('before')||h.rev+1)
   if(!Number.isSafeInteger(before)||before<1)return reply({message:'Página inválida'},400)
   const revisions=await all(sql(db,'SELECT rev,reason,created FROM aire_commits WHERE uid=? AND rev<? AND rev<=? ORDER BY rev DESC LIMIT 50',uid,before,h.rev))
   const legacy=await all(sql(db,'SELECT rev FROM diaries WHERE uid=? AND rev<? UNION SELECT rev FROM diary_revisions WHERE uid=? AND rev<? ORDER BY rev DESC LIMIT 50',uid,before,uid,before))
   return reply({uid,rev,revisions,legacy})
  }
  if(action!=='window'&&action!=='relations')return reply({message:'Acción no válida'},400)
  let cursor=null
  try{if(q.has('cursor')){cursor=parseStrictJSON(q.get('cursor'));if(!cursor||typeof cursor!=='object'||typeof cursor.key!=='string')throw Error()}}catch{return reply({message:'Cursor inválido'},400)}
  const filter=action==='window'?{kind:q.get('kind'),parent:q.get('parent'),from:q.get('from'),to:q.get('to'),order:q.get('order')||'rank'}:{target:q.get('target'),dest:q.get('dest')}
  return reply(await queryWindow(db,uid,h,{...filter,cursor,limit:Number(q.get('limit')||25)}))
 }catch(err:any){
  const status=[400,403,404,409,413,422].includes(err.status)?err.status:503
  return reply({message:status===503?'No se pudo confirmar la operación. Conserva tu borrador.':err.message},status)
 }
}
export const GET=(req:Request)=>run(req,false)
export const POST=(req:Request)=>run(req,true)
