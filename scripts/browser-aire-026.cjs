// AIRE-026 · Aire con el diario ya ampliado: versión anterior con cambios, sin conexión y restaurar. Datos ficticios.
// Las páginas usan la persona del ensayo por una cabecera; la aplicación es la misma que se publica.
// node scripts/browser-aire-026.cjs [carpeta de capturas]
const {spawn}=require('node:child_process'),{mkdtempSync,rmSync}=require('node:fs'),{tmpdir}=require('node:os'),path=require('node:path'),assert=require('node:assert/strict')
const {serverReady,failure}=require('./entorno/arranque.cjs'),engines=require('playwright'),{devices}=engines,engine=process.env.AIRE_NAVEGADOR||'chromium',shots=process.argv[2]
// Puerto por debajo de 32768: por encima, Linux los presta a conexiones salientes y el servidor puede no arrancar.
const root=path.resolve(__dirname,'..'),state=mkdtempSync(path.join(tmpdir(),'aire-ampliado-')),port=26000+Math.floor(Math.random()*6000),origin='http://localhost:'+port
const server=spawn(process.execPath,[root+'/node_modules/wrangler/bin/wrangler.js','dev','--config','wrangler.json','--local','--persist-to',state,'--ip','127.0.0.1','--port',String(port),'--inspector-port','0','--var','AIRE_LOCAL:1'],{cwd:root+'/outputs/entorno',env:{...process.env,WRANGLER_SEND_METRICS:'false',CI:'1'}})
let log='',browser;server.stdout.on('data',x=>log+=x);server.stderr.on('data',x=>log+=x)
const wait=async(f,what,ms=20000)=>{const end=Date.now()+ms;let last;for(;;){try{last=await f();if(last)return last}catch(e){last=e.message}if(Date.now()>end)throw Error('No ocurrió: '+what+' · '+last);await new Promise(r=>setTimeout(r,200))}}
const mine={'x-aire-ensayo':'1'},head=async()=>{const r=await fetch(origin+'/api/v2/diary?action=head',{headers:mine});return r.ok?r.json():null},old=async()=>(await (await fetch(origin+'/api/log',{headers:mine})).json())
;(async()=>{
 await new Promise((done,no)=>{const p=spawn(process.execPath,[root+'/node_modules/wrangler/bin/wrangler.js','d1','migrations','apply','aire-pruebas','--config','wrangler.json','--local','--persist-to',state],{cwd:root+'/outputs/entorno',env:{...process.env,WRANGLER_SEND_METRICS:'false',CI:'1'}});p.on('close',c=>c?no(Error('No se preparó la base de datos')):done())})
 await serverReady(server,origin+'/prueba/version',{log:()=>log})
 browser=await engines[engine].launch();const errors=[]
 const open=async(name,url='/')=>{const {defaultBrowserType,...options}=devices[name],context=await browser.newContext({...options,extraHTTPHeaders:mine}),p=await context.newPage();p.setDefaultTimeout(20000)
  p.on('pageerror',e=>{if(!/due to access control checks\.$/.test(e.message))errors.push(e.message)});p.on('dialog',d=>{notes.push(d.message().slice(0,300));d.accept()});await p.goto(origin+url,{waitUntil:'domcontentloaded'});return {p,context,tab:n=>p.getByRole('navigation',{name:'Navegación principal'}).getByRole('button',{name:n}).click(),status:t=>p.locator('header .status').filter({hasText:t}).waitFor()}}
 const notes=[];
 const offline=engine!=='webkit' // Playwright no simula la falta de red para los service workers de WebKit.
 const maker=await open('iPad Pro 11','/ensayo');await maker.p.getByRole('button',{name:'Crear diario de ejemplo'}).click();await maker.p.getByText('de 1,5 MB').waitFor();const before=await old()
 // El iPhone usa el formato anterior y queda sin red con un estudio a medias.
 const phone=await open('iPhone 13'),p=phone.p;await phone.status('Al día');if(offline){await phone.tab('Ajustes');await p.getByText('Uso sin conexión').first().click();await p.getByRole('button',{name:'Activar en este dispositivo'}).click();await p.getByRole('button',{name:'Desactivar acceso sin conexión'}).waitFor()}
 await p.route('**/api/**',x=>x.abort());await phone.tab('Inicio');await p.getByRole('button',{name:/^Empezar ahora/}).first().click();await p.waitForTimeout(1500);await p.getByRole('button',{name:/^Pausar/}).click();await p.waitForTimeout(500)
 // Mientras tanto se amplía el diario desde el iPad.
 await maker.p.getByRole('button',{name:'Ampliar',exact:true}).click();await maker.p.locator('header .status').waitFor({timeout:60000});assert.equal((await head()).rev,before.rev+1)
 await p.unroute('**/api/**');await p.evaluate(()=>window.dispatchEvent(new Event('pageshow')))
 await wait(async()=>(await head()).rev>before.rev+1,'el estudio pendiente llega al diario ampliado',40000)
 await phone.status('Al día');assert.equal(await p.getByText('Cambios anteriores').count(),0);await p.getByText('Estudio en curso').first().waitFor()
 if(shots)await p.screenshot({path:shots+'/ampliado-inicio.png'})
 console.log('OK La versión anterior, con un estudio sin enviar, pasa sola al formato ampliado sin perderlo')
 await phone.tab('Ajustes');await p.getByText('Uso sin conexión').first().click();await p.getByRole('button',{name:offline?'Desactivar acceso sin conexión':'Activar en este dispositivo'}).waitFor();if(shots)await p.screenshot({path:shots+'/ampliado-ajustes.png',fullPage:true})
 if(offline){
  await phone.context.setOffline(true);await p.reload();await p.getByText('Estudio en curso').first().waitFor();const quiet=(await head()).rev
  await p.getByRole('button',{name:/^(Continuar|Reanudar|Seguir)/}).first().click();await p.waitForTimeout(1500);await p.getByRole('button',{name:/^Pausar/}).click();await p.waitForTimeout(700);assert.equal((await head()).rev,quiet);if(shots)await p.screenshot({path:shots+'/ampliado-sin-red.png'})
  await phone.context.setOffline(false);await wait(async()=>(await head()).rev>quiet,'lo estudiado sin red llega solo')
  console.log('OK Aire se abre sin red en el formato ampliado y envía lo estudiado al volver')
 }
 // Restaurar desde Ajustes. Hay que terminar antes el estudio; se usa el otro dispositivo, sin nada abierto en pantalla.
 const file=JSON.stringify(before.log),pad=await open('iPad Pro 11'),q=pad.p;await pad.status('Al día');await pad.tab('Ajustes')
 assert(await q.getByLabel('Restaurar una copia de Aire').isDisabled(),'con un estudio abierto no se restaura')
 await p.reload();await p.getByText('Estudio en curso').first().waitFor();await p.getByRole('button',{name:/^(Continuar|Reanudar|Seguir)/}).first().click();await p.getByRole('button',{name:/^Pausar/}).click()
 await p.getByRole('button',{name:'Opciones para cerrar la sesión'}).click();await p.getByRole('button',{name:'Finalizar como incompleta'}).click()
 await pad.tab('Inicio');await wait(async()=>{await q.evaluate(()=>window.dispatchEvent(new Event('pageshow')));return !await q.getByText('Estudio en curso').count()},'el iPad recibe el final');await pad.tab('Ajustes');await wait(async()=>!await q.getByLabel('Restaurar una copia de Aire').isDisabled(),'se puede restaurar')
 await q.getByLabel('Restaurar una copia de Aire').setInputFiles({name:'copia.json',mimeType:'application/json',buffer:Buffer.from(file)});await wait(async()=>/^copia-/.test((await head()).generation)&&/Al día/.test(await q.locator('header .status').innerText()),'copia restaurada',60000)
 assert(notes.some(x=>x.startsWith('¿Restaurar 655')||x.startsWith('¿Restaurar '+before.log.sessions.length)));assert.equal((await fetch(origin+'/api/log')).status,200,'la prueba habitual sigue en su formato')
 await p.reload();await phone.status('Al día');assert.equal(await p.getByText('Estudio en curso').count(),0)
 console.log('OK Una copia se restaura desde Ajustes y llega al otro dispositivo')
 assert.deepEqual(errors,[])
})().catch(async e=>{console.log(failure('diario ampliado',e));if(process.env.AIRE_DETALLE)console.log(log.slice(-3000));if(shots&&browser)for(const [i,c] of browser.contexts().entries())await c.pages()[0]?.screenshot({path:shots+'/ampliado-fallo-'+i+'.png'}).catch(()=>{});process.exitCode=1})
 .finally(async()=>{await browser?.close();const closed=new Promise(r=>server.on('close',r));server.kill('SIGTERM');await closed;rmSync(state,{recursive:true,force:true})})
