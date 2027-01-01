// #190 · Estudio libre con varios ejercicios. Datos ficticios.
// Uso: npm run aceptacion && node scripts/browser-aire-190.cjs [carpeta de capturas]
const {devices,...engines}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const page='file://'+path.resolve('outputs/aire-aceptacion.html'),shots=process.argv[2]
const sizes=[['320',{viewport:{width:320,height:568},hasTouch:true,isMobile:true}],['iPhone 15',devices['iPhone 15']],['iPad',devices['iPad (gen 7)']]]
async function journey(browser,[name,device]){
 const {defaultBrowserType,...options}=device,context=await browser.newContext({...options,deviceScaleFactor:1}),p=await context.newPage(),errors=[]
 p.setDefaultTimeout(6000);p.on('pageerror',e=>errors.push(e.message));p.on('dialog',x=>x.dismiss())
 const box=p.locator('.free190'),button=x=>box.getByRole('button',{name:x}).first(),row=i=>box.locator('.pickList81 button').nth(i),list=()=>box.locator('.item190 .identity82>b').allTextContents()
 // La versión de prueba sustituye las preguntas del navegador por un cuadro propio.
 const reply=async x=>{const ask=p.locator('dialog[data-prueba]');await ask.getByRole('button',{name:x}).click();await ask.waitFor({state:'detached'})}
 let n=0;const look=async x=>{
  await p.waitForTimeout(120);assert(await p.evaluate(()=>[document.documentElement,...document.querySelectorAll('dialog[open]')].every(e=>e.scrollWidth<=e.clientWidth+1)),x+' desborda')
  assert.deepEqual(await box.evaluate(e=>[...e.querySelectorAll('button,select')].filter(x=>x.checkVisibility()&&x.getBoundingClientRect().height<43.5).map(x=>x.innerText||x.ariaLabel)),[],x+' tiene zonas pequeñas')
  if(shots)await p.screenshot({path:path.join(shots,'libre-'+name.replace(' ','-')+'-'+(++n)+'.png')})}
 const open=()=>p.getByRole('button',{name:'Estudio libre',exact:true}).click()
 const cont=()=>p.locator('.sessionHead h1')
 try{
  await p.goto(page);await p.addStyleTag({content:'#prueba{display:none!important}'});await p.getByRole('button',{name:'Estudio libre',exact:true}).waitFor({timeout:20000})
  // Marcar rellena por detrás: ni el texto de la fila ni los de las siguientes se mueven. Descartar no deja nada preparado.
  const spots=()=>box.locator('.pickList81 .identity82>b').evaluateAll(x=>x.slice(0,4).map(e=>{const a=e.getBoundingClientRect(),z=e.closest('.pickList81').getBoundingClientRect();return [a.left-z.left,a.top-z.top]}).flat())
  await open();const before=await spots();assert.equal(before.length,8);await row(0).click();const after=await spots();assert(after.every((v,i)=>Math.abs(v-before[i])<1.5),'marcar un ejercicio mueve el texto: '+before.map(Math.round)+' → '+after.map(Math.round));await p.getByRole('button',{name:'Cerrar'}).first().click();await reply('Aceptar');await box.waitFor({state:'detached'})
  // Lo marcado entra junto con un ejercicio propio; volver sin añadirlo lo dice y no lo guarda.
  await open();const marked=await row(0).locator('.identity82>b').textContent();await row(0).click();await button(/^Configurar un ejercicio/).click();await p.locator('dialog[open]').last().getByRole('button',{name:'Añadir a la sesión'}).click()
  let both=await list();assert.equal(both.length,2);assert.equal(both[0],marked)
  await button('Añadir ejercicios').click();assert.equal(await box.locator('.pickList81 [aria-pressed=true]').count(),0);await row(1).click();await button('Volver sin añadir lo marcado').click();assert.deepEqual(await list(),both)
  await button('Añadir ejercicios').click();assert.equal(await box.locator('.pickList81 [aria-pressed=true]').count(),0);await button(/^Volver a la sesión/).click()
  await p.getByRole('button',{name:'Cerrar'}).first().click();await reply('Aceptar');await box.waitFor({state:'detached'})
  // Tres ejercicios en una sola apertura, con filtros distintos; la selección no se pierde al buscar.
  await open();await box.waitFor();assert(await button('Marca uno o varios').isDisabled());await look('Elegir')
  await box.getByLabel('Técnica').selectOption({label:'Flexibilidad'});const first=await row(0).locator('.identity82>b').textContent();await row(0).click()
  await box.getByLabel('Técnica').selectOption('');await box.getByLabel('Buscar ejercicio').fill('clarke');const second=await row(0).locator('.identity82>b').textContent();await row(0).click()
  await box.getByLabel('Buscar ejercicio').fill('');await button('Recientes').click();const third=await row(0).locator('.identity82>b').textContent();await row(0).click()
  assert.equal(await row(0).getAttribute('aria-pressed'),'true');await look('Marcados');await button('Añadir 3 ejercicios').click()
  assert.deepEqual(await list(),[first,second,third]);assert.equal(await p.evaluate(()=>document.activeElement.textContent),'Tu sesión','el foco pasa a la sesión')
  // Ordenar con botones, descanso editable y ajuste con el editor de siempre.
  await button(/^Subir .*\(3\)$/).click();assert.deepEqual(await list(),[first,third,second])
  await button('Añadir descanso aquí').click();const rest=box.getByLabel(/^Minutos de descanso/);assert.equal(await rest.inputValue(),'5')
  await rest.fill('');assert(await button('Preparar estudio libre').isDisabled());await box.getByRole('alert').waitFor();await rest.fill('8')
  await button(/^Ajustar .*\(1\)$/).click();const edit=p.locator('dialog[open]').last();await edit.getByLabel('Minutos previstos').fill('7');await edit.getByRole('button',{name:'Aplicar a este ejercicio'}).click()
  assert.equal(await box.locator('.item190>b').first().innerText(),'7′');await box.getByText('8 de descanso').waitFor();await look('Sesión')
  // Añadir un cuarto y quitarlo.
  await button('Añadir ejercicios').click();await button('Todos').click();await row(1).click();await button('Añadir 1 ejercicio').click();assert.equal((await list()).length,4);await button(/^Quitar .*\(4\)$/).click();assert.equal((await list()).length,3)
  // Cerrar pregunta antes de perder la selección.
  await p.getByRole('button',{name:'Cerrar'}).first().click();await reply('Cancelar');assert.equal((await list()).length,3);await p.keyboard.press('Escape');await reply('Cancelar');assert.equal((await list()).length,3)
  await button('Preparar estudio libre').click();await p.locator('.player').waitFor();assert.equal(await cont().innerText(),'Estudio libre')
  await p.getByText('0/3 hechos').first().waitFor();await p.getByRole('button',{name:/^Iniciar/}).first().waitFor();assert.equal(await p.locator('.player h2').first().textContent(),first)
  if(shots)await p.screenshot({path:path.join(shots,'libre-'+name.replace(' ','-')+'-estudio.png')})
  // Con el reloj en marcha hay una sola sesión abierta; «Estudio libre» ofrece continuarla.
  await p.getByRole('button',{name:/^Iniciar/}).first().click();await p.getByRole('button',{name:/^Volver a Inicio/}).click();await open();await reply('Aceptar');await p.locator('.player').waitFor();assert.equal(await p.locator('.player h2').first().textContent(),first)
  assert.deepEqual(errors,[]);console.log('OK '+name+' · tres ejercicios de una vez, orden, descanso, ajuste y una sola sesión')
 }catch(e){process.exitCode=1;console.log('FALLO '+name+' · '+e.message.split('\n').slice(0,14).join(' '),errors);if(shots)await p.screenshot({path:path.join(shots,'libre-'+name.replace(' ','-')+'-fallo.png')})}
 await context.close()
}
(async()=>{if(shots)fs.mkdirSync(shots,{recursive:true});const engine=process.env.AIRE_NAVEGADOR||'chromium',browser=await engines[engine].launch();if(engine==='webkit')for(const x of sizes)await journey(browser,x);else await Promise.all(sizes.map(x=>journey(browser,x)));await browser.close()})()
