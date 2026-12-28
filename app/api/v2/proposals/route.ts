import {env} from 'cloudflare:workers'
import {getHead} from '../../../entities/d1.mjs'
import {getProposal,listProposals,decideProposal} from '../../../entities/proposals.mjs'
import {parseStrictJSON} from '../../../entities/canonical.mjs'
export const dynamic='force-dynamic'
const reply=(data:any,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store'}})
async function run(req:Request,write:boolean){
 const uid=req.headers.get('oai-authenticated-user-id')
 if(!uid)return reply({message:'Inicia sesión'},401)
 const db=env.DB!
 try{
  const h=await getHead(db,uid)
  if(!h)return reply({message:'Cuenta pendiente de migración'},409)
  if(write){
   if(req.headers.get('x-aire-proposal')!=='2'||!/^application\/json(?:;|$)/i.test(req.headers.get('content-type')||''))return reply({message:'Requiere revisión en Aire'},403)
   const reader=req.body?.getReader(),decoder=new TextDecoder('utf-8',{fatal:true})
   if(!reader)return reply({message:'Falta la decisión'},400)
   let raw='',size=0,a
   try{
    while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>65536){await reader.cancel();return reply({message:'Decisión demasiado extensa'},413)}raw+=decoder.decode(value,{stream:true})}
    a=parseStrictJSON(raw+decoder.decode())
   }catch{return reply({message:'Decisión no válida'},400)}
   return reply({uid,...await decideProposal(db,uid,a)})
  }
  const q=new URL(req.url).searchParams,id=q.get('id')
  return reply({uid,...(id?await getProposal(db,uid,h,id):await listProposals(db,uid,h,{before:q.get('before') as any}))})
 }catch(e:any){
  const status=[400,403,404,409,413,422].includes(e.status)?e.status:503
  return reply({message:status===503?'No se pudo confirmar. Actualiza la bandeja antes de repetir.':e.message},status)
 }
}
export const GET=(req:Request)=>run(req,false)
export const POST=(req:Request)=>run(req,true)
