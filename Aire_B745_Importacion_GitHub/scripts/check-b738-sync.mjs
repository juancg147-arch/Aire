import {seriesSetup,seriesDraft,previewSeries,saveSeries} from '../app/week-series.mjs'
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
import {today} from '../app/model.js'
import {addDays,weekDays} from '../app/agenda.mjs'
import {weekSettings,proposeWeek,applyWeek,undoWeek} from '../app/week.mjs'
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
 const w=weekSettings(d,addDays(weekDays(today())[0],14))
 w.tempi=w.targets.map((_,c)=>c===6?60:null)
 const preview=proposeWeek(d,w)
 const receipt=applyWeek(d,preview,preview.slots.filter(s=>s.plan).map(s=>s.date),{approved:true})
 assert(receipt.added.length>1)
 await repo.commit(d)
 const result=await repo.sync(); if(result.pending) console.log(JSON.stringify(result).slice(0,800));assert.equal(result.pending,0)
 const second=await open('second')
 assert.deepEqual(second.d.weeklyPlans,d.weeklyPlans)
 for(const x of receipt.added)assert.deepEqual(second.d.agenda.find(o=>o.id===x.o.id),x.o)
 console.log('OK Ajustes y sesiones recuperados en una segunda réplica sintética')
 const setup=seriesSetup(d,w.start),draft=seriesDraft(d,setup,6,undefined,'bpm')
 draft.weeks[0].phase=2;draft.weeks[1].phase=0;draft.weeks[2].phase=0
 const view=previewSeries(d,setup,draft)
 saveSeries(d,view,{approved:true})
 await repo.commit(d)
 assert.equal((await repo.sync()).pending,0)
 const third=await open('third')
 assert.deepEqual(third.d.weeklyPlans,d.weeklyPlans)
 assert.deepEqual(third.d.agenda,second.d.agenda)
 assert.equal(third.d.weeklyPlans.at(-1).tempi[6],58)
 console.log('OK Tres semanas a 58 BPM en la réplica local D1 sin duplicar sesiones.')
}finally{await mf.dispose()}
