// Isolated QA shell: cache only exact static assets, never private HTTP responses.
// Versioned path, no cleanup of other app caches or databases.
const CACHE='aire-b63b44-qa-shell-1'
const PATHS=['/qa/','/qa/app.js','/qa/app.css','/aire.svg']
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE)
 for(const path of PATHS){const r=await fetch(path,{cache:'reload'});if(!r.ok||r.redirected)throw Error('Inicio incompleto');await cache.put(path,r)}
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url)
 if(event.request.method!=='GET'||url.origin!==self.location.origin||!PATHS.includes(url.pathname)||url.search)return
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE)
  // Immutable candidate assets. Must reopen via the real network account check,
  // not via an API response served from a cache.
  return (await cache.match(url.pathname))||fetch(event.request)
 })())
})
