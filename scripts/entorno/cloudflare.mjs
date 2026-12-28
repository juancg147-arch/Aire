// Puerta privada del entorno de pruebas en Cloudflare. Sin dependencias, para poder probarla sin red.
import {COOKIE} from './acceso.mjs'
export const NAME='aire-pruebas'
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
// Dirección permanente, tal como la eligió Juan.
export async function place(call){
 const sub=(await call('/workers/subdomain').catch(e=>{if(e.status===404)return null;throw e}))?.subdomain
 if(!/^[a-z0-9-]+$/.test(sub||''))throw Error('Falta elegir el nombre workers.dev: abrir Workers & Pages en Cloudflare.')
 return NAME+'.'+sub+'.workers.dev'
}
export const state=call=>call('/workers/scripts/'+NAME+'/subdomain')
export async function close(call){
 await call('/workers/scripts/'+NAME+'/subdomain',{method:'POST',body:{enabled:false,previews_enabled:false}})
 const now=await state(call);if(now.enabled||now.previews_enabled)throw Error('Cloudflare no confirma el cierre. Desactivar workers.dev a mano en aire-pruebas.')
}
export const PATHS=['/','/index.html','/api/log','/api/v2/diary','/mcp','/demo/index.html','/offline.html','/aire-sw.js','/prueba/version','/prueba/limpiar.html']
const FORGED=COOKIE+'='+(Math.floor(Date.now()/1000)+3600)+'.'+'0'.repeat(64)
// Desde fuera: sin nada, con una sesión inventada y con una clave equivocada. Todo debe quedar en la puerta.
export async function outside(host,load=fetch){
 const tries=PATHS.flatMap(path=>[[path,{}],[path,{headers:{Accept:'text/html',Cookie:FORGED}}]])
 tries.push(['/prueba/entrar',{method:'POST',body:new URLSearchParams({clave:'esta-no-es-la-clave-0123456789'})}],['/prueba/reiniciar',{method:'POST',headers:{'x-aire':'1'}}],['/api/log',{method:'POST',body:'{}'}])
 const seen=await Promise.all(tries.map(async([path,options])=>{
  try{const r=await load('https://'+host+path,{redirect:'manual',...options});return {path,status:r.status,shut:r.status===401&&!r.headers.get('set-cookie')}}catch{return {path,status:0,shut:false}}
 }))
 return {open:[...new Set(seen.filter(x=>x.status>=200&&x.status<400).map(x=>x.path))],guarded:seen.every(x=>x.shut),seen}
}
// Con la clave: la versión es la recién subida y el diario ficticio responde. No muestra su contenido.
export async function works(host,key,commit,load=fetch){
 const base='https://'+host
 const r=await load(base+'/prueba/entrar',{method:'POST',redirect:'manual',body:new URLSearchParams({clave:key})})
 if(r.status!==303)return 'la clave no abre ('+r.status+')'
 const headers={Cookie:(r.headers.get('set-cookie')||'').split(';')[0]}
 const v=await load(base+'/prueba/version',{headers});if(!v.ok||(await v.json()).commit!==commit)return 'todavía responde otra versión'
 const d=await load(base+'/api/log',{headers});if(!d.ok||!(await d.json()).log?.sessions)return 'el diario ficticio no responde ('+d.status+')'
 return ''
}
