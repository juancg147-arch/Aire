// Actualiza «aire-pruebas» en Cloudflare. Lo ejecuta GitHub; necesita la autorización de Juan.
import {spawnSync} from 'node:child_process'
import {appendFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {version} from './version.mjs'
const name='aire-pruebas',env=process.env,cli=resolve('node_modules/wrangler/bin/wrangler.js')
if(env.GITHUB_ACTIONS!=='true')throw Error('El entorno de pruebas se actualiza solo desde GitHub.')
if(!env.CLOUDFLARE_API_TOKEN||!env.CLOUDFLARE_ACCOUNT_ID)throw Error('Faltan CLOUDFLARE_API_TOKEN o CLOUDFLARE_ACCOUNT_ID. Ver docs/ENTORNO_PRUEBAS.md.')
function wrangler(args,{cwd='.',show=true}={}){
 const r=spawnSync(process.execPath,[cli,...args],{cwd,encoding:'utf8'})
 if(show||r.status)console.log(r.stdout+r.stderr)
 if(r.status)throw Error('No se completó: wrangler '+args.slice(0,3).join(' '))
 return r.stdout
}
const find=()=>{const out=wrangler(['d1','list','--json'],{show:false});return JSON.parse(out.slice(out.indexOf('['))).find(x=>x.name===name)?.uuid}
let id=find()
if(!id){wrangler(['d1','create',name],{show:false});id=find()}
if(!id)throw Error('No se encuentra la base de datos de pruebas.')
const prepared=spawnSync(process.execPath,['scripts/entorno/preparar.mjs'],{stdio:'inherit',env:{...env,AIRE_D1:id,CLOUDFLARE_API_TOKEN:''}})
if(prepared.status)throw Error('No se pudo preparar el entorno.')
const at={cwd:'outputs/entorno'}
wrangler(['d1','migrations','apply','DB','--remote','--config','wrangler.json'],at)
const url=wrangler(['deploy','--config','wrangler.json'],at).match(/https:\/\/aire-pruebas\.[\w.-]+\.workers\.dev/)?.[0]
if(!url)throw Error('Cloudflare no ha indicado la dirección del entorno.')
// Desde fuera, sin identificarse, no debe verse nada.
let closed=false
for(let i=0;i<6&&!closed;i++){
 const checks=await Promise.all(['/','/api/log','/demo/'].map(x=>fetch(url+x,{redirect:'manual'}).then(r=>r.status,()=>0)))
 console.log('Sin identificarse: '+checks.join(', '))
 if(checks.includes(200))throw Error('El entorno responde sin identificarse. Revisar el acceso.')
 closed=checks.every(x=>[302,401,403,503].includes(x));if(!closed)await new Promise(r=>setTimeout(r,5000))
}
if(!closed)throw Error('No se pudo confirmar que el entorno esté cerrado.')
const ready=env.ACCESS_TEAM&&env.ACCESS_AUD
appendFileSync(env.GITHUB_STEP_SUMMARY,'## Entorno de pruebas actualizado\n\n'+version().text+'\n\n'+url+'\n\n'+(ready?'Acceso privado configurado.':'**Falta configurar el acceso privado.** Hasta entonces está cerrado. Pasos en docs/ENTORNO_PRUEBAS.md.')+'\n')
