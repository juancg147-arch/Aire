// AIRE-068 · Orientación al cambiar tempo o serie solo hoy: contexto por ejercicio, plan intacto y nada propuesto.
// Datos ficticios. Uso: npm run aceptacion && node scripts/browser-aire-068.cjs [carpeta de capturas]
const {devices,...engines}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path')
const page='file://'+path.resolve('outputs/aire-aceptacion.html'),shots=process.argv[2]
const sizes=[['iPhone SE',devices['iPhone SE']],['iPhone 15',devices['iPhone 15']],['iPad',devices['iPad (gen 7)']]]
async function diary(){
 const {acceptanceFixture,ACCEPTANCE_DAY,pieces}=await import('./acceptance-fixture.mjs'),{addScheduledPlan}=await import('../app/agenda.mjs')
 const d=acceptanceFixture(),item=(name,c,min,x={})=>({...pieces.scale(),also:'',name,c,min,group:0,exerciseId:'prueba-'+name,...x})
 for(const o of d.agenda)if(o.date===ACCEPTANCE_DAY)o.state='cancelled'
 addScheduledPlan(d,{title:'Orientación 68',groups:[{title:'',pause:0}],items:[item('Ligados ficticios',4,15,{play:'60',rest:'60',attempt:'5',bpm:'96'}),item('Tempo ficticio',6,10,{bpm:'72',play:'',rest:'',attempt:''})]},null,'Orientación 68',ACCEPTANCE_DAY);return d
}
async function journey(browser,[name,device],file){
 const {defaultBrowserType,...options}=device,context=await browser.newContext({...options,deviceScaleFactor:1}),p=await context.newPage(),errors=[]
 p.setDefaultTimeout(6000);p.on('pageerror',e=>errors.push(e.message));p.on('dialog',x=>x.accept())
 let n=0;const box=p.locator('details.prep'),nav=x=>p.locator('nav').getByRole('button',{name:x}).first(),text=()=>box.innerText()
 const shot=async()=>{assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'desborda');if(shots)await box.screenshot({path:path.join(shots,'orientacion-'+name.replace(' ','-')+'-'+(++n)+'.png')})}
 try{
  await p.goto(page);await p.addStyleTag({content:'#prueba{display:none!important}'});await nav('Ajustes').click({timeout:20000})
  await p.getByLabel('Restaurar una copia de Aire').setInputFiles(file);await p.waitForTimeout(700);await nav('Inicio').click()
  const prepare=async title=>{await p.getByText(title).first().waitFor();const list=p.getByRole('button',{name:/^Preparar/});for(let i=0;i<await list.count();i++){await list.nth(i).click();await p.locator('.study81').waitFor();if(await p.locator('.study81').getByText(title).count())return;await p.locator('.study81').getByRole('button',{name:'Inicio'}).first().click()}throw Error('No se encuentra '+title)}
  await prepare('Orientación 68');await box.locator('summary').first().click();await box.getByText('Cambiar ejercicio a ejercicio').click()
  assert.doesNotMatch(await text(),/Dificultad técnica|Esfuerzo físico/,'sin cambios no se dice nada')
  await box.getByText('Tempo y serie').click();await box.getByText('Tempo',{exact:true}).click()
  const set=(what,who,v)=>box.getByLabel(what+' hoy · '+who).fill(v)
  await set('Tempo','Ligados ficticios','104');await box.getByText('Tempo 96 → 104 BPM',{exact:true}).waitFor()
  assert.match(await text(),/Dificultad técnica: más\. Esfuerzo físico: no se sabe\. Cada repetición pasa de 96 a 104 pulsos\./);assert.match(await text(),/La fatiga acumulada también puede hacer más difícil la ejecución/);await shot()
  await set('Tempo','Ligados ficticios','88');assert.match(await text(),/Dificultad técnica: menos\..*Ir más lento no es descargar/)
  // Los tempos altos valen aquí igual que en Planificación, y el campo no los marca como erróneos.
  const fast=box.getByLabel('Tempo hoy · Tempo ficticio');await fast.fill('321');await box.getByText('Tempo 72 → 321 BPM',{exact:true}).waitFor();assert(await fast.evaluate(e=>e.checkValidity()));await fast.fill('72')
  await set('Descanso','Ligados ficticios','90');assert.match(await text(),/Dificultad técnica: igual\. Esfuerzo físico: menos\./)
  await set('Repeticiones','Ligados ficticios','9');await box.getByText(/La serie completa necesita \d+ min\. Con 15 quedará cortada\./).waitFor();await set('Repeticiones','Ligados ficticios','5')
  const go=box.getByRole('button',{name:'Preparar sesión sin arrancar el reloj'});await set('Tempo','Tempo ficticio','');await box.getByText('Revisa el tempo o la serie: usa números enteros.').waitFor();assert(await go.isDisabled());await set('Tempo','Tempo ficticio','72')
  // La fatiga se anota: no cambia minutos, valores ni la lectura.
  const before=await text();await box.getByLabel('Fatiga inicial /10').fill('8');assert.equal(await text(),before)
  assert.match(await text(),/Cambia hoy: Ligados ficticios · Tempo 96 → 88 BPM · Descanso 60 → 90 s\./);await shot()
  const small=await box.evaluate(e=>[...e.querySelectorAll('button,summary,input:not([type=checkbox]):not([type=radio]),label.check')].filter(x=>x.checkVisibility()&&x.getBoundingClientRect().height<43.5).map(x=>x.innerText||x.ariaLabel));assert.deepEqual(small,[],'zonas pequeñas')
  await go.click();await p.getByText('Ajustada · solo hoy').first().waitFor();await p.locator('.player').getByText('88 BPM').first().waitFor();await p.locator('.study81').getByRole('button',{name:'Inicio'}).first().click()
  await nav('Ajustes').click();const [file2]=await Promise.all([p.waitForEvent('download'),p.getByRole('button',{name:'Descargar copia JSON'}).click()]),raw=fs.readFileSync(await file2.path(),'utf8'),d=JSON.parse(raw),s=d.sessions.at(-1),plan=[...d.standalone,...d.cycles.flatMap(c=>c.plans)].find(x=>x.id===s.pid),of=b=>[+b.bpm,+b.rest,+b.min]
  assert.deepEqual([of(plan.items[0]),of(s.prescription[0]),of(s.adaptation[0]),+s.before],[[96,60,15],[96,60,15],[88,90,15],8]);assert(!raw.includes('no se sabe'),'la orientación no se guarda')
  assert.deepEqual(errors,[]);console.log('OK '+name+' · orientación por ejercicio, serie cortada, fatiga sin efecto y plan intacto')
 }catch(e){process.exitCode=1;console.log('FALLO '+name+' · '+e.message.split('\n').slice(0,20).join(' '),errors);if(shots)await p.screenshot({path:path.join(shots,'orientacion-'+name.replace(' ','-')+'-fallo.png')})}
 await context.close()
}
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'aire-068-')),file=path.join(dir,'diario.json')
 try{
  fs.writeFileSync(file,JSON.stringify(await diary()));if(shots)fs.mkdirSync(shots,{recursive:true})
  const engine=process.env.AIRE_NAVEGADOR||'chromium',browser=await engines[engine].launch()
  if(engine==='webkit')for(const x of sizes)await journey(browser,x,file);else await Promise.all(sizes.map(x=>journey(browser,x,file)))
  await browser.close()
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
})()
