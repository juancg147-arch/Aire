// AIRE-044 · La lectura individual en Evolución, con el dedo y en tamaños de iPhone, iPad y ordenador. Datos ficticios.
// Uso: npm run aceptacion && node scripts/browser-aire-044.cjs [carpeta de capturas]
const {devices,...engines}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const page='file://'+path.resolve('outputs/aire-aceptacion.html'),shots=process.argv[2]
const sizes=[['iPhone pequeño',devices['iPhone SE']],['iPhone',devices['iPhone 13']],['iPad',devices['iPad (gen 7)']],['Ordenador',{viewport:{width:1280,height:850}}]]
const title='Por intención y condición'
async function diary(){
 const {progressDiary}=await import('./aire-037-fixture.mjs'),{guideItem}=await import('../app/catalogue.mjs'),{units}=await import('../app/guides.js'),set=(purpose,bpm,ok,attempt,more={})=>({purpose,bpm:String(bpm),ok:String(ok),attempt:String(attempt),...more}),day=(...sets)=>({done:true,sets})
 const b={c:4,sub:'Corcheas',reg:'Do4–Sol5',articulation:'Ligado'},route=['Do4','Re4','Mi4','Fa4','Sol4','La4','Si4','Do5'].map((note,i)=>({id:'n'+i,note,on:8,off:8,dynamic:'mf'}))
 return progressDiary([{id:'flex',title:'Flexibilidad ficticia',b,days:[
   ...[60,64,68,72,76,80].map((bpm,i)=>['2026-11-0'+(i+1),day(set('explore',bpm,1,2))]),
   ['2026-12-01',day(set('consolidate',96,3,3,{outcome:'yes',effort:'7'}),set('explore',116,1,2))],['2026-12-23',{...day(set('check',96,2,3,{effort:'5'})),rest:'30',regReached:'Do6',regControlled:'La5'}]]},
  {id:'largas',title:'Notas largas ficticias',b:{c:1,kind:'long',bpm:'',noteRoute:route},days:[['2026-12-22',{done:true,ok:'2',attempt:'3',noteRoute:route.map((x,i)=>({...x,...[{actualOn:8,actualOff:0,mark:'Bien'},{actualOn:3}][i]}))}]]},
  // Una ficha real del catálogo, con la misma dificultad en dos días de la semana.
  {id:'molina',title:'Molina ficticio',b:{...guideItem(units.find(u=>u[0]==='mo'&&u[2]==='31')),exerciseId:undefined},days:['2026-12-22','2026-12-24'].map(d=>[d,{done:true,difficulty:'Vuelta al grave'}])},
  {id:'tiempo',title:'Solo tiempo ficticio',b,days:[['2026-12-22',{done:true,elapsed:60,timedPlay:60,timedRest:0,timedOther:0}]]}])
}
async function journey(browser,copy,[name,device]){
 const {defaultBrowserType,...options}=device,context=await browser.newContext(options),p=await context.newPage(),errors=[]
 p.setDefaultTimeout(6000);p.on('pageerror',e=>errors.push(e.message));p.on('dialog',x=>x.accept())
 const tab=x=>p.locator('nav').getByRole('button',{name:x}).first().click(),block=()=>p.locator('details',{has:p.locator(':scope > summary',{hasText:title})})
 // Solo capturas de lo que cabe en pantalla: una más alta apaga la emulación táctil en algún Chromium y cambia las medidas siguientes.
 let n=0;const look=async what=>{
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),what+' desborda')
  assert.deepEqual(await block().evaluateAll(a=>a.flatMap(e=>[...e.querySelectorAll('button,button span,p,small')]).filter(e=>window.shown044(e)&&e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline').map(e=>e.innerText.slice(0,40))),[],what+' corta texto')
  if(device.hasTouch)assert.deepEqual(await block().evaluateAll(a=>a.flatMap(e=>[...e.querySelectorAll('button,summary')]).filter(e=>window.shown044(e)&&e.getBoundingClientRect().height<43.5).map(e=>e.innerText.slice(0,40)+' '+Math.round(e.getBoundingClientRect().height)+' px, dedo '+matchMedia('(pointer:coarse)').matches)),[],what+' tiene zonas pequeñas')
  if(shots){await block().evaluate(e=>e.scrollIntoView());await p.screenshot({path:path.join(shots,name+'-'+(++n)+'.png')})}}
 const exercise=async label=>{const fold=p.locator('.fold53>details').filter({has:p.getByRole('heading',{name:'Distribución'})});if(await fold.getAttribute('open')===null)await fold.locator(':scope>summary').click();await p.getByLabel('Agrupar distribución').selectOption('exercise');const s=p.getByLabel('Analizar un ejercicio');await s.selectOption(await s.locator('option',{hasText:label}).getAttribute('value'))}
 try{
  // Lo plegado no está a la vista. Se mira aquí porque cada navegador responde distinto sobre lo que hay en un desplegable cerrado.
  await p.addInitScript(()=>{window.shown044=e=>{for(let d=e.parentElement?.closest('details');d;d=d.parentElement?.closest('details'))if(!d.open&&!d.querySelector(':scope > summary').contains(e))return false;return e.checkVisibility()}})
  await p.goto(page);await tab('Ajustes');await p.getByLabel('Restaurar una copia de Aire').setInputFiles({name:'copia.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(copy))});await p.waitForTimeout(800)
  await tab('Evolución');await exercise('Flexibilidad ficticia');await block().waitFor()
  assert.equal(await block().evaluate(e=>e.open),false,'plegado al llegar')
  await block().locator('summary').first().click();await p.getByText('Usa todo el historial de este ejercicio').waitFor()
  // El periodo es esta semana, pero la lectura llega a noviembre.
  const state=block().locator('summary small',{hasText:'Comprobado 22 días después: 2/3 limpios'});await state.waitFor();await p.getByText('116 BPM').first().waitFor();const older=block().locator('details',{has:p.locator(':scope > summary',{hasText:'Condiciones anteriores · 2'})});assert.equal(await older.evaluate(e=>e.open),false)
  await look('Abierto');await older.locator('summary').first().click();await look('Anteriores');assert.deepEqual(await older.locator('details > summary').evaluateAll(a=>a.map(e=>e.innerText.split('\n')[0])),['64 BPM','60 BPM'])
  await state.click();await block().locator('details[open]').getByText('Comprobación',{exact:true}).waitFor();await look('Condición')
  // 2A: dos condiciones, una junto a otra, y cada dato abre su registro.
  const compare=block().locator('details',{has:p.locator(':scope > summary',{hasText:'Comparar dos condiciones'})});await compare.locator('summary').click();await compare.getByText('Más lento').waitFor();await look('Comparar')
  await compare.getByLabel('Comparar').selectOption({label:'60 BPM'});await compare.getByText('Más rápido').waitFor();await compare.getByRole('button',{name:'Comprobación · 96 BPM · 2/3'}).click();await p.getByRole('dialog').getByRole('heading',{name:'Comprobación · 96 BPM'}).waitFor();await p.getByRole('dialog').getByRole('button',{name:'Cerrar'}).first().click()
  await state.click()
  // 2C: cada faceta anotada por separado, y lo no anotado dicho.
  const reg=block().locator('details',{has:p.locator(':scope > summary',{hasText:'Registro, por separado'})});await reg.locator('summary').click();await reg.getByText(/Sin anotar: articulado, dinámico, funcional/).waitFor();await look('Registro')
  await reg.getByRole('button',{name:/^Controlado/}).click();await p.getByRole('dialog').getByRole('heading',{name:'Registro · Controlado'}).waitFor();await p.getByRole('dialog').getByRole('button',{name:'Cerrar'}).first().click();await state.click()
  // Entrega 3: un periodo elegido aquí, con sus huecos y su pausa. Las fechas propias se pueden cambiar.
  const time=block().locator('details',{has:p.locator(':scope > summary',{hasText:'A lo largo del tiempo'})});await time.locator('summary').click();await time.getByText('Sin registro en este periodo').waitFor();await time.getByText(/24 días sin registrar/).waitFor();await look('Tiempo')
  assert.deepEqual(await time.locator('.evoSourceB4 span > b').evaluateAll(a=>a.filter(e=>e.getBoundingClientRect().height>60).map(e=>e.innerText)),[],'los títulos no se aplastan')
  await time.getByLabel('Periodo').selectOption('own');await time.getByLabel('Desde').fill('2026-11-01');await time.getByLabel('Hasta').fill('2026-11-30');await time.getByText('6 días con registro').waitFor();await look('Fechas');await time.getByLabel('Hasta').fill('2026-10-01');await time.getByText('Revisa las fechas del periodo.').waitFor();await state.click()
  // De la línea al registro, y del registro a Historial.
  await block().getByRole('button',{name:/^Comprobación 23 dic/}).click();await p.getByText('Registros en los que se basa.',{exact:false}).waitFor();if(shots)await p.screenshot({path:path.join(shots,name+'-registro.png')})
  await p.getByRole('dialog').locator('.evoSourceB4').first().click();await p.waitForTimeout(300)
  assert(await p.locator('details[id^="history-"][open]').count(),'abre el registro en Historial')
  // Corregirlo allí cambia la lectura al volver.
  await p.locator('details[id^="record-"][open]').getByRole('button',{name:'Corregir resultado',exact:true}).click();const sheet=p.getByRole('dialog');await sheet.getByText(/^Series e intentos/).click();await sheet.locator('.hint').getByLabel(/limpi/i).first().fill('1');await sheet.getByRole('button',{name:'Guardar corrección'}).click()
  await p.locator('nav').getByRole('button',{name:'Evolución'}).first().click();await p.getByRole('button',{name:'Resumen',exact:true}).click();await block().locator('summary').first().click();await block().locator('summary small',{hasText:'Comprobado 22 días después: 1/3 limpios'}).waitFor();await look('Corregido')
  // 2B: notas largas, nota a nota, con lo no anotado a la vista y sin botón que abra nada.
  await p.locator('summary',{hasText:'Filtros'}).click();await p.locator('label',{hasText:/^Ejercicio/}).locator('select').selectOption('')
  await exercise('Notas largas ficticias');await block().locator('summary').first().click();await block().locator('summary').nth(1).click()
  await block().locator('summary',{hasText:'Nota a nota'}).click();await block().getByText(/tocada 8 s, descanso 0 s/).waitFor();await look('Notas')
  await block().getByRole('button',{name:/^1\. /}).click();await p.getByRole('dialog').getByText('Registros en los que se basa.',{exact:false}).waitFor();await p.getByRole('dialog').getByRole('button',{name:'Cerrar'}).first().click()
  assert.deepEqual(errors,[])
  // Sin intentos anotados no aparece; un recorrido largo cabe.
  await p.locator('label',{hasText:/^Ejercicio/}).locator('select').selectOption('')
  await exercise('Flexibilidad · ejercicios 1–2 (PDF 31)');const hard=p.locator('details',{has:p.locator(':scope > summary',{hasText:'Dificultades y estrategias'})});await hard.locator('summary').first().click();await hard.locator('summary',{hasText:'Qué documenta Biblioteca'}).click()
  await hard.getByText('Controlar la llegada y el regreso al cambiar de posición.').waitFor();await hard.getByText(/Falta confirmar la página en tu copia/).waitFor();assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Biblioteca desborda');if(shots)await p.screenshot({path:path.join(shots,name+'-material.png')})
  await p.locator('label',{hasText:/^Ejercicio/}).locator('select').selectOption('');await exercise('Solo tiempo ficticio');await p.getByRole('heading',{name:'Progreso del ejercicio'}).waitFor();assert.equal(await block().count(),0,'sin intentos no aparece')
  console.log('OK '+name+' · plegado, todo el historial, origen, corrección y lectura al día')
 }catch(e){process.exitCode=1;console.log('FALLO '+name+' · '+e.message.split('\n').slice(0,20).join(' '),errors);if(shots)await p.screenshot({path:path.join(shots,name+'-fallo.png')})}
 await context.close()
}
(async()=>{const engine=process.env.AIRE_NAVEGADOR||'chromium',browser=await engines[engine].launch(),copy=await diary();if(engine==='webkit')for(const x of sizes)await journey(browser,copy,x);else await Promise.all(sizes.map(x=>journey(browser,copy,x)));await browser.close()})()
