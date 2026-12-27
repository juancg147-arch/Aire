// Candidate bootstrap; no production activation or account selection from a URL.
// Offline access requires explicit, previously verified local consent and a
// complete confirmed replica. A server rejection is never an offline fallback.
const fail=(code,message)=>{throw Object.assign(Error(message),{code})}
const isNetwork=e=>e?.name==='TypeError'||e?.code==='NETWORK'
export async function bootReplica(replica,remote,{allowDevice=false}={}){
 const previous=await replica.reopen()
 let head
 try{head=await remote.head()}
 catch(e){
  if(e?.status===401||e?.status===403||e?.status===409||e?.code==='LOCKED'){await replica.revoke();throw e}
  if(!isNetwork(e)||!previous)throw e
  const local=await replica.state(previous)
  if(!local.head)fail('EMPTY','No hay una copia completa. Conéctate antes de abrir Aire.')
  return {grant:previous,offline:true,revision:local.head.rev,pending:local.pending}
 }
 if(!head||typeof head.uid!=='string'||!head.uid||typeof head.generation!=='string'||!head.generation||!Number.isSafeInteger(head.rev)||head.rev<1){
  await replica.revoke();fail('INVALID','No se pudo verificar la cuenta')
 }
 if(previous&&previous.uid!==head.uid){
  await replica.revoke(previous)
  fail('ACCOUNT_CHANGED','La cuenta cambió. Confirma el nuevo dispositivo; no se abrirá la copia anterior.')
 }
 if(!previous&&!allowDevice)return {needsConsent:true}
 const grant=previous||await replica.grant(head.uid,true)
 const local=await replica.state(grant)
 if(!local.head){
  // Partial download remains staged. No empty diary or implicit overwrite.
  await replica.refresh(grant)
  const state=await replica.state(grant)
  if(!state.head)fail('EMPTY','La copia todavía no está completa')
  return {grant,offline:false,revision:state.head.rev,pending:state.pending}
 }
 // Preserve outbox, generation conflicts and durable local work; refresh only
 // through the repository's explicit refresh/sync commands after opening.
 if(!local.pending&&(local.head.rev!==head.rev||local.head.generation!==head.generation||local.stage)){
  try{
   await replica.refresh(grant)
   // A previous staged download may target an earlier confirmed revision.
   const s=await replica.state(grant)
   if(!s.pending&&s.head.rev<head.rev)await replica.refresh(grant)
   const current=await replica.state(grant)
   return {grant,offline:false,revision:current.head.rev,pending:current.pending,remoteRevision:head.rev}
  }catch(e){
   if(!isNetwork(e))throw e
   const current=await replica.state(grant)
   return {grant,offline:true,revision:current.head.rev,pending:current.pending}
  }
 }
 return {grant,offline:false,revision:local.head.rev,pending:local.pending,remoteRevision:head.rev,remoteGeneration:head.generation}
}
