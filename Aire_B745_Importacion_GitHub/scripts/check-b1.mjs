import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {teacher} from '../app/model.js'
import {migrate,begin,frame,freeze,setup,applyFuture,futureTargets,invalid,clone,long} from '../app/engine.mjs'
import {validBackup,exKey,adapt,minutes,logs} from '../app/practice.mjs'
import {attachSlots,identify,correctResult,transaction,undoTransaction,replaceSlot,sourceIndex,templateEdit} from '../app/identity.mjs'
import {noteRoute,setRoute,cleanNote,flagNote,noteResults,allAttempts} from '../app/notes.mjs'
import {exerciseIdentity,clarkeStudy} from '../app/presentation.mjs'
import {editQueue} from '../app/session-edit.mjs'
import {build} from 'esbuild'
const plain=x=>JSON.parse(JSON.stringify(x))
const sample=migrate(teacher())
const test=(name,fn)=>{fn();console.log('OK',name)}
test('B1.01 Referencia, variante, corrección y tipo',()=>{
 const a={method:'Propio',name:'Ejercicio',ref:'a',variant:'uno',kind:'long',c:1}
 const row=identify({...a}),id=exKey(row)
 assert.notEqual(id,exKey({...a,ref:'b'}))
 assert.notEqual(id,exKey({...a,variant:'dos'}))
 row.name='Nombre corregido';row.ref='p. 7'
 assert.equal(exKey(row),id)
 assert(long(row));assert.match(exerciseIdentity(row).title,/Notas largas/)
 assert.equal(clarkeStudy({method:'Clarke',name:'Séptimas disminuidas'}),'VIII')
})
test('B1.02 Original, adaptación, ejecución y copia',()=>{
 const d=clone(sample),c=d.cycles[0],p=c.plans[0],s=begin(c,p,adapt(p,2,45))
 assert.equal(minutes({items:s.prescription}),90)
 assert.equal(minutes({items:s.adaptation}),45)
 assert(s.items.every(x=>x.slotId===s.prescription[x.planIndex].slotId))
 const snapshot=JSON.stringify(s.prescription)
 p.items[0].min=2;s.items[0].min=3
 assert.equal(JSON.stringify(s.prescription),snapshot)
 assert(editQueue(s,'repeat',0));d.sessions.push(s)
 assert(validBackup(plain(d)));assert.deepEqual(migrate(plain(d)),plain(d))
})
test('B1.03 Cambios futuros selectivos tras reordenar y deshacer conjunto',()=>{
 const d=clone(sample),[c,c2,c3]=d.cycles,p=c.plans[0],b=p.items[0],p2=c2.plans[0],p3=c3.plans[0]
 c2.plans.reverse()
 p2.items.unshift(p2.items.splice(1,1)[0])
 const before=clone(d)
 assert.equal(futureTargets(d,c,p,b).length,3)
 const changes=transaction([p,p2],()=>{
  const edited={...b,min:7}
  assert.equal(applyFuture(d,c,p,0,b,edited,[p2.id]),1)
  p.items[0]=replaceSlot(b,edited)
 })
 assert.equal(p2.items[1].min,7);assert.equal(p3.items[0].min,b.min)
 assert(undoTransaction(d,changes));assert.deepEqual(d,before)
 const op=transaction([p,p2],()=>{p.title='X';p2.title='Y'})
 p2.title='Cambio posterior';assert(!undoTransaction(d,op));assert.equal(p.title,'X')
 d.sessions.push(begin(c2,p2))
 assert(!futureTargets(d,c,p,p.items[0]).some(t=>t.plan.id===p2.id))
})
test('B1.04 Duplicación, sustitución y protección de revisión',()=>{
 const d=clone(sample),c=d.cycles[0],p=c.plans[0],b=begin(c,p).items[0]
 p.items.unshift(clone(p.items[1]));attachSlots(p)
 assert.equal(sourceIndex(p,b),1)
 p.items[1]=replaceSlot(p.items[1],{...p.items[1],min:8})
 assert.equal(sourceIndex(p,b),-1)
 assert(validBackup(d))
})
test('B1.05 Nota medida, pausa, repetición y registro descartado',()=>{
 const d=clone(sample),c=d.cycles[0],p=c.plans[0],s=begin(c,p),b=s.items[0],r=s.results[0]
 r.q=setup(b);s.timer.at=1000
 freeze(s,frame(s,6000));flagNote(b,r,0,'Bien')
 const old=noteRoute(b,r),other=clone(old);other[0].note='Re4'
 assert.throws(()=>setRoute(b,r,other),/registro/)
 assert.equal(r.noteRoute[0].actualOn,5)
 assert.equal(frame(s,50000).q.sec,5)
 const longer=clone(old);longer[0].on++
 assert.throws(()=>setRoute(b,r,longer))
 const next=clone(old);next[1].on=4;setRoute(b,r,next)
 assert.equal(r.q.sec,5)
 r.q.sec=0;s.timer.at=10000;freeze(s,frame(s,13000))
 flagNote(b,r,0,'Descartada')
 const attempts=allAttempts(r.noteRoute[0])
 assert.deepEqual(attempts.map(x=>[x.mark,x.actualOn]),[['Bien',5],['Descartada',3]])
 assert.notEqual(attempts[0].attemptId,attempts[1].attemptId)
 assert.equal(cleanNote(r.noteRoute[0]).attempts,undefined)
 assert.equal(r.timedPlay,8)
 d.sessions.push(s);assert(validBackup(plain(d)))
 const restored=migrate(plain(d)),z=restored.sessions[0].results[0]
 assert.deepEqual(noteResults(b,z),noteResults(b,r))
})
test('B1.06 Corrección histórica conserva registro previo',()=>{
 const d=clone(sample),c=d.cycles[0],s=begin(c,c.plans[0]),b=s.items[0],r=s.results[0]
 s.done=true;d.sessions.push(s);r.done=true;flagNote(b,r,0,'Bien')
 const before=plain(r),edited=clone(r),xs=noteRoute(b,r)
 xs[0].note='Re4';setRoute(b,edited,xs,{correction:true})
 correctResult(s,0,edited)
 assert.deepEqual(plain(s.corrections[0].previousResult),before)
 assert.equal(s.results[0].noteRoute[0].note,'Re4')
 assert(validBackup(plain(d)));assert.deepEqual(plain(migrate(plain(d))),plain(d))
 assert.equal(logs(d.sessions)[0].key,exKey(b))
})
test('B1.07 Copias inválidas, huérfanos y archivos antiguos',()=>{
 const d=clone(sample),c=d.cycles[0],p=c.plans[0],s=begin(c,p)
 s.done=true;s.pid='inexistente';d.sessions.push(s);assert(!validBackup(d));d.sessions.pop()
 const bad=clone(d);bad.cycles[0].plans[0].items[1].slotId=p.items[0].slotId
 assert(!validBackup(bad))
 c.plans[1].id=p.id;assert(!validBackup(d))
 const legacy=plain(sample);legacy.version=6
 for(const c of legacy.cycles)for(const p of c.plans){
  delete p.lineage
  for(const x of p.items)for(const k of ['slotId','exerciseId','kind','revision'])delete x[k]
 }
 const prior=clone(s);delete prior.sessionId;legacy.sessions.push(prior)
 const raw=JSON.stringify(legacy),up=migrate(legacy)
 assert.equal(JSON.stringify(legacy),raw);assert(validBackup(up));assert(up.sessions[0].archivedSource)
 assert.equal(up.cycles[1].plans[0].lineage,up.cycles[0].plans[0].lineage)
 assert.deepEqual(migrate(plain(up)),plain(up))
})
test('B1.08 Valoración y tempo opcionales, marcas antiguas y actuales',()=>{
 const b=sample.cycles[0].plans[0].items[0]
 assert.equal(invalid(b,{sets:[]},true),'')
 assert(invalid(b,{sets:[],rating:0},true));assert(invalid(b,{sets:[],bpm:-1},true))
 const r={marks:{0:'Bien'}},result=noteResults(b,r);flagNote(b,r,0,'Bien')
 assert.deepEqual(result,noteResults(b,r))
})
// Exercise the actual request handler with an in-memory stand-in for D1.
const {outputFiles}=await build({entryPoints:['app/api/log/route.ts'],platform:'node',bundle:true,format:'esm',write:false,
 plugins:[{name:'fixture',setup(ctx){ctx.onResolve({filter:/^cloudflare:workers$/},()=>({path:'db',namespace:'stub'}))
 ctx.onLoad({filter:/.*/,namespace:'stub'},()=>({contents:'export const env={DB:globalThis.__fakeDiary}'}))}}]})
