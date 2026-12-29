// AIRE-057 · Adaptar la sesión de hoy: alternativas que caben, edición por ejercicio y plan intacto.
// Datos ficticios. Uso: npm run aceptacion && node scripts/browser-aire-057.cjs [carpeta de capturas]
const {devices,...engines}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path')
const page='file://'+path.resolve('outputs/aire-aceptacion.html'),shots=process.argv[2]
const sizes=[['iPhone SE',devices['iPhone SE']],['iPhone 15',devices['iPhone 15']],['iPad',devices['iPad (gen 7)']]]
async function diary(){
 const {acceptanceFixture,ACCEPTANCE_DAY,pieces}=await import('./acceptance-fixture.mjs'),{addScheduledPlan}=await import('../app/agenda.mjs'),{setAlso}=await import('../app/capacities.mjs')
 const d=acceptanceFixture(),item=(name,c,min,group,x={})=>({...pieces.scale(),also:'',name,c,min,group,exerciseId:'prueba-'+name,...x})
 for(const o of d.agenda)if(o.date===ACCEPTANCE_DAY)o.state='cancelled'
 // 40 min de estudio y 10 de pausas. La serie de «Ligados ficticios» necesita 10.
 const p={title:'Ajuste 57',groups:[{title:'',pause:5},{title:'',pause:5},{title:'',pause:0}],items:[item('Flujo ficticio',3,10,0,{priority:'Prioritario'}),item('Ligados ficticios',4,15,1,{play:'60',rest:'60',attempt:'5',priority:'Prioritario'}),item('Agudo ficticio',8,15,2,{priority:'Mantenimiento'})]}
 setAlso(p.items[2],['articulacion']);addScheduledPlan(d,p,null,'Ajuste 57',ACCEPTANCE_DAY)
 // Plan antiguo: una serie de 5 min que necesita 10. Con 10 min no hay alternativa, y tampoco cabe.
 addScheduledPlan(d,{title:'Antigua 57',groups:[{title:'',pause:0}],items:[item('Serie antigua',4,5,0,{play:'60',rest:'60',attempt:'5',priority:'Prioritario'}),item('Libre ficticio',6,10,0,{priority:'Mantenimiento'})]},null,'Antigua 57',ACCEPTANCE_DAY);return d
}
async function journey(browser,[name,device],file){
 const {defaultBrowserType,...options}=device,context=await browser.newContext({...options,deviceScaleFactor:1}),p=await context.newPage(),errors=[]
 p.setDefaultTimeout(6000);p.on('pageerror',e=>errors.push(e.message));p.on('dialog',x=>x.accept())
 let n=0;const box=p.locator('details.prep'),nav=x=>p.locator('nav').getByRole('button',{name:x}).first(),text=()=>box.innerText()
 const shot=async()=>{assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'desborda');if(shots)await box.screenshot({path:path.join(shots,'ajuste-'+name.replace(' ','-')+'-'+(++n)+'.png')})}
 try{
  await p.goto(page);await p.addStyleTag({content:'#prueba{display:none!important}'});await nav('Ajustes').click({timeout:20000})
  await p.getByLabel('Restaurar una copia de Aire').setInputFiles(file);await p.waitForTimeout(700);await nav('Inicio').click()
  const prepare=async title=>{await p.getByText(title).first().waitFor();const list=p.getByRole('button',{name:/^Preparar/});for(let i=0;i<await list.count();i++){await list.nth(i).click();await p.locator('.study81').waitFor();if(await p.locator('.study81').getByText(title).count())return;await p.locator('.study81').getByRole('button',{name:'Inicio'}).first().click()}throw Error('No se encuentra '+title)}
  await prepare('Antigua 57');await box.locator('summary').first().click();await box.getByLabel('Minutos, con pausas').fill('10');await box.getByText('Ocupa 5 min más de los que tienes.').waitFor()
  assert.equal(await box.getByText('Cabe entera').count(),0,'sin alternativas no significa que quepa');await box.getByText('No se ofrecen opciones que la dejen cortada').waitFor();await shot()
  await box.getByLabel('Minutos, con pausas').fill('15');await box.getByText('Cabe entera.').waitFor();await p.locator('.study81').getByRole('button',{name:'Inicio'}).first().click()
  await prepare('Ajuste 57')
  await box.locator('summary').first().click();await box.getByText('50 min: 40 de estudio y 10 de pausas').waitFor();await shot()
  const time=box.getByLabel('Minutos, con pausas')
  await time.fill('60');await box.getByText('Cabe entera. Quedan 10 min libres.').waitFor();assert.equal(await box.getByRole('radio').count(),0,'si cabe, no se propone recortar')
  // La fatiga se anota y no cambia la propuesta.
  await box.getByLabel('Fatiga inicial /10').fill('8');await box.getByText('50 min: 40 de estudio y 10 de pausas').waitFor()
  await time.fill('35');assert.equal(await box.getByRole('radio').count(),3);assert(await box.getByRole('radio').first().isChecked(),'nada se elige solo')
  await box.getByText('Ocupa 15 min más de los que tienes.').waitFor();await box.getByText('Todos, más cortos').click();assert.match(await text(),/35 min: 25 de estudio y 10 de pausas · antes 50 min/)
  await box.getByText('Menos ejercicios, completos').click();assert.match(await text(),/30 min: 25 de estudio y 5 de pausas · antes 50 min/);assert.match(await text(),/Hoy no: Agudo ficticio\./);assert.match(await text(),/secundaria: Articulación/);await shot()
  // Editar un ejercicio parte de la opción elegida y avisa si corta una serie.
  await box.getByText('Cambiar ejercicio a ejercicio').click();const series=box.getByLabel('Minutos hoy · Ligados ficticios')
  await series.fill('8');await box.getByText('La serie completa necesita 10 min. Con 8 quedará cortada.').waitFor();await shot()
  await series.fill('');await box.getByText('Indica entre 1 y 120 minutos en cada ejercicio.').waitFor();const go=box.getByRole('button',{name:'Preparar sesión sin arrancar el reloj'});assert(await go.isDisabled())
  await series.fill('12');const small=await box.evaluate(e=>[...e.querySelectorAll('button,summary,input:not([type=checkbox]):not([type=radio]),label.check')].filter(x=>x.checkVisibility()&&x.getBoundingClientRect().height<43.5).map(x=>x.innerText||x.ariaLabel))
  assert.deepEqual(small,[],'zonas pequeñas');await go.click();await p.getByText('Ajustada · solo hoy').first().waitFor();await p.locator('.player h2',{hasText:'Flujo ficticio'}).waitFor();await p.locator('.study81').getByRole('button',{name:'Inicio'}).first().click()
  // El plan conserva los 40 min y la sesión, 22; se lee en la copia que Aire exporta.
  await nav('Ajustes').click();const [file2]=await Promise.all([p.waitForEvent('download'),p.getByRole('button',{name:'Descargar copia JSON'}).click()]),d=JSON.parse(fs.readFileSync(await file2.path(),'utf8')),s=d.sessions.at(-1),sum=xs=>xs.reduce((a,b)=>a+ +b.min,0)
  assert.deepEqual([sum([...d.standalone,...d.cycles.flatMap(c=>c.plans)].find(x=>x.id===s.pid).items),sum(s.prescription),sum(s.adaptation),+s.before,s.timer.at],[40,40,22,8,0])
  assert.deepEqual(errors,[]);console.log('OK '+name+' · alternativas con pausas, edición, aviso de serie, plan intacto y reloj parado')
 }catch(e){process.exitCode=1;console.log('FALLO '+name+' · '+e.message.split('\n').slice(0,20).join(' '),errors);if(shots)await p.screenshot({path:path.join(shots,'ajuste-'+name.replace(' ','-')+'-fallo.png')})}
 await context.close()
}
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'aire-057-')),file=path.join(dir,'diario.json')
 try{
  fs.writeFileSync(file,JSON.stringify(await diary()));if(shots)fs.mkdirSync(shots,{recursive:true})
  const engine=process.env.AIRE_NAVEGADOR||'chromium',browser=await engines[engine].launch()
  if(engine==='webkit')for(const x of sizes)await journey(browser,x,file);else await Promise.all(sizes.map(x=>journey(browser,x,file)))
  await browser.close()
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
})()
