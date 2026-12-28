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
export async function works(host,key,commit,{load=fetch,examples}={}){
 const base='https://'+host
 const r=await load(base+'/prueba/entrar',{method:'POST',redirect:'manual',body:new URLSearchParams({clave:key})})
 if(r.status!==303)return 'la clave no abre ('+r.status+')'
 const headers={Cookie:(r.headers.get('set-cookie')||'').split(';')[0]}
 const v=await load(base+'/prueba/version',{headers});if(!v.ok||commit&&(await v.json()).commit!==commit)return 'todavía responde otra versión'
 let d=await load(base+'/api/log',{headers}),x=d.ok&&await d.json()
 if(x&&x.rev===0&&examples){const r=await load(base+'/prueba/reiniciar',{method:'POST',headers:{...headers,'x-aire':'1'},body:examples()});if(!r.ok)return 'no se pueden cargar los ejemplos ('+r.status+')';d=await load(base+'/api/log',{headers});x=d.ok&&await d.json()}
 if(!x?.log?.sessions)return 'el diario ficticio no responde ('+d.status+')'
 return ''
}
// Versión que está sirviendo Cloudflare y vuelta a ella si la nueva no funciona.
const DEPLOYMENTS='/workers/scripts/'+NAME+'/deployments'
export async function current(call){
 const list=(await call(DEPLOYMENTS).catch(e=>{if(e.status===404)return null;throw e}))?.deployments
 return list?.[0]?.versions?.find(x=>x.percentage===100)?.version_id||null
}
export const goBack=(call,id)=>call(DEPLOYMENTS+'?force=true',{method:'POST',body:{strategy:'percentage',versions:[{version_id:id,percentage:100}],annotations:{'workers/message':'Vuelta automática a la versión anterior'}}})
// Prueba de carga con un usuario ficticio aparte, en Cloudflare: ¿caben leer y guardar en el límite gratuito?
export async function measure(host,key,diaries,{load=fetch,times=8}={}){
 const base='https://'+host,r=await load(base+'/prueba/entrar',{method:'POST',redirect:'manual',body:new URLSearchParams({clave:key})})
 if(r.status!==303)throw Error('La clave no abre.')
 const headers={Cookie:(r.headers.get('set-cookie')||'').split(';')[0],'x-aire':'1','x-aire-medida':'1'},clean=()=>load(base+'/prueba/medida',{method:'POST',headers}),rows=[]
 const timed=async f=>{const t=Date.now(),x=await f();const text=await x.text();return {ok:x.ok,status:x.status,ms:Date.now()-t,text}}
 const sum=list=>({fallos:list.filter(x=>!x.ok).length,estados:[...new Set(list.map(x=>x.status))].join(' '),ms:list.map(x=>x.ms).sort((a,b)=>a-b)[list.length>>1]})
 try{
  for(const {name,log} of diaries){
   await clean();const saves=[],reads=[];let rev=0
   for(let i=0;i<times;i++){
    const x=await timed(()=>load(base+'/api/log',{method:'POST',headers,body:JSON.stringify({expectedUid:'medicion-ficticia',rev,operationId:crypto.randomUUID(),log})}));saves.push(x);if(x.ok)rev++
    reads.push(await timed(()=>load(base+'/api/log',{headers})))
   }
   rows.push({name,bytes:JSON.stringify(log).length,save:sum(saves),read:sum(reads)})
  }
 }finally{await clean()}
 return rows
}
// Lo mismo con el diario por piezas: ampliar, abrir en un dispositivo nuevo, guardar y restaurar.
export async function measurePieces(host,key,log,{load=fetch,times=8}={}){
 const [{migrateFromDevice},{openEnlarged},{memoryStorage},{canonicalJSON}]=await Promise.all([import('../../app/entities/migration-steps.mjs'),import('../../app/entities/enlarged.mjs'),import('../b63b3-memory.mjs'),import('../../app/entities/canonical.mjs')])
 const base='https://'+host,r=await load(base+'/prueba/entrar',{method:'POST',redirect:'manual',body:new URLSearchParams({clave:key})})
 if(r.status!==303)throw Error('La clave no abre.')
 const me={Cookie:(r.headers.get('set-cookie')||'').split(';')[0],'x-aire-medida':'1'},clean=()=>load(base+'/prueba/medida',{method:'POST',headers:{...me,'x-aire':'1'}}),raw=JSON.stringify(log),phases=[]
 const fetcher=async(path,o={})=>{const t=Date.now(),x=await load(base+path,{method:o.method,body:o.body,headers:{...o.headers,...me}}),body=await x.arrayBuffer();phases.at(-1).list.push({ok:x.ok,status:x.status,ms:Date.now()-t});return new Response(body,{status:x.status,headers:x.headers})}
 const phase=async(name,f)=>{phases.push({name,list:[]});try{return await f()}catch(e){phases.at(-1).error=e.message.slice(0,200);throw e}}
 const send=async(paso,datos)=>{const x=await fetcher('/prueba/ampliar',{method:'POST',headers:{'x-aire':'1','content-type':'application/json'},body:JSON.stringify({paso,datos})}),d=await x.json().catch(()=>({}));if(!x.ok)throw Error('Paso «'+paso+'»: '+x.status);return d}
 const local={length:0,key:()=>null,getItem:()=>null,setItem(){},removeItem(){}},open=async()=>{const x=await openEnlarged({name:'medida',fetcher,device:null,local,storage:await memoryStorage({name:'medida-'+crypto.randomUUID()})});return {...x,first:await x.repository.open()}}
 try{
  await clean();await phase('Preparar',async()=>{const x=await fetcher('/api/log',{method:'POST',headers:{'x-aire':'1'},body:JSON.stringify({expectedUid:'medicion-ficticia',rev:0,operationId:crypto.randomUUID(),log})});if(!x.ok)throw Error('Guardar: '+x.status)});phases.pop()
  await phase('Ampliar',()=>migrateFromDevice({raw,rev:1,send}))
  const x=await phase('Abrir en un dispositivo nuevo',open);let d=x.first.diary
  await phase('Guardar una sesión',async()=>{for(let i=0;i<times;i++){d.sessions.at(-1).takeaway='Medida '+i;d=(await x.repository.commit(d)).diary??d;const y=await x.repository.sync();if(y.status!=='confirmed')throw Error('Sin confirmar');d=y.diary??d}})
  await phase('Restaurar una copia',async()=>{const copy=await x.repository.readCopy(raw);const y=await copy.apply();if(canonicalJSON(y.diary.sessions)!==canonicalJSON(JSON.parse(raw).sessions))throw Error('La copia no coincide')})
 }catch(e){if(!phases.at(-1)?.error)throw e}finally{await clean()}
 return phases.map(({name,list,error})=>{const ms=list.map(x=>x.ms).sort((a,b)=>a-b);return {name,error,peticiones:list.length,fallos:list.filter(x=>!x.ok).length,estados:[...new Set(list.map(x=>x.status))].join(' '),ms:ms[ms.length>>1]||0,peor:ms.at(-1)||0,total:ms.reduce((a,b)=>a+b,0)}})
}
export const tablePieces=rows=>'| Diario por piezas | Peticiones | Resultado | Mediana | La más lenta | En total |\n| --- | --- | --- | --- | --- | --- |\n'+rows.map(x=>'| '+[x.name,x.peticiones,x.error?'No se completó: '+x.error:x.fallos?x.fallos+' fallos ('+x.estados+')':'Sin fallos',x.ms+' ms',x.peor+' ms',(x.total/1000).toFixed(1)+' s'].join(' | ')+' |').join('\n')
export const table=rows=>'| Diario ficticio | Guardar | Leer |\n| --- | --- | --- |\n'+rows.map(x=>'| '+x.name+' · '+Math.round(x.bytes/1000)+' KB | '+[x.save,x.read].map(y=>(y.fallos?y.fallos+' fallos ('+y.estados+')':'Sin fallos')+' · '+y.ms+' ms').join(' | ')+' |').join('\n')
// CPU real según Cloudflare. Necesita el permiso opcional «Account Analytics: leer».
export async function usage({token,account,load=fetch,now=new Date()}){
 const day=now.toISOString().slice(0,10),query='query($a:string!,$d:Date!,$n:string!){viewer{accounts(filter:{accountTag:$a}){workersInvocationsAdaptive(limit:100,filter:{scriptName:$n,date:$d}){sum{requests errors} quantiles{cpuTimeP50 cpuTimeP99} dimensions{status}}}}}'
 try{
  const x=await (await load('https://api.cloudflare.com/client/v4/graphql',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({query,variables:{a:account,d:day,n:NAME}})})).json()
  if(x.errors?.length)return null
  return x.data.viewer.accounts[0].workersInvocationsAdaptive.map(r=>({status:r.dimensions.status,requests:r.sum.requests,errors:r.sum.errors,p50:r.quantiles.cpuTimeP50/1000,p99:r.quantiles.cpuTimeP99/1000}))
 }catch{return null}
}
