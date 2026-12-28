// AIRE-014 · Recorrido del entorno con servidor: dos dispositivos, base de datos y sin conexión.
// Uso: npm run build && npm run entorno:preparar && node scripts/entorno/recorrido.cjs [capturas]
const {devices,...engines}=require('playwright'),assert=require('node:assert/strict'),{spawn,spawnSync}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path')
const root=path.resolve(__dirname,'../..'),dir=path.join(root,'outputs/entorno'),wrangler=path.join(root,'node_modules/wrangler/bin/wrangler.js'),engine=process.env.AIRE_NAVEGADOR||'chromium',shots=process.argv[2]
const data=fs.mkdtempSync(path.join(os.tmpdir(),'aire-pruebas-')),port=8900+Math.floor(Math.random()*90),origin='http://localhost:'+port,env={...process.env,CI:'1',WRANGLER_SEND_METRICS:'false'}
// Así nombra WebKit una petición propia interrumpida al recargar la página.
const cancelled=/localhost:\d+\/api\/\S+ due to access control checks\.$/
const start=(...vars)=>{const p=spawn(process.execPath,[wrangler,'dev','--config','wrangler.json','--local','--persist-to',data,'--ip','127.0.0.1','--port',String(port),'--inspector-port','0',...vars],{cwd:dir,env,stdio:['ignore','pipe','pipe']});p.log='';for(const s of [p.stdout,p.stderr])s.on('data',x=>p.log+=x);return p}
const stop=p=>new Promise(r=>{p.on('close',r);p.kill('SIGTERM')})
const ready=async()=>{for(let i=0;i<60;i++){try{return await fetch(origin+'/prueba/version')}catch{await new Promise(r=>setTimeout(r,500))}}throw Error('El servidor no arranca')}
async function main(){
 const migrated=spawnSync(process.execPath,[wrangler,'d1','migrations','apply','DB','--config','wrangler.json','--local','--persist-to',data],{cwd:dir,env,encoding:'utf8'})
 assert.equal(migrated.status,0,migrated.stderr)
 // Tal como se desplegaría antes de configurar el acceso: cerrado por completo.
 const built=/data-aire-shell="([0-9a-f]{12})"/.exec(fs.readFileSync(path.join(dir,'cliente/offline.html'),'utf8'))?.[1];assert(built,'falta la copia sin red de esta versión')
 let server=start(),browser
 try{
  await ready()
  const {PATHS}=await import('./cloudflare.mjs'),shut=async(status,headers)=>{for(const x of [...PATHS,'/aire.svg','/local/aire.html'])for(const method of ['GET','POST']){const r=await fetch(origin+x,{method,headers,redirect:'manual'});assert.equal(r.status,status,method+' '+x+' debe estar cerrado');assert(!/aire-|sessions/i.test(await r.text()),x+' no revela nada')}}
  await shut(503,{});await stop(server)
  // Configurado, pero sin haber pasado por Access o con datos inventados.
  server=start('--var','ACCESS_TEAM:equipo.cloudflareaccess.com','--var','ACCESS_AUD:aplicacion','--var','ACCESS_WHO:'+'a'.repeat(64));await ready()
  await shut(403,{});await shut(403,{'Cf-Access-Jwt-Assertion':'e30.e30.e30','Cf-Access-Authenticated-User-Email':'persona@example.com','oai-authenticated-user-id':'persona-ficticia'})
  await stop(server);server=start('--var','AIRE_LOCAL:1');const version=await (await ready()).json();assert(version.commit&&version.text.includes(version.commit))
  console.log('OK Cerrado sin configurar y sin credencial válida')
  const log=async()=>(await (await fetch(origin+'/api/log',{headers:{'oai-authenticated-user-id':'otra-persona'}})).json())
  assert.equal((await fetch(origin+'/')).status,200);const first=await log();assert.equal(first.uid,'persona-ficticia','no se acepta una identidad de fuera');assert(first.log.sessions.length)
  browser=await engines[engine].launch();const errors=[]
  const open=async name=>{const {defaultBrowserType,...options}=devices[name],context=await browser.newContext(options),p=await context.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>{if(!cancelled.test(e.message))errors.push(e.message)});p.on('dialog',x=>x.accept());await p.goto(origin);await p.getByText(version.text).waitFor();await p.getByText('Al día').first().waitFor();return {context,p,tab:x=>p.locator('nav').getByRole('button',{name:x}).first().click(),button:x=>p.getByRole('button',{name:x}).first(),shot:n=>shots&&p.screenshot({path:path.join(shots,'entorno-'+n+'.png')})}}
  const phone=await open('iPhone 13'),tablet=await open('iPad (gen 7)');await phone.shot('iphone')
  const saved=async(rev,what)=>{for(let i=0;i<40;i++){const x=await log();if(x.rev>rev)return x;await new Promise(r=>setTimeout(r,250))}throw Error('No se guardó: '+what)}
  // El iPhone empieza la sesión; el iPad la encuentra al abrir de nuevo.
  await phone.button(/^Empezar ahora/).click();const started=await saved(first.rev,'inicio de la sesión');assert(started.log.sessions.some(s=>!s.done))
  await tablet.p.reload();await tablet.p.getByText('Estudio en curso').waitFor();await tablet.shot('ipad')
  console.log('OK Lo iniciado en el iPhone se continúa en el iPad')
  // Conexión de ChatGPT: lectura de la misma cuenta ficticia.
  const mcp=await (await fetch(origin+'/mcp',{method:'POST',body:JSON.stringify({id:1,method:'tools/call',params:{name:'consultar_agenda',arguments:{}}})})).json();assert(!mcp.result.isError);assert(JSON.parse(mcp.result.content[0].text).dias.length)
  console.log('OK Consulta de la agenda como ChatGPT')
  // El iPad reinicia. El iPhone tenía el reloj en marcha: Aire conserva su tiempo y avisa, no lo borra.
  const restart=async x=>{await x.button('Reiniciar').click();await x.button('Pulsa otra vez').click();await x.p.waitForURL('**/prueba/limpiar.html').catch(()=>{});await x.p.waitForURL(origin+'/');await x.p.getByText(version.text).waitFor();await x.p.getByText('Al día').first().waitFor();assert.equal(await x.p.getByText('Estudio en curso').count(),0)}
  await restart(tablet);const reset=await log();assert(reset.rev>started.rev);assert(!reset.log.sessions.some(s=>!s.done))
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
  assert.deepEqual(errors,[])
 }finally{await browser?.close();await stop(server);fs.rmSync(data,{recursive:true,force:true})}
}
main().catch(e=>{console.log('FALLO entorno · '+e.message);process.exitCode=1})
