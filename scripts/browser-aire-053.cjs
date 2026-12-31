// AIRE-053 · Evolución corta en pantalla. Datos ficticios.
// Uso: npm run aceptacion && node scripts/browser-aire-053.cjs [carpeta de capturas]
const {devices,...engines}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const engine=process.env.AIRE_NAVEGADOR||'chromium',page='file://'+path.resolve('outputs/aire-aceptacion.html'),shots=process.argv[2]
async function journey(browser,name){
 const {defaultBrowserType,...options}=devices[name],context=await browser.newContext({...options,deviceScaleFactor:1}),p=await context.newPage(),errors=[]
 p.setDefaultTimeout(8000);p.on('pageerror',e=>errors.push(e.message))
 try{
  await p.goto(page);await p.locator('nav').getByRole('button',{name:'Evolución'}).first().click({timeout:20000})
  const rows=p.locator('details.goalRow712'),folds=p.locator('.fold53>details')
  const data=p.locator('details.data203');await data.waitFor()
  assert(await rows.count()>1);assert.equal(await p.locator('details.goalRow712[open],.fold53>details[open],.data203[open]').count(),0,'llega plegado')
  // Resultados y sensaciones a la vista; los tiempos, todos juntos en su apartado.
  assert((await data.locator(':scope>summary').boundingBox()).height>=44,'zona táctil');const arrive=await p.evaluate(()=>document.documentElement.scrollHeight/innerHeight);assert(arrive<3,'pantallas al llegar: '+arrive.toFixed(1))
  await data.locator(':scope>summary').click()
  assert.equal(await folds.count(),7)
  const times=folds.filter({has:p.getByRole('heading',{name:'Sesiones y tiempos',exact:true})})
  assert.equal(await times.count(),1)
  assert.equal(await times.locator('.evoStatsB4').isVisible(),false)
  if(shots)await p.screenshot({path:path.join(shots,'resumen-'+name.replace(/\W+/g,'-')+'.png')})
  for(const x of await p.locator('.fold53>details>summary').all())assert((await x.boundingBox()).height>=44,'zona táctil')
  const height=await p.evaluate(()=>document.documentElement.scrollHeight/innerHeight);assert(height<4.5,'pantallas: '+height.toFixed(1))
  assert.doesNotMatch(await p.locator('.evolutionB4').innerText(),/exigible|min pendientes|penaliza/i)
  // Los minutos por técnica y el plan semanal están una sola vez, dentro de su apartado.
  const byTechnique=folds.filter({has:p.getByRole('heading',{name:'Tiempo por técnica',exact:true})});assert.equal(await byTechnique.locator('details.goalRow712').count(),await rows.count())
  // Se mira un botón: en WebKit, Playwright da por visible un desplegable aunque esté dentro de otro cerrado.
  const inside=byTechnique.getByRole('button',{name:'Semana anterior',includeHidden:true});assert.equal(await inside.isVisible(),false);await byTechnique.locator(':scope>summary').click();assert(await inside.isVisible())
  assert.equal(await p.getByText('Objetivos de la semana').count(),1);for(const x of await rows.locator(':scope>summary').all())assert((await x.boundingBox()).height>=44,'zona táctil')
  // Lo plegado sigue ahí: una técnica y un apartado se abren y llevan a sus registros.
  const row=p.locator('details.goalRow712').filter({hasText:'Flexibilidad'}).first();await row.locator(':scope>summary').click()
  await row.getByRole('button',{name:/^Ver \d+ registro/}).click();await p.getByText('Duración total por ejercicio').waitFor();await p.getByRole('button',{name:'Cerrar'}).first().click()
  for(const title of ['Sesiones y tiempos','Tiempo por día','Distribución','Plan frente a ejecución','Carga y sensaciones','Compartir datos']){
   const fold=folds.filter({has:p.getByRole('heading',{name:title})});await fold.locator(':scope>summary').click();assert.equal(await fold.getAttribute('open'),'')
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),title+' desborda')
  }
  assert(await times.locator('.evoStatsB4').isVisible())
  if(shots)await p.screenshot({path:path.join(shots,'evolucion-'+name.replace(/\W+/g,'-')+'.png'),fullPage:true})
  assert.deepEqual(errors,[]);console.log('OK '+name+' · resumen corto, técnicas y apartados plegados que se abren')
 }catch(e){process.exitCode=1;console.log('FALLO '+name+' · '+e.message.split('\n').slice(0,6).join(' '),errors)}
 await context.close()
}
;(async()=>{const browser=await engines[engine].launch();for(const name of ['iPhone SE','iPhone 15','iPad (gen 7)'])await journey(browser,name);await browser.close()})()
