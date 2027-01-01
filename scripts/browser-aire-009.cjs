// AIRE-009 · Recorrido en pantalla con datos ficticios, en tamaños de iPhone, iPad y ordenador.
// Necesita Playwright instalado en el equipo; no es una dependencia de Aire.
// Uso: npm run aceptacion && node scripts/browser-aire-009.cjs [carpeta de capturas]
const {devices,...engines}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{failure}=require('./entorno/arranque.cjs')
const page='file://'+path.resolve('outputs/aire-aceptacion.html'),shots=process.argv[2]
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
  // Con el dedo: nada que pulsar mide menos de 44 px de alto ni un campo hace que iOS amplíe la página.
  if(device.hasTouch)for(const x of ['Inicio','Plan','Biblioteca','Evolución','Ajustes']){
   await tab(x);await p.waitForTimeout(150)
   const small=await p.evaluate(()=>[...document.querySelectorAll('main button,main summary,main input,main select,main textarea')].filter(e=>e.checkVisibility()&&e.type!=='checkbox'&&e.type!=='radio'&&e.type!=='file').filter(e=>e.getBoundingClientRect().height<43.5||/^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName)&&parseFloat(getComputedStyle(e).fontSize)<16).map(e=>(e.innerText||e.getAttribute('aria-label')||e.tagName).slice(0,40)+' '+Math.round(e.getBoundingClientRect().height)+' px'))
   assert.deepEqual(small,[],x+' tiene zonas pequeñas')
  }
  // AIRE-042: letras sobre su columna, botones de una línea y barras comparables entre filas.
  await tab('Plan');await p.getByRole('button',{name:'Mes',exact:true}).click();const drift=await p.evaluate(()=>{const mid=e=>{const r=document.createRange();r.selectNodeContents(e);const b=r.getBoundingClientRect();return b.left+b.width/2},g=document.querySelector('.monthGridB2'),days=[...g.querySelectorAll('button b')];return Math.max(...[...g.querySelectorAll('small')].map((e,i)=>Math.abs(mid(e)-mid(days[i]))))});assert(drift<2,'letras del calendario desplazadas '+drift)
  await button('Ciclos').click();await p.locator('.planRow204').first().waitFor()
  // Una fila abierta cada vez: se abren todas, por turno, y se miden sus botones.
  const broken=await p.evaluate(async()=>{const out=[];for(const e of document.querySelectorAll('.planRow204')){e.open=true;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const all=[...e.querySelectorAll('.cta button')];if(!all.length||all.some(b=>!b.offsetHeight))out.push('sin botones: '+e.innerText);out.push(...all.filter(b=>b.offsetHeight>50).map(b=>b.innerText))}return out});assert.deepEqual(broken,[],'botones partidos')
  await tab('Evolución');await p.locator('.data203>summary').click();for(const x of ['Tiempo por día','Distribución'])await p.locator('.fold53>details').filter({has:p.getByRole('heading',{name:x})}).locator(':scope>summary').click();await p.locator('.evoTrackB4:visible').first().waitFor();assert.equal(new Set(await p.locator('.evoTrackB4:visible').evaluateAll(a=>a.map(e=>Math.round(e.getBoundingClientRect().width)))).size,1,'barras de distinto ancho')
  // Adaptar, deshacer y volver a aplicar.
  await tab('Inicio');await button(/^Completar la semana/).click();await p.getByText('Adaptar lo que queda de semana').waitFor();await look('Adaptar')
  await button(/^Añadir 5 min/).click()
  // Al cerrarse la hoja, el resultado y «Deshacer» quedan enteros en pantalla, por encima de la barra.
  const shown=()=>button('Deshacer').evaluate(e=>{const r=e.getBoundingClientRect(),x=document.elementFromPoint(r.left+r.width/2,r.bottom-2);return r.top>=0&&r.bottom<=innerHeight&&(e===x||e.contains(x))});await button('Deshacer').waitFor();let seen=false;for(let i=0;i<30&&!(seen=await shown());i++)await p.waitForTimeout(50);assert(seen,'«Deshacer» no queda a la vista')
  await button('Deshacer').click();await button(/^Completar la semana/).waitFor()
  assert.deepEqual((await copy()).log.agenda.map(x=>x.id),first.log.agenda.map(x=>x.id),'deshacer retira solo lo añadido')
  await tab('Inicio');await button(/^Completar la semana/).click();await button(/^Añadir 5 min/).click();await p.getByLabel(/^sábado, 26 de diciembre, estudio planificado/).first().waitFor()
  // Estudiar la sesión prevista y registrar el ejercicio con comprobación pendiente.
  await button(/^Empezar ahora/).click();await p.locator('.player').getByText('Canto · Sin instrumento').waitFor();await button(/^Siguiente/).click();await p.locator('.adjust203>summary').click();await p.getByText('También trabaja · Clarke · dedos').first().waitFor();await look('Estudio')
  await button('Terminar ejercicio').click();await button(/^4 de 5/).click();await button('Se conserva').click();await look('Resultado')
  await button('Completar ejercicio').click();await p.waitForTimeout(400)
  await button('Finalizar sesión').click();await button('Finalizar como incompleta').click();await p.waitForTimeout(600)
  // Evolución y Biblioteca.
  await p.getByText('1 de 3 ejercicios terminados').waitFor();await p.getByText('Detalle de la sesión').first().click();await p.getByText(/^Contenido previsto ·/).first().waitFor();await look('Evolución')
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
  // Un historial largo se dibuja por tramos y conserva el acceso a todo.
  const long=structuredClone(saved.log),base=long.sessions.filter(s=>s.done);for(let i=0;long.sessions.filter(s=>s.done).length<75;i++){const s=structuredClone(base[i%base.length]);s.id='larga-ficticia-'+i;s.date=new Date(Date.UTC(2026,7,1)-i*864e5).toISOString().slice(0,10);for(const k of ['oid','pid','cid','sessionId','scheduledDate','scheduledTime'])delete s[k];long.sessions.unshift(s)}
  const at=path.join(require('node:os').tmpdir(),'aire-historial-'+process.pid+'-'+name+'.json');fs.writeFileSync(at,JSON.stringify(long));await tab('Ajustes');await p.getByLabel('Restaurar una copia de Aire').setInputFiles(at);await p.waitForTimeout(800);fs.rmSync(at)
  await tab('Diario');await p.getByRole('button',{name:'Historial',exact:true}).click();await p.locator('main select').first().selectOption('all');const cards=p.locator('details[id^="history-"]')
  assert.equal(await cards.count(),30);await button('Ver 30 sesiones anteriores · quedan 45').click();assert.equal(await cards.count(),60);await button('Ver 15 sesiones anteriores · quedan 15').click();assert.equal(await cards.count(),75);assert.equal(await p.getByText(/sesiones anteriores/).count(),0)
  assert.deepEqual(errors,[]);console.log('OK '+name+' · adaptar, deshacer, estudiar, Evolución, Biblioteca, copia, restauración y recarga · abre en '+opened+' s')
 }catch(e){process.exitCode=1;console.log(failure(name,e),errors);if(shots)await p.screenshot({path:path.join(shots,name+'-fallo.png')})}
 await context.close()
}
// WebKit, de uno en uno: varias ventanas a la vez en un equipo pequeño tardan hasta diez veces más en abrir.
(async()=>{const engine=process.env.AIRE_NAVEGADOR||'chromium',browser=await engines[engine].launch();if(engine==='webkit')for(const x of sizes)await journey(browser,x);else await Promise.all(sizes.map(x=>journey(browser,x)));await browser.close()})()
