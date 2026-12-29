// Recorrido real del estado semanal por ejercicio (AIRE-062), con un diario ficticio.
// Compila antes la página: npm run aceptacion && node scripts/browser-aire-062.cjs [carpeta de capturas]
const assert=require('node:assert/strict'),path=require('node:path'),{devices,...engines}=require('playwright')
const page='file://'+path.resolve('outputs/aire-aceptacion.html'),shots=process.argv[2]
const sizes=[['iPhone pequeño',devices['iPhone SE']],['iPhone',devices['iPhone 13']],['iPad',devices['iPad (gen 7)']],['Ordenador',{viewport:{width:1280,height:850}}]]
async function diary(){
 // La página de aceptación vive en el 27 de diciembre: la semana anterior es la del 14 al 20.
 const {progressDiary}=await import('./aire-037-fixture.mjs')
 const set=(purpose,bpm,ok,attempt)=>({purpose,bpm:String(bpm),ok:String(ok),attempt:String(attempt)}),b={c:4,sub:'Corcheas',reg:'Do4–Sol5',articulation:'Ligado'}
 return progressDiary([{id:'semana',title:'Flexibilidad ficticia de la semana',b,days:[['2026-12-09',{done:true,sets:[set('consolidate',96,3,3)]}],['2026-12-15',{done:true,sets:[set('check',96,2,3),set('explore',116,1,2)]}]]}])
}
async function journey(browser,copy,[name,device]){
 const {defaultBrowserType,...options}=device,context=await browser.newContext(options),p=await context.newPage(),errors=[]
 p.setDefaultTimeout(6000);p.on('pageerror',e=>errors.push(e.message));p.on('dialog',x=>x.accept())
 const tab=x=>p.locator('nav').getByRole('button',{name:x}).first().click()
 try{
  await p.goto(page);await tab('Ajustes');await p.getByLabel('Restaurar una copia de Aire').setInputFiles({name:'copia.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(copy))});await p.waitForTimeout(800)
  await tab('Plan');await p.getByRole('button',{name:'Planificar semana'}).first().click();await p.getByRole('button',{name:'Revisión semanal'}).click()
  const block=p.locator('details',{has:p.locator(':scope > summary',{hasText:'Estado por ejercicio'})});await block.waitFor();assert.equal(await block.evaluate(e=>e.open),false,'plegado al llegar');assert.equal(await block.locator('article').count(),0,'plegado no calcula')
  await block.locator('summary').click();await block.getByText('Comprobado hace 5 días').waitFor();await block.getByText('En exploración').waitFor()
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'desborda');assert.deepEqual(await block.locator('li,p,small,b').evaluateAll(a=>a.filter(e=>getComputedStyle(e).display!=='inline'&&e.scrollWidth>e.clientWidth+1).map(e=>e.innerText.slice(0,40))),[],'corta texto')
  if(shots)await block.screenshot({path:path.join(shots,name+'.png')})
  assert.deepEqual(errors,[]);console.log('OK '+name+' · estado por condición, plegado, dentro de la revisión semanal')
 }catch(e){process.exitCode=1;console.log('FALLO '+name+' · '+e.message.split('\n').slice(0,12).join(' '),errors);if(shots)await p.screenshot({path:path.join(shots,name+'-fallo.png')})}
 await context.close()
}
(async()=>{const engine=process.env.AIRE_NAVEGADOR||'chromium',browser=await engines[engine].launch(),copy=await diary();if(engine==='webkit')for(const x of sizes)await journey(browser,copy,x);else await Promise.all(sizes.map(x=>journey(browser,copy,x)));await browser.close()})()
