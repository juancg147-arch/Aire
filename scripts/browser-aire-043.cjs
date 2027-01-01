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
const clean=p=>p.addStyleTag({content:'#prueba{display:none!important}'})
// Restaura el diario de ejemplo y entra en su sesión, que es la segunda del día.
async function enter(p,file){
 await p.goto(page);await clean(p);await p.locator('nav').getByRole('button',{name:'Ajustes'}).first().click({timeout:20000})
 await p.getByLabel('Restaurar una copia de Aire').setInputFiles(file);await p.waitForTimeout(700)
 await p.locator('nav').getByRole('button',{name:'Inicio'}).first().click();await p.waitForTimeout(150)
 await p.getByRole('button',{name:'Empezar ahora'}).last().click()
 await p.locator('.study81').waitFor();if(!await p.locator('.studyDock81').count())await p.getByRole('button',{name:/^Iniciar/}).first().click()
}
// Al acabar una nota se marca cómo ha salido: el reloj y los botones siguen donde estaban, también al pausar o al volver a la aplicación.
async function quiet(browser,[name,device],file){
 const {defaultBrowserType,...options}=device,context=await browser.newContext({...options,deviceScaleFactor:1}),p=await context.newPage(),button=x=>p.getByRole('button',{name:x}).first()
 p.setDefaultTimeout(6000);p.on('dialog',x=>x.accept())
 try{
  await p.clock.install();await enter(p,file)
  const says=()=>p.locator('.say206 p').innerText(),told=async re=>{for(let i=0;i<40&&!re.test(await says());i++)await p.waitForTimeout(50);assert.match(await says(),re)},at=async()=>{await p.waitForTimeout(300);return p.evaluate(()=>['.clock82 b','.currentNoteActions','.transport81'].map(s=>Math.round(document.querySelector(s).getBoundingClientRect().top+scrollY)))}
  for(const [mode,seconds] of [['Guiado',13],['Foco',11]]){
   if(mode==='Foco'){await button('Foco').click();await button(/^Seguir/).click()}
   await told(/^Toca/);const first=await at(),same=async x=>{const now=await at();assert(now.every((v,i)=>Math.abs(v-first[i])<=1),mode+': se mueve '+x+' · '+first+' → '+now)} // 1 px es redondeo de Safari
   await p.clock.fastForward(seconds*1000);await p.waitForTimeout(300);await told(/^Descansa/);await same('al empezar el descanso')
   await button('Añadir 10 s de descanso').click();await same('al alargar el descanso');await button(/^Pausar/).click();await same('al pausar');await button(/^Seguir/).click()
   await p.evaluate(()=>{for(const hidden of [true,false]){Object.defineProperty(document,'hidden',{value:hidden,configurable:true});document.dispatchEvent(new Event('visibilitychange'))}});await told(/^Pausa al ocultar/);await same('al volver a la aplicación')
   await button('Siguiente nota').click();await told(/^En pausa/);await same('al pasar a la nota siguiente')
  }
  // En el descanso de la última nota, el mismo botón lo termina y quedan todas para anotar.
  await button(/^Seguir/).click();await p.clock.fastForward(9000);await button('Terminar descanso').click();await p.getByText('Recorrido terminado').waitFor();await button('Ajustar recorrido').waitFor()
  console.log('OK '+name+' · nada se mueve al descansar, al pausar ni al volver')
 }catch(e){process.exitCode=1;console.log('FALLO '+name+' · '+e.message.split('\n').slice(0,20).join(' '));if(shots)await p.screenshot({path:path.join(shots,'estudio-'+name.replace(' ','-')+'-quieto-fallo.png')})}
 await context.close()
}
async function journey(browser,[name,device],file){
 const {defaultBrowserType,...options}=device,context=await browser.newContext({...options,deviceScaleFactor:1}),p=await context.newPage(),errors=[]
 p.setDefaultTimeout(6000);p.on('pageerror',e=>errors.push(e.message));p.on('dialog',x=>x.accept())
 const button=x=>p.getByRole('button',{name:x}).first(),study=p.locator('.study81')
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
  await enter(p,file)
  // Notas largas: nota, tempo, regulador y reloj.
  const note=['.player h2','.noteTop81 h3','.noteTop81 span','.score81','.dyn81','.clock82 b']
  await visible('Notas largas en Guiado',...note);assert.match(await p.locator('.noteTop81 span').innerText(),/60 BPM/)
  // También con doce notas a 120 BPM, el pie de la nota va en una línea: no baja lo demás a mitad de la serie.
  assert(await p.locator('.noteLine').evaluate(e=>{const c=e.cloneNode(true),i=[...c.querySelectorAll('.pair206>i')];i[0].textContent='Nota 12 de 12 ·';i[1].textContent='120 BPM';c.style.gridColumn=1;e.after(c);const [a,z]=i.map(x=>Math.round(x.getBoundingClientRect().top));c.remove();return a===z}),'el pie de la nota se parte en dos líneas')
  assert.equal(await p.getByText('Toca la nota indicada siguiendo el regulador').count(),0)
  // Guiado: una frase dice qué hacer ahora y, después, cómo ha salido la nota.
  assert.match(await p.locator('.guide203').innerText(),/^(Prepárate|Toca|Descansa|En pausa|\d+ notas)/);assert.match(await p.locator('.ask203').innerText(),/^¿Cómo ha salido .+\?$/)
  // El reloj grande es el de la nota; el botón dice lo que queda del ejercicio entero.
  const [m,s]=(await p.locator('.clock82 b').innerText()).match(/\d+/g);assert(await seconds()>+m*60+ +s+20,'el botón repite el tiempo de la nota')
  await button('Foco').click();await visible('Notas largas en Foco',...note,'.transport81','.currentNoteActions')
  assert(await p.evaluate(()=>{const x=document.createElement('span');x.className='off746 mode43';x.textContent='Canto';document.querySelector('.meta43').append(x);const seen=x.checkVisibility();x.remove();return seen}),'Foco esconde la modalidad en las notas largas')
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
  await p.reload();await clean(p);await button(/Volver al estudio|Reanudar|Continuar/).click();await study.waitFor()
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
  await visible('Descanso en Foco','.player h2','.dial','.restControlsB3')
  // En el descanso el reloj dice por qué está parado y no se mueve al pausar; se puede volver a la tanda anterior.
  const rest=async()=>{await p.waitForTimeout(500);return p.evaluate(()=>[document.querySelector('.say206 p').innerText.trim(),Math.round(document.querySelector('.dial b').getBoundingClientRect().top)])}
  if(await button(/^Pausar/).count())await button(/^Pausar/).click();const [why,top]=await rest();assert.equal(why,'En pausa');await button(/^Descansar/).click();assert.deepEqual(await rest(),['Descansa',top],'el reloj del descanso se mueve al ponerlo en marcha')
  await p.evaluate(()=>{for(const hidden of [true,false]){Object.defineProperty(document,'hidden',{value:hidden,configurable:true});document.dispatchEvent(new Event('visibilitychange'))}});assert.deepEqual(await rest(),['Pausa al ocultar la aplicación',top],'el descanso no dice por qué se ha parado')
  // En Lista lo que toca es el descanso: ningún ejercicio se marca como actual ni ofrece registrar lo que no está en marcha.
  await button('Salir de Foco').click();await button('Lista').click();assert.equal(await p.locator('.now202').count(),0);assert.equal(await p.getByRole('button',{name:'Registrar resultado'}).count(),0);assert.match(await p.locator('.list202 .now205').innerText(),/Descanso/)
  await button('Guiado').click();await button('Tanda anterior').click();assert.doesNotMatch(await p.locator('.player h2').innerText(),/Descanso/);await button(/^Reloj de sesión/).click();await p.getByRole('dialog').getByRole('button',{name:/^Descanso 1/}).click()
  await button('Terminar descanso').click();await button(/^(Seguir|Iniciar)/).click();await visible('Ejercicio con indicación','.player h2','.task43','.cue203','.tempo203','.guide203','.dial')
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
  const all=[...sizes.map(x=>()=>journey(browser,x,file)),...sizes.slice(0,2).map(x=>()=>quiet(browser,x,file))]
  if(engine==='webkit')for(const x of all)await x();else await Promise.all(all.map(x=>x()))
  await browser.close()
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
})()
