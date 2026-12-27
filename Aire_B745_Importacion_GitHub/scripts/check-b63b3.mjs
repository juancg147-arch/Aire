// Integration: simulated transaction storage + real ephemeral D1 in workerd.
// --browser additionally exercises real IndexedDB using installed Chromium.
// No external deployment or account. Requires installed Chromium.
import {Miniflare} from 'miniflare'
import {build} from 'esbuild'
import {readFileSync,readdirSync,mkdtempSync,rmSync,existsSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createServer} from 'node:http'
import {spawn} from 'node:child_process'
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const migrations=readdirSync('drizzle').filter(n=>n.endsWith('.sql')).sort().flatMap(n=>readFileSync('drizzle/'+n,'utf8').split('--> statement-breakpoint').map(x=>x.trim()).filter(Boolean))
const base={bundle:true,format:'esm',target:'es2022',write:false,platform:'browser',define:{'import.meta.env.DEV':'false'}}
const worker=(await build({...base,entryPoints:['scripts/b63b3-worker.mjs'],external:['cloudflare:workers'],define:{...base.define,SQL_MIGRATIONS:JSON.stringify(migrations)}})).outputFiles[0].text
const browserMode=process.argv.includes('--browser')
const browser=(await build({...base,entryPoints:['scripts/b63b3-browser.mjs']})).outputFiles[0].text
const mf=new Miniflare({modules:true,script:worker,d1Databases:['DB'],host:'127.0.0.1',port:0,cf:false,compatibilityDate:'2026-04-01'})
let server,chrome,profile,ws
try{
 const url=await mf.ready
 const seed=await mf.dispatchFetch(new URL('/seed',url));if(!seed.ok)throw Error(await seed.text())
 if(!browserMode){
  const {memoryStorage}=await import('./b63b3-memory.mjs')
  globalThis.__testStorage=memoryStorage
  globalThis.__testFetch=(path,opts)=>mf.dispatchFetch(new URL(path,url),opts)
  await import('data:text/javascript;base64,'+Buffer.from(browser).toString('base64'))
  const done=globalThis.__done
  let i=0
  for(const label of done?.results||[])console.log('OK B63B3.'+String(++i).padStart(2,'0')+' '+label)
  if(!done?.ok)throw Error((done?.error||'Prueba sin resultado').replace(/data:text\/javascript;base64,[A-Za-z0-9+/=]+/g,'test-bundle.mjs'))
  console.log('RESUMEN: '+i+' pruebas · almacenamiento transaccional simulado + D1 local por API. Datos sintéticos.')
 }else{
 server=createServer(async(req,res)=>{
  try{
   if(req.url==='/'){res.setHeader('content-type','text/html');return res.end('<!doctype html><meta charset=utf-8><title>Aire synthetic replica test</title><script type=module src="/test.js"></script>')}
   if(req.url==='/test.js'){res.setHeader('content-type','text/javascript');return res.end(browser)}
   if(req.url==='/favicon.ico'){res.statusCode=204;return res.end()}
   const chunks=[];for await(const c of req)chunks.push(c)
   const headers={};for(const [k,v] of Object.entries(req.headers))if(!['host','connection','content-length','accept-encoding'].includes(k))headers[k]=Array.isArray(v)?v.join(','):v
   const response=await mf.dispatchFetch(new URL(req.url,url),{method:req.method,headers,...(chunks.length?{body:Buffer.concat(chunks)}:{})})
   res.statusCode=response.status;for(const [k,v] of response.headers)if(!['content-encoding','content-length','transfer-encoding'].includes(k))res.setHeader(k,v)
   res.end(Buffer.from(await response.arrayBuffer()))
  }catch(e){res.statusCode=500;res.end(e.stack)}
 })
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 profile=mkdtempSync(join(tmpdir(),'aire-b63b3-'))
 chrome=spawn(process.env.CHROMIUM||'/usr/bin/chromium',['--headless','--no-sandbox','--disable-gpu','--disable-background-networking','--no-first-run','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:'ignore'})
 for(let i=0;i<100&&!existsSync(join(profile,'DevToolsActivePort'));i++)await wait(100)
 const [port]=readFileSync(join(profile,'DevToolsActivePort'),'utf8').split('\n')
 const pages=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json()
 ws=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl)
 await new Promise((resolve,reject)=>{ws.addEventListener('open',resolve,{once:true});ws.addEventListener('error',reject,{once:true})})
 let id=0;const calls=new Map(),errors=[]
 ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id&&calls.has(m.id)){const {resolve,reject}=calls.get(m.id);calls.delete(m.id);m.error?reject(Error(JSON.stringify(m.error))):resolve(m.result)}else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text)})
 const cdp=(method,params={})=>new Promise((resolve,reject)=>{const n=++id;calls.set(n,{resolve,reject});ws.send(JSON.stringify({id:n,method,params}))})
 await cdp('Runtime.enable');await cdp('Page.navigate',{url:'http://127.0.0.1:'+server.address().port})
 let count=0,done
 for(let i=0;i<400;i++){
  const result=await cdp('Runtime.evaluate',{expression:'JSON.stringify({done:globalThis.__done,results:globalThis.__results})',returnByValue:true})
  const obj=JSON.parse(result.result.value||'{}')
  for(const label of (obj.results||[]).slice(count)){console.log('OK B63B3.'+String(++count).padStart(2,'0')+' '+label)}
  if(obj.done){done=obj.done;break}
  if(errors.length)throw Error(errors.join('\n'))
  await wait(250)
 }
 if(!done?.ok)throw Error((done?.error||'Prueba sin resultado').replace(/data:text\/javascript;base64,[A-Za-z0-9+/=]+/g,'test-bundle.mjs'))
 for(const label of done.results.slice(count))console.log('OK B63B3.'+String(++count).padStart(2,'0')+' '+label)
 console.log('RESUMEN: '+count+' pruebas de IndexedDB real (Chromium) + D1 local por API. Datos sintéticos.')
 }
}finally{
 ws?.close();chrome?.kill();server?.close();await mf.dispose();if(profile){await wait(500);try{rmSync(profile,{recursive:true,force:true})}catch{}}
}
