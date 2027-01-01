// #185 · Métodos en pantalla: técnica, índice, ficha y vuelta al mismo sitio. Datos ficticios.
// Uso: npm run aceptacion && node scripts/browser-aire-185.cjs [carpeta de capturas]
const {devices,...engines}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const page='file://'+path.resolve('outputs/aire-aceptacion.html'),shots=process.argv[2]
const phone=(width,height)=>({viewport:{width,height},hasTouch:true,isMobile:true})
const sizes=[['320',phone(320,568)],['390',phone(390,844)],['iPad',devices['iPad (gen 7)']]]
async function journey(browser,[name,device]){
 const {defaultBrowserType,...options}=device,context=await browser.newContext({...options,deviceScaleFactor:1}),p=await context.newPage(),errors=[]
 p.setDefaultTimeout(6000);p.on('pageerror',e=>errors.push(e.message))
 const button=x=>p.getByRole('button',{name:x}).first(),cards=()=>p.locator('.libCardB5 .libOpenB5').allInnerTexts(),purpose=p.getByRole('group',{name:'Qué quieres trabajar'}),technique=x=>purpose.getByRole('button',{name:x}).click(),book=p.locator('#book-mo'),inside=p.getByLabel('Buscar en Tony Molina')
 let n=0;const look=async title=>{await p.waitForTimeout(120);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),title+' desborda');if(shots)await p.screenshot({path:path.join(shots,'metodos-'+name+'-'+(++n)+'.png')})}
 try{
  await p.goto(page);await p.locator('nav').getByRole('button',{name:'Biblioteca'}).first().click({timeout:20000});await purpose.waitFor();await look('Métodos')
  const all=(await cards()).length,spots=()=>purpose.locator('button').evaluateAll(x=>x.map(e=>e.getBoundingClientRect().left-x[0].getBoundingClientRect().left)),before=await spots();await technique('Bending');const after=await spots();assert(after.every((v,i)=>Math.abs(v-before[i])<1.5),'elegir una técnica corre a las demás');assert.equal(await purpose.locator('[aria-pressed=true]').innerText(),'Bending');const some=await cards();assert(some.length>0&&some.length<all);assert(some.some(x=>/Moreno/.test(x))&&!some.some(x=>/Clarke/.test(x)));await look('Por técnica')
  // La búsqueda general y la técnica se cumplen a la vez, en el mismo ejercicio.
  const search=p.getByLabel('Buscar en Biblioteca');await technique('Agudo');await search.fill('PDF 76');assert.equal(await book.count(),0,'no ofrece un método sin coincidencias en esa técnica')
  await technique('Flexibilidad');await book.waitFor();await search.fill('')
  // Con la técnica elegida, el recuento y los trazos de cada método se leen enteros: si no caben juntos, los trazos bajan de renglón.
  const over=await p.locator('.libCardB5').evaluateAll(x=>x.filter(e=>{const r=document.createRange(),svg=e.querySelector('.row205'),count=e.querySelector('.uses202>small');if(!svg||!count)return false;r.selectNodeContents(count);const a=r.getBoundingClientRect(),z=svg.getBoundingClientRect();return a.right>z.left+1&&a.bottom>z.top+2&&a.top<z.bottom-2}).map(e=>e.querySelector('b').innerText));assert(await p.locator('.libCardB5 .uses202>small').count()>3);assert.deepEqual(over,[],'los trazos pisan el recuento')
  await book.locator('.libOpenB5').click();await book.getByRole('heading',{name:'Índice · 6 de 14 ejercicios'}).waitFor()
  assert.deepEqual(await book.locator('.indexGroup185 h4').allInnerTexts(),['Flexibilidad']);await book.getByRole('button',{name:'Ver todas las técnicas de este método'}).click();assert((await book.locator('.indexGroup185').count())>3)
  await inside.fill('no existe');await book.getByText('Ningún ejercicio catalogado de este método coincide.').waitFor()
  await inside.fill('31');assert.equal(await book.locator('.libItemB5').count(),1);await book.locator('.libItemB5').scrollIntoViewIfNeeded();await look('Índice')
  assert.match(await book.locator('.libItemB5').innerText(),/Selección de ejercicios · localizada en los informes/)
  const small=await book.locator('.libItemB5').evaluateAll(xs=>xs.filter(x=>x.getBoundingClientRect().height<43.5).length);assert.equal(small,0)
  // Ficha: qué abarca, qué falta y preparación. Volver deja el índice como estaba.
  await book.locator('.libItemB5').click();const card=p.locator('#lib-exercise-detail');await card.getByText('Esta referencia reúne varios ejercicios',{exact:false}).waitFor();await card.getByText('Qué se sabe de este material').click();await card.getByText('Qué falta por cotejar').waitFor();await look('Ficha')
  await card.getByRole('button',{name:'Volver a la vista anterior'}).click();assert.equal(await inside.inputValue(),'31');await p.waitForTimeout(120)
  assert(await book.locator('.libItemB5').evaluate(x=>{const r=x.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight}),'se vuelve al mismo ejercicio')
  // Un ajuste personal queda como variante; el original sigue igual.
  await book.locator('.libItemB5').click();await card.getByRole('button',{name:'Crear variante'}).click();const sheet=p.locator('dialog[open]');await sheet.getByRole('button',{name:'Guardar variante'}).click();await card.getByText('Variante personal · ',{exact:false}).first().waitFor();await card.getByRole('button',{name:'Ver ejercicio original vinculado'}).click();await card.getByText('Referencia de método · ',{exact:false}).first().waitFor()
  await card.getByRole('button',{name:'Volver a la vista anterior'}).click();await card.getByRole('button',{name:'Volver a la vista anterior'}).click();await card.getByRole('button',{name:'Volver a la vista anterior'}).click()
  await inside.waitFor();assert.equal(await book.locator('.libItemB5').count(),2);assert.match((await book.locator('.libItemB5').allInnerTexts()).join('\n'),/Variante tuya/)
  await button('Mis ejercicios').click();await p.getByRole('button',{name:'Volver a la ficha anterior'}).click();assert.equal(await inside.inputValue(),'31')
  await book.locator('.libOpenB5').click();await button('Mis ejercicios').click();assert((await cards()).every(x=>/Personalizado|Variante personal/.test(x)));await look('Mis ejercicios')
  // Filtrar no quita la vuelta ni mueve la tira, y de una ficha se vuelve a la misma lista.
  const mine=await cards(),rail=p.locator('.libraryB5 .rail205'),place=()=>rail.evaluate(e=>e.getBoundingClientRect().top),kept=await place();await rail.getByRole('button',{name:'Bending'}).click();await button('Volver a Métodos').waitFor();assert(Math.abs(await place()-kept)<1.5,'elegir técnica mueve la tira');await rail.getByRole('button',{name:'Bending'}).click()
  await p.locator('.plain202 .libOpenB5').first().click();await card.getByRole('button',{name:'Volver a la vista anterior'}).click();await rail.waitFor();assert.deepEqual(await cards(),mine)
  await button('Volver a Métodos').click();await purpose.waitFor()
  assert.deepEqual(errors,[]);console.log('OK '+name+' · técnica, índice, ficha, variante y vuelta')
 }catch(e){process.exitCode=1;console.log('FALLO '+name+' · '+e.message.split('\n').slice(0,12).join(' '),errors);if(shots)await p.screenshot({path:path.join(shots,'metodos-'+name+'-fallo.png')})}
 await context.close()
}
(async()=>{if(shots)fs.mkdirSync(shots,{recursive:true});const engine=process.env.AIRE_NAVEGADOR||'chromium',browser=await engines[engine].launch();if(engine==='webkit')for(const x of sizes)await journey(browser,x);else await Promise.all(sizes.map(x=>journey(browser,x)));await browser.close()})()
