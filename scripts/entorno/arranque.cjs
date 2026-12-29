// Arranque del servidor de pruebas y registro de un fallo, comunes a los recorridos.
// Separa lo que se sabe: respondió con un error, se cerró, el puerto estaba ocupado o no contestó a tiempo.
exports.serverReady=async(server,url,{log=()=>'',ok=r=>r.ok,ms=60000}={})=>{
 const end=Date.now()+ms;let last='sin respuesta'
 for(;;){
  if(server.exitCode!==null||server.signalCode){
   if(/EADDRINUSE|address already in use/i.test(log()))throw Error('Puerto ocupado: el servidor de pruebas no pudo empezar')
   throw Error('El servidor se cerró al arrancar, con código '+(server.exitCode??server.signalCode))
  }
  let r;try{r=await fetch(url)}catch(e){last=e.cause?.code||e.message}
  if(r&&ok(r))return r
  if(r)last='HTTP '+r.status
  if(Date.now()>end)throw Error(r?'El servidor respondió '+last+' al arrancar':'El servidor no contestó en '+ms/1000+' s · '+last)
  await new Promise(done=>setTimeout(done,200))
 }
}
// Con el tipo de error y el lugar: sin ellos, un aserto que hable de la red parecería un fallo de red.
exports.failure=(name,e)=>'FALLO '+name+' · '+String(e?.stack||e?.message||e).slice(0,1800)
