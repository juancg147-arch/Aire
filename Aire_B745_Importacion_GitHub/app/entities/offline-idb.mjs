// A separate database: never overwrites the previous v1 replica.
// All callers use short transactions; no network or crypto awaits within them.
export const STORES=['meta','rows','stage','queue','archive','work','lookup']
const req=r=>new Promise((resolve,reject)=>{r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})
export async function openReplicaStorage({name='aire-entity-replica-v1',indexedDB=globalThis.indexedDB,keyRange=globalThis.IDBKeyRange}={}){
 if(!indexedDB||!keyRange)throw Error('Almacenamiento local no disponible')
 const r=indexedDB.open(name,2)
 r.onupgradeneeded=()=>{for(const n of STORES)if(!r.result.objectStoreNames.contains(n))r.result.createObjectStore(n)}
 const db=await req(r)
 db.onversionchange=()=>db.close()
 return {
  close:()=>db.close(),
  async tx(stores,mode,fn){
   let t
   try{t=db.transaction(stores,mode,mode==='readwrite'?{durability:'strict'}:undefined)}catch{t=db.transaction(stores,mode)}
   const done=new Promise((resolve,reject)=>{t.oncomplete=resolve;t.onabort=()=>reject(t.error||Error('Transacción local cancelada'));t.onerror=()=>{}})
   done.catch(()=>{})
   const api={
    get:(n,k)=>req(t.objectStore(n).get(k)),
    put:(n,k,v)=>req(t.objectStore(n).put(v,k)),
    del:(n,k)=>req(t.objectStore(n).delete(k)),
    async scan(n,uid,visit,kind=null){
     const prefix=kind===null?[uid]:[uid,kind]
     const range=keyRange.bound(prefix,[...prefix,[]],false,true)
     const cursor=t.objectStore(n).openCursor(range)
     // Schedule cursor.continue in the same transaction, after only IDB work.
     for(let c=await req(cursor);c;c=await req(cursor)){await visit(c.value,c.key);c.continue()}
    },
    clear:(n,uid)=>req(t.objectStore(n).delete(keyRange.bound([uid],[uid,[]],false,true)))
   }
   try{const value=await fn(api);await done;return value}
   catch(e){try{t.abort()}catch{};await done.catch(()=>{});throw e}
  }
 }
}
// Read old device data as evidence only, without invoking the v1 writer or
// upgrading/creating its database. Caller must first verify account online.
export async function readLegacyAccount(uid,factory=globalThis.indexedDB){
 if(!factory)throw Error('Almacenamiento local no disponible')
 const r=factory.open('aire-device-b62')
 let absent=false
 r.onupgradeneeded=()=>{absent=true;r.transaction.abort()}
 let db
 try{db=await req(r)}catch(e){if(absent)return null;throw e}
 try{
  if(!db.objectStoreNames.contains('replicas'))throw Error('Copia anterior incompatible')
  const t=db.transaction('replicas','readonly')
  const raw=await req(t.objectStore('replicas').get('state'))
  if(!raw)return null
  if(raw.version!==1||!Array.isArray(raw.accounts))throw Error('Copia anterior incompatible')
  const a=raw.accounts.filter(x=>x.uid===uid)
  if(a.length>1)throw Error('Identidad anterior ambigua')
  return a.length?structuredClone(a[0]):null
 }finally{db.close()}
}
