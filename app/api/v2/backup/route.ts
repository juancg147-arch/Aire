import {env} from 'cloudflare:workers'
import {backupHead,backupLedgerPage} from '../../../entities/backup-server.mjs'
export const dynamic='force-dynamic'
const reply=(data:any,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store'}})
export async function GET(req:Request){
 const uid=req.headers.get('oai-authenticated-user-id')
 if(!uid)return reply({message:'Inicia sesión'},401)
 const db=env.DB!,q=new URL(req.url).searchParams
 try{
  if(q.get('action')==='ledger')return reply(await backupLedgerPage(db,uid,q.get('stamp'),q.get('after') as any))
  if(q.get('action')==='head'||!q.has('action'))return reply(await backupHead(db,uid))
  return reply({message:'Acción no válida'},400)
 }catch(e:any){
  const status=[400,401,403,404,409,413,422].includes(e.status)?e.status:503
  return reply({message:status===503?'No se pudo verificar la copia.':e.message},status)
 }
}
