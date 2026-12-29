// AIRE-044 · La lectura individual en Evolución, con el dedo y en tamaños de iPhone, iPad y ordenador. Datos ficticios.
// Uso: npm run aceptacion && node scripts/browser-aire-044.cjs [carpeta de capturas]
const {devices,...engines}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const page='file://'+path.resolve('outputs/aire-aceptacion.html'),shots=process.argv[2]
const sizes=[['iPhone pequeño',devices['iPhone SE']],['iPhone',devices['iPhone 13']],['iPad',devices['iPad (gen 7)']],['Ordenador',{viewport:{width:1280,height:850}}]]
const title='Por intención y condición'
async function diary(){
 const {progressDiary}=await import('./aire-037-fixture.mjs'),set=(purpose,bpm,ok,attempt,more={})=>({purpose,bpm:String(bpm),ok:String(ok),attempt:String(attempt),...more}),day=(...sets)=>({done:true,sets})
 const b={c:4,sub:'Corcheas',reg:'Do4–Sol5',articulation:'Ligado'},route=['Do4','Re4','Mi4','Fa4','Sol4','La4','Si4','Do5'].map((note,i)=>({id:'n'+i,note,on:8,off:8,dynamic:'mf'}))
 return progressDiary([{id:'flex',title:'Flexibilidad ficticia',b,days:[
   ...[60,64,68,72,76,80].map((bpm,i)=>['2026-11-0'+(i+1),day(set('explore',bpm,1,2))]),
   ['2026-12-01',day(set('consolidate',96,3,3,{outcome:'yes',effort:'7'}),set('explore',116,1,2))],['2026-12-23',{...day(set('check',96,2,3,{effort:'5'})),rest:'30'}]]},
  {id:'largas',title:'Notas largas ficticias',b:{c:1,kind:'long',bpm:'',noteRoute:route},days:[['2026-12-22',{done:true,ok:'2',attempt:'3',noteRoute:route}]]},
  {id:'tiempo',title:'Solo tiempo ficticio',b,days:[['2026-12-22',{done:true,elapsed:60,timedPlay:60,timedRest:0,timedOther:0}]]}])
}
async function journey(browser,copy,[name,device]){
 const {defaultBrowserType,...options}=device,context=await browser.newContext(options),p=await context.newPage(),errors=[]
 p.setDefaultTimeout(6000);p.on('pageerror',e=>errors.push(e.message));p.on('dialog',x=>x.accept())
 const tab=x=>p.locator('nav').getByRole('button',{name:x}).first().click(),block=()=>p.locator('details',{has:p.locator(':scope > summary',{hasText:title})})
 let n=0;const look=async what=>{
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),what+' desborda')
  assert.deepEqual(await block().evaluateAll(a=>a.flatMap(e=>[...e.querySelectorAll('button,button span,p,small')]).filter(e=>e.checkVisibility()&&e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline').map(e=>e.innerText.slice(0,40))),[],what+' corta texto')
  if(device.hasTouch)assert.deepEqual(await block().evaluateAll(a=>a.flatMap(e=>[...e.querySelectorAll('button,summary')]).filter(e=>e.checkVisibility()&&e.getBoundingClientRect().height<43.5).map(e=>e.innerText.slice(0,40))),[],what+' tiene zonas pequeñas')
  if(shots)await p.screenshot({path:path.join(shots,name+'-'+(++n)+'.png'),fullPage:true})}
 const exercise=async label=>{await p.getByLabel('Agrupar distribución').selectOption('exercise');const s=p.getByLabel('Analizar un ejercicio');await s.selectOption(await s.locator('option',{hasText:label}).getAttribute('value'))}
 try{
  await p.goto(page);await tab('Ajustes');await p.getByLabel('Restaurar una copia de Aire').setInputFiles({name:'copia.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(copy))});await p.waitForTimeout(800)
  await tab('Evolución');await exercise('Flexibilidad ficticia');await block().waitFor()
  assert.equal(await block().evaluate(e=>e.open),false,'plegado al llegar')
  await block().locator('summary').first().click();await p.getByText('Usa todo el historial de este ejercicio').waitFor()
  // El periodo es esta semana, pero la lectura llega a noviembre.
  const state=p.getByText('Comprobado 22 días después: 2/3 limpios');await state.waitFor();await p.getByText('116 BPM').first().waitFor();assert.equal(await p.getByText('60 BPM',{exact:false}).filter({visible:true}).count(),0)
  await look('Abierto');await p.getByText('Condiciones anteriores · 2').click();await p.getByText(/^60 BPM/).first().waitFor();await state.click();await p.getByText('Comprobación',{exact:true}).filter({visible:true}).first().waitFor();await look('Condición')
  // De la línea al registro, y del registro a Historial.
  await block().getByRole('button',{name:/^Comprobación 23 dic/}).click();await p.getByText('Registros en los que se basa.',{exact:false}).waitFor();if(shots)await p.screenshot({path:path.join(shots,name+'-registro.png')})
  await p.getByRole('dialog').locator('.evoSourceB4').first().click();await p.waitForTimeout(300)
  assert(await p.locator('details[id^="history-"][open]').count(),'abre el registro en Historial')
  // Corregirlo allí cambia la lectura al volver.
  await p.getByRole('button',{name:'Corregir resultado',exact:true}).filter({visible:true}).first().click();const sheet=p.getByRole('dialog');await sheet.getByText(/^Series e intentos/).click();await sheet.locator('.hint').getByLabel(/limpi/i).first().fill('1');await sheet.getByRole('button',{name:'Guardar corrección'}).click()
  await p.getByRole('button',{name:'Resumen',exact:true}).click();await block().locator('summary').first().click();await p.getByText('Comprobado 22 días después: 1/3 limpios').waitFor();await look('Corregido')
  assert.deepEqual(errors,[])
  // Sin intentos anotados no aparece; un recorrido largo cabe.
  await p.locator('summary',{hasText:'Filtros'}).click();await p.locator('label',{hasText:/^Ejercicio/}).locator('select').selectOption('')
  await exercise('Solo tiempo ficticio');await p.getByRole('heading',{name:'Progreso del ejercicio'}).waitFor();assert.equal(await block().count(),0,'sin intentos no aparece')
  console.log('OK '+name+' · plegado, todo el historial, origen, corrección y lectura al día')
 }catch(e){process.exitCode=1;console.log('FALLO '+name+' · '+e.message.split('\n').slice(0,20).join(' '),errors);if(shots)await p.screenshot({path:path.join(shots,name+'-fallo.png'),fullPage:true})}
 await context.close()
}
(async()=>{const engine=process.env.AIRE_NAVEGADOR||'chromium',browser=await engines[engine].launch(),copy=await diary();if(engine==='webkit')for(const x of sizes)await journey(browser,copy,x);else await Promise.all(sizes.map(x=>journey(browser,copy,x)));await browser.close()})()
