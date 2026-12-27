// Ephemeral local D1 + real UI preview. Only synthetic accounts; never deploy.
import {Miniflare} from 'miniflare'
import {build} from 'esbuild'
import {readFileSync,readdirSync} from 'node:fs'
import {createServer} from 'node:http'
const migrations=readdirSync('drizzle').filter(n=>n.endsWith('.sql')).sort().flatMap(n=>readFileSync('drizzle/'+n,'utf8').split('--> statement-breakpoint').map(x=>x.trim()).filter(Boolean))
const base={bundle:true,format:'esm',target:'es2022',write:false,platform:'browser',define:{'import.meta.env.DEV':'false'}}
const worker=(await build({...base,entryPoints:['scripts/b63b45-worker.mjs'],external:['cloudflare:workers'],define:{...base.define,SQL_MIGRATIONS:JSON.stringify(migrations)}})).outputFiles[0].text
const ui=await build({...base,entryPoints:['scripts/b63b44-preview.tsx'],outfile:'app.js',jsx:'automatic',define:{...base.define,'process.env.NODE_ENV':'"production"','__AIRE_DEMO__':'false'}})
const files=new Map(ui.outputFiles.map(f=>['/qa/'+f.path.split('/').pop(),f.contents]))
const mf=new Miniflare({modules:true,script:worker,d1Databases:['DB'],host:'127.0.0.1',port:0,cf:false,compatibilityDate:'2026-04-01'})
const url=await mf.ready
const seed=await mf.dispatchFetch(new URL('/seed',url));if(!seed.ok)throw Error(await seed.text())
const html='<!doctype html><html lang="es"><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Aire · Prueba aislada</title><link rel=stylesheet href="/qa/app.css"><div id=root></div><script type=module src="/qa/app.js"></script></html>'
const send=(res,body,type)=>{res.setHeader('content-type',type);res.end(body)}
const server=createServer(async(req,res)=>{
 try{
  if(req.url==='/qa/')return send(res,html,'text/html')
  if(req.url==='/qa/sw.js')return send(res,readFileSync('scripts/b63b44-sw.js'),'text/javascript')
  if(['/qa/aire.svg','/aire.svg'].includes(req.url))return send(res,readFileSync('public/aire.svg'),'image/svg+xml')
  if(files.has(req.url))return send(res,files.get(req.url),req.url.endsWith('.css')?'text/css':'text/javascript')
  if(req.url==='/favicon.ico'){res.statusCode=204;return res.end()}
  if(!req.url.startsWith('/api/v2/')&&req.url!='/mcp'&&req.url!='/restore'){res.statusCode=404;return res.end()}
  const chunks=[];for await(const c of req)chunks.push(c)
  const headers={};for(const [k,v] of Object.entries(req.headers))if(!['host','connection','content-length','accept-encoding'].includes(k))headers[k]=Array.isArray(v)?v.join(','):v
  const response=await mf.dispatchFetch(new URL(req.url,url),{method:req.method,headers,...(chunks.length?{body:Buffer.concat(chunks)}:{})})
  res.statusCode=response.status;for(const [k,v] of response.headers)if(!['content-encoding','content-length','transfer-encoding'].includes(k))res.setHeader(k,v)
  res.end(Buffer.from(await response.arrayBuffer()))
 }catch(e){res.statusCode=500;res.end(e.stack)}
})
server.listen(Number(process.env.PORT||18744),'0.0.0.0',()=>console.log('QA READY http://127.0.0.1:'+server.address().port+'/qa/'))
const stop=async()=>{server.close();await mf.dispose();process.exit(0)}
process.on('SIGINT',stop);process.on('SIGTERM',stop)
