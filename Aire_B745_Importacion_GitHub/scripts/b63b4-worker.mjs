import {fixture} from './b4-fixture.mjs'
import {GET,POST} from '../app/api/v2/diary/route.ts'
import {prepareInitial,activate} from '../app/entities/migration.mjs'
export default {async fetch(req,env){
 try{
  if(new URL(req.url).pathname==='/seed'){
   await env.DB.batch(SQL_MIGRATIONS.map(s=>env.DB.prepare(s)))
   for(const u of ['alpha','beta']){
    const d=fixture();d.ensayos.push({date:'2025-01-10',type:'Ensayo',title:'Registro anterior sin ID',future:false})
    const j=await prepareInitial(env.DB,u,{generation:'generation-'+u+'-000001',raw:JSON.stringify(d)})
    await activate(env.DB,u,{generation:j.gen,manifest:j.manifest,operationId:'activation-'+u+'-000001'})
   }
   return Response.json({ok:true})
  }
  return req.method==='POST'?POST(req):GET(req)
 }catch(e){return new Response(e.stack+' '+e.cause,{status:500})}
}}
