// #192 · Planificación abre en la semana, con el mes a un toque. Datos ficticios.
// Uso: npm run aceptacion && node scripts/browser-aire-192.cjs [carpeta de capturas]
const {devices,...engines}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const page='file://'+path.resolve('outputs/aire-aceptacion.html'),shots=process.argv[2]
const sizes=[['320',{viewport:{width:320,height:568},hasTouch:true,isMobile:true}],['iPhone 15',devices['iPhone 15']],['iPad',devices['iPad (gen 7)']],['iPad horizontal',devices['iPad (gen 7) landscape']]]
async function journey(browser,[name,device]){
 const {defaultBrowserType,...options}=device,context=await browser.newContext({...options,deviceScaleFactor:1}),p=await context.newPage(),errors=[]
 p.setDefaultTimeout(6000);p.on('pageerror',e=>errors.push(e.message))
 const nav=x=>p.locator('nav').getByRole('button',{name:x}).first(),exact=x=>p.getByRole('button',{name:x,exact:true}),days=p.locator('.weekPlan192>button'),title=p.locator('.weekPlan192>.calendarHeadB2 h2')
 let n=0;const look=async x=>{await p.waitForTimeout(120);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),x+' desborda');if(shots)await p.screenshot({path:path.join(shots,'plan-semana-'+name.replace(' ','-')+'-'+(++n)+'.png')})}
 try{
  await p.goto(page);await nav('Plan').click({timeout:20000});await title.waitFor()
  assert.equal(await days.count(),7);assert.equal(await p.locator('.monthGridB2').count(),0,'abre en la semana');assert.equal(await exact('Semana').getAttribute('aria-pressed'),'true')
  // Se mide antes de capturar; sin modo táctil, la regla de 44 px no se aplica y la medida no diría nada de Aire.
  assert(await p.evaluate(()=>matchMedia('(pointer:coarse)').matches),'el navegador no simula pantalla táctil')
  const small=await p.locator('.scheduleGridB2').evaluate(e=>[...e.querySelectorAll('button')].filter(x=>x.checkVisibility()&&x.getBoundingClientRect().height<43.5).map(x=>x.innerText||x.getAttribute('aria-label')));assert.deepEqual(small,[],'zonas pequeñas');await look('Semana')
  // En el iPhone lo pasado va en una línea, con su estado a la vista: así hoy, viernes, se ve al entrar. Y «Hoy» lleva a hoy.
  const phone=await p.evaluate(()=>matchMedia('(max-width:720px)').matches),past=p.locator('.weekDay192.past205')
  assert.equal(await past.count(),4);for(const [i,x] of [/\d min$/,/\d min$/,/No realizada$/,/Incompleta$/].entries())if(phone)assert.match((await past.nth(i).innerText()).trim(),x);else assert.match(await past.nth(i).innerText(),/registrados|previstos/)
  const week=()=>p.evaluate(()=>{const at=e=>document.querySelector(e).getBoundingClientRect(),row=at('.weekDay192.chosen');return {title:row.top-(document.getElementById('prueba')?.offsetHeight||0)+60,low:at('nav').top,past:[...document.querySelectorAll('.past205')].map(e=>Math.round(e.getBoundingClientRect().height))}})
  if(name==='iPhone 15'){const w=await week();assert(w.past.every(x=>x<48),'un día pasado ocupa más de una línea: '+w.past);assert(w.title<w.low,'hoy no se ve al entrar')}
  if(phone){await exact('Hoy').click();await p.waitForFunction(()=>{const at=e=>document.querySelector(e).getBoundingClientRect(),row=at('.weekDay192.chosen');return row.top>=-1&&(at('.dayPaneB2').bottom<=at('nav').top+1||row.top<=13)}).catch(()=>{throw Error('«Hoy» no lleva a hoy')});await p.evaluate(()=>scrollTo(0,0))}
  // Cada acción del día elegido dice su nombre: ninguna se queda en un icono.
  for(let i=0;i<7;i++){await days.nth(i).click();const mute=await p.locator('.dayPaneB2 button').evaluateAll(x=>x.filter(e=>e.checkVisibility()&&!/\p{L}{3}/u.test(e.innerText)).map(e=>e.getAttribute('aria-label')||e.outerHTML.slice(0,80)));assert.deepEqual(mute,[],'botón sin rótulo en el día elegido')}
  await exact('Hoy').click();await p.evaluate(()=>scrollTo(0,0))
  // Lo que se abre crece hacia abajo: la fila tocada no se mueve, tampoco al final de la página.
  const more=p.locator('.dayPaneB2 summary').filter({hasText:'Ver ejercicios'}),spot=()=>more.evaluate(e=>Math.round(e.getBoundingClientRect().top));await p.evaluate(()=>scrollTo(0,1e5));await p.waitForTimeout(100)
  const still=await spot();for(const x of ['abrir','cerrar']){const from=await spot();await more.evaluate(e=>e.click());await p.waitForTimeout(150);if(x==='abrir')assert(Math.abs(await spot()-from)<=1,'abrir los ejercicios del día mueve la fila '+(await spot()-from)+' px')}assert(Math.abs(await spot()-still)<=1,'cerrar los ejercicios del día mueve la fila');await p.evaluate(()=>scrollTo(0,0))
  // Elegir un día cambia el panel; la semana sigue a la vista.
  const other=days.nth(5),label=await other.getAttribute('aria-label');await other.click();assert.equal(await other.getAttribute('aria-pressed'),'true');assert.equal(await days.locator('xpath=self::*[@aria-pressed="true"]').count(),1)
  assert.equal((await p.locator('.dayTitleB2 h2').innerText()).toLowerCase(),label.split(/[:]|, hoy/)[0].toLowerCase())
  // Semana siguiente y vuelta a hoy.
  const now=await title.innerText();await exact('Semana siguiente').click();assert.notEqual(await title.innerText(),now);assert.equal(await days.count(),7);await exact('Hoy').click();assert.equal(await title.innerText(),now)
  // El mes, a un toque, conserva el día elegido y la elección al volver de otra sección.
  await other.click();await exact('Mes').click();await p.locator('.monthGridB2').waitFor();assert.equal(await days.count(),0);assert((await p.locator('.monthGridB2 [aria-pressed=true]').getAttribute('aria-label')).startsWith(label.split(/[:]|, hoy/)[0]));await look('Mes')
  await nav('Inicio').click();await nav('Plan').click();await p.locator('.monthGridB2').waitFor();await exact('Semana').click();await title.waitFor()
  // Ciclos y Rutinas siguen en su sitio.
  for(const x of ['Ciclos','Rutinas','Calendario'])await exact(x).click();await title.waitFor()
  // Al reabrir Aire, otra vez la semana.
  await exact('Mes').click();await p.reload();await nav('Plan').click({timeout:20000});await title.waitFor()
  // Marcar descanso con la semana ya preparada deja de anunciar minutos disponibles.
  assert.match(await other.innerText(),/20 min disponibles/);await other.click();await exact('Etiqueta y objetivo del día').click();const sheet=p.locator('dialog[open]');await sheet.getByLabel('Tipo de día').selectOption('Descanso');await sheet.getByRole('button',{name:'Guardar'}).click()
  await p.locator('.weekPlan192').getByText('Descanso',{exact:true}).locator('visible=true').first().waitFor();assert.match(await other.getAttribute('aria-label'),/Descanso$/);assert.doesNotMatch(await other.innerText(),/disponibles/);await look('Descanso')
  // La etiqueta sale una vez y se lee también sobre la funda oscura de una sesión por tocar.
  await exact('Hoy').click();await exact('Etiqueta y objetivo del día').click();await sheet.getByLabel('Tipo de día').selectOption('Descanso');await sheet.getByRole('button',{name:'Guardar'}).click();await sheet.waitFor({state:'detached'})
  if(phone)assert.equal(await p.locator('.weekDay192.chosen,.dayPaneB2').getByText('Descanso',{exact:true}).locator('visible=true').count(),1,'la etiqueta del día elegido se repite')
  const clear=await p.locator('.dayPaneB2.sleeve205 .dayTagB2').evaluate(e=>{const rgb=c=>c.match(/[\d.]+/g).map(Number),over=(a,b)=>b.map((v,i)=>a[i]*(a[3]??1)+v*(1-(a[3]??1))),light=c=>c.map(v=>(v/=255)<=.03928?v/12.92:((v+.055)/1.055)**2.4).reduce((n,v,i)=>n+v*[.2126,.7152,.0722][i],0),css=getComputedStyle(e),pane=rgb(getComputedStyle(e.closest('.dayPaneB2')).backgroundColor).slice(0,3),back=over(rgb(css.backgroundColor),pane),two=[light(over(rgb(css.color),back)),light(back)].sort((a,b)=>b-a);return (two[0]+.05)/(two[1]+.05)})
  assert(clear>=4.5,'la etiqueta no se lee sobre la funda: '+clear.toFixed(2));await look('Hoy con etiqueta')
  // Al guardar una semana, el aviso ocupa su renglón: las acciones siguen juntas y se puede deshacer allí mismo.
  await exact('Semana siguiente').click();await p.getByRole('button',{name:/^Planificar semana/}).click();await sheet.getByRole('button',{name:'Ver reparto semanal'}).click();await sheet.getByRole('button',{name:/^Añadir \d+ sesiones al calendario/}).click()
  const told=p.locator('.planBar202 .w71notice');await told.getByText(/sesiones añadidas/).waitFor();const [bar,note]=await p.evaluate(()=>{const box=e=>e.getBoundingClientRect(),b=document.querySelector('.planBar202');return [[...b.querySelectorAll('.tabset,[aria-label="Nueva sesión"],.w71entry')].map(e=>box(e).top+box(e).height/2),[box(b.querySelector('.w71entry')).bottom,box(b.querySelector('.w71notice')).top,b.clientWidth-box(b.querySelector('.w71notice')).width]]})
  assert(Math.max(...bar)-Math.min(...bar)<2,'las acciones de Plan se descolocan con el aviso: '+bar);assert(note[1]-note[0]>=4&&note[2]<1,'el aviso queda pegado o a medias: '+note);await look('Semana guardada')
  p.once('dialog',x=>x.accept());await told.getByRole('button',{name:'Deshacer'}).click();await told.getByText(/quitado/).waitFor();await exact('Hoy').click()
  // Con teclado.
  await days.nth(1).focus();await p.keyboard.press('Enter');assert.equal(await days.nth(1).getAttribute('aria-pressed'),'true')
  assert.deepEqual(errors,[]);console.log('OK '+name+' · semana, día elegido, mes a un toque y vuelta')
 }catch(e){process.exitCode=1;console.log('FALLO '+name+' · '+e.message.split('\n').slice(0,12).join(' '),errors);if(shots)await p.screenshot({path:path.join(shots,'plan-semana-'+name.replace(' ','-')+'-fallo.png')})}
 await context.close()
}
(async()=>{if(shots)fs.mkdirSync(shots,{recursive:true});const engine=process.env.AIRE_NAVEGADOR||'chromium',browser=await engines[engine].launch();if(engine==='webkit')for(const x of sizes)await journey(browser,x);else await Promise.all(sizes.map(x=>journey(browser,x)));await browser.close()})()
