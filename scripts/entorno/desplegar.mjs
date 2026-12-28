// Actualiza o cierra «aire-pruebas» en Cloudflare. Lo ejecuta GitHub, con la autorización de Juan.
import {spawnSync} from 'node:child_process'
import {appendFileSync,mkdtempSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {version} from './version.mjs'
import {derive,strong} from './acceso.mjs'
import {NAME,client,place,state,close,outside,works,current,goBack,measure,table,usage} from './cloudflare.mjs'
import {previewFixture} from '../preview-fixture.mjs'
import {today} from '../../app/model.js'
const env=process.env,cli=resolve('node_modules/wrangler/bin/wrangler.js')
const note=x=>{console.log(x);if(env.GITHUB_STEP_SUMMARY)appendFileSync(env.GITHUB_STEP_SUMMARY,x+'\n\n')}
process.on('uncaughtException',e=>{note('## No se ha completado\n\n'+e.message);process.exit(1)})
if(env.GITHUB_ACTIONS!=='true')throw Error('El entorno de pruebas se actualiza solo desde GitHub.')
const closing=process.argv[2]==='cerrar',missing=['CLOUDFLARE_API_TOKEN','CLOUDFLARE_ACCOUNT_ID',...(closing?[]:['AIRE_CLAVE'])].filter(x=>!env[x]?.trim())
if(missing.length)throw Error('Faltan secretos en GitHub: '+missing.join(', ')+'. Ver docs/ENTORNO_PRUEBAS.md.')
const key=(env.AIRE_CLAVE||'').trim(),call=client({token:env.CLOUDFLARE_API_TOKEN.trim(),account:env.CLOUDFLARE_ACCOUNT_ID.trim()})
if(closing){await close(call);note('## Entorno de pruebas cerrado\n\nLa dirección ya no responde. Los datos ficticios se conservan. Para que no se reabra con el próximo cambio, poner `AIRE_PRUEBAS_ACTIVO` a `no`.');process.exit()}
const examples=()=>JSON.stringify(previewFixture(today()))
if(process.argv[2]==='medir'){
 // Diarios ficticios cada vez mayores, hasta cerca del máximo que admite Aire.
 const small=previewFixture(today()),grown=bytes=>{const d=structuredClone(small),done=d.sessions.filter(s=>s.done);let size=JSON.stringify(d).length,n=0;const each=done.map(s=>JSON.stringify(s).length+1);while(size+each[n%done.length]<bytes){d.sessions.push({...structuredClone(done[n%done.length]),id:'medida-'+n});size+=each[n%done.length]+10;n++}return d}
 const rows=await measure(await place(call),key,[{name:'Actual',log:small},...[400,800,1400].map(k=>({name:'Ampliado',log:grown(k*1000)}))])
 const cpu=await usage({token:env.CLOUDFLARE_API_TOKEN.trim(),account:env.CLOUDFLARE_ACCOUNT_ID.trim()}),id=JSON.parse(wrangler(['d1','list','--json'],{show:false}).replace(/^[^[]*/,'')).find(x=>x.name===NAME)?.uuid,db=id&&await call('/d1/database/'+id).catch(()=>null)
 note('## Consumo real\n\n'+table(rows)+'\n\n'+(cpu?'Proceso de hoy según Cloudflare: '+cpu.map(x=>x.status+' · '+x.requests+' peticiones · mediana '+x.p50.toFixed(1)+' ms · máximo habitual '+x.p99.toFixed(1)+' ms').join('; '):'Para ver aquí los milisegundos de proceso, añadir al token el permiso «Account Analytics: leer». También están en Cloudflare: Workers & Pages → aire-pruebas → Metrics')+'.\n\n'+(db?.file_size!=null?'Base de datos: '+(db.file_size/1e6).toFixed(1)+' MB de 500.':''))
 process.exit()
}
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
const before=await current(call)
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
// 4. Entrar con la clave. Si la nueva versión no funciona, se recupera la anterior.
const check=async commit=>{let x;for(let i=0;i<12;i++){x=await works(host,key,commit,{examples}).catch(()=>'no responde');if(!x)break;await wait()}return x}
const problem=await check(version().commit)
if(problem){
 if(!before)throw Error('La entrada es privada, pero el entorno no funciona bien: '+problem+'.')
 await goBack(call,before);await wait()
 const again=await outside(host),still=await check(null)
 // Una versión anterior con otra clave, o que no responda, no se deja abierta.
 if(!again.guarded||still){await close(call);throw Error('La nueva versión falla ('+problem+') y la anterior no se pudo recuperar. El entorno queda cerrado.')}
 throw Error('La nueva versión falla: '+problem+'. Se ha recuperado la anterior, que funciona.')
}
note('## Entorno de pruebas actualizado\n\n'+version().text+'\n\nhttps://'+host+'\n\nEntrada privada comprobada desde fuera con '+look.seen.length+' intentos.')
