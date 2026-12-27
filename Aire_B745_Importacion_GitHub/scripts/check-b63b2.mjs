// Run a private, ephemeral workerd instance with a fresh local D1 binding.
import {Miniflare} from 'miniflare'
import {build} from 'esbuild'
import {readFileSync,readdirSync} from 'node:fs'
const migrations=readdirSync('drizzle').filter(n=>n.endsWith('.sql')).sort().flatMap(n=>readFileSync('drizzle/'+n,'utf8').split('--> statement-breakpoint').map(x=>x.trim()).filter(Boolean))
const {outputFiles}=await build({entryPoints:['scripts/b63b2-worker.mjs'],bundle:true,format:'esm',target:'es2022',write:false,platform:'browser',external:['cloudflare:workers'],define:{'import.meta.env.DEV':'false','SQL_MIGRATIONS':JSON.stringify(migrations)}})
const mf=new Miniflare({modules:true,script:outputFiles[0].text,d1Databases:['DB'],host:'127.0.0.1',port:0,cf:false,compatibilityDate:'2026-04-01'})
try{
 const url=await mf.ready
 if(process.argv.includes('--scale')){
  for(let i=0;i<=131;i++){
   const r=await mf.dispatchFetch(new URL('/scale/'+i,url)),message=await r.text()
   if(!r.ok)throw Error(message)
   if(i%20===0||i>=130)console.log(message)
  }
 }else for(let i=0;i<100;i++){
  const r=await mf.dispatchFetch(new URL('/'+i,url))
  const message=await r.text()
  if(r.status===204){console.log('RESUMEN: '+i+' pruebas de D1 local con workerd y API compilada. Datos sintéticos.');break}
  if(!r.ok)throw Error(message)
  console.log('OK B63B2.'+String(i+1).padStart(2,'0')+' '+message)
 }
}finally{await mf.dispose()}
