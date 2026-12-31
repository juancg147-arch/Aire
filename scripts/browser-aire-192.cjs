// #192 · Planificación abre en la semana, con el mes a un toque. Datos ficticios.
// Uso: npm run aceptacion && node scripts/browser-aire-192.cjs [carpeta de capturas]
const {devices,...engines}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const page='file://'+path.resolve('outputs/aire-aceptacion.html'),shots=process.argv[2]
const sizes=[['320',{viewport:{width:320,height:568},hasTouch:true,isMobile:true}],['iPhone 15',devices['iPhone 15']],['iPad',devices['iPad (gen 7)']],['iPad horizontal',devices['iPad (gen 7) landscape']]]
async function journey(browser,[name,device]){
 const {defaultBrowserType,...options}=device,context=await browser.newContext({...options,deviceScaleFactor:1}),p=await context.newPage(),errors=[]
 p.setDefaultTimeout(6000);p.on('pageerror',e=>errors.push(e.message))
 const nav=x=>p.locator('nav').getByRole('button',{name:x}).first(),exact=x=>p.getByRole('button',{name:x,exact:true}),days=p.locator('.weekPlan192>button'),title=p.locator('.weekPlan192>.calendarHeadB2 h2')
 let n=0;const look=async x=>{await p.waitForTimeout(120);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),x+' desborda');if(shots)await p.screenshot({path:path.join(shots,'plan-semana-'+name.replace(' ','-')+'-'+(++n)+'.png')})}
 try{
  await p.goto(page);await nav('Plan').click({timeout:20000});await title.waitFor()
  assert.equal(await days.count(),7);assert.equal(await p.locator('.monthGridB2').count(),0,'abre en la semana');assert.equal(await exact('Semana').getAttribute('aria-pressed'),'true')
  // Se mide antes de capturar; sin modo táctil, la regla de 44 px no se aplica y la medida no diría nada de Aire.
  assert(await p.evaluate(()=>matchMedia('(pointer:coarse)').matches),'el navegador no simula pantalla táctil')
  const small=await p.locator('.scheduleGridB2').evaluate(e=>[...e.querySelectorAll('button')].filter(x=>x.checkVisibility()&&x.getBoundingClientRect().height<43.5).map(x=>x.innerText||x.getAttribute('aria-label')));assert.deepEqual(small,[],'zonas pequeñas');await look('Semana')
  // Elegir un día cambia el panel; la semana sigue a la vista.
  const other=days.nth(5),label=await other.getAttribute('aria-label');await other.click();assert.equal(await other.getAttribute('aria-pressed'),'true');assert.equal(await days.locator('xpath=self::*[@aria-pressed="true"]').count(),1)
  assert.equal((await p.locator('.dayTitleB2 h2').innerText()).toLowerCase(),label.split(/[:]|, hoy/)[0].toLowerCase())
  // Semana siguiente y vuelta a hoy.
  const now=await title.innerText();await exact('Semana siguiente').click();assert.notEqual(await title.innerText(),now);assert.equal(await days.count(),7);await exact('Hoy').click();assert.equal(await title.innerText(),now)
  // El mes, a un toque, conserva el día elegido y la elección al volver de otra sección.
  await other.click();await exact('Mes').click();await p.locator('.monthGridB2').waitFor();assert.equal(await days.count(),0);assert((await p.locator('.monthGridB2 [aria-pressed=true]').getAttribute('aria-label')).startsWith(label.split(/[:]|, hoy/)[0]));await look('Mes')
  await nav('Inicio').click();await nav('Plan').click();await p.locator('.monthGridB2').waitFor();await exact('Semana').click();await title.waitFor()
  // Ciclos y Rutinas siguen en su sitio.
  for(const x of ['Ciclos','Rutinas','Calendario'])await exact(x).click();await title.waitFor()
  // Al reabrir Aire, otra vez la semana.
  await exact('Mes').click();await p.reload();await nav('Plan').click({timeout:20000});await title.waitFor()
  // Marcar descanso con la semana ya preparada deja de anunciar minutos disponibles.
  assert.match(await other.innerText(),/20 min disponibles/);await other.click();await exact('Etiqueta y objetivo del día').click();const sheet=p.locator('dialog[open]');await sheet.getByLabel('Tipo de día').selectOption('Descanso');await sheet.getByRole('button',{name:'Guardar'}).click()
  await other.getByText('Descanso',{exact:true}).waitFor();assert.doesNotMatch(await other.innerText(),/disponibles/);await look('Descanso')
  // Con teclado.
  await days.nth(1).focus();await p.keyboard.press('Enter');assert.equal(await days.nth(1).getAttribute('aria-pressed'),'true')
  assert.deepEqual(errors,[]);console.log('OK '+name+' · semana, día elegido, mes a un toque y vuelta')
 }catch(e){process.exitCode=1;console.log('FALLO '+name+' · '+e.message.split('\n').slice(0,12).join(' '),errors);if(shots)await p.screenshot({path:path.join(shots,'plan-semana-'+name.replace(' ','-')+'-fallo.png')})}
 await context.close()
}
(async()=>{if(shots)fs.mkdirSync(shots,{recursive:true});const engine=process.env.AIRE_NAVEGADOR||'chromium',browser=await engines[engine].launch();if(engine==='webkit')for(const x of sizes)await journey(browser,x);else await Promise.all(sizes.map(x=>journey(browser,x)));await browser.close()})()