const db=new DatabaseSync(':memory:')
db.exec(readFileSync('drizzle/0000_keen_george_stacy.sql','utf8'))
db.exec(readFileSync('drizzle/0001_b61_safety.sql','utf8'));db.exec(readFileSync('drizzle/0002_b63_revisions.sql','utf8'))
db.exec(readFileSync('drizzle/0003_b63b2_entities.sql','utf8'))
db.prepare('INSERT INTO diaries(uid,body,rev) VALUES(?,?,1)').run('fixture',JSON.stringify(sample))
let writes=0
globalThis.__fakeDiary={prepare(sql){const stmt=db.prepare(sql);return{bind(...args){return{first:async()=>stmt.get(...args),run:async()=>{writes++;return{meta:{changes:Number(stmt.run(...args).changes)}}}}}}}}
const {POST}=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'))
let sequence=0
const send=async payload=>(await POST(new Request('https://example.invalid/api/log',{method:'POST',headers:{'oai-authenticated-user-id':'fixture','x-aire':'1'},body:typeof payload==='string'?payload:JSON.stringify({expectedUid:'fixture',operationId:'fixture-operation-'+(++sequence),...payload})}))).status
assert.equal(await send('invalid'),400)
assert.equal(await send({rev:1,log:{sessions:[]}}),400)
assert.equal(writes,0)
assert.equal(await send({rev:1,log:sample}),200)
assert.equal(await send({rev:1,log:sample}),409)
assert.equal(db.prepare('SELECT rev FROM diaries WHERE uid=?').get('fixture').rev,2)
delete globalThis.__fakeDiary
db.close()
console.log('OK B1.09 API simulada, validación y conflicto de revisión')

