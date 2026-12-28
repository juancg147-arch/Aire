// Entorno de pruebas: la misma compilación de Aire, con otra puerta, otra base de datos y
// una persona ficticia. No forma parte de la aplicación publicada.
import app from './server/index.js'
import {opens,session,remaining,DAYS} from './acceso.mjs'
import {gate} from './entrada.mjs'
import {DIARY_LIMIT,currentDiary} from '../../app/persistence.mjs'
import {beginSteps,putStep,finishSteps,goBack} from '../../app/entities/migration-steps.mjs'
const UID='persona-ficticia',TEST='medicion-ficticia',TRIAL='ensayo-ficticio'
const plain=(text,status)=>new Response(text,{status,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}})
const go=headers=>new Response(null,{status:303,headers:{Location:'/','Cache-Control':'no-store',...headers}})
const local=(url,env)=>env.AIRE_LOCAL==='1'&&['127.0.0.1','localhost'].includes(url.hostname)
// Los ejemplos se generan fuera, en el dispositivo o al desplegar: aquí costaban 66 ms por arranque.
// Reiniciar es una revisión más: los otros dispositivos la reciben como cualquier cambio.
async function restart(request,env){
 const body=await request.text();let log
 try{log=body.length<=DIARY_LIMIT?JSON.parse(body):null}catch{}
 if(!log||!currentDiary(log))return plain('Ejemplos no válidos.',400)
 await env.DB.prepare('INSERT INTO diaries(uid,body,rev) VALUES(?,?,1) ON CONFLICT(uid) DO UPDATE SET body=excluded.body,rev=diaries.rev+1,operation_id=NULL,operation_hash=NULL').bind(UID,JSON.stringify(log)).run()
 return Response.json({ok:true})
}
// Ensayo de la ampliación, siempre con su propia persona ficticia.
const TABLES=['aire_proposal_decisions','aire_proposals','aire_refs','aire_current','aire_versions','aire_commits','aire_chunks','aire_payloads','aire_generations','diary_operations','diary_recovery','diary_revisions']
const STEPS={empezar:beginSteps,guardar:putStep,activar:finishSteps,volver:goBack,
 borrar:async(db,u)=>{await db.batch(['aire_heads','diaries',...TABLES].map(t=>db.prepare('DELETE FROM '+t+' WHERE uid=?').bind(u)));return {ok:true}}}
