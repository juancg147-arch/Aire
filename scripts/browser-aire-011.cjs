// AIRE-011 · La versión de prueba dentro de un marco que bloquea avisos y descargas, como una
// página privada. Datos ficticios; tamaños de iPhone, iPad y ordenador. Necesita Playwright.
// Uso: npm run aceptacion && node scripts/browser-aire-011.cjs [carpeta de capturas]
const {devices,...engines}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path'),{failure}=require('./entorno/arranque.cjs')
const shots=process.argv[2],html=fs.readFileSync('outputs/aire-aceptacion.html')
const frame='<!doctype html><meta name="viewport" content="width=device-width"><style>body{margin:0}iframe{border:0;width:100vw;height:100vh;display:block}</style><iframe sandbox="allow-scripts allow-same-origin allow-forms allow-popups" src="/aire"></iframe>'
const sizes=[['iPhone',devices['iPhone 13']],['iPhone pequeño',devices['iPhone SE']],['iPad',devices['iPad (gen 7)']],['iPad horizontal',devices['iPad (gen 7) landscape']],['Ordenador',{viewport:{width:1280,height:850}}]]
async function journey(browser,origin,[name,device]){
 const {defaultBrowserType,...options}=device,context=await browser.newContext(options),page=await context.newPage(),errors=[],calls=[]
 page.setDefaultTimeout(5000);
 // WebKit anota como error que el marco bloquea confirm y alert: es justo lo que la prueba sustituye.
 page.on('pageerror',e=>{if(!/^Use of window\.(confirm|alert) is not allowed in a sandboxed frame/.test(e.message))errors.push(e.message)});page.on('request',r=>{if(!r.url().startsWith('data:')&&!r.url().startsWith('blob:'))calls.push(new URL(r.url()).pathname)})
 page.on('dialog',x=>errors.push('cuadro nativo: '+x.message()))
 // Sustituto del permiso de descargas de la página: guarda lo recibido para comprobarlo.
 await context.addInitScript(()=>{window.copias=[];window.claude={use:async n=>n==='downloads'?{save:async x=>{window.copias.push({name:x.filename,text:await x.data.text()});return {status:'saved'}}}:null}})
 try{
  await page.goto(origin);const p=page.frames().find(x=>x.url().endsWith('/aire'))
  const button=x=>p.getByRole('button',{name:x}).first(),tab=x=>p.locator('nav').getByRole('button',{name:x}).first().click(),ask=p.locator('dialog[data-prueba]')
  const answer=async x=>{await ask.waitFor();await ask.getByRole('button',{name:x}).click();await p.waitForTimeout(350)}
  const copy=async()=>{await tab('Ajustes');const n=await p.evaluate(()=>window.copias.length);await button('Descargar copia JSON').click();await p.waitForFunction(n=>window.copias.length>n,n);return JSON.parse(await p.evaluate(()=>window.copias.at(-1).text))}
  const fits=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'desborda')
  let n=0;const look=async()=>{await fits();if(shots)await page.screenshot({path:path.join(shots,name+'-'+(++n)+'.png')})}
  for(const x of ['Inicio','Plan','Biblioteca','Evolución','Ajustes']){await tab(x);await p.waitForTimeout(150);await fits()}
  const first=await copy()
  // Cancelar conserva; aceptar completa la misma acción.
  // El aviso se acerca a la vista con un desplazamiento: se pulsa cuando ya ha parado.
  const complete=async()=>{await tab('Inicio');await button(/^Completar la semana/).click();await button(/^Añadir 5 min/).click();await button('Deshacer').waitFor();await p.waitForTimeout(500)}
  await complete();await button('Deshacer').click();await ask.waitFor();await look();await answer('Cancelar');await button('Deshacer').waitFor()
  await button('Deshacer').click();await answer('Aceptar');await button(/^Completar la semana/).waitFor()
  assert.deepEqual((await copy()).agenda.map(x=>x.id),first.agenda.map(x=>x.id),'aceptar deshace')
  await complete();const added=await copy();assert.notDeepEqual(added.agenda,first.agenda)
  await button('Reiniciar').click();await button('Pulsa otra vez').click();await p.waitForTimeout(700);const fresh=await copy()
  // Restaurar desde un archivo: la pregunta llega después de leerlo.
  const saved={name:'copia.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(added))},input=p.getByLabel('Restaurar una copia de Aire')
  await input.setInputFiles(saved);await answer('Cancelar');assert.deepEqual((await copy()).agenda,fresh.agenda,'cancelar no restaura')
  await input.setInputFiles(saved);await answer('Aceptar');await p.waitForTimeout(500)
  while(await ask.count())await answer('Aceptar')
  assert.deepEqual((await copy()).agenda,added.agenda,'aceptar restaura')
  // Estudio y recarga.
  await tab('Inicio');await button(/^Empezar ahora/).click();await button(/^Siguiente/).click();await look()
  await page.reload();const q=page.frames().find(x=>x.url().endsWith('/aire'));await q.locator('nav').first().waitFor()
  await q.getByText('Estudio en curso').waitFor()
  assert.deepEqual([...new Set(calls)].sort(),['/','/aire'],'sin conexiones propias');assert.deepEqual(errors,[])
  console.log('OK '+name+' · pantallas, cancelar, aceptar, copia, restauración, estudio y recarga sin red')
 }catch(e){process.exitCode=1;console.log(failure(name,e),errors,calls);if(shots)await page.screenshot({path:path.join(shots,name+'-fallo.png')})}
 await context.close()
}
;(async()=>{
 const server=http.createServer((r,s)=>{s.setHeader('Content-Type','text/html; charset=utf-8');r.url==='/'?s.end(frame):r.url==='/aire'?s.end(html):(s.statusCode=404,s.end())})
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const engine=process.env.AIRE_NAVEGADOR||'chromium',browser=await engines[engine].launch()
 const go=x=>journey(browser,'http://127.0.0.1:'+server.address().port+'/',x)
 // WebKit, de uno en uno: varias ventanas a la vez en un equipo pequeño tardan hasta diez veces más en abrir.
 if(engine==='webkit')for(const x of sizes)await go(x);else await Promise.all(sizes.map(go))
 await browser.close();server.close()
})()
