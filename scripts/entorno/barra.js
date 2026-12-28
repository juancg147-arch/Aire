// Franja del entorno de pruebas. Se añade después de que Aire haya cargado.
addEventListener('load',()=>setTimeout(async()=>{
 const bar=document.createElement('div'),text=document.createElement('span'),demo=document.createElement('a'),trial=document.createElement('a'),button=document.createElement('button')
 bar.setAttribute('role','region');bar.setAttribute('aria-label','Entorno de pruebas')
 bar.style.cssText='display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:4px 12px;padding:6px 14px;background:#824924;color:white;font:.82rem/1.4 system-ui'
 text.style.cssText='flex:1 1 150px';text.textContent='Prueba · datos ficticios'
 demo.href='/demo/index.html';demo.textContent='Demo';demo.style.cssText='color:white;padding:10px 0'
 trial.href='/ensayo';trial.textContent='Ensayo';trial.style.cssText=demo.style.cssText
 button.type='button';button.textContent='Reiniciar';button.style.cssText='min-height:44px;padding:0 14px;background:transparent;color:white;border:1px solid #ffffff80;border-radius:12px;font:inherit'
 let armed=0
 button.onclick=()=>{
  if(Date.now()-armed<4000){location.href='/prueba/limpiar.html';return}
  armed=Date.now();button.textContent='Pulsa otra vez para borrar';setTimeout(()=>button.textContent='Reiniciar',4000)
 }
 bar.append(text,demo,trial,button);document.body.prepend(bar)
 try{const v=await (await fetch('/prueba/version')).json();if(v.text)text.textContent='Prueba · datos ficticios · '+v.text}catch{}
},300))
