// AIRE-014 · Recorrido del entorno con servidor: dos dispositivos, base de datos y sin conexión.
// Uso: npm run build && npm run entorno:preparar && node scripts/entorno/recorrido.cjs [capturas]
const {devices,...engines}=require('playwright'),assert=require('node:assert/strict'),{spawn,spawnSync}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{serverReady,failure}=require('./arranque.cjs')
const root=path.resolve(__dirname,'../..'),dir=path.join(root,'outputs/entorno'),wrangler=path.join(root,'node_modules/wrangler/bin/wrangler.js'),engine=process.env.AIRE_NAVEGADOR||'chromium',shots=process.argv[2]
const data=fs.mkdtempSync(path.join(os.tmpdir(),'aire-pruebas-')),port=11000+Math.floor(Math.random()*9000),origin='http://localhost:'+port,env={...process.env,CI:'1',WRANGLER_SEND_METRICS:'false'}
// Así nombra WebKit una petición propia interrumpida al recargar la página.
const cancelled=/localhost:\d+\/(api\/\S+|version\.json) due to access control checks\.$/
const start=(...vars)=>{const p=spawn(process.execPath,[wrangler,'dev','--config','wrangler.json','--local','--persist-to',data,'--ip','127.0.0.1','--port',String(port),'--inspector-port','0',...vars],{cwd:dir,env,stdio:['ignore','pipe','pipe']});p.log='';for(const s of [p.stdout,p.stderr])s.on('data',x=>p.log+=x);return p}
const stop=p=>new Promise(r=>{p.on('close',r);p.kill('SIGTERM')})
// Sin acceso configurado responde 503 a propósito: aquí basta con que conteste.
const ready=server=>serverReady(server,origin+'/prueba/version',{log:()=>server.log,ok:()=>true,ms:30000})
async function main(){
 const migrated=spawnSync(process.execPath,[wrangler,'d1','migrations','apply','DB','--config','wrangler.json','--local','--persist-to',data],{cwd:dir,env,encoding:'utf8'})
 assert.equal(migrated.status,0,migrated.stderr)
 // Tal como se desplegaría antes de configurar el acceso: cerrado por completo.
 const built=/data-aire-shell="([0-9a-f]{12})"/.exec(fs.readFileSync(path.join(dir,'cliente/offline.html'),'utf8'))?.[1];assert(built,'falta la copia sin red de esta versión')
 let server=start(),browser
 try{
  await ready(server)
  const {PATHS}=await import('./cloudflare.mjs'),{derive,COOKIE}=await import('./acceso.mjs'),key='clave-Ficticia-solo-9417',lock=await derive(key)
  const shut=async(status,headers)=>{for(const x of [...PATHS,'/aire.svg','/local/aire.html','/signin-with-chatgpt'])for(const method of ['GET','POST','HEAD','OPTIONS']){const r=await fetch(origin+x,{method,headers,redirect:'manual'});assert.equal(r.status,status,method+' '+x+' debe estar cerrado');assert(!r.headers.get('set-cookie'));assert(!/aire-|sessions/i.test((await r.text()).replaceAll(COOKIE,'')),x+' no revela nada')}}
  const shutPaths=async xs=>{for(const x of xs)assert.equal((await fetch(origin+x,{redirect:'manual'})).status,401,x)}
  await shut(503,{});assert.equal((await fetch(origin+'/icono-180.png')).status,503);await stop(server)
  // Con cerradura: sin sesión, con una inventada y con identidades de fuera.
  server=start('--var','CERRADURA:'+lock);await ready(server)
  const later=Math.floor(Date.now()/1000)+3600;await shut(401,{});await shut(401,{Accept:'text/html',Cookie:COOKIE+'='+later+'.'+lock,'Cf-Access-Authenticated-User-Email':'persona@example.com','oai-authenticated-user-id':'persona-ficticia'})
  // Sin entrar solo se ven el nombre y los iconos, y no abren ninguna otra ruta.
  assert.equal((await (await fetch(origin+'/manifest.webmanifest')).json()).name,'Aire Pruebas');for(const n of [180,192,512])assert.equal((await fetch(origin+'/icono-'+n+'.png')).headers.get('content-type'),'image/png')
  await shutPaths(['/version.json','/icono-180.png/../api/log','/icono-180.png/','/%2Fapi/log','/prueba/inicio.html','/prueba/ejemplos.js','/prueba/medida']);assert.equal((await fetch(origin+'/icono-180.png',{method:'POST'})).status,401)
  const enter=(clave,headers={})=>fetch(origin+'/prueba/entrar',{method:'POST',redirect:'manual',headers,body:new URLSearchParams({clave})})
  for(const [clave,headers] of [['otra-Clave-ficticia-99'],[''],[lock],[key,{Origin:'https://otro.example.com'}]]){const r=await enter(clave,headers);assert.equal(r.status,401);assert(!r.headers.get('set-cookie'))}
  const opened=await enter(key),cookie=opened.headers.get('set-cookie').split(';')[0];assert.equal(opened.status,303);assert.equal(opened.headers.get('location'),'/')
  // WebKit no guarda en http://localhost una sesión que exige conexión segura: ese motor usa el modo local.
  const locked=engine==='chromium',me=locked?{Cookie:cookie}:{};if(!locked){await stop(server);server=start('--var','AIRE_LOCAL:1');await ready(server)}
  const version=await (await fetch(origin+'/prueba/version',{headers:me})).json();assert(version.commit&&version.text.includes(version.commit))
  // Los ejemplos no los genera el servidor: se cargan al desplegar o al reiniciar.
  const {previewFixture}=await import('../preview-fixture.mjs'),{today}=await import('../../app/model.js'),load=body=>fetch(origin+'/prueba/reiniciar',{method:'POST',headers:{...me,'x-aire':'1'},body})
  assert.equal((await load('{}')).status,400);assert.equal((await load(JSON.stringify(previewFixture(today())))).status,200)
  console.log('OK Cerrado sin configurar, sin clave y con sesiones inventadas')
  const log=async()=>(await (await fetch(origin+'/api/log',{headers:{...me,'oai-authenticated-user-id':'otra-persona'}})).json())
  assert.equal((await fetch(origin+'/',{headers:me})).status,200);const first=await log();assert.equal(first.uid,'persona-ficticia','no se acepta una identidad de fuera');assert(first.log.sessions.length)
  browser=await engines[engine].launch();const errors=[]
  // Qué enseñaba cada pantalla y qué pidió a /api/log. Solo se escribe si un guardado no llega; los datos son ficticios.
  const screens=[],watch=(name,p)=>{const net=[],begin=Date.now(),note=(r,result)=>{if(!r.url().includes('/api/log'))return;net.push(((Date.now()-begin)/1000).toFixed(1)+' s · '+r.method()+' · '+result);if(net.length>12)net.shift()};p.on('requestfinished',async r=>note(r,(await r.response())?.status()));p.on('requestfailed',r=>note(r,'falló: '+r.failure()?.errorText));screens.push({name,p,net})}
  const seen=async()=>(await Promise.all(screens.map(async({name,p,net})=>{const now=await p.evaluate(()=>({estado:document.querySelector('.status')?.textContent,oculta:document.hidden,red:navigator.onLine,locales:Object.keys(localStorage).filter(k=>k.startsWith('aire'))})).catch(e=>({error:e.message.split('\n')[0]}));return '\n'+name+': '+JSON.stringify(now)+'\n  '+(net.join('\n  ')||'sin peticiones a /api/log')}))).join('')
  const login=async(p,name)=>{await p.getByRole('heading',{name:'Acceso privado'}).waitFor();if(shots&&name)await p.screenshot({path:path.join(shots,'entorno-entrada-'+name.slice(0,4)+'.png')});if(name){await p.getByLabel('Clave').fill('otra-Clave-ficticia-99');await p.getByRole('button',{name:'Entrar'}).click();await p.getByText('La clave no es correcta.').waitFor()}await p.getByLabel('Clave').fill(key);await p.getByRole('button',{name:'Entrar'}).click()}
  const open=async name=>{const {defaultBrowserType,...options}=devices[name],context=await browser.newContext(options),p=await context.newPage();p.setDefaultTimeout(8000);watch(name,p);p.on('pageerror',e=>{if(!cancelled.test(e.message))errors.push(e.message)});p.on('dialog',x=>x.accept());await p.goto(origin);if(locked)await login(p,name);await p.getByText(version.text).waitFor();await p.getByText('Al día').first().waitFor();return {context,p,tab:x=>p.locator('nav').getByRole('button',{name:x}).first().click(),button:x=>p.getByRole('button',{name:x}).first(),shot:n=>shots&&p.screenshot({path:path.join(shots,'entorno-'+n+'.png')})}}
  const phone=await open('iPhone 13'),tablet=await open('iPad (gen 7)');await phone.shot('iphone')
  const saved=async(rev,what)=>{let x;for(let i=0;i<40;i++){x=await log();if(x.rev>rev)return x;await new Promise(r=>setTimeout(r,250))}console.log('Revisión '+x.rev+' en el servidor, se esperaba más de '+rev+await seen());throw Error('No se guardó: '+what)}
  // El iPhone empieza la sesión; el iPad la encuentra al abrir de nuevo.
  await phone.button(/^Empezar ahora/).click();const started=await saved(first.rev,'inicio de la sesión');assert(started.log.sessions.some(s=>!s.done))
  await tablet.p.reload();await tablet.p.getByText('Estudio en curso').waitFor();await tablet.shot('ipad')
  console.log('OK Lo iniciado en el iPhone se continúa en el iPad')
  // Versión nueva: con un estudio en curso solo avisa.
  const back=x=>x.p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')))
  await tablet.p.route('**/version.json',x=>x.fulfill({json:{shell:'otra-version'}}));await back(tablet);await tablet.p.getByText('Hay una actualización disponible.').waitFor();assert(await tablet.p.evaluate(()=>!sessionStorage.getItem('aire-version')))
  // Conexión de ChatGPT: lectura de la misma cuenta ficticia.
  const mcp=await (await fetch(origin+'/mcp',{method:'POST',headers:me,body:JSON.stringify({id:1,method:'tools/call',params:{name:'consultar_agenda',arguments:{}}})})).json();assert(!mcp.result.isError);assert(JSON.parse(mcp.result.content[0].text).dias.length)
  console.log('OK Consulta de la agenda como ChatGPT')
  // El iPad reinicia. El iPhone tenía el reloj en marcha: Aire conserva su tiempo y avisa, no lo borra.
  const restart=async x=>{await x.button('Reiniciar').click();await x.button('Pulsa otra vez').click();await x.p.waitForURL('**/prueba/limpiar.html').catch(()=>{});await x.p.waitForURL(origin+'/');await x.p.getByText(version.text).waitFor();await x.p.getByText('Al día').first().waitFor();assert.equal(await x.p.getByText('Estudio en curso').count(),0)}
  await restart(tablet);const reset=await log();assert(reset.rev>started.rev);assert(!reset.log.sessions.some(s=>!s.done))
  // Sin nada a medias se abre sola, una vez.
  await tablet.p.evaluate(()=>{window.antes=true});await back(tablet);await tablet.p.waitForFunction(()=>!window.antes);await tablet.p.getByText('Al día').first().waitFor()
  await tablet.p.evaluate(()=>{window.antes=true});await back(tablet);await tablet.p.getByText('Hay una actualización disponible.').waitFor();await tablet.p.waitForTimeout(800);assert(await tablet.p.evaluate(()=>window.antes),'no recarga en bucle');await tablet.p.unroute('**/version.json')
  console.log('OK Una versión nueva se abre sola solo si no hay nada a medias')
  await phone.p.reload();await phone.p.getByText('Borradores pendientes').first().waitFor();await phone.shot('borrador')
  await restart(phone);await tablet.p.reload();await tablet.p.getByText('Al día').first().waitFor();assert(!(await log()).log.sessions.some(s=>!s.done))
  console.log('OK Reiniciar recupera los ejemplos; un reloj en marcha en otro dispositivo no se pierde sin avisar')
  // Sin red: se activa en el iPhone, se abre desde su copia, se empieza a estudiar y se envía al volver.
  // Playwright no simula la falta de red para los service workers de WebKit.
  if(engine==='chromium'){
   await phone.p.reload();await phone.p.getByText('Al día').first().waitFor();const before=await log()
   await phone.tab('Ajustes');await phone.p.getByText('Uso sin conexión').first().click();await phone.button('Activar en este dispositivo').click();await phone.button('Desactivar acceso sin conexión').waitFor({timeout:20000})
   // Recargar mientras se estudia, como hace un móvil por su cuenta: el estudio sigue y no hay aviso.
   await phone.tab('Inicio');await phone.button(/^Empezar ahora/).click();const running=await saved(before.rev,'inicio');await phone.p.waitForTimeout(1500);await phone.p.reload();await phone.p.getByText('Estudio en curso').waitFor()
   const kept=await saved(running.rev,'reloj al recargar');assert.equal(kept.log.sessions.filter(s=>!s.done).length,1);assert.equal(await phone.p.getByText('Borradores pendientes').count(),0)
   console.log('OK Recargar mientras se estudia no interrumpe ni pide revisión')
   await restart(phone);await phone.tab('Ajustes');await phone.p.getByText('Uso sin conexión').first().click();await phone.button('Activar en este dispositivo').click();await phone.button('Desactivar acceso sin conexión').waitFor({timeout:20000});before.rev=(await log()).rev
   await phone.context.setOffline(true);await phone.p.reload();await phone.p.getByText('Sin conexión').first().waitFor()
   assert.equal(await phone.p.evaluate(()=>document.documentElement.dataset.aireShell),built,'la copia sin red es la de esta versión')
   await phone.tab('Inicio');await phone.button(/^Empezar ahora/).click();await phone.p.waitForTimeout(800)
   assert.equal((await log()).rev,before.rev,'sin red no llega nada');await phone.shot('sin-red')
   await phone.context.setOffline(false);assert((await saved(before.rev,'lo hecho sin red')).log.sessions.some(s=>!s.done))
   console.log('OK Lo estudiado sin conexión llega a la cuenta al volver la red')
  }
  // Empezar en el iPhone, cerrar, seguir en el iPad y volver al iPhone, sin recargar ni pulsar nada para sincronizar.
  await phone.p.reload();await phone.p.getByText(version.text).waitFor();await phone.p.getByText('Estudio en curso').or(phone.p.getByText('Al día')).first().waitFor();await phone.p.waitForTimeout(1500)
  await restart(phone);await restart(tablet);await phone.p.reload();await phone.p.getByText('Al día').first().waitFor()
  const hide=(x,on)=>x.p.evaluate(on=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>on});document.dispatchEvent(new Event('visibilitychange'))},on)
  let sends=0;phone.p.on('request',x=>{if(x.method()==='POST'&&x.url().endsWith('/api/log'))sends++})
  const at=(await log()).rev;await phone.button(/^Empezar ahora/).click();const began=await saved(at,'inicio');await phone.p.waitForTimeout(12500);assert.equal(sends,1,'el reloj no envía el diario cada 10 segundos')
  const t0=Date.now();await hide(phone,true);const closed=await saved(began.rev,'pausa al cerrar');assert(Date.now()-t0<2000);const mine=closed.log.sessions.find(s=>!s.done);assert.equal(mine.timer.at,0,'queda en pausa');assert(mine.elapsed>=12||JSON.stringify(mine)!==JSON.stringify(began.log.sessions.find(s=>!s.done)))
  await hide(tablet,true);await hide(tablet,false);await tablet.p.getByText('Estudio en curso').waitFor();await tablet.button(/^(Continuar|Reanudar)/).click();const again=await saved(closed.rev,'continuar en el iPad');await tablet.p.waitForTimeout(2500);await hide(tablet,true);const second=await saved(again.rev,'pausa en el iPad')
  await hide(phone,false);await phone.p.getByText('Al día').first().waitFor({state:'attached'});await phone.p.waitForTimeout(700);assert.equal((await log()).rev,second.rev,'mirar no guarda nada');assert.equal(await phone.p.getByText('Hay cambios de otro dispositivo').count(),0)
  await phone.button(/^Seguir/).click();const third=await saved(second.rev,'seguir en el iPhone');assert.equal(third.log.sessions.filter(s=>!s.done).length,1);await phone.shot('vuelta')
  // Cierre brusco sin haber activado el uso sin conexión: el reloj no se pierde ni pide revisión.
  await phone.p.route('**/api/log',x=>x.request().method()==='POST'?x.abort():x.continue());await phone.p.waitForTimeout(10500);await phone.p.unroute('**/api/log');await phone.p.reload();await phone.p.getByText('Estudio en curso').waitFor();const rescued=await saved(third.rev,'lo pendiente tras el cierre')
  assert.equal(rescued.log.sessions.filter(s=>!s.done).length,1);assert.equal(await phone.p.getByText('Borradores pendientes').count(),0)
  await phone.p.reload();await phone.p.getByText('Al día').first().waitFor();assert.equal(await phone.p.getByText('Borradores pendientes').count(),0,'no reaparece')
  // El iPad termina con la sesión mientras el iPhone la tenía abierta: el iPhone vuelve a Inicio.
  const last=(await log()).rev;await phone.button(/^(Continuar|Reanudar)/).click();const resumed=await saved(last,'reanudar');await phone.p.waitForTimeout(1500);await hide(phone,true);await saved(resumed.rev,'pausa')
  await tablet.p.reload();await tablet.p.getByText(version.text).waitFor();await tablet.p.getByText('Estudio en curso').waitFor();await restart(tablet);const over=(await log()).rev;await hide(phone,false)
  await phone.p.getByRole('heading',{name:'Inicio',level:1}).waitFor();assert.equal(await phone.p.getByText('Estudio en curso').count(),0);await phone.p.waitForTimeout(700);assert.equal((await log()).rev,over)
  console.log('OK Empezar en el iPhone, cerrar, seguir en el iPad y volver')
  // La medida de consumo usa otro usuario ficticio y no deja rastro ni toca el diario de prueba.
  if(locked){
   const {measure,measurePieces}=await import('./cloudflare.mjs'),via=(u,o)=>fetch(u.replace('https://',origin),o),was=await log(),rows=await measure('',key,[{name:'Actual',log:was.log}],{times:3,load:via})
   const pieces=await measurePieces('',key,was.log,{times:3,load:via});assert(pieces.length===4&&pieces.every(x=>!x.error&&!x.fallos&&x.peticiones),JSON.stringify(pieces))
   assert.equal(rows[0].save.fallos+rows[0].read.fallos,0);assert.deepEqual(await log(),was)
   const left=await (await fetch(origin+'/api/log',{headers:{...me,'x-aire-medida':'1'}})).json();assert.equal(left.rev,0);assert.equal(left.uid,'medicion-ficticia')
  }
  // La entrada se renueva al abrir Aire. Si aun así caduca con el reloj en marcha, nada se pierde.
  if(locked){
   const {session}=await import('./acceso.mjs'),old=(await session(lock,Date.now()/1000-20*86400)).split(';')[0],visit=c=>fetch(origin+'/',{headers:{Accept:'text/html',Cookie:c}})
   const renewed=await visit(old);assert.equal(renewed.status,200);assert(renewed.headers.get('set-cookie')?.startsWith(COOKIE));assert.equal((await visit(cookie)).headers.get('set-cookie'),null)
   await restart(tablet);const before=await log();await tablet.button(/^Empezar ahora/).click();const running=await saved(before.rev,'inicio en el iPad')
   await tablet.context.clearCookies();await tablet.p.waitForTimeout(1500);await tablet.p.reload();await login(tablet.p);await tablet.p.getByText('Al día').or(tablet.p.getByText('Borradores pendientes')).first().waitFor()
   assert.equal((await log()).log.sessions.filter(s=>!s.done).length,1);assert((await log()).rev>=running.rev)
   if(await tablet.p.getByText('Borradores pendientes').count()){await tablet.tab('Ajustes');await tablet.shot('recuperar');await tablet.button(/^Recuperar/).click();await tablet.p.getByText('Al día').first().waitFor()}
   await tablet.tab('Inicio');await tablet.p.getByText('Estudio en curso').waitFor()
   const c=(await tablet.context.cookies()).find(x=>x.name===COOKIE);assert(c.httpOnly&&c.secure&&c.sameSite==='Lax'&&c.domain==='localhost')
   console.log('OK La entrada se renueva; si caduca mientras se estudia, no se pierde nada')
  }
  assert.deepEqual(errors,[])
 }finally{await browser?.close();await stop(server);fs.rmSync(data,{recursive:true,force:true})}
}
main().catch(e=>{console.log(failure('entorno',e));process.exitCode=1})
