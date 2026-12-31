// AIRE-202 · V3 más clara: lo importante a la vista en iPhone y iPad. Datos ficticios.
// Uso: npm run aceptacion && node scripts/browser-aire-202.cjs [carpeta de capturas]
const {devices,...engines}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const engine=process.env.AIRE_NAVEGADOR||'chromium',page='file://'+path.resolve('outputs/aire-aceptacion.html'),shots=process.argv[2]
async function journey(browser,name){
 const {defaultBrowserType,...options}=devices[name],context=await browser.newContext({...options,deviceScaleFactor:1,locale:'es-ES'}),p=await context.newPage(),errors=[]
 p.setDefaultTimeout(8000);p.on('pageerror',e=>errors.push(e.message))
 const nav=x=>p.locator('nav').getByRole('button',{name:x}).first().click(),button=x=>p.getByRole('button',{name:x,exact:true}).first()
 const look=async x=>{assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),x+' desborda');if(shots)await p.screenshot({path:path.join(shots,'claridad-'+name.replace(/\W+/g,'-')+'-'+x+'.png')})}
 // Entero dentro de la pantalla, sin desplazarse y sin nada encima.
 const seen=async(l,x)=>assert(await l.evaluate(e=>{const r=e.getBoundingClientRect(),top=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return r.top>=0&&r.bottom<=innerHeight+1&&r.height>=43.5&&(e===top||e.contains(top))}),x+' no se ve entero')
 try{
  await p.goto(page);await nav('Inicio')
  // Inicio: cada ejercicio de hoy, en orden y sin abrir nada.
  const today=p.locator('.today202 li');await today.first().waitFor({timeout:20000});const planned=await today.locator('.identity82>b').allInnerTexts();assert(planned.length>1)
  assert.equal(await p.locator('.sessionCover details').count(),0);assert.doesNotMatch(await p.locator('.sessionCover').innerText(),/Sin hora|Sin ciclo/);await look('inicio')
  // Plan: la semana antes que lo secundario y las acciones con su nombre completo.
  await nav('Plan');const y=x=>p.locator(x).first().evaluate(e=>e.getBoundingClientRect().top+scrollY)
  assert(await y('.weekPlan192')<await y('.planMore202'));for(const x of ['Nueva sesión','Planificar semana','Etiqueta y objetivo del día'])await button(x).waitFor()
  await seen(p.locator('.weekDay192').first(),'primer día');await look('plan')
  // Estudio y Entrenador: cada fila dice para qué sirve.
  await nav('Estudio');assert.equal(await p.locator('.choice202').count(),2);await nav('Entrenador');assert.equal(await p.locator('.choice202').count(),2);await p.getByText('Objetivos de la semana').waitFor()
  // Métodos: el abierto se lee solo y se vuelve a la misma fila.
  await nav('Métodos');const cards=p.locator('.libCardB5'),all=await cards.count();assert(all>5)
  const open=cards.nth(5),title=await open.locator('.libOpenB5 b').innerText();await open.locator('.libOpenB5').click();await p.getByRole('heading',{name:/^Índice · /}).waitFor();assert.equal(await cards.count(),1);assert.equal(await cards.locator('.libOpenB5 b').innerText(),title);await look('metodo')
  await button('Todos los métodos').click();assert.equal(await cards.count(),all);await p.waitForTimeout(150);assert(await cards.nth(5).evaluate(e=>{const r=e.getBoundingClientRect();return r.top>=0&&r.top<innerHeight}),'vuelve a la fila de partida')
  // Diario y Evolución: periodo y filtros juntos, sin tarjeta de por medio.
  for(const x of ['Diario','Evolución']){await nav(x);await seen(p.locator('.evoFilterB4 select').first(),'periodo');await seen(p.locator('.evoFilterB4 summary'),'filtros')}
  // Lista: una fila por ejercicio con su acción.
  await nav('Inicio');await p.getByRole('button',{name:/Empezar ahora/}).first().click();await button('Lista').click();await p.locator('.item202').first().waitFor();assert.equal(await p.locator('.item202').count(),planned.length);await look('lista')
  // El primero es sin instrumento: se pasa al siguiente, que sí se valora. Las notas largas en Foco las mira browser-aire-043.
  await button('Foco').click();await p.getByRole('button',{name:/^Siguiente ejercicio/}).first().click()
  // Resultado y cierre: se decide desde la primera pantalla.
  await button('Terminar ejercicio').click();const sheet=p.locator('dialog[open]');await sheet.waitFor();for(const x of ['Completar ejercicio','Completar e iniciar el siguiente'])if(await sheet.getByRole('button',{name:x}).count())await seen(sheet.getByRole('button',{name:x}),x)
  await seen(sheet.getByRole('button',{name:/^3 de 5/}),'valoración');await look('resultado');await sheet.getByRole('button',{name:'Completar ejercicio'}).click()
  await button('Finalizar sesión').click();await sheet.waitFor();for(const x of ['Guardar y reanudar más tarde','Finalizar como incompleta'])await seen(sheet.getByRole('button',{name:x}),x)
  await sheet.getByText('Detalle de la sesión').click();await sheet.getByText('Total registrado').waitFor();await look('cierre')
  assert.deepEqual(errors,[]);console.log('OK '+name+' · inicio, plan, métodos, lista, resultado y cierre a la vista')
 }catch(e){process.exitCode=1;console.log('FALLO '+name+' · '+e.message.split('\n').slice(0,6).join(' '),errors);if(shots)await p.screenshot({path:path.join(shots,'claridad-'+name.replace(/\W+/g,'-')+'-fallo.png')})}
 await context.close()
}
;(async()=>{if(shots)fs.mkdirSync(shots,{recursive:true});const browser=await engines[engine].launch();if(engine==='webkit')for(const x of ['iPhone SE','iPhone 15','iPad (gen 7)'])await journey(browser,x);else await Promise.all(['iPhone SE','iPhone 15','iPad (gen 7)'].map(x=>journey(browser,x)));await browser.close()})()
