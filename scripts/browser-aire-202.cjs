// AIRE-202 · V3 más clara: lo importante a la vista en iPhone y iPad. Datos ficticios.
// Uso: npm run aceptacion && node scripts/browser-aire-202.cjs [carpeta de capturas]
const {devices,...engines}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const engine=process.env.AIRE_NAVEGADOR||'chromium',page='file://'+path.resolve('outputs/aire-aceptacion.html'),shots=process.argv[2]
async function journey(browser,name){
 const {defaultBrowserType,...options}=devices[name],context=await browser.newContext({...options,deviceScaleFactor:1,locale:'es-ES'}),p=await context.newPage(),errors=[]
 p.setDefaultTimeout(8000);p.on('pageerror',e=>errors.push(e.message))
 const nav=x=>p.locator('nav').getByRole('button',{name:x}).first().click(),button=x=>p.getByRole('button',{name:x,exact:true}).first()
 const look=async x=>{const off=await p.evaluate(()=>[...document.querySelectorAll('.tech203')].filter(e=>e.checkVisibility()&&e.offsetWidth).filter(e=>{const a=e.getBoundingClientRect(),s=e.querySelector('svg').getBoundingClientRect();return Math.abs(a.left+a.width/2-s.left-s.width/2)>1||Math.abs(a.top+a.height/2-s.top-s.height/2)>1}).length);assert.equal(off,0,x+' tiene iconos descentrados');assert(await p.evaluate(()=>[...document.querySelectorAll('summary')].every(e=>['""','none'].includes(getComputedStyle(e,'::before').content))),x+' usa de flecha un carácter que la letra no trae');assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),x+' desborda');if(shots)await p.screenshot({path:path.join(shots,'claridad-'+name.replace(/\W+/g,'-')+'-'+x+'.png')})}
 // Entero dentro de la pantalla, sin desplazarse y sin nada encima.
 const settle=()=>p.evaluate(()=>Promise.all(document.getAnimations().filter(a=>a.effect.getTiming().iterations!==Infinity).map(a=>a.finished.catch(()=>{}))).then(()=>{}))
 const seen=async(l,x)=>{await settle();assert(await l.evaluate(e=>{const r=e.getBoundingClientRect(),top=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return r.top>=-1&&r.bottom<=innerHeight+1&&r.height>=43.5&&(e===top||e.contains(top))}),x+' no se ve entero')}
 try{
  await p.goto(page);await nav('Inicio')
  // Inicio: cada ejercicio de hoy, en orden y sin abrir nada.
  const today=p.locator('.today202 li');await today.first().waitFor({timeout:20000});const planned=await today.locator('.identity82>b').allInnerTexts();assert(planned.length>1)
  assert.equal(await p.locator('.sessionCover details').count(),0);assert.doesNotMatch(await p.locator('.sessionCover').innerText(),/Sin hora|Sin ciclo/);await look('inicio')
  // Elegir un día no mueve la tira de días, tampoco con «Hoy» y el mes en otro renglón.
  if(name==='iPhone 15'){const size=p.viewportSize(),strip=p.locator('.weekDaysB2');for(const width of [320,345,360,390]){await p.setViewportSize({...size,width});const tops=[];for(let i=0;i<7;i++){await strip.locator('button').nth(i).click();tops.push(await strip.evaluate(e=>e.getBoundingClientRect().top+scrollY))}assert(Math.max(...tops)-Math.min(...tops)<1.5,'la tira de días se mueve a '+width+' px: '+tops)}await p.setViewportSize(size);if(await button('Hoy').count())await button('Hoy').click()}
  // En un iPhone bajo, con las barras de Safari, la portada se ve entera al abrir, con su botón. La sesión de prueba es corta: se cuenta como con un título de dos líneas y tres tandas. La franja de prueba no está en la aplicación.
  if(name==='iPhone 15'){const size=p.viewportSize();for(const [width,height] of [[375,553],[393,600],[393,659]]){await p.setViewportSize({width,height});await p.evaluate(()=>scrollTo(0,0));await settle();const over=await p.evaluate(()=>{const c=document.querySelector('.sessionCover .cover'),h=c.querySelector('h2'),two=2*parseFloat(getComputedStyle(h).lineHeight);return c.getBoundingClientRect().bottom+Math.max(0,two-h.offsetHeight)+Math.max(0,64-c.querySelector('.score205').offsetHeight)-(document.getElementById('prueba')?.offsetHeight||0)-document.querySelector('nav[aria-label="Navegación principal"]').getBoundingClientRect().top});assert(over<=0,'la portada no cabe a '+width+'×'+height+': sobran '+Math.round(over)+' px')}await p.setViewportSize(size)}
  // Plan: la semana antes que lo secundario y las acciones con su nombre completo.
  await nav('Plan');const y=x=>p.locator(x).first().evaluate(e=>e.getBoundingClientRect().top+scrollY)
  assert(await y('.weekPlan192')<await y('.planMore202'));for(const x of ['Nueva sesión','Planificar semana','Etiqueta y objetivo del día'])await button(x).waitFor()
  await seen(p.locator('.weekDay192').first(),'primer día');await look('plan')
  // Estudio y Entrenador: cada fila dice para qué sirve.
  await nav('Estudio');const listed=p.locator('.coverList205');await listed.locator('summary').click();assert.equal(await listed.locator('li').count(),planned.length,'Estudio dice qué vas a tocar');await listed.getByRole('button',{name:'Ver sesión'}).waitFor();assert.equal(await p.locator('.choice202').count(),2);await nav('Entrenador');assert.equal(await p.locator('.choice202').count(),2);await p.getByText('Objetivos de la semana').waitFor()
  // Métodos: el abierto se lee solo y se vuelve a la misma fila.
  await nav('Métodos');const cards=p.locator('.libCardB5'),all=await cards.count();assert(all>5)
  const open=cards.nth(5),title=await open.locator('.libOpenB5 b').innerText();await open.locator('.libOpenB5').click();await p.getByRole('heading',{name:/^Índice · /}).waitFor();assert.equal(await cards.count(),1);assert.equal(await cards.locator('.libOpenB5 b').innerText(),title);await look('metodo')
  await button('Todos los métodos').click();assert.equal(await cards.count(),all);await p.waitForTimeout(150);assert(await cards.nth(5).locator('.libOpenB5').evaluate(e=>{const r=e.getBoundingClientRect();return r.top>=-.5&&r.bottom<=innerHeight}),'vuelve a la fila de partida')
  // Diario y Evolución: periodo y filtros juntos, sin tarjeta de por medio.
  // Lo que se toca no se mueve de debajo del dedo: ni «Filtros» al abrirse ni una fila del Diario al cerrarse la anterior.
  const still=async(l,x)=>{await l.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await settle();const a=await l.boundingBox();await l.evaluate(e=>e.click());await p.waitForTimeout(150);const z=await l.boundingBox(),start=await p.evaluate(()=>scrollY<1);assert(Math.abs(a.x-z.x)<3&&(Math.abs(a.y-z.y)<3||start&&z.y>=0&&z.y<a.y),x+' se mueve al tocarlo: '+[a.x,a.y,z.x,z.y].map(Math.round))}
  for(const x of ['Diario','Evolución']){await nav(x);await seen(p.locator('.evoFilterB4 select').first(),'periodo');const f=p.locator('.evoFilterB4 summary');await seen(f,'filtros');await still(f,'Filtros');await f.click();assert(await p.locator('.evoFilterB4 select').first().evaluate(e=>{const c=getComputedStyle(e),g=document.createElement('canvas').getContext('2d');g.font=c.fontWeight+' '+c.fontSize+' '+c.fontFamily;return g.measureText(e.selectedOptions[0].text).width+parseFloat(c.paddingLeft)+parseFloat(c.paddingRight)<=e.offsetWidth+1}),'el periodo se corta en '+x)}
  await nav('Diario');const days=p.locator('.diary202>details>summary');assert(await days.count()>1);for(const i of [0,1])await still(days.nth(i),'un día del Diario')
  // Mes, en Plan y en el Diario: al tocar un día aparece lo suyo y el día sigue a la vista.
  const month=async x=>{const day=p.locator('.monthGridB2 button').nth(8);await day.click();await p.waitForTimeout(700);await seen(day,'el día tocado en '+x);assert(await p.locator('.dayPaneB2').evaluate(e=>innerHeight-e.getBoundingClientRect().top>150),'lo del día no asoma en '+x)}
  await button('Calendario').click();await month('Diario');await button('Historial').click();await nav('Plan');await button('Mes').click();await month('Plan');await button('Semana').click()
  // En iPad, pasar de Semana a Mes cambia solo el calendario: el día elegido ni se mueve ni parpadea.
  if(name.startsWith('iPad')){const pane=p.locator('.dayPaneB2'),at=()=>pane.evaluate(e=>{const r=e.getBoundingClientRect();return [r.left,r.top+scrollY,r.width]});await settle();const first=await at();for(const x of ['Mes','Semana','Mes','Semana']){await button(x).click();assert(await pane.evaluate(e=>[...e.children].every(x=>getComputedStyle(x).opacity==='1')),'el día elegido parpadea al pasar a '+x);assert((await at()).every((v,i)=>Math.abs(v-first[i])<1.5),'el día elegido se mueve al pasar a '+x)}}
  // En un iPhone de 375 o de 390 px, la vista, «Sesión» y «Planificar» caben en una fila.
  if(name==='iPhone 15'){const size=p.viewportSize();for(const width of [375,390]){await p.setViewportSize({...size,width});const rows=await p.locator('.planBar202 :is(.tabset,[aria-label="Nueva sesión"],.w71entry)').evaluateAll(x=>x.map(e=>{const r=e.getBoundingClientRect();return Math.round(r.top+r.height/2)}));assert(Math.max(...rows)-Math.min(...rows)<4,'la cabecera de Plan se parte a '+width+' px: '+rows)}await p.setViewportSize(size)}
  // Planificar sesión: elegir otra forma de crearla no mueve las opciones ni la hoja.
  await button('Nueva sesión').click();const modes=p.locator('dialog[open] .sessionOrigins75>button');await modes.first().waitFor();const at=async()=>{await settle();return modes.evaluateAll(x=>x.flatMap(e=>{const r=e.getBoundingClientRect();return [r.x,r.y]}))},before=await at();assert.equal(before.length,8)
  for(let i=3;i>=0;i--){await modes.nth(i).click();const now=await at();assert(now.every((v,n)=>Math.abs(v-before[n])<1),'Planificar sesión se mueve al elegir: '+before.map(Math.round)+' → '+now.map(Math.round))}
  const foot=()=>p.locator('dialog[open]>.wide.dark').evaluate(e=>e.closest('dialog').getBoundingClientRect().bottom-e.getBoundingClientRect().bottom);assert(await foot()<=40,'lo principal de la hoja no está al pie: sobran '+await foot()+' px')
  await p.locator('dialog[open]').getByRole('button',{name:'Cerrar'}).click();await nav('Evolución')
  // Cambiar entre Resumen y Comparar no mueve el propio selector.
  if(name==='iPhone 15'){const size=p.viewportSize(),bar=p.locator('.evolutionB4>.tabset'),at=async()=>{await settle();return bar.evaluate(e=>{const r=e.getBoundingClientRect();return [r.left,r.top+scrollY,r.width]})};for(const width of [320,360,375,390]){await p.setViewportSize({...size,width});const first=await at();await bar.getByRole('button',{name:'Comparar'}).click();assert((await at()).every((v,i)=>Math.abs(v-first[i])<1.5),'el selector de Evolución se mueve a '+width+' px');await bar.getByRole('button',{name:'Resumen'}).click()}await p.setViewportSize(size)}
  // Evolución: el progreso de un ejercicio se elige arriba. Diario: sin el archivo del diario anterior, que está en Ajustes.
  const pick=p.getByLabel('Ver el progreso de un ejercicio');await seen(pick,'elegir ejercicio');await pick.selectOption({index:1});await p.getByRole('heading',{name:'Progreso del ejercicio'}).waitFor();await look('progreso');await pick.selectOption('')
  // Plan: una fila por sesión y por rutina, con sus técnicas; la acción que toca, a la vista y las demás al abrir.
  const pages=()=>p.evaluate(()=>document.documentElement.scrollHeight/innerHeight)
  await nav('Plan');await button('Ciclos').click();const plans=p.locator('.planRow204');await plans.first().waitFor();const total=await plans.count(),alto=await pages();assert(total>8);assert.equal(await p.locator('.planRow204[open]').count(),1,'solo llega abierta la siguiente');assert(await plans.last().locator('.about204 svg path').count()>0,'cada sesión lleva su dibujo');assert.match(await plans.last().locator('.about204>.srOnly203').innerText(),/\p{L}{3}/u,'las técnicas también se dicen');assert(alto<total*.62,'Ciclos ocupa '+alto.toFixed(1)+' pantallas para '+total+' sesiones')
  await plans.last().locator('summary').click();await seen(plans.last().getByRole('button',{name:'Editar'}),'editar la sesión');await look('ciclos')
  await button('Rutinas').click();const routine=p.locator('.routine204').first(),play=routine.getByRole('button',{name:/^Estudiar .+/});await play.evaluate(e=>e.scrollIntoView({block:'center'}));await seen(play,'estudiar una rutina');assert.equal(await routine.getByRole('button',{name:'Planificar'}).isVisible(),false);await routine.locator('summary').click();await seen(routine.getByRole('button',{name:'Planificar'}),'planificar una rutina');await look('rutinas')
  // Página de una sesión: los ejercicios se leen seguidos; ordenar está en los tres puntos y se puede deshacer.
  await button('Ciclos').click();await p.locator('.planRow204[open]').getByRole('button',{name:'Editar'}).click();const tracks=p.locator('.tanda204 .track');await tracks.first().waitFor();const names=await tracks.locator('.identity82>b').allInnerTexts();assert.equal(await button('Deshacer').count(),0)
  const dots=tracks.first().locator('summary');await dots.scrollIntoViewIfNeeded();assert.match(await dots.innerText(),/^Orden y acciones de /);assert(await dots.evaluate(e=>e.offsetWidth>=44&&e.offsetHeight>=44));await dots.click();await tracks.first().getByRole('button',{name:'Bajar ejercicio'}).click();assert.notDeepEqual(await tracks.locator('.identity82>b').allInnerTexts(),names);await look('sesión');await button('Deshacer').click();assert.deepEqual(await tracks.locator('.identity82>b').allInnerTexts(),names)
  await seen(button('Cambiar duración'),'cambiar la duración')
  // Lo guardado se dice en el mismo botón, sin una ventana del sistema.
  const popups=[],popup=x=>{popups.push(x.message());x.accept()};p.on('dialog',popup);await button('Guardar rutina').click();await seen(button('Rutina guardada'),'rutina guardada');assert.deepEqual(popups,[]);p.off('dialog',popup)
  // Mientras una pantalla entra, la página no se ensancha en ningún fotograma.
  await p.evaluate(()=>{let end=performance.now()+4000;window.peak203=0;const f=()=>{window.peak203=Math.max(window.peak203,document.documentElement.scrollWidth-innerWidth);if(performance.now()<end)requestAnimationFrame(f)};f()})
  for(const x of ['Inicio','Plan','Métodos','Diario','Evolución']){await nav(x);await settle()}
  assert.equal(await p.evaluate(()=>window.peak203),0,'la transición ensancha la página')
  await nav('Diario');const record=p.locator('.diary202>details').first();await record.locator(':scope>summary').click();assert(await record.locator('[id^="record-"]').count()>1);await look('diario');assert.equal(await p.getByText(/Trompeta\.html|Diario anterior/).count(),0)
  await record.locator('[id^="record-"]>summary').first().click();assert.equal(await p.getByText(/Cómo estudiarlo/).count(),0,'el Diario no explica cómo estudiar')
  await nav('Ajustes');const old=p.locator('summary',{hasText:'Diario anterior a Aire'});await old.waitFor();assert(await old.evaluate(e=>e.getBoundingClientRect().top>document.querySelector('.capacity63').getBoundingClientRect().bottom),'el diario anterior va al final');assert.equal(await old.evaluate(e=>e.parentElement.open),false)
  // Cómo se estudia un material: en su ficha de Métodos y en ningún otro sitio.
  await nav('Métodos');await cards.nth(1).locator('.libOpenB5').click();await p.locator('.libItemB5 button, button.libItemB5').first().click();await p.getByText('Cómo estudiarlo y materiales relacionados').waitFor()
  // Lista: una fila por ejercicio con su acción.
  await nav('Inicio');await p.getByRole('button',{name:/Empezar ahora/}).first().click();await button('Lista').click();await p.locator('.item202').first().waitFor();assert.equal(await p.locator('.item202').count(),planned.length);await look('lista')
  // Guiado: qué hacer ahora a la vista, los ajustes plegados y ninguna ficha de estudio.
  await button('Guiado').click();await p.locator('.guide203').waitFor();assert.equal(await p.locator('.more203 details[open]').count(),0);assert.equal(await p.getByText(/Cómo estudiarlo|Guía de estudio/).count(),0);await look('guiado')
  const next=()=>p.locator('.studyDock81 .dark').innerText();assert.match(await next(),/Pausar|Seguir/)
  // El primero es sin instrumento: se pasa al siguiente, que sí se valora. Las notas largas en Foco las mira browser-aire-043.
  await button('Foco').click();await p.getByRole('button',{name:/^Siguiente ejercicio/}).first().click()
  // Resultado y cierre: se decide desde la primera pantalla.
  await button('Terminar ejercicio').click();const sheet=p.locator('dialog[open]');await sheet.waitFor();for(const x of ['Completar ejercicio','Completar e iniciar el siguiente'])if(await sheet.getByRole('button',{name:x}).count())await seen(sheet.getByRole('button',{name:x}),x)
  await seen(sheet.getByRole('button',{name:/^3 de 5/}),'valoración');await look('resultado')
  // Valorar cambia el rótulo, no el sitio de los botones.
  const marks=sheet.locator('.ratings button'),spot=()=>marks.first().evaluate(e=>Math.round(e.getBoundingClientRect().top)),rest=await spot();for(let i=0;i<5;i++){await marks.nth(i).click();assert(Math.abs(await spot()-rest)<=1,'valorar con '+(i+1)+' mueve los botones')}
  await sheet.getByRole('button',{name:'Completar ejercicio'}).click()
  await button('Finalizar sesión').click();await sheet.waitFor();for(const x of ['Guardar y reanudar más tarde','Finalizar como incompleta'])await seen(sheet.getByRole('button',{name:x}),x)
  await sheet.getByText('Detalle de la sesión').click();await sheet.getByText('Total registrado').waitFor();await look('cierre')
  // Al abrir la segunda sección, la tocada no se corre: la primera se cierra solo si hay desplazamiento con que compensarlo.
  const first=sheet.locator('details').filter({hasText:'Total registrado'}).first(),second=sheet.locator('summary').filter({hasText:/^Sin completar/}).first()
  for(const down of [false,true]){
   for(const [x,open] of [[second.locator('..'),false],[first,true]]){await x.evaluate((e,open)=>{e.open=open},open);await p.waitForTimeout(200)}
   await sheet.evaluate((e,down)=>{e.scrollTop=down?e.scrollHeight:0},down)
   const room=await sheet.evaluate(e=>e.scrollTop),top=()=>second.evaluate(e=>e.getBoundingClientRect().top),was=await top();await second.evaluate(e=>e.click());await p.waitForTimeout(200);const moved=Math.round(await top()-was)
   assert(Math.abs(moved)<2,'abrir «Sin completar» la corre '+moved+' px con '+room+' de desplazamiento');assert(await second.evaluate(e=>e.parentElement.open),'«Sin completar» no se abre');if(!room)assert(await first.evaluate(e=>e.open),'sin desplazamiento, la primera sigue abierta')
  }
  assert.deepEqual(errors,[])
  await context.close()
  // Con «reducir movimiento», nada se mueve al cambiar de sección.
  const calm=await browser.newContext({...options,reducedMotion:'reduce'}),q=await calm.newPage();await q.goto(page);await q.locator('nav').getByRole('button',{name:'Plan'}).first().click();assert.equal(await q.evaluate(()=>document.getAnimations().length),0,'hay movimiento')
  // Al sustituir un ejercicio, «Sonido» pone encima el recorrido de notas y «Flujo» lo quita: la tira sigue bajo el dedo.
  q.setDefaultTimeout(8000);await q.getByRole('button',{name:'Ver sesión'}).first().click();await q.locator('.tanda204 .track .identity82').last().click();const edit=q.locator('dialog[open]'),rail=edit.locator('.rail205');await edit.getByText('Sustituir ejercicio').click();await rail.evaluate(e=>e.scrollIntoView({block:'center'}));const high=()=>rail.evaluate(e=>e.getBoundingClientRect().top)
  for(const x of ['Sonido','Flujo']){const was=await high();await rail.getByRole('button',{name:x}).click();await q.waitForTimeout(150);const moved=await high()-was;assert(Math.abs(moved)<1.5,'elegir «'+x+'» mueve la tira '+moved.toFixed(1)+' px')}
  // Al planificar la semana, el primer cambio quita del pie lo que solo vale con la semana guardada: la bandera tocada no baja.
  await q.goto(page);await q.locator('nav').getByRole('button',{name:'Plan'}).first().click();await q.getByRole('button',{name:/^Planificar/}).first().click();const week=q.locator('dialog[open]'),flag=week.getByRole('button',{name:/^Priorizar /}).last();await week.locator('.tools744').waitFor({state:'attached'});await week.evaluate(e=>{e.scrollTop=e.scrollHeight})
  const line=()=>flag.evaluate(e=>e.getBoundingClientRect().top),level=await line();await flag.evaluate(e=>e.click());await q.waitForTimeout(150);assert.equal(await week.locator('.tools744').count(),0);assert(Math.abs(await line()-level)<1.5,'marcar una prioridad la baja '+Math.round(await line()-level)+' px')
  await calm.close()
  console.log('OK '+name+' · inicio, plan, métodos, evolución, diario, guiado, resultado y cierre a la vista')
 }catch(e){process.exitCode=1;console.log('FALLO '+name+' · '+e.message.split('\n').slice(0,6).join(' '),errors);if(shots)await p.screenshot({path:path.join(shots,'claridad-'+name.replace(/\W+/g,'-')+'-fallo.png')}).catch(()=>{})}
 await context.close()
}
;(async()=>{if(shots)fs.mkdirSync(shots,{recursive:true});const browser=await engines[engine].launch();if(engine==='webkit')for(const x of ['iPhone SE','iPhone 15','iPad (gen 7)'])await journey(browser,x);else await Promise.all(['iPhone SE','iPhone 15','iPad (gen 7)'].map(x=>journey(browser,x)));await browser.close()})()
