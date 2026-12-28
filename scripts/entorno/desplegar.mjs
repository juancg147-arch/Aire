// Actualiza o cierra «aire-pruebas» en Cloudflare. Lo ejecuta GitHub, con la autorización de Juan.
import {spawnSync} from 'node:child_process'
import {appendFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {version} from './version.mjs'
import {person} from './acceso.mjs'
import {NAME,client,place,gate,state,close,outside} from './cloudflare.mjs'
const env=process.env,cli=resolve('node_modules/wrangler/bin/wrangler.js')
const note=x=>{console.log(x);if(env.GITHUB_STEP_SUMMARY)appendFileSync(env.GITHUB_STEP_SUMMARY,x+'\n\n')}
process.on('uncaughtException',e=>{note('## No se ha completado\n\n'+e.message);process.exit(1)})
if(env.GITHUB_ACTIONS!=='true')throw Error('El entorno de pruebas se actualiza solo desde GitHub.')
const missing=['CLOUDFLARE_API_TOKEN','CLOUDFLARE_ACCOUNT_ID','ACCESS_EMAIL'].filter(x=>!env[x]?.trim())
if(missing.length)throw Error('Faltan secretos en GitHub: '+missing.join(', ')+'. Ver docs/ENTORNO_PRUEBAS.md.')
const email=env.ACCESS_EMAIL.trim().toLowerCase(),call=client({token:env.CLOUDFLARE_API_TOKEN.trim(),account:env.CLOUDFLARE_ACCOUNT_ID.trim()})
if(process.argv[2]==='cerrar'){await close(call);note('## Entorno de pruebas cerrado\n\nLa dirección ya no responde. Los datos ficticios se conservan. Para que no se reabra con el próximo cambio, poner `AIRE_PRUEBAS_ACTIVO` a `no`.');process.exit()}
function wrangler(args,{cwd='.',show=true}={}){
 const r=spawnSync(process.execPath,[cli,...args],{cwd,encoding:'utf8'})
 if(show||r.status)console.log(r.stdout+r.stderr)
 if(r.status)throw Error('No se completó: wrangler '+args.slice(0,3).join(' ')+'. Sigue funcionando la versión anterior.')
 return r.stdout
}
// 1. La puerta se crea y se comprueba antes de que haya nada detrás.
const {host,team}=await place(call),aud=await gate(call,{host,email})
console.log('Acceso comprobado: una sola persona.')
// 2. Base de datos propia, solo con datos ficticios.
const find=()=>{const out=wrangler(['d1','list','--json'],{show:false});return JSON.parse(out.slice(out.indexOf('['))).find(x=>x.name===NAME)?.uuid}
let id=find()
if(!id){wrangler(['d1','create',NAME],{show:false});id=find()}
if(!id)throw Error('No se encuentra la base de datos de pruebas.')
const prepared=spawnSync(process.execPath,['scripts/entorno/preparar.mjs'],{stdio:'inherit',env:{...env,AIRE_D1:id,ACCESS_TEAM:team,ACCESS_AUD:aud,ACCESS_WHO:await person(email),CLOUDFLARE_API_TOKEN:'',ACCESS_EMAIL:''}})
if(prepared.status)throw Error('No se pudo preparar el entorno. Sigue funcionando la versión anterior.')
// 3. Actualizar.
const at={cwd:'outputs/entorno'}
wrangler(['d1','migrations','apply','DB','--remote','--config','wrangler.json'],at)
wrangler(['deploy','--config','wrangler.json'],at)
// 4. Mirar desde fuera. Si algo se ve o no se puede confirmar, se cierra.
let look,failure
// Una dirección recién creada puede tardar unos minutos en responder; mientras tanto sigue cerrada.
for(let i=0;i<40;i++){look=await outside(host,team);if(look.open.length||look.guarded)break;await new Promise(r=>setTimeout(r,5000))}
console.log(look.seen.map(x=>x.path+' '+x.status+(x.access?' · entrada privada':'')).join('\n'))
if(look.open.length)failure='Se ve sin identificarse: '+look.open.join(', ')
else if(!look.guarded)failure='No se pudo confirmar la entrada privada'
else{const now=await state(call);if(now.previews_enabled)failure='Las direcciones de vista previa están activas'}
if(failure){await close(call);note('## Entorno de pruebas cerrado por seguridad\n\n'+failure+'.');process.exit(1)}
note('## Entorno de pruebas actualizado\n\n'+version().text+'\n\nhttps://'+host+'\n\nAcceso privado comprobado desde fuera en '+look.seen.length+' direcciones.')
