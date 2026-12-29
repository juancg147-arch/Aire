// AIRE-025 · Ensayo de la ampliación en pantalla: iPhone y iPad, sin conexión, vuelta atrás. Datos ficticios.
// node scripts/browser-aire-025.cjs [carpeta de capturas]
const {spawn}=require('node:child_process'),{mkdtempSync,rmSync}=require('node:fs'),{tmpdir}=require('node:os'),path=require('node:path'),assert=require('node:assert/strict')
const {serverReady,failure}=require('./entorno/arranque.cjs'),engines=require('playwright'),{devices}=engines,engine=process.env.AIRE_NAVEGADOR||'chromium',shots=process.argv[2]
// Puerto por debajo de 32768: por encima, Linux los presta a conexiones salientes y el servidor puede no arrancar.
const root=path.resolve(__dirname,'..'),state=mkdtempSync(path.join(tmpdir(),'aire-ensayo-')),port=21000+Math.floor(Math.random()*5000),origin='http://localhost:'+port
const server=spawn(process.execPath,[root+'/node_modules/wrangler/bin/wrangler.js','dev','--config','wrangler.json','--local','--persist-to',state,'--ip','127.0.0.1','--port',String(port),'--inspector-port','0','--var','AIRE_LOCAL:1'],{cwd:root+'/outputs/entorno',env:{...process.env,WRANGLER_SEND_METRICS:'false',CI:'1'}})
let log='',browser;server.stdout.on('data',x=>log+=x);server.stderr.on('data',x=>log+=x)
const wait=async(f,what,ms=20000)=>{const end=Date.now()+ms;let last;for(;;){try{last=await f();if(last)return last}catch(e){last=e.message}if(Date.now()>end)throw Error('No ocurrió: '+what+' · '+last);await new Promise(r=>setTimeout(r,200))}}
const mine={'x-aire-ensayo':'1'},head=async()=>{const r=await fetch(origin+'/api/v2/diary?action=head',{headers:mine});return r.ok?r.json():null},old=async()=>(await (await fetch(origin+'/api/log',{headers:mine})).json())
;(async()=>{
 await new Promise((done,no)=>{const p=spawn(process.execPath,[root+'/node_modules/wrangler/bin/wrangler.js','d1','migrations','apply','aire-pruebas','--config','wrangler.json','--local','--persist-to',state],{cwd:root+'/outputs/entorno',env:{...process.env,WRANGLER_SEND_METRICS:'false',CI:'1'}});p.on('close',c=>c?no(Error('No se preparó la base de datos')):done())})
 await serverReady(server,origin+'/prueba/version',{log:()=>log})
 browser=await engines[engine].launch();const errors=[]
 const open=async name=>{const {defaultBrowserType,...options}=devices[name],context=await browser.newContext(options),p=await context.newPage();p.setDefaultTimeout(15000);p.on('pageerror',e=>{if(!/due to access control checks\.$/.test(e.message))errors.push(e.message)});await p.goto(origin+'/ensayo',{waitUntil:'domcontentloaded'});return {p,context}}
 const twice=async(p,name)=>{await p.getByRole('button',{name,exact:true}).click();await p.getByRole('button',{name:'Pulsa otra vez'}).click()}
 const phone=await open('iPhone 13'),p=phone.p
 await p.getByRole('button',{name:'Crear diario de ejemplo'}).click();await p.getByText('de 1,5 MB').waitFor();const before=await old();if(shots)await p.screenshot({path:shots+'/ensayo-antes.png'})
 const started=Date.now();await p.getByRole('button',{name:'Ampliar',exact:true}).click();await p.locator('header .status').waitFor({timeout:60000});const seconds=((Date.now()-started)/1000).toFixed(1)
 assert.equal((await head()).rev,before.rev+1);assert.equal((await fetch(origin+'/api/log',{headers:mine})).status,426)
 assert.equal((await fetch(origin+'/api/log')).status,200,'la prueba habitual sigue en su formato')
 if(shots)await p.screenshot({path:shots+'/ensayo-despues.png'})
 console.log('OK Diario de '+before.log.sessions.length+' sesiones ampliado y abierto en '+seconds+' s; la prueba habitual no cambia')
 const pad=await open('iPad Pro 11'),q=pad.p;await q.locator('header .status').waitFor({timeout:60000})
 // Lo que se empieza en un dispositivo llega solo al otro.
 const rev=(await head()).rev
 await p.getByRole('button',{name:/^Empezar ahora/}).first().click()
 await wait(async()=>(await head()).rev>rev,'el estudio iniciado en el iPhone llega solo a la cuenta')
 await q.evaluate(()=>window.dispatchEvent(new Event('pageshow')));await q.getByText('Estudio en curso').waitFor()
 console.log('OK Lo iniciado en el iPhone aparece solo en el iPad')
 // Sin conexión se conserva y sale solo al volver.
 await phone.context.setOffline(true);const quiet=(await head()).rev;await p.getByRole('button',{name:/^Pausar/}).click();await p.waitForTimeout(1500);assert.equal((await head()).rev,quiet)
 await phone.context.setOffline(false);await wait(async()=>(await head()).rev>quiet,'la pausa llega al volver la conexión')
 await p.reload();await p.getByText('Estudio en curso').waitFor();await wait(async()=>/Al día|confirmada/.test(await p.locator('header .status').innerText()),'todo en la cuenta')
 // Con algo por enviar, la vuelta atrás se niega; aquí ya está todo en la cuenta.
 const total=(await head()).rev;await twice(p,'Formato anterior');await p.getByText('de 1,5 MB').waitFor({timeout:30000})
 const after=await old();assert.equal(await head(),null);assert.equal(after.rev,total+1);assert.equal(after.log.sessions.length,before.log.sessions.length+1,'conserva lo registrado después')
 await twice(p,'Borrar');await p.getByRole('button',{name:'Crear diario de ejemplo'}).waitFor()
 console.log('OK La pausa sin conexión llega sola; volver al formato anterior conserva lo estudiado y el ensayo se borra entero')
 assert.deepEqual(errors,[])
})().catch(async e=>{console.log(failure('ensayo',e));if(process.env.AIRE_DETALLE)console.log(log.slice(-3000));if(shots&&browser)for(const [i,c] of browser.contexts().entries())await c.pages()[0]?.screenshot({path:shots+'/ensayo-fallo-'+i+'.png'}).catch(()=>{});process.exitCode=1})
 .finally(async()=>{await browser?.close();const closed=new Promise(r=>server.on('close',r));server.kill('SIGTERM');await closed;rmSync(state,{recursive:true,force:true})})
