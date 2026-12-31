// AIRE-043 · Estudio: lo que se mira al tocar cabe en pantalla, Foco concentra y nada se pierde al pausar o recargar.
// Datos ficticios. Uso: npm run aceptacion && node scripts/browser-aire-043.cjs [carpeta de capturas]
const {devices,...engines}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path')
const page='file://'+path.resolve('outputs/aire-aceptacion.html'),shots=process.argv[2]
const sizes=[['iPhone SE',devices['iPhone SE']],['iPhone 15',devices['iPhone 15']],['iPad',devices['iPad (gen 7)']],['iPad horizontal',devices['iPad (gen 7) landscape']]]
async function diary(){
 const {acceptanceFixture,ACCEPTANCE_DAY,pieces}=await import('./acceptance-fixture.mjs'),{addScheduledPlan}=await import('../app/agenda.mjs'),{setPractice}=await import('../app/practice-mode.mjs')
 const d=acceptanceFixture(),item=x=>({...pieces.scale(),...x})
 addScheduledPlan(d,{title:'Estudio 43',groups:[{title:'',pause:2},{title:'',pause:0}],items:[pieces.long(),setPractice(item({exerciseId:'prueba-canto',name:'Canto ficticio'}),'sing'),item({exerciseId:'prueba-guia',name:'Con indicación ficticia',variant:'Picado simple',cue:'Indicación propia ficticia',group:1})]},null,'Estudio 43',ACCEPTANCE_DAY)
 return d
}
async function journey(browser,[name,device],file){
 const {defaultBrowserType,...options}=device,context=await browser.newContext({...options,deviceScaleFactor:1}),p=await context.newPage(),errors=[]
 p.setDefaultTimeout(6000);p.on('pageerror',e=>errors.push(e.message));p.on('dialog',x=>x.accept())
 const button=x=>p.getByRole('button',{name:x}).first(),study=p.locator('.study81'),clean=()=>p.addStyleTag({content:'#prueba{display:none!important}'})
 let n=0
 // Cada parte debe verse entera entre el borde superior y la barra inferior, sin desplazarse.
 const visible=async(title,...parts)=>{
  await p.waitForTimeout(150);await p.evaluate(()=>scrollTo(0,0));if(shots)await p.screenshot({path:path.join(shots,'estudio-'+name.replace(' ','-')+'-'+(++n)+'.png')})
  const x=await p.evaluate(parts=>{const dock=document.querySelector('.studyDock81').getBoundingClientRect(),wide=document.documentElement.scrollWidth-innerWidth
   return {wide,cut:[...document.querySelectorAll('.studyDock81 button')].filter(e=>e.getBoundingClientRect().right>innerWidth+.5).length,out:parts.filter(s=>{const e=[...document.querySelectorAll(s)].find(e=>e.checkVisibility()),r=e?.getBoundingClientRect();return !r||r.top<0||r.bottom>dock.top+1})}},parts)
  const small=await p.evaluate(()=>[...document.querySelectorAll('.study81 button,.study81 summary')].filter(e=>e.checkVisibility()&&e.getBoundingClientRect().height<43.5).map(e=>(e.innerText||e.getAttribute('aria-label')).slice(0,30)+' '+Math.round(e.getBoundingClientRect().height)+' px'))
  if(device.hasTouch)assert.deepEqual(small,[],title+' tiene zonas pequeñas')
  assert(x.wide<=0,title+' desborda');assert.equal(x.cut,0,title+' corta la barra inferior');assert.deepEqual(x.out,[],title+' deja fuera de la vista')
 }
 const seconds=async()=>{const [m,s]=(await p.locator('.studyDock81 .dark small').innerText()).match(/\d+/g);return +m*60+ +s}
 try{
  await p.goto(page);await clean();await p.locator('nav').getByRole('button',{name:'Ajustes'}).first().click({timeout:20000})
  await p.getByLabel('Restaurar una copia de Aire').setInputFiles(file);await p.waitForTimeout(700)
  await p.locator('nav').getByRole('button',{name:'Inicio'}).first().click();await p.waitForTimeout(150)
  // La sesión de ejemplo es la segunda del día.
  await p.getByRole('button',{name:'Empezar ahora'}).last().click()
  await study.waitFor();if(!await p.locator('.studyDock81').count())await button(/^Iniciar/).click()
  // Notas largas: nota, tempo, regulador y reloj.
  const note=['.player h2','.noteTop81 h3','.noteTop81 span','.score81','.dyn81','.clock82 b']
  await visible('Notas largas en Guiado',...note);assert.match(await p.locator('.noteTop81 span').innerText(),/60 BPM/)
  assert.equal(await p.getByText('Toca la nota indicada siguiendo el regulador').count(),0)
  // Guiado: una frase dice qué hacer ahora y, después, cómo ha salido la nota.
  assert.match(await p.locator('.guide203').innerText(),/^(Prepárate|Toca|Descansa|En pausa|\d+ notas)/);assert.match(await p.locator('.ask203').innerText(),/^¿Cómo ha salido .+\?$/)
  await button('Foco').click();await visible('Notas largas en Foco',...note,'.transport81','.currentNoteActions')
  // Foco es un solo campo verde, de borde a borde, y ningún botón queda sin decir qué mueve.
  assert.deepEqual(await p.locator('.focusBg').evaluate(async e=>{await Promise.all(e.getAnimations().map(x=>x.finished));const x=getComputedStyle(e),r=e.getBoundingClientRect();return [x.position,x.backgroundColor,r.left<=0&&r.top<=0&&r.right>=innerWidth&&r.bottom>=innerHeight]}),['fixed','rgb(183, 205, 191)',true])
  assert.deepEqual((await p.locator('.transport81 button:visible').allInnerTexts()).map(x=>x.trim()),['Nota anterior','Siguiente nota'])
  assert.deepEqual((await p.locator('.studyDock81 button').allInnerTexts()).map(x=>x.split('\n')[0].trim()),['Finalizar sesión','Pausar','Terminar ejercicio'])
  for(const x of ['.tabset','.metrics82','.playerMore','.tools','#result','.times43','.studyContext43','.guide203','.more203'])assert.equal(await p.locator(x).count(),0,'Foco no muestra '+x)
  // Cambiar de ejercicio no saca de Foco, y la modalidad se ve.
  await button(/^Siguiente ejercicio/).click();await button('Salir de Foco').waitFor();assert.deepEqual((await p.locator('.transport81 button:visible').allInnerTexts()).map(x=>x.trim()),['Ejercicio anterior'],'el siguiente se nombra una vez');assert.match(await p.locator('.player h2').innerText(),/Canto ficticio/)
  await button(/^(Seguir|Iniciar)/).click();await visible('Canto en Foco','.player h2','.mode43','.tempo43','.dial');assert.equal(await p.locator('.mode43').innerText(),'Canto · Sin instrumento')
  // Pausar, recargar y continuar (que pone el reloj en marcha) conserva el ejercicio y el tiempo.
  await p.waitForTimeout(1300);await button(/^Pausar/).click();const left=await seconds();assert(left<480)
  await p.reload();await clean();await button(/Volver al estudio|Reanudar|Continuar/).click();await study.waitFor()
  assert.match(await p.locator('.player h2').innerText(),/Canto ficticio/);const now=await seconds();assert(now<=left&&now>=left-3,'el reloj se conserva: '+left+' → '+now)
  // F7.3: recargar mantiene la elección explícita. Para comprobar Guiado hay que salir de Foco.
  await button('Salir de Foco').waitFor()
  await visible('Canto tras recargar en Foco','.player h2','.mode43','.tempo43','.dial')
  assert.equal(await p.locator('.metrics82').count(),0,'al recuperar Foco no aparecen los parámetros de Guiado')
  await button('Salir de Foco').click()
  await visible('Canto en Guiado','.player h2','.mode43','.tempo203','.guide203','.dial');assert.match(await p.locator('.guide203').innerText(),/^A tu ritmo|Pulsa Seguir/,'la guía dice qué hacer ahora')
  assert.equal(await p.getByText('Cómo hacerlo').count(),0,'sin indicaciones propias no hay frases genéricas')
  // Registrar desde Foco mantiene Foco; el descanso entre tandas también se ve entero.
  await button('Foco').click();await button('Terminar ejercicio').click();await button('Completar ejercicio').click();await button('Salir de Foco').waitFor()
  await visible('Descanso en Foco','.player h2','.dial','.restControlsB3');await button('Terminar descanso').click()
  await button('Salir de Foco').click();await button(/^(Seguir|Iniciar)/).click();await visible('Ejercicio con indicación','.player h2','.task43','.cue203','.tempo203','.guide203','.dial')
  // F2.3: sin series, el tiempo orienta; no se pide agotarlo.
  assert.equal(await p.locator('.guide203').innerText(),'A tu ritmo. Si sale bien, termina.')
  assert.equal(await p.locator('.task43').innerText(),'Picado simple');assert.equal(await p.locator('.cue203').innerText(),'Indicación propia ficticia');assert.equal(await p.locator('.adjust203').getAttribute('open'),null,'los ajustes llegan plegados')
  // Con el texto al 130 % se desplaza, pero no desborda.
  const big=await p.addStyleTag({content:'html{font-size:130%}'});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'texto grande desborda');await big.evaluate(e=>e.remove())
  // La edición sigue a un toque.
  await button('Editar tempo').click();await p.getByRole('dialog').or(p.locator('.pageSheet')).first().waitFor()
  assert.deepEqual(errors,[]);console.log('OK '+name+' · nota, regulador, tempo, modalidad y reloj a la vista; Foco, pausa, recarga y registro')
 }catch(e){process.exitCode=1;console.log('FALLO '+name+' · '+e.message.split('\n').slice(0,20).join(' '),errors);if(shots)await p.screenshot({path:path.join(shots,'estudio-'+name.replace(' ','-')+'-fallo.png')})}
 await context.close()
}
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'aire-043-')),file=path.join(dir,'diario.json')
 try{
  fs.writeFileSync(file,JSON.stringify(await diary()));if(shots)fs.mkdirSync(shots,{recursive:true})
  const engine=process.env.AIRE_NAVEGADOR||'chromium',browser=await engines[engine].launch()
  if(engine==='webkit')for(const x of sizes)await journey(browser,x,file);else await Promise.all(sizes.map(x=>journey(browser,x,file)))
  await browser.close()
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
})()
