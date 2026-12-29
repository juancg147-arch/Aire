// AIRE-046 · Biblioteca y rutinas en pantalla. Datos ficticios.
// Uso: npm run aceptacion && node scripts/browser-aire-046.cjs [carpeta de capturas]
const {devices,...engines}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const page='file://'+path.resolve('outputs/aire-aceptacion.html'),shots=process.argv[2]
const sizes=[['iPhone SE',devices['iPhone SE']],['iPhone 15',devices['iPhone 15']],['iPad',devices['iPad (gen 7)']]]
async function journey(browser,[name,device]){
 const {defaultBrowserType,...options}=device,context=await browser.newContext({...options,deviceScaleFactor:1}),p=await context.newPage(),errors=[]
 p.setDefaultTimeout(6000);p.on('pageerror',e=>errors.push(e.message))
 const button=x=>p.getByRole('button',{name:x}).first(),cards=()=>p.locator('.libCardB5 .libOpenB5').allInnerTexts(),search=p.getByLabel('Buscar en Biblioteca')
 let n=0;const look=async title=>{await p.waitForTimeout(120);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),title+' desborda');if(shots)await p.screenshot({path:path.join(shots,'biblioteca-'+name.replace(' ','-')+'-'+(++n)+'.png')})}
 try{
  await p.goto(page);await p.locator('nav').getByRole('button',{name:'Biblioteca'}).first().click({timeout:20000});await look('Métodos')
  assert(!(await cards()).some(x=>/Maurice André|Orchester|Chavanne/.test(x)),'el repertorio no está en la vista habitual')
  await button(/^Ver también repertorio · 3 métodos/).click();assert((await cards()).some(x=>/Maurice André/.test(x)));await button('Ocultar repertorio').click()
  await search.fill('clark');await look('Buscar clark');assert.match((await cards())[0],/Clarke/)
  await search.fill('probespiel');assert.match((await cards())[0],/Orchester Probespiel/,'se encuentra al buscarlo');await search.fill('')
  await p.locator('.libtabs').getByRole('button',{name:'Ejercicios'}).click();await search.fill('friedrich corta');await look('Títulos repetidos')
  const marks=await p.locator('.libCardB5 .mark46').allInnerTexts();assert(marks.length>=3&&new Set(marks).size===marks.length,'cada título repetido lleva su diferencia')
  // Abrir una ficha desde la lista y volver no pierde la búsqueda.
  await p.locator('.libCardB5 .libOpenB5').first().click();await button('Volver al catálogo').click();assert.equal(await search.inputValue(),'friedrich corta')
  await p.locator('nav').getByRole('button',{name:'Plan'}).first().click();await button(/^Rutinas/).click();const twins=p.getByText(/^Con Libro de bending/);await twins.first().waitFor()
  assert.equal(await twins.count(),2);await twins.first().scrollIntoViewIfNeeded();await look('Rutinas')
  assert.deepEqual(errors,[]);console.log('OK '+name+' · métodos, búsqueda, repertorio aparte, títulos y rutinas que se distinguen')
 }catch(e){process.exitCode=1;console.log('FALLO '+name+' · '+e.message.split('\n').slice(0,12).join(' '),errors);if(shots)await p.screenshot({path:path.join(shots,'biblioteca-'+name.replace(' ','-')+'-fallo.png')})}
 await context.close()
}
(async()=>{if(shots)fs.mkdirSync(shots,{recursive:true});const engine=process.env.AIRE_NAVEGADOR||'chromium',browser=await engines[engine].launch();if(engine==='webkit')for(const x of sizes)await journey(browser,x);else await Promise.all(sizes.map(x=>journey(browser,x)));await browser.close()})()
