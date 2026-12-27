// Local-only test harness. No real user identity, database or production binding.
import {fixture} from './b4-fixture.mjs'
import {GET,POST} from '../app/api/v2/diary/route.ts'
import {prepareInitial,activate,prepareRestore,exportRevision,verifyBackup} from '../app/entities/migration.mjs'
import {getHead} from '../app/entities/d1.mjs'
export default {async fetch(req,env){
 const url=new URL(req.url),uid=req.headers.get('oai-authenticated-user-id')
 try{
  if(url.pathname==='/seed'){
   await env.DB.batch(SQL_MIGRATIONS.map(s=>env.DB.prepare(s)))
   for(const u of ['alpha','beta']){
    const d=fixture()
    d.preferences='🎺ñ'.repeat(100000)
    for(let i=0;i<30;i++)d.ensayos.push({id:'activity-'+i,date:'2025-01-10',type:'Ensayo',title:u+' '+i,future:false})
    const j=await prepareInitial(env.DB,u,{generation:'generation-'+u+'-000001',raw:JSON.stringify(d)})
    await activate(env.DB,u,{generation:j.gen,manifest:j.manifest,operationId:'activation-'+u+'-000001'})
   }
   return Response.json({ok:true})
  }
  if(url.pathname==='/restore'){
   const h=await getHead(env.DB,uid)
   const j=await prepareRestore(env.DB,uid,{generation:'restored-generation-'+uid,rev:1,base:h.rev,backupManifest:await verifyBackup(await exportRevision(env.DB,uid,h.rev))})
   return Response.json(await activate(env.DB,uid,{generation:j.gen,manifest:j.manifest,operationId:'restore-'+uid+'-00000001'}))
  }
  return req.method==='POST'?POST(req):GET(req)
 }catch(e){return new Response(e.stack+' '+e.cause,{status:500})}
}}
