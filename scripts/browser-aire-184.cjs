// #184 · Ocho destinos y retorno sin perder la sesión. Datos ficticios.
// Uso: npm run aceptacion && node scripts/browser-aire-184.cjs [carpeta de capturas]
const {devices,...engines}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const page='file://'+path.resolve('outputs/aire-aceptacion.html'),shots=process.argv[2]
const phone=(width,height)=>({viewport:{width,height},hasTouch:true,isMobile:true})
const sizes=[['320',phone(320,568)],['390',phone(390,844)],['iPad',devices['iPad (gen 7)']],['961',{viewport:{width:961,height:768},hasTouch:true}],['1024',{viewport:{width:1024,height:768},hasTouch:true}],['iPad horizontal',devices['iPad (gen 7) landscape']],['Ordenador',{viewport:{width:1280,height:850}}]]
const names=['Inicio','Plan','Estudio','Métodos','Diario','Evolución','Entrenador','Herramientas'],heading={Plan:'Planificación'}
async function journey(browser,[name,device]){
 const {defaultBrowserType,...options}=device,context=await browser.newContext({...options,deviceScaleFactor:1}),p=await context.newPage(),errors=[]
 p.setDefaultTimeout(6000);p.on('pageerror',e=>errors.push(e.message));p.on('dialog',x=>x.accept())
 const mobile=options.viewport.width<=720,rail=p.locator('nav').first(),tab=x=>rail.getByRole('button',{name:x}).first(),button=x=>p.getByRole('button',{name:x}).first(),title=x=>p.getByRole('heading',{name:x,level:1,exact:true}).waitFor()
 let n=0;const look=async x=>{await p.waitForTimeout(120);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),x+' desborda');if(shots)await p.screenshot({path:path.join(shots,'navegacion-'+name.replace(' ','-')+'-'+(++n)+'.png')})}
 // Comprueba que el destino activo se ve entero dentro de la barra.
 const centred=async()=>{let whole=false;for(let i=0;i<30&&!whole;i++){whole=await p.evaluate(()=>{const b=document.querySelector('.navRail184'),r=b.getBoundingClientRect(),a=b.querySelector('[aria-current]').getBoundingClientRect();return a.left>=r.left-1&&a.right<=r.right+1});if(!whole)await p.waitForTimeout(50)}assert(whole,'destino activo fuera de la barra')}
 // Si ya se veía entero, la barra no se mueve: lo tocado se queda bajo el dedo.
 const held=async(l,x)=>{const at=()=>l.evaluate(e=>{const b=e.closest('.navRail184').getBoundingClientRect(),r=e.getBoundingClientRect();return [r.left+r.width/2,r.left>=b.left-1&&r.right<=b.right+1]}),[left,whole]=await at();await l.click();if(whole){await p.waitForTimeout(350);assert(Math.abs((await at())[0]-left)<1,'la barra se mueve al tocar '+x)}return whole}
 try{
  await p.goto(page);await tab('Inicio').waitFor({timeout:20000})
  if(!mobile)assert(await p.evaluate(()=>{const b=document.querySelector('.navRail184');return b.scrollWidth<=b.clientWidth}),'los ocho destinos no caben')
  let still=0;for(const x of names){
   if(await held(tab(x),x))still++;await title(heading[x]||x);await look(x);await centred()
   assert.equal(await rail.locator('[aria-current]').count(),1);assert.equal((await rail.locator('[aria-current]').innerText()).trim(),x)
   if(options.hasTouch){const small=await p.evaluate(()=>[...document.querySelectorAll('header button,.entry184 button')].filter(e=>e.checkVisibility()&&e.getBoundingClientRect().height<43.5).map(e=>e.innerText));assert.deepEqual(small,[],x+' tiene zonas pequeñas')}
  }
  assert(still>=(mobile?options.viewport.width<346?3:4:8),'solo '+still+' destinos se tocan sin mover la barra')
  // «Biblioteca» sigue sirviendo como nombre.
  await tab('Biblioteca').click();await title('Métodos')
  if(mobile){
   await button('Todas las secciones').click();const all=p.locator('dialog[open]');assert.equal(await all.locator('.navList184 button').count(),9);await look('Todas')
   await all.getByRole('button',{name:/^Ajustes/}).click();await title('Ajustes');assert.equal(await p.locator('dialog[open]').count(),0)
   await button('Todas las secciones').focus();await p.keyboard.press('Enter');await p.locator('dialog[open]').waitFor();await p.keyboard.press('Escape');await p.waitForTimeout(80)
   assert.equal(await p.evaluate(()=>document.activeElement.getAttribute('aria-label')),'Todas las secciones','el foco vuelve')
  }else assert(!await p.locator('.navAll184').isVisible())
  // Diario y Evolución comparten datos sin confundirse.
  await tab('Diario').click();await p.getByText('Sesiones registradas').waitFor();const tabs=()=>p.locator('.evolutionB4>.tabset button').allInnerTexts()
  assert.deepEqual(await tabs(),['Historial','Calendario']);await p.evaluate(()=>scrollTo(0,0))
  assert(await p.locator('details[id^="history-"]>summary').first().evaluate(e=>e.getBoundingClientRect().top-(document.querySelector('#prueba')?.offsetHeight||0)<innerHeight-(document.querySelector('.navAll184')?.checkVisibility()?80:0)),'la primera sesión se ve al entrar en Diario')
  await button('Calendario').click();await title('Diario')
  await tab('Evolución').click();await title('Evolución');assert.deepEqual(await tabs(),['Resumen','Comparar'])
  await button('Comparar').click();await title('Evolución');await tab('Diario').click();await p.getByText('Sesiones registradas').waitFor();await title('Diario')
  // Entrenador abre el planificador que ya existía.
  await tab('Entrenador').click();await button('Planificar semana').click();await p.locator('dialog[open]').getByRole('heading',{name:'Planificar semana'}).waitFor();await p.locator('dialog[open]').getByRole('button',{name:'Cerrar'}).first().click();await title('Entrenador')
  // Empezar desde Estudio, salir, recorrer secciones y volver: misma sesión, en pausa y sin duplicar.
  await tab('Estudio').click();await title('Estudio');await button(/^Empezar ahora/).click();await p.locator('.player').waitFor();const exercise=await p.locator('.player h2').first().innerText();await look('Sesión')
  await button(/^Volver a Estudio/).click();await title('Estudio');await p.getByText('Estudio en pausa').waitFor();await look('En pausa')
  for(const x of ['Diario','Métodos','Herramientas']){await tab(x).click();await p.getByText('Estudio en pausa').waitFor()}
  await tab('Estudio').click();await p.locator('.player').waitFor();assert.equal(await p.locator('.player h2').first().innerText(),exercise)
  await button(/^Volver a Herramientas/).click();await title('Herramientas');await p.getByText('Estudio en pausa').waitFor()
  // Tras recargar, la sesión sigue ahí.
  await p.reload();await tab('Estudio').click();await p.locator('.player').waitFor();assert.equal(await p.locator('.player h2').first().innerText(),exercise)
  assert.deepEqual(errors,[]);console.log('OK '+name+' · ocho destinos, Todas, Diario y Evolución, Entrenador y retorno a la sesión')
 }catch(e){process.exitCode=1;console.log('FALLO '+name+' · '+e.message.split('\n').slice(0,12).join(' '),errors);if(shots)await p.screenshot({path:path.join(shots,'navegacion-'+name.replace(' ','-')+'-fallo.png')})}
 await context.close()
}
(async()=>{if(shots)fs.mkdirSync(shots,{recursive:true});const engine=process.env.AIRE_NAVEGADOR||'chromium',browser=await engines[engine].launch();if(engine==='webkit')for(const x of sizes)await journey(browser,x);else await Promise.all(sizes.map(x=>journey(browser,x)));await browser.close()})()
