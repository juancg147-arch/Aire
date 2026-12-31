// AIRE-009 · La lista de docs/PRUEBA_ACEPTACION.md, hecha por un navegador: lo que la lista promete, aparece.
// No sustituye a Juan ni a un dispositivo real. Datos ficticios. Uso: npm run aceptacion && node scripts/browser-aire-009-lista.cjs [carpeta de capturas]
const {devices,...engines}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const page='file://'+path.resolve('outputs/aire-aceptacion.html'),shots=process.argv[2]
const sizes=[['iPhone 15',devices['iPhone 15']],['iPad',devices['iPad (gen 7)']]]
const title='Por intención y condición'
const parts={
 async 'semana y estudio'({p,tab,button,text,look}){
  // 1 y 2
  await button(/^Completar la semana/).click();const week=p.locator('.adapt729');await week.getByText('sáb, 26 dic · 5 min').waitFor();assert.doesNotMatch(await text(week),/dom, 27/);await look()
  await button(/^Añadir 5 min/).click();await button('Deshacer').click();await tab('Inicio');await button(/^Completar la semana/).click()
  await week.getByLabel(/Qué hacer/).selectOption({label:'Pasarla a otro día · 8 min'});await button(/^Pasar la sesión al sáb/).click();await button('Deshacer').click();await tab('Inicio')
  // 3
  await p.getByRole('button',{name:'Preparar',exact:true}).first().click();const box=p.locator('details.prep');await box.locator('summary').first().click();await box.getByLabel('Minutos, con pausas').fill('12')
  await box.getByText('Menos ejercicios, completos').waitFor();await box.getByText('Todos, más cortos').click();await box.getByText('12 min de estudio').last().waitFor();await look();await box.getByRole('button',{name:/^Preparar sesión/}).click();await p.getByText('Ajustada · solo hoy').first().waitFor()
  // 4 y 5
  await p.locator('.study81').evaluate(()=>scrollTo(0,0));await button(/^Siguiente/).click();await p.getByText('Comprueba si se mantiene lo del 16 dic').first().waitFor();const more=p.locator('details',{has:p.locator(':scope > summary',{hasText:'Ajustar o cambiar'})}).first();await more.locator('summary').first().click();await more.getByText('También trabaja · Clarke · dedos').first().waitFor();await button('Foco').click();await look();await button(/Salir de Foco|Salir/).click()
  await button('Terminar ejercicio').click();await button(/^4 de 5/).click();await button('Se conserva').click();await button('Completar ejercicio').click();await p.waitForTimeout(400)
  await button('Finalizar sesión').click();await button('Finalizar como incompleta').click();await p.getByText('1 de 3 ejercicios terminados').waitFor()
  await tab('Evolución');await p.getByRole('heading',{name:'Evolución'}).first().waitFor();assert.doesNotMatch(await text(p.locator('main')),/Por comprobar · 24 dic/,'la comprobación queda respondida')
 },
 async 'lecturas'({p,tab,button,text,look}){
  // 6 y 7
  await tab('Evolución');await p.getByLabel('Periodo').first().selectOption({label:'Todo'});const fold=p.locator('.fold53>details').filter({has:p.getByRole('heading',{name:'Distribución'})})
  await p.locator('.data203>summary').click();await fold.locator(':scope>summary').click();await p.getByLabel('Agrupar distribución').selectOption('exercise')
  const analyse=async name=>{const s=p.getByLabel('Analizar un ejercicio');await s.selectOption(await s.locator('option',{hasText:name}).getAttribute('value'))},open=async(l,t)=>{const x=l.locator('details',{has:p.locator(':scope > summary',{hasText:t})}).last();await x.locator('summary').first().click();return x},main=p.locator('main')
  await analyse('Tony Molina');await open(main,title);await p.getByText('Comprobado 4 días después: 3/3 limpios, conseguido').first().waitFor();await p.getByText('Pendiente de comprobar otro día').first().waitFor();await look()
  await (await open(main,'Comparar dos condiciones')).getByText(/96 BPM → 104 BPM|104 BPM → 96 BPM/).first().waitFor();await (await open(main,'Registro, por separado')).getByText(/Sol5/).first().waitFor()
  await open(main,'Dificultades y estrategias');assert.equal(await p.getByText(/Qué documenta Biblioteca/).count(),0,'lo que documenta el material se lee en Métodos');await look()
  await main.locator('summary',{hasText:/^\s*Filtros/}).first().click();await button('Quitar filtros').click()
  if(await fold.getAttribute('open')===null)await fold.locator(':scope>summary').click();await p.getByLabel('Agrupar distribución').selectOption('exercise');await analyse('Notas largas ficticias')
  if(await p.locator('details',{has:p.locator(':scope > summary',{hasText:title})}).last().getAttribute('open')===null)await open(main,title);await p.getByText(/1 de 3 notas con la duración prevista/).first().waitFor();await look()
  // 7, en Métodos
  await tab('Métodos');await p.locator('#book-mo .libOpenB5').click();await p.getByLabel('Buscar en Tony Molina').fill('PDF 31');await p.locator('.libItemB5 button, button.libItemB5').first().click()
  await (await open(main,'Qué se sabe de este material')).getByText(/no.* equivalente/i).first().waitFor();await look()
  // 8
  await tab('Plan');await button('Planificar semana').click();await button('Revisión semanal').click();await (await open(main,'Estado por ejercicio')).getByText(/96 BPM/).first().waitFor();await look()
 },
 async 'Biblioteca, copia y cancelar'({p,tab,button,text,look,context}){
  // 9
  await tab('Biblioteca');await button(/^Ejemplo/).click();await p.getByText('Mi edición y documento').click();await p.getByLabel(/^Edición/).fill('Otra edición ficticia');await button('Guardar ficha del método').click();await p.getByText('Páginas por revisar').waitFor()
  // 10
  await tab('Ajustes');const [file]=await Promise.all([p.waitForEvent('download'),button('Descargar copia JSON').click()]),copy=fs.readFileSync(await file.path());assert(copy.includes('Otra edición ficticia'))
  await button('Reiniciar').click();await button('Pulsa otra vez').click();await p.waitForTimeout(700);await tab('Ajustes');await p.getByLabel('Restaurar una copia de Aire').setInputFiles({name:'copia.json',mimeType:'application/json',buffer:copy});await p.waitForTimeout(800);await p.reload();await tab('Biblioteca');await button(/^Ejemplo/).click();await p.getByText('Páginas por revisar').waitFor()
  // 11
  await button('Reiniciar').click();await button('Pulsa otra vez').click();await p.waitForTimeout(700);await tab('Inicio');await button(/^Completar la semana/).click();const before=await text(p.locator('.adapt729'));await button('Volver sin aplicar').click()
  await tab('Inicio');await button('Ver sesión').click();await button('Cambiar fecha').click();await button('Cancelar sesión').click();await tab('Inicio');await button(/^Completar la semana/).click()
  const after=await text(p.locator('.adapt729'));assert.match(before,/sáb, 26 dic · 5 min/);assert.match(after,/Añadir 5 min al calendario/,'los 17 min cancelados no se piden');assert.match(after,/vie, 25 dic · 5 min/,'el hueco que deja el viernes sí se usa');await look()
 }
}
async function journey(browser,[name,device],part){
 const {defaultBrowserType,...options}=device,context=await browser.newContext({...options,deviceScaleFactor:1}),p=await context.newPage(),errors=[],label=name+' · '+part;let n=0
 p.setDefaultTimeout(6000);p.on('pageerror',e=>errors.push(e.message));p.on('dialog',x=>x.accept())
 const file=x=>path.join(shots,(label+' '+x).replace(/[^\p{L}\d]+/gu,'-')+'.png')
 const tools={p,context,tab:x=>p.locator('nav').getByRole('button',{name:x}).first().click(),button:x=>p.getByRole('button',{name:x}).first(),text:async l=>(await l.innerText()).replace(/\n+/g,' | '),
  look:async()=>{assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'desborda');if(shots)await p.screenshot({path:file(++n)})}}
 try{await p.goto(page);await tools.tab('Inicio');await parts[part](tools);assert.deepEqual(errors,[]);console.log('OK '+label)}
 catch(e){process.exitCode=1;console.log('FALLO '+label+' · '+e.message.split('\n').slice(0,12).join(' '),errors);if(shots)await p.screenshot({path:file('fallo')})}
 await context.close()
}
(async()=>{
 if(shots)fs.mkdirSync(shots,{recursive:true})
 const engine=process.env.AIRE_NAVEGADOR||'chromium',browser=await engines[engine].launch(),jobs=sizes.flatMap(x=>Object.keys(parts).map(part=>[x,part]))
 if(engine==='webkit')for(const [x,part] of jobs)await journey(browser,x,part);else await Promise.all(jobs.map(([x,part])=>journey(browser,x,part)))
 await browser.close()
})()
