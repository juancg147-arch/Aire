// Test-only transactional store. It simulates IDB atomics and reopen using
// in-memory data. Real IndexedDB requires the optional Chromium command.
import {STORES} from '../app/entities/offline-idb.mjs'
const databases=new Map(),copy=structuredClone
export async function memoryStorage({name}){
 if(!databases.has(name))databases.set(name,{tail:Promise.resolve(),data:Object.fromEntries(STORES.map(s=>[s,new Map()]))})
 const db=databases.get(name)
 return {close(){},tx(stores,mode,fn){
  const run=async()=>{
   const state=mode==='readwrite'?copy(db.data):db.data
   const map=n=>{if(!stores.includes(n))throw Error('Store no incluido');return state[n]}
   const write=()=>{if(mode!=='readwrite')throw Error('Solo lectura')}
   const matches=(k,u,kind=null)=>Array.isArray(k)&&k[0]===u&&(kind===null||k[1]===kind)
   const api={
    get:async(n,k)=>copy(map(n).get(JSON.stringify(k))?.v),
    put:async(n,k,v)=>{write();map(n).set(JSON.stringify(k),{k:copy(k),v:copy(v)})},
    del:async(n,k)=>{write();map(n).delete(JSON.stringify(k))},
    clear:async(n,u)=>{write();for(const [id,x] of map(n))if(matches(x.k,u))map(n).delete(id)},
    scan:async(n,u,visit,kind=null)=>{
     const rows=[...map(n).values()].filter(x=>matches(x.k,u,kind))
     rows.sort((a,b)=>typeof a.k[1]==='number'&&typeof b.k[1]==='number'?a.k[1]-b.k[1]:JSON.stringify(a.k).localeCompare(JSON.stringify(b.k)))
     for(const x of rows)await visit(copy(x.v),copy(x.k))
    }
   }
   const result=await fn(api)
   if(mode==='readwrite')db.data=state
   return result
  }
  const task=db.tail.then(run)
  db.tail=task.catch(()=>{})
  return task
 }}
}
