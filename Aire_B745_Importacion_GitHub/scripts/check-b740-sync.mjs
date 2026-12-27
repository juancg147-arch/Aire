import {catalogueEntries,setCatalogPref,savePersonalExercise} from '../app/catalogue.mjs'
import {previewReplacement,acceptReplacement} from '../app/week-replacement.mjs'
import {weekSettings,storeWeek,proposeWeek,applyWeek} from '../app/week.mjs'
import {weekDays,addDays} from '../app/agenda.mjs'
import {today} from '../app/model.js'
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
 const w=weekSettings(d,addDays(weekDays(today())[0],14))
 w.exercises[6]=base.id;w.targets[6]=10
 const offer=previewReplacement(d,w,6,variant.exerciseId,'physical')
 const next=acceptReplacement(d,w,offer,{approved:true,keepGoal:true})
 storeWeek(d,next)
 await repo.commit(d)
 assert.equal((await repo.sync()).pending,0)
 const second=await open('second')
 const saved=second.d.weeklyPlans.find(x=>x.start===w.start)
 assert.equal(saved.exercises[6],variant.exerciseId)
 assert.deepEqual(second.d.agenda,d.agenda)
 assert.deepEqual(second.d.sessions,d.sessions)
 console.log('OK La segunda réplica local D1 recupera la sustitución sin crear sesiones.')
 const plan=proposeWeek(second.d,saved)
 const result=applyWeek(second.d,plan,plan.slots.filter(s=>s.plan).map(s=>s.date),{approved:true})
 await second.repo.commit(second.d)
 assert.equal((await second.repo.sync()).pending,0)
 const third=await open('third')
 assert.deepEqual(third.d.agenda,second.d.agenda)
 const rows=third.d.standalone.filter(x=>result.added.some(y=>y.p.id===x.id)).flatMap(p=>p.items).filter(b=>b.c===6)
 assert(rows.length&&rows.every(b=>b.exerciseId===variant.exerciseId))
 assert.deepEqual(third.d.sessions,d.sessions)
 console.log('OK Solo las sesiones confirmadas se sincronizan con el ejercicio nuevo, sin duplicados ni cambios históricos.')
}finally{await mf.dispose()}
