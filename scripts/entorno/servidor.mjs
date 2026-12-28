// Entorno de pruebas: la misma compilación de Aire, con otra puerta, otra base de datos y
// una persona ficticia. No forma parte de la aplicación publicada.
import app from './server/index.js'
import {allowed} from './acceso.mjs'
import {previewFixture} from '../preview-fixture.mjs'
import {today} from '../../app/model.js'
const UID='persona-ficticia'
const plain=(text,status)=>new Response(text,{status,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}})
const local=(url,env)=>env.AIRE_LOCAL==='1'&&['127.0.0.1','localhost'].includes(url.hostname)
async function seed(db,{reset=false}={}){
 const body=JSON.stringify(previewFixture(today()))
 await db.prepare('INSERT INTO diaries(uid,body,rev) VALUES(?,?,1) ON CONFLICT(uid) DO NOTHING').bind(UID,body).run()
 // Reiniciar es una revisión más: los otros dispositivos la reciben como cualquier cambio.
 if(reset)await db.prepare('UPDATE diaries SET body=?,rev=rev+1,operation_id=NULL,operation_hash=NULL WHERE uid=?').bind(body,UID).run()
}
let seeded=false
async function answer(request,env,ctx){
  const url=new URL(request.url)
  // Sin configurar el acceso, o sin identificarse, no se muestra nada.
  if(!local(url,env)){
   if(!env.ACCESS_TEAM||!env.ACCESS_AUD||!env.ACCESS_WHO)return plain('El entorno de pruebas todavía no tiene configurado el acceso privado.',503)
   if(!await allowed(request.headers.get('Cf-Access-Jwt-Assertion'),{team:env.ACCESS_TEAM,audience:env.ACCESS_AUD,who:env.ACCESS_WHO}))return plain('Acceso privado.',403)
  }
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
  for(const name of [...headers.keys()])if(name.startsWith('oai-')||name.startsWith('cf-access-'))headers.delete(name)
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
