// AIRE-009 · Recorrido en pantalla con datos ficticios, en tamaños de iPhone, iPad y ordenador.
// Necesita Playwright instalado en el equipo; no es una dependencia de Aire.
// Uso: npm run aceptacion && node scripts/browser-aire-009.cjs [carpeta de capturas]
const {devices,...engines}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const page=process.env.PAGINA||'file://'+path.resolve('outputs/aire-aceptacion.html'),shots=process.argv[2]
const sizes=[['iPhone',devices['iPhone 13']],['iPad',devices['iPad (gen 7)']],['Ordenador',{viewport:{width:1280,height:850}}]]
async function journey(browser,[name,device]){
 const {defaultBrowserType,...options}=device,context=await browser.newContext({...options,acceptDownloads:true}),p=await context.newPage(),errors=[]
 p.setDefaultTimeout(5000);p.on('pageerror',e=>errors.push(e.message));p.on('dialog',x=>x.accept())
 const button=x=>p.getByRole('button',{name:x}).first(),tab=x=>p.locator('nav').getByRole('button',{name:x}).first().click()
 let n=0;const look=async title=>{const [w,screen]=await p.evaluate(()=>[document.documentElement.scrollWidth,innerWidth]);assert(w<=screen,title+' desborda');if(shots)await p.screenshot({path:path.join(shots,name+'-'+(++n)+'.png')})}
 const copy=async()=>{await tab('Ajustes');const [file]=await Promise.all([p.waitForEvent('download'),button('Descargar copia JSON').click()]),at=await file.path();return {at,log:JSON.parse(fs.readFileSync(at,'utf8'))}}
 try{
  const begin=Date.now();await p.goto(page)
  // Abrir puede tardar en un equipo lento; se mide aparte de lo que se comprueba.
  await p.locator('nav').getByRole('button',{name:'Ajustes'}).first().click({trial:true,timeout:20000});const opened=((Date.now()-begin)/1000).toFixed(1)
  const first=await copy()
  // Adaptar, deshacer y volver a aplicar.
  await tab('Inicio');await button(/^Completar la semana/).click();await p.getByText('Adaptar lo que queda de semana').waitFor();await look('Adaptar')
  await button(/^Añadir 9 min/).click();await button('Deshacer').click();await button(/^Completar la semana/).waitFor()
  assert.deepEqual((await copy()).log.agenda.map(x=>x.id),first.log.agenda.map(x=>x.id),'deshacer retira solo lo añadido')
  await tab('Inicio');await button(/^Completar la semana/).click();await button(/^Añadir 9 min/).click();await p.getByLabel(/^sábado, 26 de diciembre, estudio planificado/).first().waitFor()
  // Estudiar la sesión prevista y registrar el ejercicio con comprobación pendiente.
  await button(/^Empezar ahora/).click();await button(/^Siguiente/).click();await p.getByText('También trabaja · Clarke · dedos').first().waitFor();await look('Estudio')
  await button('Registrar resultado').click();await button(/^4 de 5/).click();await button('Se conserva').click();await look('Resultado')
  await button('Completar ejercicio').click();await p.waitForTimeout(400)
  await button('Opciones para cerrar la sesión').click();await button('Finalizar como incompleta').click();await p.waitForTimeout(600)
  // Evolución y Biblioteca.
  await p.getByText('1 de 3 ejercicios completados').waitFor();await look('Evolución')
  await tab('Biblioteca');await button(/^Ejemplo/).click();await p.getByText('Mi edición y documento').click();await p.getByLabel(/^Edición/).fill('Otra edición ficticia')
  await button('Guardar ficha del método').click();await p.getByText('Páginas por revisar').waitFor();await look('Biblioteca')
  // Exportar, borrar, restaurar y recargar.
  const saved=await copy(),today=saved.log.sessions.find(s=>s.date==='2026-12-25')
  assert(today?.done);assert(today.results.some(r=>r.rating===4&&r.returned==='held'))
  assert.deepEqual(saved.log.sessions.filter(s=>s.date<'2026-12-25'),first.log.sessions,'lo anterior no cambia')
  await button('Reiniciar').click();await button('Pulsa otra vez').click();await p.waitForTimeout(700)
  assert.notDeepEqual((await copy()).log.sessions,saved.log.sessions)
  await p.getByLabel('Restaurar una copia de Aire').setInputFiles(saved.at);await p.waitForTimeout(800)
  assert.deepEqual((await copy()).log,saved.log,'restaurar recupera la copia');await p.reload();assert.deepEqual((await copy()).log,saved.log,'recargar la conserva')
  assert.deepEqual(errors,[]);console.log('OK '+name+' · adaptar, deshacer, estudiar, Evolución, Biblioteca, copia, restauración y recarga · abre en '+opened+' s')
 }catch(e){process.exitCode=1;
  console.log('MEDIDA '+name+' '+JSON.stringify(await Promise.race([p.evaluate(async()=>{const el=[...document.querySelectorAll('button')].find(x=>/^Añadir 9/.test(x.textContent))||document.querySelector('nav button'),out=[];let frames=0,max=0,last=performance.now();const start=last;while(performance.now()-start<1500){await new Promise(requestAnimationFrame);const now=performance.now();max=Math.max(max,now-last);last=now;frames++;if(frames%10===1){const r=el.getBoundingClientRect();out.push([Math.round(r.x*10)/10,Math.round(r.y*10)/10,Math.round(r.width)])}}return {boton:el.textContent,frames,max:Math.round(max),visible:document.visibilityState,rect:out.slice(0,8)}}),new Promise(r=>setTimeout(()=>r('sin respuesta en 6 s'),6000))]).catch(x=>x.message)))
  console.log('FALLO '+name+' · '+e.message.split('\n').slice(0,30).join(' '),errors);if(shots)await p.screenshot({path:path.join(shots,name+'-fallo.png')})}
 await context.close()
}
(async()=>{const browser=await engines[process.env.AIRE_NAVEGADOR||'chromium'].launch();if(process.env.SERIE)for(const x of sizes)await journey(browser,x);else await Promise.all(sizes.map(x=>journey(browser,x)));await browser.close()})()