test('B1.10 Propagación desde una adaptación sin sobrescribir parámetros no editados',()=>{
 const d=clone(sample),c=d.cycles[0],p=c.plans[0],s=begin(c,p,adapt(p,2,45)),b=s.items[0],template=p.items[b.planIndex]
 assert.notEqual(b.name,template.name)
 const original=clone(template),edited={...b,bpm:72,min:String(b.min)}
 const next=templateEdit(template,b,edited)
 assert.deepEqual(next,{...original,bpm:72})
 assert.deepEqual(template,original)
 assert.deepEqual(templateEdit(template,b,b),template)
 assert.equal(applyFuture(d,c,p,b.planIndex,template,next,[d.cycles[1].plans[0].id]),1)
 assert.equal(d.cycles[1].plans[0].items[b.planIndex].bpm,72)
 assert.equal(d.cycles[1].plans[0].items[b.planIndex].min,template.min)
 assert.equal(d.cycles[1].plans[0].items[b.planIndex].name,template.name)
 const replacement=identify({c:3,name:'Otro',method:'Propio',min:b.min,variant:'Ligado'})
 const replaced=templateEdit(template,b,replacement)
 assert.equal(replaced.exerciseId,replacement.exerciseId)
 assert.equal(replaced.min,template.min)
 assert.equal(replaced.route,undefined)
 assert.equal(replaced.slotId,template.slotId)
})
test('B1.11 Repetición conserva valoración sin tiempo y no la traspasa al nuevo intento',()=>{
 const d=clone(sample),c=d.cycles[0],s=begin(c,c.plans[0]),b=s.items[0],r=s.results[0]
 flagNote(b,r,0,'Omitida');r.q=setup(b);s.timer.at=1000
 const before=clone(s),v=frame(s,3000)
 assert.deepEqual(s,before)
 freeze(s,v)
 const attempts=allAttempts(r.noteRoute[0])
 assert.equal(attempts.length,2)
 assert.equal(attempts[0].mark,'Omitida')
 assert.equal(attempts[1].actualOn,2)
 assert.equal(attempts[1].mark,undefined)
 assert.notEqual(attempts[0].attemptId,attempts[1].attemptId)
 assert.equal(r.timedPlay,2)
 d.sessions.push(s);assert(validBackup(plain(d)))
})
