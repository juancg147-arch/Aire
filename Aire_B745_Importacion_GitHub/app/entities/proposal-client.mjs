// Explicitly injected; no background requests or production activation.
export function createProposalTransport(uid,{fetcher=fetch,endpoint='/api/v2/proposals'}={}){
 async function request(query='',body=null){
  const r=await fetcher(endpoint+query,{method:body?'POST':'GET',credentials:'same-origin',cache:'no-store',...(body?{headers:{'content-type':'application/json','x-aire-proposal':'2'},body:JSON.stringify(body)}:{})})
  if(r.redirected)throw Object.assign(Error('La sesión requiere verificación'),{status:401})
  if(!r.ok){let message;try{message=(await r.json()).message}catch{}throw Object.assign(Error(message||'No se pudo consultar la propuesta'),{status:r.status})}
  const data=await r.json()
  if(data.uid!==uid)throw Object.assign(Error('La cuenta cambió. No se puede continuar.'),{code:'LOCKED'})
  return data
 }
 return {list:before=>request(before?'?before='+encodeURIComponent(before):''),review:id=>request('?id='+encodeURIComponent(id)),decide:body=>request('',body)}
}