async function trial(request,env){
 let data;try{const raw=await request.text();data=raw.length<2e6?JSON.parse(raw):null}catch{}
 const run=typeof data?.paso==='string'&&Object.hasOwn(STEPS,data.paso)?STEPS[data.paso]:null
 if(!run||!data.datos||typeof data.datos!=='object')return Response.json({message:'Paso no válido.'},{status:400})
 try{return Response.json(await run(env.DB,TRIAL,data.datos),{headers:{'Cache-Control':'no-store'}})}
 catch(e){const known=[400,404,409,413,422].includes(e.status);return Response.json({message:known?e.message:'No se pudo completar el paso.'},{status:known?e.status:503})}
}
const page=request=>(request.method==='GET'||request.method==='HEAD')&&(request.headers.get('Accept')||'').includes('text/html')
async function enter(request,url,env){
 const origin=request.headers.get('Origin')
 if(origin&&origin!==url.origin||Number(request.headers.get('Content-Length')||0)>2000||!/^application\/x-www-form-urlencoded/.test(request.headers.get('Content-Type')||''))return gate({failed:true})
 const key=(await request.formData().catch(()=>null))?.get('clave')
 return typeof key==='string'&&await opens(key,env.CERRADURA)?go({'Set-Cookie':await session(env.CERRADURA)}):gate({failed:true})
}
// El iPhone pide el icono y el nombre de la aplicación sin la sesión. Son lo único visible sin entrar.
const PUBLIC=['/manifest.webmanifest','/icono-180.png','/icono-192.png','/icono-512.png']
async function answer(request,env,ctx){
  const url=new URL(request.url)
  // Sin cerradura, o sin haber entrado, no se muestra nada. Va antes que cualquier archivo o consulta.
  if(!local(url,env)){
   if(!/^[0-9a-f]{64}$/.test(env.CERRADURA||''))return plain('Cerrado.',503)
   if(PUBLIC.includes(url.pathname)&&['GET','HEAD'].includes(request.method))return env.ASSETS.fetch(new Request(new URL(url.pathname,url),{method:request.method}))
   if(url.pathname==='/prueba/entrar'&&request.method==='POST')return enter(request,url,env)
   const left=await remaining(request.headers.get('Cookie'),env.CERRADURA)
   if(!left)return page(request)?gate():plain('Acceso privado.',401)
   // Quien usa Aire a menudo no tiene que volver a escribir la clave.
   if((page(request)||url.pathname==='/api/log'&&request.method==='GET')&&left<DAYS*86400/2){const response=await inside(request,url,env,ctx),headers=new Headers(response.headers);headers.append('Set-Cookie',await session(env.CERRADURA));return new Response(response.body,{status:response.status,headers})}
  }
  return inside(request,url,env,ctx)
}
async function inside(request,url,env,ctx){
  // La entrada de ChatGPT no existe aquí: Aire enlaza con ella cuando hay que volver a identificarse.
  if(['/prueba/entrar','/signin-with-chatgpt'].includes(url.pathname))return go()
  if(url.pathname==='/prueba/version')return Response.json(JSON.parse(env.AIRE_VERSION||'{}'),{headers:{'Cache-Control':'no-store'}})
  if(url.pathname==='/prueba/reiniciar'){
   if(request.method!=='POST'||request.headers.get('x-aire')!=='1')return plain('Petición no válida',405)
   return restart(request,env)
  }
  if(url.pathname==='/prueba/medida'){
   if(request.method!=='POST'||request.headers.get('x-aire')!=='1')return plain('Petición no válida',405)
   await env.DB.batch(['diaries','diary_recovery','diary_revisions','diary_operations'].map(t=>env.DB.prepare('DELETE FROM '+t+' WHERE uid=?').bind(TEST)));return Response.json({ok:true})
  }
  if(url.pathname==='/prueba/ampliar'){
   if(request.method!=='POST'||request.headers.get('x-aire')!=='1'||request.headers.get('x-aire-ensayo')!=='1')return plain('Petición no válida',405)
   return trial(request,env)
  }
  if(url.pathname==='/ensayo'&&page(request))return env.ASSETS.fetch(new Request(new URL('/ensayo/index.html',url),{method:request.method}))
  // El inicio es igual para todas las peticiones: se prepara al desplegar en lugar de generarlo cada vez.
  if(url.pathname==='/'&&page(request)&&!url.search){
   const home=await env.ASSETS.fetch(new Request(new URL('/prueba/inicio.html',url),{method:request.method}))
   if(home.ok)return new Response(home.body,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}})
  }
  if(request.method==='GET'||request.method==='HEAD'){
   const file=await env.ASSETS.fetch(request)
   if(file.status!==404)return file
  }
  // Cualquier identidad que llegue de fuera se descarta.
  const measuring=url.pathname==='/api/log'&&request.headers.get('x-aire-medida')==='1',trying=/^\/api\/(log|v2\/(diary|backup|proposals|restore))$/.test(url.pathname)&&request.headers.get('x-aire-ensayo')==='1',headers=new Headers(request.headers)
  for(const name of [...headers.keys()])if(name.startsWith('oai-')||name.startsWith('cf-access-')||name==='cookie')headers.delete(name)
  headers.set('oai-authenticated-user-id',measuring?TEST:trying?TRIAL:UID);headers.set('oai-authenticated-user-email','persona@example.com')
  return app.fetch(new Request(request,{headers}),env,ctx)
}
export default {
 async fetch(request,env,ctx){
  const response=await answer(request,env,ctx),headers=new Headers(response.headers)
  // Rechazar sin leer lo enviado dejaba la conexión inservible para la petición siguiente.
  if(request.body&&!request.bodyUsed)await (Number(request.headers.get('Content-Length')||0)<2e6?request.arrayBuffer():request.body.cancel()).catch(()=>{})
  headers.set('X-Robots-Tag','noindex, nofollow');headers.set('X-Frame-Options','DENY');headers.set('Referrer-Policy','same-origin');headers.set('X-Content-Type-Options','nosniff')
  return new Response(response.body,{status:response.status,statusText:response.statusText,headers})
 }
}
