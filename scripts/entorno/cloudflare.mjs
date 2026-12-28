// Puerta privada del entorno de pruebas en Cloudflare. Sin dependencias, para poder probarla sin red.
export const NAME='aire-pruebas',TITLE='Aire · Pruebas'
const api='https://api.cloudflare.com/client/v4/accounts/'
export function client({token,account,load=fetch}){
 return async function call(path,{method='GET',body}={}){
  const r=await load(api+account+path,{method,headers:{Authorization:'Bearer '+token,...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})})
  const data=await r.json().catch(()=>null)
  // Solo se muestran el código y el texto de Cloudflare; nunca la petición ni la credencial.
  if(!r.ok||!data?.success)throw Object.assign(Error('Cloudflare '+method+' '+path.split('?')[0]+' · '+r.status+' '+(data?.errors||[]).map(x=>x.code+' '+x.message).join('; ')),{status:r.status})
  return data.result
 }
}
// Dirección permanente y equipo de acceso, tal como los eligió Juan.
export async function place(call){
 const sub=(await call('/workers/subdomain').catch(e=>{if(e.status===404)return null;throw e}))?.subdomain
 if(!sub)throw Error('Falta elegir el subdominio workers.dev: abrir Workers & Pages en Cloudflare.')
 const team=(await call('/access/organizations').catch(e=>{if(e.status===404)return null;throw e}))?.auth_domain
 if(!/^[a-z0-9-]+\.cloudflareaccess\.com$/.test(team||''))throw Error('Falta crear el equipo de Zero Trust en Cloudflare.')
 return {host:NAME+'.'+sub+'.workers.dev',team}
}
const hosts=app=>[app.domain,...(app.self_hosted_domains||[]),...(app.destinations||[]).map(x=>x.uri)].filter(Boolean).map(x=>x.replace(/^https?:\/\//,''))
const covers=(app,host)=>hosts(app).some(x=>x===host||x.startsWith(host+'/')||x.startsWith('*'))
// Una única regla: permitir ese correo. Cualquier otra cosa se considera abierta de más.
export function onlyPerson(policies,email){
 if(policies?.length!==1)return false
 const [p]=policies,[rule]=p.include||[]
 return p.decision==='allow'&&p.include.length===1&&Object.keys(rule).join()==='email'&&rule.email?.email?.toLowerCase()===email&&!(p.exclude?.length)
}
export async function gate(call,{host,email}){
 const list=async()=>(await call('/access/apps?per_page=100')).filter(x=>covers(x,host))
 const wanted={name:TITLE,domain:host,type:'self_hosted',session_duration:'720h',app_launcher_visible:false,http_only_cookie_attribute:true,same_site_cookie_attribute:'lax',policies:[{name:'Solo Juan',decision:'allow',include:[{email:{email}}]}]}
 let found=await list()
 if(!found.length){await call('/access/apps',{method:'POST',body:wanted});found=await list()}
 // Otra regla sobre la misma dirección podría abrir una parte: se detiene y lo revisa una persona.
 if(found.length!==1||hosts(found[0]).some(x=>x!==host))throw Error('Hay más de una regla de acceso para el entorno. Revisarlas en Zero Trust → Access.')
 const app=await call('/access/apps/'+found[0].id),policies=app.policies?.length?app.policies:await call('/access/apps/'+app.id+'/policies')
 if(!onlyPerson(policies,email))throw Error('El acceso no está limitado al correo autorizado. Revisarlo en Zero Trust → Access.')
 if(!app.aud)throw Error('Cloudflare no ha indicado el identificador de la aplicación de acceso.')
 return app.aud
}
export const state=call=>call('/workers/scripts/'+NAME+'/subdomain')
export async function close(call){
 await call('/workers/scripts/'+NAME+'/subdomain',{method:'POST',body:{enabled:false,previews_enabled:false}})
 const now=await state(call);if(now.enabled||now.previews_enabled)throw Error('Cloudflare no confirma el cierre. Desactivar workers.dev a mano en aire-pruebas.')
}
export const PATHS=['/','/index.html','/api/log','/api/v2/diary','/mcp','/demo/index.html','/offline.html','/aire-sw.js','/prueba/version','/prueba/limpiar.html']
// Desde fuera y sin identificarse. Abierto: se ha visto algo. Protegido: todo lleva a la entrada de Access.
export async function outside(host,team,load=fetch){
 const seen=await Promise.all(PATHS.map(async path=>{
  try{const r=await load('https://'+host+path,{redirect:'manual'});return {path,status:r.status,access:r.status===302&&new URL(r.headers.get('location'),'https://'+host).hostname===team}}catch{return {path,status:0,access:false}}
 }))
 return {open:seen.filter(x=>x.status>=200&&x.status<300).map(x=>x.path),guarded:seen.every(x=>x.access),seen}
}
