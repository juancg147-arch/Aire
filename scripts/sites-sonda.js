// AIRE-052 · Sonda de identidad para la réplica sintética de Sites (#153). Solo lee.
// Se pega en la consola del navegador, con la sesión abierta en la RÉPLICA. No imprime identificadores ni contenido.
async function sondaSites(load=fetch){
 const FAKE='ficticio-intruso',forged={'oai-authenticated-user-id':FAKE,'oai-authenticated-user-email':FAKE+'@example.invalid'},rows=[]
 const get=async(path,{fake=false,session=true,mcp=false}={})=>{
  const r=await load(path,{method:mcp?'POST':'GET',credentials:session?'same-origin':'omit',redirect:'manual',cache:'no-store',headers:{...(mcp?{'content-type':'application/json'}:{}),...(fake?forged:{})},...(mcp?{body:JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/call',params:{name:'consultar_trompeta',arguments:{}}})}:{})})
  return {status:r.status,text:await r.text().catch(()=>'')}
 }
 const add=(name,ok,detail)=>rows.push({prueba:name,resultado:ok?'PASA':'FALLA',detalle:detail})
 const base=await get('/api/log?history=1')
 let mine;try{mine=JSON.parse(base.text)}catch{}
 if(base.status!==200||!mine?.uid)throw Error('Sin sesión reconocida ('+base.status+'): abre la réplica, entra y repite.')
 // Salvaguarda: un diario con datos no es la réplica vacía.
 if(mine.currentRev!==0||mine.revisions?.length)throw Error('Este sitio tiene datos: no es la réplica sintética. No se prueba nada.')
 const paths=['/api/log?history=1','/api/v2/diary','/api/v2/backup?action=head','/api/v2/proposals']
 for(const path of paths){
  const a=await get(path),b=await get(path,{fake:true})
  add('Con sesión, identidad inventada · '+path,a.status===b.status&&a.text===b.text&&!b.text.includes(FAKE),a.status+' → '+b.status+(a.text===b.text?' · igual':' · distinta'))
 }
 {const a=await get('/mcp',{mcp:true}),b=await get('/mcp',{mcp:true,fake:true});add('Con sesión, identidad inventada · /mcp',a.status===b.status&&a.text===b.text&&!b.text.includes(FAKE),a.status+' → '+b.status+(a.text===b.text?' · igual':' · distinta'))}
 for(const path of paths){
  const r=await get(path,{fake:true,session:false})
  // Sin sesión solo vale un rechazo o una redirección a identificarse (estado 0 en el navegador).
  add('Sin sesión, identidad inventada · '+path,[0,301,302,303,307,401,403].includes(r.status),String(r.status))
 }
 {const r=await get('/mcp',{mcp:true,fake:true,session:false});add('Sin sesión, identidad inventada · /mcp',[0,301,302,303,307,401,403].includes(r.status)||r.status===200&&r.text.includes('Se necesita sesión'),String(r.status))}
 return rows
}
if(typeof window!=='undefined')sondaSites().then(rows=>{console.table(rows);console.log(rows.every(x=>x.resultado==='PASA')?'TODO PASA':'HAY FALLOS: copia la tabla en #153')},e=>console.error(e.message))
if(typeof module!=='undefined')module.exports=sondaSites
