// AIRE-018 · La puerta de Cloudflare: se crea antes que el entorno, admite a una persona y, ante la duda, cierra.
import assert from 'node:assert/strict'
import {readFileSync as read} from 'node:fs'
import {client,place,gate,close,state,outside,onlyPerson,PATHS} from './entorno/cloudflare.mjs'
const email='persona@example.com',team='equipo.cloudflareaccess.com',host='aire-pruebas.ejemplo.workers.dev',secret='credencial-ficticia'
function cloud({apps=[],sub='ejemplo',org={auth_domain:team},stuck=false}={}){
 const s={apps,open:{enabled:true,previews_enabled:true},calls:[]},ok=x=>Response.json({success:true,result:x}),no=(n,m='no')=>Response.json({success:false,errors:[{code:1,message:m}]},{status:n})
 const load=async(url,o)=>{
  assert(url.startsWith('https://api.cloudflare.com/client/v4/accounts/cuenta/'));assert.equal(o.headers.Authorization,'Bearer '+secret)
  const path=url.split('/accounts/cuenta')[1].split('?')[0],body=o.body&&JSON.parse(o.body);s.calls.push(o.method+' '+path)
  if(path==='/workers/subdomain')return sub?ok({subdomain:sub}):no(404)
  if(path==='/access/organizations')return org?ok(org):no(404)
  if(path==='/access/apps'&&o.method==='GET')return ok(s.apps)
  if(path==='/access/apps'){s.apps.push({id:'nueva',aud:'aud-1',...body});return ok(s.apps.at(-1))}
  if(path.startsWith('/access/apps/'))return ok(s.apps.find(x=>x.id===path.split('/')[3]))
  if(path.endsWith('/subdomain')){if(o.method==='POST'&&!stuck)s.open=body;return ok(s.open)}
  return no(403,'sin permiso')
 }
 return {s,call:client({token:secret,account:'cuenta',load})}
}
{const {call,s}=cloud();assert.deepEqual(await place(call),{host,team});assert.equal(await gate(call,{host,email}),'aud-1')
 assert.equal(s.apps[0].domain,host);assert.deepEqual(s.apps[0].policies[0].include,[{email:{email}}]);await gate(call,{host,email});assert.equal(s.apps.length,1,'repetir no duplica')}
await assert.rejects(place(cloud({sub:null}).call),/workers\.dev/);await assert.rejects(place(cloud({org:null}).call),/Zero Trust/)
await assert.rejects(cloud().call('/otra'),e=>/403.*sin permiso/.test(e.message)&&!e.message.includes(secret))
const app=(policies,x={})=>({id:'a',aud:'aud-1',domain:host,policies,...x}),mine=[{decision:'allow',include:[{email:{email}}]}]
for(const [why,apps] of Object.entries({
 'abierto a todos':[app([{decision:'allow',include:[{everyone:{}}]}])],
 'sin pasar por Access':[app([{decision:'bypass',include:[{everyone:{}}]}])],
 'otra persona añadida':[app([{decision:'allow',include:[{email:{email}},{email:{email:'otra@example.com'}}]}])],
 'todo un dominio':[app([{decision:'allow',include:[{email_domain:{domain:'example.com'}}]}])],
 'segunda regla':[app([...mine,{decision:'non_identity',include:[{any_valid_service_token:{}}]}])],
 'otra persona':[app([{decision:'allow',include:[{email:{email:'otra@example.com'}}]}])],
 'una parte abierta aparte':[app(mine),app([{decision:'bypass',include:[{everyone:{}}]}],{id:'b',domain:host+'/api'})],
 'solo protege una parte':[app(mine,{domain:host+'/api'})],
 'comodín ajeno':[app(mine),app(mine,{id:'c',domain:'*.ejemplo.workers.dev'})]
}))await assert.rejects(gate(cloud({apps}).call,{host,email}),undefined,why)
assert.equal(onlyPerson([],email),false)
{const {call,s}=cloud();await close(call);assert.deepEqual(await state(call),{enabled:false,previews_enabled:false});assert(s.calls.every(x=>!x.startsWith('DELETE')),'cerrar no borra nada')}
await assert.rejects(close(cloud({stuck:true}).call),/a mano/)
const web=f=>outside(host,team,async u=>f(new URL(u).pathname)),enter=()=>new Response(null,{status:302,headers:{location:'https://'+team+'/cdn-cgi/access/login'}})
assert.deepEqual((await web(enter)),{open:[],guarded:true,seen:PATHS.map(path=>({path,status:302,access:true}))})
const leak=await web(p=>p==='/api/log'?Response.json({}):enter());assert.deepEqual(leak.open,['/api/log'])
for(const other of [()=>new Response('',{status:403}),()=>new Response(null,{status:302,headers:{location:'https://otro.example.com/'}}),()=>new Response(null,{status:302,headers:{location:'/offline'}}),()=>{throw Error()}]){const x=await web(other);assert.equal(x.guarded,false);assert.deepEqual(x.open,[])}
// La puerta va antes que el despliegue, y nada apunta a la aplicación publicada.
const code=read('scripts/entorno/desplegar.mjs','utf8'),config=read('scripts/entorno/preparar.mjs','utf8'),flow=read('.github/workflows/entorno-pruebas.yml','utf8')
assert(code.indexOf('await gate(')<code.indexOf("wrangler(['deploy'"));assert(!code.includes('AIRE_LOCAL')&&!config.includes('AIRE_LOCAL'),'el modo local no se despliega')
assert(config.includes("name:'aire-pruebas'")&&config.includes('preview_urls:false')&&config.includes('run_worker_first:true'))
assert(!/uses: actions\/[\w-]+@v/.test(flow)&&!flow.includes('pull_request'),'credencial solo en main y con versiones fijadas')
console.log('OK Entorno en Cloudflare: una persona, puerta antes que contenido y cierre ante cualquier duda.')
