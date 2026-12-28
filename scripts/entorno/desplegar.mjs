// Actualiza o cierra «aire-pruebas» en Cloudflare. Lo ejecuta GitHub, con la autorización de Juan.
import {spawnSync} from 'node:child_process'
import {appendFileSync,mkdtempSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {version} from './version.mjs'
import {derive,strong} from './acceso.mjs'
import {NAME,client,place,state,close,outside,works} from './cloudflare.mjs'
const env=process.env,cli=resolve('node_modules/wrangler/bin/wrangler.js')
const note=x=>{console.log(x);if(env.GITHUB_STEP_SUMMARY)appendFileSync(env.GITHUB_STEP_SUMMARY,x+'\n\n')}
process.on('uncaughtException',e=>{note('## No se ha completado\n\n'+e.message);process.exit(1)})
if(env.GITHUB_ACTIONS!=='true')throw Error('El entorno de pruebas se actualiza solo desde GitHub.')
const closing=process.argv[2]==='cerrar',missing=['CLOUDFLARE_API_TOKEN','CLOUDFLARE_ACCOUNT_ID',...(closing?[]:['AIRE_CLAVE'])].filter(x=>!env[x]?.trim())
if(missing.length)throw Error('Faltan secretos en GitHub: '+missing.join(', ')+'. Ver docs/ENTORNO_PRUEBAS.md.')
const key=(env.AIRE_CLAVE||'').trim(),call=client({token:env.CLOUDFLARE_API_TOKEN.trim(),account:env.CLOUDFLARE_ACCOUNT_ID.trim()})
if(closing){await close(call);note('## Entorno de pruebas cerrado\n\nLa dirección ya no responde. Los datos ficticios se conservan. Para que no se reabra con el próximo cambio, poner `AIRE_PRUEBAS_ACTIVO` a `no`.');process.exit()}
if(!strong(key))throw Error('AIRE_CLAVE es fácil de adivinar. Generar una de al menos 20 caracteres con el gestor de contraseñas.')
function wrangler(args,{cwd='.',show=true}={}){
 const r=spawnSync(process.execPath,[cli,...args],{cwd,encoding:'utf8',env:{...env,AIRE_CLAVE:''}})
 if(show||r.status)console.log(r.stdout+r.stderr)
 if(r.status)throw Error('No se completó: wrangler '+args.slice(0,3).join(' ')+'. Sigue funcionando la versión anterior.')
 return r.stdout
}
// 1. Base de datos propia, solo con datos ficticios.
const host=await place(call)
const find=()=>{const out=wrangler(['d1','list','--json'],{show:false});return JSON.parse(out.slice(out.indexOf('['))).find(x=>x.name===NAME)?.uuid}
let id=find()
if(!id){wrangler(['d1','create',NAME],{show:false});id=find()}
if(!id)throw Error('No se encuentra la base de datos de pruebas.')
const prepared=spawnSync(process.execPath,['scripts/entorno/preparar.mjs'],{stdio:'inherit',env:{...env,AIRE_D1:id,CLOUDFLARE_API_TOKEN:'',AIRE_CLAVE:''}})
if(prepared.status)throw Error('No se pudo preparar el entorno. Sigue funcionando la versión anterior.')
// 2. La cerradura sube en la misma operación que el contenido: nunca hay una versión sin ella.
const at={cwd:'outputs/entorno'},file=resolve(mkdtempSync(join(tmpdir(),'aire-')),'secreto.json')
wrangler(['d1','migrations','apply','DB','--remote','--config','wrangler.json'],at)
try{writeFileSync(file,JSON.stringify({CERRADURA:await derive(key)}),{mode:0o600});wrangler(['deploy','--config','wrangler.json','--secrets-file',file],at)}finally{rmSync(file,{force:true})}
// 3. Mirar desde fuera. Si algo se ve o no se puede confirmar, se cierra.
const wait=()=>new Promise(r=>setTimeout(r,5000))
let look,failure
// Una dirección recién creada puede tardar unos minutos en responder.
for(let i=0;i<40;i++){look=await outside(host);if(look.open.length||look.guarded)break;await wait()}
if(look.open.length)failure='Se ve sin identificarse: '+look.open.join(', ')
else if(!look.guarded)failure='No se pudo confirmar la entrada privada'
else{const now=await state(call);if(now.previews_enabled)failure='Las direcciones de vista previa están activas'}
if(failure){console.log(look.seen.map(x=>x.path+' '+x.status).join('\n'));await close(call);note('## Entorno de pruebas cerrado por seguridad\n\n'+failure+'.');process.exit(1)}
// 4. Entrar con la clave. Un fallo aquí no expone nada: se avisa sin cerrar.
let problem;for(let i=0;i<12;i++){problem=await works(host,key,version().commit).catch(()=>'no responde');if(!problem)break;await wait()}
if(problem)throw Error('La entrada es privada, pero el entorno no funciona bien: '+problem+'.')
note('## Entorno de pruebas actualizado\n\n'+version().text+'\n\nhttps://'+host+'\n\nEntrada privada comprobada desde fuera con '+look.seen.length+' intentos.')
