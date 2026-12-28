// Ensayo de la ampliación del diario. Solo existe en el entorno de pruebas y usa una persona ficticia
// distinta: la prueba habitual no cambia.
import React,{useEffect,useState} from 'react'
import {createRoot} from 'react-dom/client'
import App from '../../app/page'
import {openReplicaStorage} from '../../app/entities/offline-idb.mjs'
import {createOfflineReplica,createReplicaTransport} from '../../app/entities/offline.mjs'
import {createDiaryRepository} from '../../app/entities/diary-view.mjs'
import {bootReplica} from '../../app/entities/replica-boot.mjs'
import {migrateFromDevice} from '../../app/entities/migration-steps.mjs'
import {previewFixture} from '../preview-fixture.mjs'
import {enlarge} from './ampliar.mjs'
import {today} from '../../app/model.js'
const NAME='aire-ensayo-piezas',mine={'x-aire-ensayo':'1'}
const fetcher=(path,opts)=>fetch(path,{...opts,headers:{...opts?.headers,...mine}})
const post=async(path,data,headers={})=>{const r=await fetcher(path,{method:'POST',headers:{'x-aire':'1','Content-Type':'application/json',...headers},body:JSON.stringify(data)});if(!r.ok)throw Object.assign(Error((await r.json().catch(()=>null))?.message||'No se pudo completar ('+r.status+').'),{status:r.status});return r.json()}
const step=(paso,datos={})=>post('/prueba/ampliar',{paso,datos})
const size=(n)=>(n/1e6).toLocaleString('es',{maximumFractionDigits:2})+' MB'
const forget=()=>new Promise(done=>{const q=indexedDB.deleteDatabase(NAME);q.onsuccess=q.onerror=q.onblocked=done})
async function open(){
 const storage=await openReplicaStorage({name:NAME}),remote=createReplicaTransport({fetcher}),replica=createOfflineReplica(storage,remote)
 try{
  const x=await bootReplica(replica,remote,{allowDevice:true})
  return {replica,grant:x.grant,storage,repository:createDiaryRepository(replica,x.grant,{auto:true})}
 }catch(e){storage.close();throw e}
}
// Qué hay en la cuenta del ensayo: el diario ya ampliado, el anterior o nada.
async function look(){
 const head=await fetcher('/api/v2/diary?action=head',{cache:'no-store'})
 if(head.ok||head.status!==409)return {opened:await open()}
 const r=await fetcher('/api/log',{cache:'no-store'});if(!r.ok)throw Error('No se pudo leer el diario del ensayo.')
 const x=await r.json();return {old:x.log?{raw:JSON.stringify(x.log),rev:x.rev,uid:x.uid,count:x.log.sessions.length}:{uid:x.uid,rev:0}}
}
function Trial(){
 const [open_,O]=useState(null),[old,D]=useState(null),[busy,B]=useState('Abriendo…'),[error,E]=useState(''),[armed,A]=useState('')
 const show=x=>{O(x.opened??null);D(x.old??null)},fail=e=>E(e.message||'No se pudo completar.')
 const act=async(text,fn)=>{B(text);E('');try{await fn();show(await look())}catch(e){fail(e)}finally{B('');A('')}}
 useEffect(()=>{look().then(show,fail).finally(()=>B(''))},[])
 const example=()=>act('Preparando ejemplos…',()=>post('/api/log',{expectedUid:old.uid,rev:0,operationId:crypto.randomUUID(),log:enlarge(previewFixture(today()),1.4e6)}))
 const extend=()=>act('Comprobando el diario…',async()=>{await forget();await migrateFromDevice({raw:old.raw,rev:old.rev,send:step,onProgress:(n,all)=>B('Ampliando… '+Math.round(n/all*100)+' %')})})
 const back=()=>act('Volviendo al formato anterior…',async()=>{
  const {replica,grant,storage}=open_;const s=await replica.state(grant)
  if(s.pending)throw Error('Hay cambios sin sincronizar. Vuelve a intentarlo cuando estén en la cuenta.')
  await replica.refresh(grant);const x=await replica.snapshot(grant,{confirmed:true})
  await step('volver',{generation:x.head.generation,rev:x.head.rev,body:JSON.stringify(x.diary)});storage.close();O(null)
 })
 const clear=()=>act('Borrando el ensayo…',async()=>{open_?.storage.close();O(null);await step('borrar');await forget()})
 const plain=(text,fn)=><button type="button" disabled={!!busy} style={{minHeight:44,padding:'0 12px',background:'transparent',color:'inherit',border:'1px solid #ffffff80',borderRadius:12,font:'inherit'}} onClick={fn}>{text}</button>
 const twice=(id,text,fn)=>plain(armed===id?'Pulsa otra vez':text,()=>armed===id?fn():A(id))
 return <><div role="region" aria-label="Ensayo de ampliación" style={{display:'flex',flexWrap:'wrap',alignItems:'center',gap:'4px 10px',padding:'6px 14px',background:'#824924',color:'white',font:'.82rem/1.4 system-ui'}}>
  <span style={{flex:'1 1 80px'}} role="status">{busy||'Ensayo · datos ficticios'}</span>{plain('Salir',()=>window.open('/','_self'))}
  {open_&&twice('volver','Formato anterior',back)}{(open_||old?.raw)&&twice('borrar','Borrar',clear)}</div>
  {error&&<p role="alert" style={{padding:'0 14px'}}>{error}</p>}
  {open_?<App key={open_.grant.token} entityRepository={open_.repository}/>:old&&<main className="narrow"><h1>Ampliar el diario</h1>
   {old.raw?<><p>{old.count} sesiones ficticias · {size(new Blob([old.raw]).size)} de 1,5 MB</p><button className="wide dark" disabled={!!busy} onClick={extend}>Ampliar</button></>
    :<><p>Crea un diario ficticio casi lleno, aparte de la prueba habitual.</p><button className="wide dark" disabled={!!busy} onClick={example}>Crear diario de ejemplo</button></>}</main>}</>
}
createRoot(document.getElementById('root')).render(<Trial/>)
