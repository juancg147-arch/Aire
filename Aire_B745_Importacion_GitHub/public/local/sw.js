const CACHE='aire-shell-b62',path='/local/aire.html'
self.addEventListener('install',e=>e.waitUntil((async()=>{
let cache=await caches.open(CACHE),r=await fetch(path,{cache:'reload'})
if(!r.ok||!(await r.clone().text()).includes('aire-local-2'))throw Error()
await cache.put(path,r);await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
let url=new URL(e.request.url)
if(url.origin===location.origin&&url.pathname===path&&e.request.method==='GET'){
e.respondWith((async()=>{let cache=await caches.open(CACHE)
try{let r=await fetch(e.request,{cache:'no-store'});if(r.ok&&(await r.clone().text()).includes('aire-local-2')){await cache.put(path,r.clone());return r}
if(r.redirected||r.status===403||r.status===401)return r
}catch{}
return (await cache.match(path))||Response.error()})())
}})
