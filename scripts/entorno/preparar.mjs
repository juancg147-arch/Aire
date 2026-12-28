// Reúne el entorno de pruebas en outputs/entorno a partir de la compilación ya hecha.
// npm run build && npm run entorno:preparar
import {build} from 'esbuild'
import {cpSync,mkdirSync,rmSync,readFileSync as read,writeFileSync as write,existsSync} from 'node:fs'
import {execFileSync,spawn} from 'node:child_process'
import {resolve} from 'node:path'
import {version} from './version.mjs'
const out='outputs/entorno'
if(!existsSync('dist/server/index.js'))throw Error('Falta la compilación: npm run build')
rmSync(out,{recursive:true,force:true});mkdirSync(out,{recursive:true})
cpSync('dist/server',out+'/server',{recursive:true});rmSync(out+'/server/wrangler.json',{force:true})
cpSync('dist/client',out+'/cliente',{recursive:true});cpSync('drizzle',out+'/migraciones',{recursive:true,filter:x=>!x.includes('meta')})
await build({entryPoints:['scripts/entorno/servidor.mjs'],outfile:out+'/entrada.js',bundle:true,format:'esm',target:'es2022',external:['./server/index.js'],charset:'utf8'})
// Nombre e icono propios, para no confundirla con la aplicación de uso diario.
cpSync('scripts/entorno/iconos',out+'/cliente',{recursive:true})
write(out+'/cliente/manifest.webmanifest',JSON.stringify({...JSON.parse(read('public/manifest.webmanifest','utf8')),name:'Aire Pruebas',short_name:'Aire Pruebas'}))
mkdirSync(out+'/cliente/prueba');mkdirSync(out+'/cliente/demo');
await build({stdin:{contents:"import {previewFixture} from './scripts/preview-fixture.mjs';import {today} from './app/model.js';window.ejemplos=()=>JSON.stringify(previewFixture(today()))",resolveDir:process.cwd()},outfile:out+'/cliente/prueba/ejemplos.js',bundle:true,minify:true,format:'iife',target:'safari16',charset:'utf8'})
// Ensayo de la ampliación: la misma pantalla de Aire sobre el almacenamiento por piezas.
mkdirSync(out+'/cliente/ensayo');await build({entryPoints:{ensayo:'scripts/entorno/ensayo.jsx',estilos:'app/globals.css'},outdir:out+'/cliente/ensayo',bundle:true,minify:true,format:'iife',target:'es2022',jsx:'automatic',charset:'utf8',legalComments:'none',external:['/aire.svg'],define:{'process.env.NODE_ENV':'"production"','__AIRE_DEMO__':'false','__AIRE_SHELL__':'"ensayo"'}})
write(out+'/cliente/ensayo/index.html','<!doctype html><html lang="es"><meta charset="utf-8"><title>Aire · Ensayo</title><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="theme-color" content="#824924"><link rel="stylesheet" href="/ensayo/estilos.css"><body><div id="root"></div><script src="/ensayo/ensayo.js"></script></body></html>')
for(const x of ['barra.js','limpiar.html'])cpSync('scripts/entorno/'+x,out+'/cliente/prueba/'+x)
execFileSync(process.execPath,['scripts/preview.mjs',out+'/cliente/demo/index.html','--aceptacion'],{stdio:'inherit'})
const made=version(),source=JSON.parse(read('dist/server/wrangler.json','utf8')),env=process.env
// Nombre fijo y propio: este archivo nunca puede apuntar al proyecto publicado.
write(out+'/wrangler.json',JSON.stringify({
 name:'aire-pruebas',main:'entrada.js',no_bundle:true,rules:[{type:'ESModule',globs:['**/*.js','**/*.mjs'],fallthrough:true}],
 compatibility_date:source.compatibility_date,compatibility_flags:source.compatibility_flags,
 workers_dev:true,preview_urls:false,observability:{enabled:false},
 assets:{directory:'cliente',binding:'ASSETS',run_worker_first:true,html_handling:'none'},
 d1_databases:[{binding:'DB',database_name:'aire-pruebas',database_id:env.AIRE_D1||'00000000-0000-4000-8000-000000000001',migrations_dir:'migraciones'}],
 vars:{AIRE_VERSION:JSON.stringify(made)}
},null,1))
// La página de inicio se genera una vez, con esta misma compilación, y se sirve como archivo.
const port=20000+Math.floor(Math.random()*20000),origin='http://127.0.0.1:'+port
const dev=spawn(process.execPath,[resolve('node_modules/wrangler/bin/wrangler.js'),'dev','--config','wrangler.json','--local','--persist-to',resolve('outputs/entorno-inicio'),'--ip','127.0.0.1','--port',String(port),'--inspector-port','0','--var','AIRE_LOCAL:1'],{cwd:out,env:{...env,CI:'1',WRANGLER_SEND_METRICS:'false'},stdio:'ignore'})
try{
 let html
 for(let i=0;i<120&&!html;i++)try{const r=await fetch(origin+'/',{headers:{Accept:'text/html'}});if(r.ok)html=await r.text();else throw Error()}catch{await new Promise(r=>setTimeout(r,250))}
 if(!html?.includes('</head>')||!html.includes('/_next/static/'))throw Error('No se pudo preparar la página de inicio.')
 write(out+'/cliente/prueba/inicio.html',html.replace('name="apple-mobile-web-app-title" content="Aire"','name="apple-mobile-web-app-title" content="Aire Pruebas"').replace('</head>','<script src="/prueba/barra.js" defer></script></head>'))
}finally{const closed=new Promise(r=>dev.on('close',r));dev.kill('SIGTERM');await closed;rmSync('outputs/entorno-inicio',{recursive:true,force:true})}
console.log(out+' · '+made.text)
