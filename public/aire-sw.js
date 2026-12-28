// Cache only a self-contained, account-neutral app shell. No API responses.
const CACHE='aire-b745-shell-1',PATH='/offline.html'
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const r=await fetch(PATH,{cache:'no-store',redirect:'error'})
 if(!r.ok||!(await r.clone().text()).includes('data-aire-shell="b745"'))throw Error('Shell no disponible')
 await (await caches.open(CACHE)).put(PATH,r)
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 // Solo sobran copias de inicio anteriores; el diario no se guarda aquí.
 for(const name of await caches.keys())if(/^aire-.+-shell-\d+$/.test(name)&&name!==CACHE)await caches.delete(name)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url)
 if(req.method!=='GET'||req.mode!=='navigate'||u.origin!==location.origin||!['/','/offline.html'].includes(u.pathname)||u.search)return
 event.respondWith((async()=>{
  try{return await fetch(req)}catch{return (await (await caches.open(CACHE)).match(PATH))||Response.error()}
 })())
})
