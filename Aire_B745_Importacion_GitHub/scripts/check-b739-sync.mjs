import {catalogueEntries,setCatalogPref,savePersonalExercise} from '../app/catalogue.mjs'
import {relatives,compareDemand} from '../app/demand.mjs'
import assert from 'node:assert/strict'
import {Miniflare} from 'miniflare'
import {build} from 'esbuild'
import {readFileSync,readdirSync} from 'node:fs'
import {createOfflineReplica,createReplicaTransport} from '../app/entities/offline.mjs'
import {createDiaryRepository} from '../app/entities/diary-view.mjs'
import {bootReplica} from '../app/entities/replica-boot.mjs'
import {memoryStorage} from './b63b3-memory.mjs'
const migrations=readdirSync('drizzle').filter(n=>n.endsWith('.sql')).sort().flatMap(n=>readFileSync('drizzle/'+n,'utf8').split('--> statement-breakpoint').map(x=>x.trim()).filter(Boolean))
const {outputFiles}=await build({entryPoints:['scripts/b63b43-worker.mjs'],bundle:true,format:'esm',target:'es2022',write:false,platform:'browser',external:['cloudflare:workers'],define:{'import.meta.env.DEV':'false',SQL_MIGRATIONS:JSON.stringify(migrations)}})
const mf=new Miniflare({modules:true,script:outputFiles[0].text,d1Databases:['DB'],host:'127.0.0.1',port:0,cf:false,compatibilityDate:'2026-04-01'})
try{
 const url=await mf.ready
 const fetcher=async(path,opts={})=>{const response=await mf.dispatchFetch(new URL(path,url),{...opts,headers:{...opts.headers,'oai-authenticated-user-id':'alpha'}});if(!response.ok) console.log(response.status,(await response.clone().text()).slice(0,320));return response}
 const seed=await fetcher('/seed');assert(seed.ok,await seed.text())
 const remote=createReplicaTransport({endpoint:'/api/v2/diary',fetcher})
 async function open(name){
  const replica=createOfflineReplica(await memoryStorage({name}),remote)
  const boot=await bootReplica(replica,remote,{allowDevice:true})
  const repo=createDiaryRepository(replica,boot.grant)
  return {repo,d:(await repo.open()).diary}
 }
 const {repo,d}=await open('first')
 const base=catalogueEntries(d).find(e=>e.b.c===6&&e.b.bpm)
 const variant=savePersonalExercise(d,{...base.b,variant:'Serie corta',attempt:'2'},base.b)
 setCatalogPref(d,'exercise',base.id,{technicalDemand:2,physicalDemand:2})
 setCatalogPref(d,'exercise',variant.exerciseId,{technicalDemand:2,physicalDemand:1})
 await repo.commit(d)
 assert.equal((await repo.sync()).pending,0)
 const second=await open('second')
 const entries=catalogueEntries(second.d),a=entries.find(x=>x.id===base.id)
 const b=relatives(entries,a).find(x=>x.id===variant.exerciseId)
 assert.deepEqual(compareDemand(a,b).map(x=>x.change),[0,-1])
 assert.deepEqual(second.d.sessions,d.sessions)
 console.log('OK Variante y valoraciones recuperadas en una segunda réplica local D1.')
 setCatalogPref(second.d,'exercise',b.id,{technicalDemand:0,physicalDemand:3})
 await second.repo.commit(second.d)
 assert.equal((await second.repo.sync()).pending,0)
 const third=await open('third'),final=catalogueEntries(third.d)
 assert.deepEqual(compareDemand(final.find(x=>x.id===a.id),final.find(x=>x.id===b.id)).map(x=>x.change),[null,1])
 console.log('OK La corrección y el borrado parcial viajan sin cambiar el ejercicio original.')
}finally{await mf.dispose()}
