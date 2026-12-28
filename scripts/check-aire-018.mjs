// AIRE-018 · Cloudflare: nada sube sin cerradura y, ante la duda, se cierra.
import assert from 'node:assert/strict'
import {readFileSync as read} from 'node:fs'
import {client,place,close,state,outside,works,PATHS} from './entorno/cloudflare.mjs'
import {gate} from './entorno/entrada.mjs'
const host='aire-pruebas.ejemplo.workers.dev',secret='credencial-ficticia'
function cloud({sub='ejemplo',stuck=false}={}){
 const s={open:{enabled:true,previews_enabled:true},calls:[]},ok=x=>Response.json({success:true,result:x}),no=(n,m='no')=>Response.json({success:false,errors:[{code:1,message:m}]},{status:n})
 const load=async(url,o)=>{
  assert(url.startsWith('https://api.cloudflare.com/client/v4/accounts/cuenta/'));assert.equal(o.headers.Authorization,'Bearer '+secret)
  const path=url.split('/accounts/cuenta')[1],body=o.body&&JSON.parse(o.body);s.calls.push(o.method+' '+path)
  if(path==='/workers/subdomain')return sub?ok({subdomain:sub}):no(404)
  if(path==='/workers/scripts/aire-pruebas/subdomain'){if(o.method==='POST'&&!stuck)s.open=body;return ok(s.open)}
  return no(403,'sin permiso')
 }
 return {s,call:client({token:secret,account:'cuenta',load})}
}
assert.equal(await place(cloud().call),host);await assert.rejects(place(cloud({sub:null}).call),/workers\.dev/)
await assert.rejects(cloud().call('/otra'),e=>/403.*sin permiso/.test(e.message)&&!e.message.includes(secret))
{const {call,s}=cloud();await close(call);assert.deepEqual(await state(call),{enabled:false,previews_enabled:false});assert(s.calls.every(x=>!x.startsWith('DELETE')),'cerrar no borra nada')}
await assert.rejects(close(cloud({stuck:true}).call),/a mano/)
// Mirada desde fuera.
const web=f=>outside(host,async(u,o)=>f(new URL(u).pathname,o))
{const x=await web(()=>gate());assert(x.guarded);assert.deepEqual(x.open,[]);assert(x.seen.length>PATHS.length*2)}
for(const [why,leak] of [['se ve',()=>Response.json({})],['redirige',()=>new Response(null,{status:303,headers:{location:'/'}})]]){const x=await web(p=>p==='/api/log'?leak():gate());assert.deepEqual(x.open,['/api/log'],why)}
{const x=await web((p,o)=>o.headers?.Cookie?Response.json({}):gate());assert(x.open.length,'una sesión inventada no puede abrir')}
{const x=await web(p=>p==='/prueba/entrar'?new Response('',{status:401,headers:{'set-cookie':'x=1'}}):gate());assert(!x.guarded,'una clave equivocada no recibe sesión')}
for(const other of [()=>new Response('',{status:404}),()=>new Response('',{status:503}),()=>{throw Error()}]){const x=await web(other);assert.equal(x.guarded,false);assert.deepEqual(x.open,[])}
// Con la clave.
const inside=(over={})=>async(u,o)=>{const p=new URL(u).pathname;if(over[p])return over[p]();if(p==='/prueba/entrar')return new Response(null,{status:303,headers:{'set-cookie':'a=b; Path=/'}});assert.equal(o.headers.Cookie,'a=b');return Response.json(p==='/prueba/version'?{commit:'abc'}:{log:{sessions:[]}})}
assert.equal(await works(host,'k','abc',inside()),'');assert.match(await works(host,'k','otro',inside()),/otra versión/);assert.match(await works(host,'k','abc',inside({'/prueba/entrar':()=>gate()})),/no abre/);assert.match(await works(host,'k','abc',inside({'/api/log':()=>new Response('',{status:500})})),/500/)
// La puerta no cuenta qué hay detrás y no ejecuta nada.
const door=gate({failed:true}),html=await door.text();assert.equal(door.status,401);assert(!/<script|aire ·|trompeta/i.test(html));assert.match(door.headers.get('content-security-policy'),/default-src 'none'/)
const code=read('scripts/entorno/desplegar.mjs','utf8'),config=read('scripts/entorno/preparar.mjs','utf8'),flow=read('.github/workflows/entorno-pruebas.yml','utf8'),server=read('scripts/entorno/servidor.mjs','utf8')
assert(code.includes("'--secrets-file'")&&!config.includes('CERRADURA'),'la cerradura sube como secreto, con el contenido')
assert(!code.includes('AIRE_LOCAL')&&!config.includes('AIRE_LOCAL'),'el modo local no se despliega')
assert(server.indexOf('await remaining(')<server.indexOf('env.ASSETS.fetch')&&server.indexOf('await remaining(')<server.indexOf('app.fetch('))
assert(config.includes("name:'aire-pruebas'")&&config.includes('preview_urls:false')&&config.includes('run_worker_first:true'))
assert(!/uses: actions\/[\w-]+@v/.test(flow)&&!flow.includes('pull_request'),'credencial solo en main y con versiones fijadas')
console.log('OK Entorno en Cloudflare: cerradura con el contenido y cierre ante cualquier duda.')
