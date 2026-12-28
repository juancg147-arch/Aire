import React,{useState,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import App from '../app/page'
import '../app/globals.css'
import {openReplicaStorage} from '../app/entities/offline-idb.mjs'
import {createOfflineReplica,createReplicaTransport} from '../app/entities/offline.mjs'
import {createDiaryRepository} from '../app/entities/diary-view.mjs'
import {createProposalTransport} from '../app/entities/proposal-client.mjs'
import {bootReplica} from '../app/entities/replica-boot.mjs'
import {createBackupTransport} from '../app/entities/backup-client.mjs'
const fetcher=async(path:any,opts?:any)=>fetch(path,{...opts,headers:{...opts?.headers,'oai-authenticated-user-id':'alpha'}})
async function open(allowDevice=false){
 const storage=await openReplicaStorage({name:'aire-b63b44-qa'})
 const remote=createReplicaTransport({endpoint:'/api/v2/diary',fetcher})
 const replica=createOfflineReplica(storage,remote)
 try{
  const result=await bootReplica(replica,remote,{allowDevice})
  if(result.needsConsent){storage.close();return result}
  const proposalTransport=createProposalTransport(result.grant.uid,{fetcher})
  const backupTransport=createBackupTransport(result.grant.uid,{fetcher})
  const repository=createDiaryRepository(replica,result.grant,{proposalTransport,backupTransport,backupRemote:remote} as any)
  return {...result,repository}
 }catch(e){storage.close();throw e}
}
function QA(){
 const [x,X]=useState<any>(null),[err,E]=useState(''),[busy,B]=useState(false),[shell,S]=useState(false)
 async function activate(allow=false){B(true);E('');try{X(await open(allow))}catch(e:any){E(e.message)}finally{B(false)}}
 useEffect(()=>{
  activate()
  if('serviceWorker' in navigator)navigator.serviceWorker.register('/qa/sw.js',{scope:'/qa/'}).then(()=>navigator.serviceWorker.ready).then(()=>S(true)).catch(()=>S(false))
 },[])
 return <><aside style={{padding:8,textAlign:'center',background:'#dcece4',fontSize:12}}>Aire · prueba con datos ficticios · {shell?'Inicio sin red preparado':'Preparando inicio sin red'}{x?.offline?' · Sin conexión':''}</aside>
 {x?.repository?<App entityRepository={x.repository}/>:<main className="narrow loading"><h1>Aire · réplica de pruebas</h1>{err&&<p role="alert">{err}</p>}{busy?<p>Preparando copia…</p>:<><p>Solo datos ficticios en este entorno. La autorización guarda una copia en este navegador.</p><button className="wide dark" onClick={()=>activate(true)}>Activar copia de prueba</button><button onClick={()=>activate()}>Volver a comprobar</button></>}</main>}</>
}
createRoot(document.getElementById('root')!).render(<QA/>)
