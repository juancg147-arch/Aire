// Entorno de pruebas: la misma compilación de Aire, con otra puerta, otra base de datos y
// una persona ficticia. No forma parte de la aplicación publicada.
import app from './server/index.js'
import {opens,session,remaining,DAYS} from './acceso.mjs'
import {gate} from './entrada.mjs'
import {previewFixture} from '../preview-fixture.mjs'
import {today} from '../../app/model.js'
const UID='persona-ficticia'
const plain=(text,status)=>new Response(text,{status,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}})
const go=headers=>new Response(null,{status:303,headers:{Location:'/','Cache-Control':'no-store',...headers}})
const local=(url,env)=>env.AIRE_LOCAL==='1'&&['127.0.0.1','localhost'].includes(url.hostname)
async function seed(db,{reset=false}={}){
 const body=JSON.stringify(previewFixture(today()))
 await db.prepare('INSERT INTO diaries(uid,body,rev) VALUES(?,?,1) ON CONFLICT(uid) DO NOTHING').bind(UID,body).run()
 // Reiniciar es una revisión más: los otros dispositivos la reciben como cualquier cambio.
 if(reset)await db.prepare('UPDATE diaries SET body=?,rev=rev+1,operation_id=NULL,operation_hash=NULL WHERE uid=?').bind(body,UID).run()
}
let seeded=false
const page=request=>(request.method==='GET'||request.method==='HEAD')&&(request.headers.get('Accept')||'').includes('text/html')
async function enter(request,url,env){
 const origin=request.headers.get('Origin')
 if(origin&&origin!==url.origin||Number(request.headers.get('Content-Length')||0)>2000||!/^application\/x-www-form-urlencoded/.test(request.headers.get('Content-Type')||''))return gate({failed:true})
 const key=(await request.formData().catch(()=>null))?.get('clave')
 return typeof key==='string'&&await opens(key,env.CERRADURA)?go({'Set-Cookie':await session(env.CERRADURA)}):gate({failed:true})
}
async function answer(request,env,ctx){
  const url=new URL(request.url)
  // Sin cerradura, o sin haber entrado, no se muestra nada. Va antes que cualquier archivo o consulta.
  if(!local(url,env)){
   if(!/^[0-9a-f]{64}$/.test(env.CERRADURA||''))return plain('Cerrado.',503)
   if(url.pathname==='/prueba/entrar'&&request.method==='POST')return enter(request,url,env)
   const left=await remaining(request.headers.get('Cookie'),env.CERRADURA)
   if(!left)return page(request)?gate():plain('Acceso privado.',401)
   // Quien usa Aire a menudo no tiene que volver a escribir la clave.
   if(page(request)&&left<DAYS*86400/2){const response=await inside(request,url,env,ctx),headers=new Headers(response.headers);headers.append('Set-Cookie',await session(env.CERRADURA));return new Response(response.body,{status:response.status,headers})}
  }
  return inside(request,url,env,ctx)
}
async function inside(request,url,env,ctx){
  // La entrada de ChatGPT no existe aquí: Aire enlaza con ella cuando hay que volver a identificarse.
  if(['/prueba/entrar','/signin-with-chatgpt'].includes(url.pathname))return go()
  if(url.pathname==='/prueba/version')return Response.json(JSON.parse(env.AIRE_VERSION||'{}'),{headers:{'Cache-Control':'no-store'}})
  if(url.pathname==='/prueba/reiniciar'){
   if(request.method!=='POST'||request.headers.get('x-aire')!=='1')return plain('Petición no válida',405)
   await seed(env.DB,{reset:true});return Response.json({ok:true})
  }
  if(request.method==='GET'||request.method==='HEAD'){
   const file=await env.ASSETS.fetch(request)
   if(file.status!==404)return file
  }
  if(!seeded){await seed(env.DB);seeded=true}
  // Cualquier identidad que llegue de fuera se descarta.
  const headers=new Headers(request.headers)
  for(const name of [...headers.keys()])if(name.startsWith('oai-')||name.startsWith('cf-access-')||name==='cookie')headers.delete(name)
  headers.set('oai-authenticated-user-id',UID);headers.set('oai-authenticated-user-email','persona@example.com')
  const response=await app.fetch(new Request(request,{headers}),env,ctx)
  if(!/^text\/html/.test(response.headers.get('Content-Type')||''))return response
  return new HTMLRewriter().on('head',{element(x){x.append('<script src="/prueba/barra.js" defer></script>',{html:true})}}).transform(response)
}
export default {
 async fetch(request,env,ctx){
  const response=await answer(request,env,ctx),headers=new Headers(response.headers)
  headers.set('X-Robots-Tag','noindex, nofollow');headers.set('X-Frame-Options','DENY');headers.set('Referrer-Policy','same-origin');headers.set('X-Content-Type-Options','nosniff')
  return new Response(response.body,{status:response.status,statusText:response.statusText,headers})
 }
}
