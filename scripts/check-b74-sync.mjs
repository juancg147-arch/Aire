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
import {weekOptions,weekSettings,proposeWeek,applyWeek,undoWeek} from '../app/week.mjs'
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
 w.priorities[4]=true;w.priorities[6]=true
 w.exercises[6]=weekOptions(d)[6].find(x=>+x.b.bpm===60).id
 w.tempi=Array(10).fill(null);w.tempi[6]=64
 const long=weekOptions(d)[1].find(e=>e.b.kind==='long')
 w.exercises[1]=long.id
 w.settings=Array(10).fill(null)
 w.settings[1]={id:long.id,noteRoute:[{note:'Sol4',id:'n0',on:9,off:8,dynamic:'p – mf – p',profile:[{at:0,level:'p'},{at:60,level:'mf'},{at:100,level:'p'}]}]}
 w.settings[6]={id:w.exercises[6],play:6,rest:4,attempt:4,articulation:'Picado',dynamic:'mp'}
 const preview=proposeWeek(d,w)
 const receipt=applyWeek(d,preview,preview.slots.filter(s=>s.plan).map(s=>s.date),{approved:true})
 assert(receipt.added.length>1)
 await repo.commit(d)
 const result=await repo.sync(); if(result.pending) console.log(JSON.stringify(result).slice(0,800));assert.equal(result.pending,0)
 const second=await open('second')
 assert.deepEqual(second.d.weeklyPlans,d.weeklyPlans)
 for(const x of receipt.added)assert.deepEqual(second.d.agenda.find(o=>o.id===x.o.id),x.o)
 assert.equal(second.d.weeklyPlans.find(x=>x.start===w.start).priorities[4],true)
 assert.equal(second.d.weeklyPlans.find(x=>x.start===w.start).tempi[6],64)
 assert(second.d.standalone.some(p=>receipt.added.some(x=>x.p.id===p.id)&&p.items.some(b=>b.c===6&&b.bpm==='64')))
 assert(second.d.standalone.some(p=>receipt.added.some(x=>x.p.id===p.id)&&p.items.some(b=>b.c===1&&b.noteRoute[0].profile[1].at===60&&b.noteRoute[0].on===9)))
 assert(second.d.standalone.some(p=>receipt.added.some(x=>x.p.id===p.id)&&p.items.some(b=>b.c===6&&b.attempt==='4'&&b.articulation==='Picado')))
 console.log('OK Perfiles, tempos y series restaurados en una segunda réplica sintética')
 undoWeek(d,receipt)
 await repo.commit(d)
 assert.equal((await repo.sync()).pending,0)
 const third=await open('third')
 assert.deepEqual(third.d.weeklyPlans,d.weeklyPlans)
 assert(!third.d.agenda.some(o=>receipt.added.some(x=>x.o.id===o.id)))
 assert.equal(third.d.weeklyPlans.find(x=>x.start===w.start).priorities[6],true)
 assert.equal(third.d.weeklyPlans.find(x=>x.start===w.start).tempi[6],64)
 assert.deepEqual(third.d.weeklyPlans.find(x=>x.start===w.start).settings,w.settings)
 console.log('OK Deshacer sincronizado sin perder los ajustes técnicos')
}finally{await mf.dispose()}
