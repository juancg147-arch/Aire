// Reúne el entorno de pruebas en outputs/entorno a partir de la compilación ya hecha.
// npm run build && npm run entorno:preparar
import {build} from 'esbuild'
import {cpSync,mkdirSync,rmSync,readFileSync as read,writeFileSync as write,existsSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {version} from './version.mjs'
const out='outputs/entorno'
if(!existsSync('dist/server/index.js'))throw Error('Falta la compilación: npm run build')
rmSync(out,{recursive:true,force:true});mkdirSync(out,{recursive:true})
cpSync('dist/server',out+'/server',{recursive:true});rmSync(out+'/server/wrangler.json',{force:true})
cpSync('dist/client',out+'/cliente',{recursive:true});cpSync('drizzle',out+'/migraciones',{recursive:true,filter:x=>!x.includes('meta')})
await build({entryPoints:['scripts/entorno/servidor.mjs'],outfile:out+'/entrada.js',bundle:true,format:'esm',target:'es2022',external:['./server/index.js'],charset:'utf8'})
mkdirSync(out+'/cliente/prueba');mkdirSync(out+'/cliente/demo');for(const x of ['barra.js','limpiar.html'])cpSync('scripts/entorno/'+x,out+'/cliente/prueba/'+x)
execFileSync(process.execPath,['scripts/preview.mjs',out+'/cliente/demo/index.html','--aceptacion'],{stdio:'inherit'})
const made=version(),source=JSON.parse(read('dist/server/wrangler.json','utf8')),env=process.env
// Nombre fijo y propio: este archivo nunca puede apuntar al proyecto publicado.
write(out+'/wrangler.json',JSON.stringify({
 name:'aire-pruebas',main:'entrada.js',no_bundle:true,rules:[{type:'ESModule',globs:['**/*.js','**/*.mjs'],fallthrough:true}],
 compatibility_date:source.compatibility_date,compatibility_flags:source.compatibility_flags,
 workers_dev:true,preview_urls:false,observability:{enabled:false},
 assets:{directory:'cliente',binding:'ASSETS',run_worker_first:true,html_handling:'none'},
 d1_databases:[{binding:'DB',database_name:'aire-pruebas',database_id:env.AIRE_D1||'00000000-0000-4000-8000-000000000001',migrations_dir:'migraciones'}],
 vars:{AIRE_VERSION:JSON.stringify(made),ACCESS_TEAM:env.ACCESS_TEAM||'',ACCESS_AUD:env.ACCESS_AUD||'',ACCESS_WHO:env.ACCESS_WHO||''}
},null,1))
console.log(out+' · '+made.text)
