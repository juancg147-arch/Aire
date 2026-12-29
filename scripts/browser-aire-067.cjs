// AIRE-067 · Sesión no realizada: dejarla, pasarla a otro día o elegir un ejercicio, sin minutos por completar.
// Datos ficticios. Uso: npm run aceptacion && node scripts/browser-aire-067.cjs [carpeta de capturas]
const {devices,...engines}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path')
const page='file://'+path.resolve('outputs/aire-aceptacion.html'),shots=process.argv[2]
const sizes=[['iPhone SE',devices['iPhone SE']],['iPhone 15',devices['iPhone 15']],['iPad',devices['iPad (gen 7)']]]
async function diary(){
 const {acceptanceFixture,ACCEPTANCE_DAY,pieces}=await import('./acceptance-fixture.mjs'),{addScheduledPlan,setOccurrenceState,weekDays}=await import('../app/agenda.mjs')
 const d=acceptanceFixture(),start=weekDays(ACCEPTANCE_DAY)[0],w=d.weeklyPlans.find(w=>w.start===start),item=(name,c,min,group)=>({...pieces.scale(),also:'',name,c,min,group,exerciseId:'prueba-'+name})
 d.sessions=d.sessions.filter(s=>s.date<start);d.agenda=d.agenda.filter(o=>o.date<start);d.ensayos=[];d.fatigueLimit=null
 w.targets=w.targets.map((_,c)=>c===3||c===6?10:0);w.budgets=[0,0,0,0,30,30,0];w.times=Array(7).fill('')
 addScheduledPlan(d,{title:'Omitida 67',groups:[{title:'',pause:5},{title:'',pause:0}],items:[item('Flujo ficticio',3,10,0),item('Picado ficticio',6,10,1)]},null,'Omitida 67',weekDays(ACCEPTANCE_DAY)[3])
 const o=setOccurrenceState(d,d.agenda.at(-1).id,'missed');o.changes.at(-1).at=ACCEPTANCE_DAY+'T08:00:00.000Z';return d
}
async function journey(browser,[name,device],file){
 const {defaultBrowserType,...options}=device,context=await browser.newContext({...options,deviceScaleFactor:1}),p=await context.newPage(),errors=[]
 p.setDefaultTimeout(6000);p.on('pageerror',e=>errors.push(e.message));p.on('dialog',x=>x.accept())
 let n=0;const panel=p.locator('.adapt729'),nav=x=>p.locator('nav').getByRole('button',{name:x}).first(),offer=p.getByRole('button',{name:/^Sesión no realizada/})
 const shot=async()=>{assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'desborda');if(shots)await p.screenshot({path:path.join(shots,'omitida-'+name.replace(' ','-')+'-'+(++n)+'.png')})}
 const read=async()=>{await nav('Ajustes').click();const [f]=await Promise.all([p.waitForEvent('download'),p.getByRole('button',{name:'Descargar copia JSON'}).click()]);await nav('Inicio').click();return JSON.parse(fs.readFileSync(await f.path(),'utf8')).agenda.slice(-2).map(o=>o.date.slice(-2)+' '+o.state)}
 try{
  await p.goto(page);await p.addStyleTag({content:'#prueba{display:none!important}'});await nav('Ajustes').click({timeout:20000})
  await p.getByLabel('Restaurar una copia de Aire').setInputFiles(file);await p.waitForTimeout(700);await nav('Inicio').click()
  await offer.waitFor();assert.equal(await p.getByText('Completar la semana').count(),0);const first=await read();await shot()
  await offer.click();await panel.getByText('Sus minutos no se suman a la semana.').waitFor()
  assert.equal(await panel.getByLabel(/^Día/).count(),0,'dejarla es lo inicial y no pide nada');assert.equal(await panel.getByRole('button',{name:/^Añadir \d/}).count(),0);await shot()
  await panel.getByRole('button',{name:'Volver sin aplicar'}).click();assert.deepEqual(await read(),first,'dejarla no cambia nada')
  // Pasarla entera y deshacer.
  await offer.click();await panel.getByLabel('Qué hacer').selectOption('all');assert.equal(await panel.getByLabel(/^Día/).locator('option').count(),2);await panel.getByLabel(/^Día/).selectOption({index:1})
  const small=await panel.evaluate(e=>[...e.querySelectorAll('button,summary,select')].filter(x=>x.checkVisibility()&&x.getBoundingClientRect().height<43.5).map(x=>x.innerText));assert.deepEqual(small,[],'zonas pequeñas');await shot()
  await panel.getByRole('button',{name:/^Pasar la sesión al sáb/}).click();await p.getByRole('button',{name:'Deshacer'}).waitFor();assert.equal((await read()).at(-1),'26 scheduled');
  // Al volver a Inicio, la confirmación ya no está: se restaura la copia para seguir.
  await nav('Ajustes').click();await p.getByLabel('Restaurar una copia de Aire').setInputFiles(file);await p.waitForTimeout(700);await nav('Inicio').click()
  await offer.click();await panel.getByLabel('Qué hacer').selectOption('1');await panel.getByRole('button',{name:/^Añadir el ejercicio al/}).click();await p.getByRole('button',{name:'Deshacer'}).click();await offer.waitFor();assert.deepEqual(await read(),first,'deshacer retira solo lo añadido')
  assert.deepEqual(errors,[]);console.log('OK '+name+' · dejarla, pasarla a otro día, elegir un ejercicio y deshacer')
 }catch(e){process.exitCode=1;console.log('FALLO '+name+' · '+e.message.split('\n').slice(0,20).join(' '),errors);if(shots)await p.screenshot({path:path.join(shots,'omitida-'+name.replace(' ','-')+'-fallo.png')})}
 await context.close()
}
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'aire-067-')),file=path.join(dir,'diario.json')
 try{
  fs.writeFileSync(file,JSON.stringify(await diary()));if(shots)fs.mkdirSync(shots,{recursive:true})
  const engine=process.env.AIRE_NAVEGADOR||'chromium',browser=await engines[engine].launch()
  if(engine==='webkit')for(const x of sizes)await journey(browser,x,file);else await Promise.all(sizes.map(x=>journey(browser,x,file)))
  await browser.close()
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
})()
