import {currentDiary,encodeJournal,readJournal,newOperationId,revisionOK,equalLog} from './persistence.mjs'
// A single readwrite transaction guards device authorization, confirmed head
// and per-tab branches. Only a matching token may retire a recovered branch.
const database='aire-device-b62'
export function openDevice(factory=globalThis.indexedDB){
 return new Promise((resolve,reject)=>{
  if(!factory)return reject(Error('Almacenamiento del dispositivo no disponible'))
  const r=factory.open(database,1)
  let ended=false
  const timeout=setTimeout(()=>{ended=true;reject(Error('La memoria local no responde'))},4000)
  r.onupgradeneeded=()=>r.result.createObjectStore('replicas')
  r.onerror=()=>{clearTimeout(timeout);reject(r.error)}
  r.onsuccess=()=>{
   clearTimeout(timeout)
   const db=r.result
   if(ended){db.close();return}
   db.onversionchange=()=>db.close()
   resolve((fn)=>new Promise((yes,no)=>{
    const tx=db.transaction('replicas','readwrite'),os=tx.objectStore('replicas'),read=os.get('state')
    let value,problem
    const limit=setTimeout(()=>{try{tx.abort()}catch{}},5000)
    tx.onabort=()=>{clearTimeout(limit);no(problem||tx.error||Error('No se guardó la copia'))}
    tx.oncomplete=()=>{clearTimeout(limit);yes(value)}
    read.onsuccess=()=>{
     try{
      const data=read.result??{version:1,grant:null,accounts:[]}
      if(data.version!==1||!Array.isArray(data.accounts))throw Error('Memoria incompatible')
      const result=fn(data)
      value=result.value
      if(result.write)os.put(data,'state')
     }catch(e){problem=e;tx.abort()}
    }
   }))
  }
 })
}
const view=value=>({value,write:false}),write=value=>({value,write:true})
const account=(data,uid)=>data.accounts.find(a=>a.uid===uid)
function checkHead(x){if(!x||!revisionOK(x.rev)||!currentDiary(x.log))throw Error('No hay copia verificada en este dispositivo.')}
function updateHead(a,head){
 checkHead(head)
 if(a.head&&a.head.rev>head.rev)return false
 if(a.head&&a.head.rev===head.rev&&!equalLog(a.head.log,head.log))return false
 a.head=structuredClone(head);return true
}
export function deviceStore(transaction){
 return {
  // A verified change of account invalidates offline access, keeping unsent work.
  observe(uid){return transaction(data=>{
   if(data.grant&&data.grant.uid!==uid){data.grant=null;return write(null)}
   return view(data.grant)
  })},
  allow(uid,head){return transaction(data=>{
   if(!uid)throw Error('Cuenta sin verificar')
   let a=account(data,uid)
   if(!a){a={uid,branches:[]};data.accounts.push(a)}
   if(!updateHead(a,head))throw Error('Recarga la versión más reciente antes de activar el acceso.')
   const grant=data.grant?.uid===uid?data.grant:{uid,id:newOperationId()}
   data.grant=grant;return write(grant)
  })},
  revoke(grant){return transaction(data=>{
   if(!grant||data.grant?.id!==grant.id||data.grant.uid!==grant.uid)return view(false)
   data.grant=null;return write(true)
  })},
  snapshot(uid=null){return transaction(data=>{
   const user=uid||data.grant?.uid
   if(!user)return view(null)
   const a=account(data,user)
   if(!a)return view(null)
   checkHead(a.head)
   const grant=data.grant?.uid===user?data.grant:null
   const branches=a.branches.map(z=>{
    const row=readJournal(z.raw,user)
    return {...z,...row,replica:true,ok:!!(row.ok&&row.dirty&&currentDiary(z.base))}
   })
   return view({uid:user,grant,head:a.head,branches,archived:a.archived||[]})
  })},
  archive(uid,key,token,grant=null){return transaction(data=>{
   if(grant&&(data.grant?.id!==grant.id||data.grant.uid!==uid))throw Error('Acceso sin conexión desactivado')
   const a=account(data,uid),row=a?.branches.find(z=>z.key===key&&z.token===token)
   if(!row)throw Error('La copia cambió')
   a.archived||=[];a.archived.push(row);a.branches=a.branches.filter(z=>z!==row)
   return write(true)
  })},
  commit(grant,record){return transaction(data=>{
   if(!grant||data.grant?.id!==grant.id||data.grant.uid!==grant.uid||record.uid!==grant.uid)throw Error('Acceso sin conexión desactivado')
   const a=account(data,grant.uid)
   if(!a)throw Error('Dispositivo sin configurar')
   const {branch,head,retire}=record
   if(head)updateHead(a,head)
   if(branch){
    const checked=readJournal(branch.raw,grant.uid)
    if((!checked.ok||!checked.dirty)&&!checked.oversize||!currentDiary(branch.base))throw Error('Borrador no válido')
    a.branches=a.branches.filter(z=>z.key!==branch.key)
    a.branches.push(branch)
   }
   for(const {key,token} of retire||[])a.branches=a.branches.filter(z=>z.key!==key||z.token!==token)
   return write(true)
  })}
 }
}
export function deviceRecord(save,log,dirty){
 const record={uid:save.uid,retire:[]}
 if(dirty){
  const token=newOperationId()
  record.branch={key:save.storage,token,raw:encodeJournal(save,log,true),base:structuredClone(save.base),baseVerified:save.baseVerified===true&&!save.restoreIntent,updated:Date.now()}
  save.deviceToken=token
  if(save.baseVerified===true)record.head={rev:save.rev,log:structuredClone(save.base),baseVerified:true}
 }else{
  record.head={rev:save.rev,log:structuredClone(log),baseVerified:save.baseVerified===true}
  if(save.deviceToken)record.retire.push({key:save.storage,token:save.deviceToken})
 }
 if(save.sourceBranch)record.retire.push({key:save.sourceBranch.key,token:save.sourceBranch.token})
 return record
}
// La compilación fija el identificador; sin compilar se usa la copia de referencia de public/.
const shell=typeof __AIRE_SHELL__==='string'?__AIRE_SHELL__:'b745'
export async function prepareShell(){
 if(!globalThis.navigator?.serviceWorker||!globalThis.caches)throw Error('Este navegador no admite el inicio sin conexión.')
 // Pide al sistema que no borre la copia si falta espacio.
 navigator.storage?.persist?.().catch(()=>{})
 const registration=await navigator.serviceWorker.register('/aire-sw.js?v='+shell,{scope:'/',updateViaCache:'none'})
 // register() can resolve with an older active worker before its update check.
 // Force a check if no candidate is installing; never accept an older cache.
 const cached=async()=>{const r=await (await caches.open('aire-'+shell+'-shell-1')).match('/offline.html');return !!r&&(await r.text()).includes('data-aire-shell="'+shell+'"')}
 if(!registration.installing&&!registration.waiting&&registration.active&&!await cached())await registration.update()
 const worker=registration.installing||registration.waiting||registration.active
 if(!worker)throw Error('No se pudo preparar el inicio sin conexión.')
 if(worker.state!=='activated')await new Promise((ok,fail)=>{
  const t=setTimeout(()=>fail(Error('No se pudo confirmar la instalación.')),16000)
  function check(){
   if(worker.state==='activated'||worker.state==='redundant'){
    clearTimeout(t);worker.removeEventListener('statechange',check)
    if(worker.state==='activated')ok();else fail(Error('No se pudo instalar la copia de Aire.'))
   }
  }
  worker.addEventListener('statechange',check);check()
 })
 if(!await cached())throw Error('Falta la copia de inicio actual. Vuelve a intentarlo con conexión.')
}
