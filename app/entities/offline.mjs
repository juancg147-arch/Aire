// B6.3b.3 · Offline replica + durable outbox. UI activation is deliberately separate.
import {canonicalJSON,jsonClone,sha256,digestOK,byteLength,CANONICAL_FORMAT} from './canonical.mjs'
import {makeEntity,verifyEntity,entityKindOK,keyType,entityRef,validateLegacyMap,ENTITY_FORMAT,reconstruct} from './codec.mjs'
import {command,commandDigest,putChange} from './repository.mjs'
import {canKeepLocal} from './conflict-policy.mjs'
import {clockOnly} from '../clock.mjs'
import {indexRow,normalizeWindow,selectWindow} from './local-query.mjs'
import {STORES,readLegacyAccount} from './offline-idb.mjs'
const fail=(code,message)=>{throw Object.assign(Error(message),{code})}
const check=(x,msg='Respuesta no válida')=>{if(!x)fail('INVALID',msg)}
const same=(a,b)=>canonicalJSON(a)===canonicalJSON(b)
const integer=x=>Number.isSafeInteger(x)&&x>=0
const token=()=>globalThis.crypto.randomUUID()
const key=(u,r)=>[u,r.kind,r.key]
const rid=r=>entityRef(r.kind,r.key)
const headOK=(h,u)=>h?.uid===u&&typeof h.generation==='string'&&h.generation.length>0&&integer(h.rev)&&h.rev>0
// El reloj se envía cada minuto: una diferencia mayor no es solo un cierre brusco.
const CLOCK_GAP=120
const init=()=>({head:null,stage:null,seq:0,pending:0,version:0})
const clone=x=>x===undefined?undefined:jsonClone(x)
const rowIdentity=(r)=>{check(entityKindOK(r?.kind)&&typeof r.key==='string');keyType(r.key)}
async function checkedRow(row,entry){await verifyEntity(row);check(row.kind===entry.kind&&row.key===entry.key&&row.digest===entry.digest,'Registro o huella incorrectos');return row}
export function createReplicaTransport({endpoint='/api/v2/diary',fetcher=globalThis.fetch}={}){
 async function request(q,body){
  const res=await fetcher(endpoint+'?'+new URLSearchParams(q),{credentials:'same-origin',cache:'no-store',...(body?{method:'POST',headers:{'x-aire':'2','content-type':'application/json'},body:canonicalJSON(body)}:{method:'GET'})})
  if(res.redirected)throw Object.assign(Error('La sesión requiere verificación'),{status:401})
  if(!res.ok)throw Object.assign(Error('Respuesta del servidor: '+res.status),{status:res.status})
  return res.json()
 }
 const params=(action,rev,base)=>({action,rev:String(rev),...(base===null?{}:{base:String(base)})})
 return {
  head:()=>request({action:'head'}),
  manifest:(rev,base)=>request(params('replica-manifest',rev,base)),
  page:(rev,base,cursor)=>request({...params('replica-page',rev,base),...(cursor?{cursor:canonicalJSON(cursor)}:{})}),
  entity:(rev,kind,key)=>request({action:'entity',rev:String(rev),kind,key}),
  execute:c=>request({},c)
 }
}
export function createOfflineReplica(storage,remote,{legacyReader=readLegacyAccount}={}){
 const tx=(mode,fn)=>storage.tx(STORES,mode,fn)
 async function access(t,g){
  const a=await t.get('meta','active')
  if(!g||a?.uid!==g.uid||a?.token!==g.token)fail('LOCKED','Copia local bloqueada')
  return await t.get('meta',[g.uid])||init()
 }
 const rw=(g,fn)=>tx('readwrite',async t=>fn(t,await access(t,g)))
 const ro=(g,fn)=>tx('readonly',async t=>fn(t,await access(t,g)))
 const save=(t,g,s)=>t.put('meta',[g.uid],s)
 async function putConfirmed(t,u,k,row){await t.put('rows',k,row);await t.put('lookup',k,indexRow(row))}
 async function delConfirmed(t,u,k){await t.del('rows',k);await t.del('lookup',k)}
 async function clearConfirmed(t,u){await t.clear('rows',u);await t.clear('lookup',u)}
 async function ensureLookup(g){
  // Old candidate IDB v1 has no index. Build once; no change to the diary's version.
  if((await state(g)).indexReady)return
  await rw(g,async(t,s)=>{
   if(s.indexReady)return
   if(!s.head)fail('EMPTY','No hay copia confirmada')
   await t.clear('lookup',g.uid)
   await t.scan('rows',g.uid,(r,k)=>t.put('lookup',k,indexRow(r)))
   s.indexReady=true;await save(t,g,s)
  })
 }
 async function revoke(g){
  return tx('readwrite',async t=>{const a=await t.get('meta','active');if(!g||a?.uid===g.uid&&a?.token===g.token)await t.del('meta','active')})
 }
 async function network(g,fn){
  try{return await fn()}catch(e){if(e.status===401||e.status===403)await revoke(g);throw e}
 }
 async function checkAccount(g,h){
  if(h?.uid!==g.uid){await revoke(g);fail('LOCKED','La cuenta ha cambiado')}
  check(headOK(h,g.uid));return h
 }
 async function grant(uid,consent){
  // Must follow verified online identity and explicit permission, not a local uid alone.
  check(typeof uid==='string'&&uid.length>0,'Cuenta no válida')
  let h
  try{h=await remote.head()}catch(e){if(e.status===401||e.status===403)await revoke();throw e}
  if(!headOK(h,uid)){await revoke();fail('LOCKED','Cuenta no verificada')}
  return tx('readwrite',async t=>{
   const a=await t.get('meta','active')
   if(consent!==true){await t.del('meta','active');return null}
   const g=a?.uid===uid?a:{uid,token:token()}
   await t.put('meta','active',g)
   if(!await t.get('meta',[uid]))await t.put('meta',[uid],init())
   return g
  })
 }
 // A caller can restore the currently authorized grant on the same browser.
 // This is a local consent gate, not encryption or device/server authentication.
 const reopen=()=>tx('readonly',async t=>await t.get('meta','active')||null)
 const state=g=>ro(g,async(t,s)=>clone(s))
 async function checkConnection(g,{online=true}={}){
  const local=await state(g)
  if(!online)return {offline:true,revision:local.head?.rev??null,pending:local.pending}
  let h
  try{h=await network(g,()=>remote.head())}catch(e){if(e.status===409)await revoke(g);throw e}
  await checkAccount(g,h);await state(g)
  return {offline:false,revision:local.head?.rev??null,pending:local.pending,remoteRevision:h.rev,remoteGeneration:h.generation,changed:!!local.head&&(h.rev!==local.head.rev||h.generation!==local.head.generation)}
 }
 async function queue(t,u){const out=[];await t.scan('queue',u,(q)=>{out.push(q)});return out}
 const pending=g=>ro(g,(t)=>queue(t,g.uid))
 async function effective(t,u,r,qs){
  let row=await t.get('rows',key(u,r))||null
  for(const q of qs)for(const x of q.command.changes)if(rid(x.row||x)===rid(r))row=x.op==='put'?x.row:null
  return row
 }
 async function get(g,kind,k,{confirmed=false}={}){
  const row=await ro(g,async(t,s)=>{if(!s.head)fail('EMPTY','No hay copia confirmada');return effective(t,g.uid,{kind,key:k},confirmed?[]:await queue(t,g.uid))})
  if(row)await verifyEntity(row)
  return row
 }
 async function list(g,kind,{confirmed=false}={}){
  check(entityKindOK(kind),'Tipo no válido')
  const rows=await ro(g,async(t,s)=>{
   if(!s.head)fail('EMPTY','No hay copia confirmada')
   const map=new Map()
   await t.scan('rows',g.uid,r=>{map.set(r.key,r)},kind)
   if(!confirmed)for(const q of await queue(t,g.uid))for(const x of q.command.changes){
    const r=x.row||x
    if(r.kind===kind){if(x.op==='put')map.set(r.key,r);else map.delete(r.key)}
   }
   return [...map.values()].sort((a,b)=>a.rank-b.rank)
  })
  for(const row of rows)await verifyEntity(row)
  return rows
 }
 // One atomic local batch, selected payloads only. Filter/sort lightweight
 // metadata; overlay pending puts/deletes before computing page boundaries.
 async function windows(g,options){
  check(Array.isArray(options)&&options.length>0&&options.length<=8,'Lote de consultas no válido')
  const filters=options.map(normalizeWindow)
  await ensureLookup(g)
  const result=await ro(g,async(t,s)=>{
   if(!s.head||!s.indexReady)fail('EMPTY','No hay copia confirmada')
   const qs=await queue(t,g.uid),scope=[g.uid,s.head.generation,s.head.rev,s.version],groups=new Map(),out=[]
   const pendingRows=new Map()
   let branchBlocked=false
   for(const q of qs){
    const status=branchBlocked?'blocked':q.status==='queued'?'pending':q.status
    if(['conflict','blocked'].includes(q.status))branchBlocked=true
    for(const x of q.command.changes)pendingRows.set(rid(x.row||x),{row:x.op==='put'?x.row:null,status})
   }
   for(const w of filters){
    if(!groups.has(w.kind)){
     const ms=[];await t.scan('lookup',g.uid,r=>{ms.push(r)},w.kind);groups.set(w.kind,ms)
    }
    const map=new Map(groups.get(w.kind).map(r=>[rid(r),r]))
    if(!w.confirmed)for(const [id,p] of pendingRows){
     if(p.row?.kind===w.kind)map.set(id,indexRow(p.row))
     else if(p.row===null)map.delete(id)
    }
    const selected=selectWindow([...map.values()],w,scope),rows=[]
    for(const m of selected.page){
     const projected=w.confirmed?null:pendingRows.get(rid(m))
     if(!w.includePayload){rows.push({meta:m,status:projected?projected.status:'confirmed'});continue}
     const r=projected?.row||await t.get('rows',key(g.uid,m))
     check(r&&r.digest===m.digest&&rid(r)===rid(m),'Índice local inconsistente')
     rows.push({row:r,status:projected?projected.status:'confirmed'})
    }
    out.push({rows,total:selected.total,next:selected.next})
   }
   return {head:{generation:s.head.generation,rev:s.head.rev},version:s.version,pending:s.pending,coverage:'local-complete',windows:out}
  })
  for(const w of result.windows)for(const {row} of w.rows)if(row)await verifyEntity(row)
  return result
 }
 // Transitional read model for the existing screens. Take one atomic local
 // view of the confirmed rows and ordered outbox, never mix revisions.
 async function snapshot(g,{confirmed=false}={}){
  const value=await ro(g,async(t,s)=>{
   if(!s.head)fail('EMPTY','No hay copia confirmada')
   const rows=new Map()
   await t.scan('rows',g.uid,r=>{rows.set(rid(r),r)})
   if(!confirmed)for(const q of await queue(t,g.uid))for(const x of q.command.changes){
    const ref=rid(x.row||x)
    if(x.op==='put')rows.set(ref,x.row);else rows.delete(ref)
   }
   return {version:s.version,pending:s.pending,head:s.head,snapshot:{format:ENTITY_FORMAT,canonical:CANONICAL_FORMAT,origin:s.head.origin,legacyMap:s.head.legacyMap,rows:[...rows.values()]}}
  })
  // Outside the IDB transaction; not on each edit or network polling.
  value.diary=await reconstruct(value.snapshot)
  return value
 }
 async function manifest(g,h,base){
  const m=await network(g,()=>remote.manifest(h.rev,base))
  if(m?.uid!==g.uid){await revoke(g);fail('LOCKED','La cuenta ha cambiado')}
  check(headOK(m,g.uid)&&m.generation===h.generation&&m.rev===h.rev&&m.base===base&&digestOK(m.scope)&&integer(m.count)&&digestOK(m.origin)&&digestOK(m.mapping))
  check(m.scope===await sha256(canonicalJSON([g.uid,h.generation,h.rev,base])))
  if(base===null){validateLegacyMap(m.legacyMap,m.origin);check(await sha256(canonicalJSON(m.legacyMap))===m.mapping,'Mapa no válido')}
  else check(m.legacyMap===null)
  return m
 }
 async function page(g,m,cursor){
  const p=await network(g,()=>remote.page(m.rev,m.base,cursor))
  if(p?.uid!==g.uid){await revoke(g);fail('LOCKED','La cuenta ha cambiado')}
  check(p.generation===m.generation&&p.rev===m.rev&&p.base===m.base&&p.scope===m.scope&&Array.isArray(p.rows)&&p.rows.length<=20)
  const out=[],seen=new Set()
  for(const e of p.rows){
   rowIdentity(e);check(digestOK(e.digest)&&typeof e.removed==='boolean'&&!seen.has(rid(e)));seen.add(rid(e))
   if(e.removed){check(m.base!==null&&e.row===null);out.push({...e,row:null});continue}
   let row=e.row
   if(row===null){
    const res=await network(g,()=>remote.entity(m.rev,e.kind,e.key))
    if(res?.uid!==g.uid){await revoke(g);fail('LOCKED','La cuenta ha cambiado')}
    check(res.rev===m.rev);row=res.row
   }
   out.push({...e,row:await checkedRow(row,e)})
  }
  if(p.next!==null){
   const last=out.at(-1)
   check(last&&p.next.scope===m.scope&&p.next.kind===last.kind&&p.next.key===last.key&&!same(p.next,cursor),'Cursor no válido')
  }
  return {rows:out,next:p.next}
 }
 const cleanStage=async(t,u,s)=>{if(s.stage){await t.clear('stage',u);s.stage=null}}
 // Una descarga que quedó a medias puede apuntar a una revisión que ya no se conserva: se empieza de nuevo.
 async function refresh(g,options={}){
  const resumed=!!(await state(g)).stage
  try{return await download(g,options)}catch(e){
   if(!resumed||e.status!==404)throw e
   await rw(g,async(t,s)=>{await cleanStage(t,g.uid,s);await save(t,g,s)})
   return download(g,options)
  }
 }
 async function download(g,{maxPages=Infinity}={}){
  check(maxPages===Infinity||integer(maxPages)&&maxPages>0)
  const initial=await state(g)
  if(initial.pending)fail('PENDING','Resuelve primero los cambios pendientes')
  let st=initial.stage
  if(!st){
   const h=await checkAccount(g,await network(g,()=>remote.head()))
   if(initial.head&&h.rev<initial.head.rev)fail('INVALID','La revisión remota retrocedió')
   if(initial.head?.generation===h.generation&&initial.head.rev===h.rev)return {complete:true,head:initial.head}
   const base=initial.head?.generation===h.generation?initial.head.rev:null
   const m=await manifest(g,h,base)
   if(base!==null)check(m.mapping===initial.head.mapping&&m.origin===initial.head.origin)
   st=await rw(g,async(t,s)=>{
    if(s.version!==initial.version||s.pending||s.stage)fail('STALE','La copia local cambió')
    await t.clear('stage',g.uid)
    s.stage={id:token(),m,cursor:null,processed:0,done:false}
    await save(t,g,s);return s.stage
   })
  }
  for(let n=0;!st.done&&n<maxPages;n++){
   const p=await page(g,st.m,st.cursor)
   st=await rw(g,async(t,s)=>{
    const a=s.stage
    if(!a||s.pending||a.id!==st.id||!same(a.cursor,st.cursor)||a.processed!==st.processed)fail('STALE','Otra pestaña modificó la réplica')
    for(const entry of p.rows){
     const k=key(g.uid,entry)
     check(!await t.get('stage',k),'Entidad repetida')
     await t.put('stage',k,entry)
    }
    a.processed+=p.rows.length;a.cursor=p.next;a.done=p.next===null
    check(a.processed<=a.m.count&&(a.done?a.processed===a.m.count:a.processed<a.m.count),'Copia paginada incompleta')
    await save(t,g,s);return a
   })
  }
  if(!st.done)return {complete:false,processed:st.processed,total:st.m.count}
  return rw(g,async(t,s)=>{
   if(!s.stage||s.stage.id!==st.id||!s.stage.done||s.pending)fail('STALE','La copia local cambió')
   const m=s.stage.m
   if(m.base===null){await clearConfirmed(t,g.uid);s.indexReady=true}
   else check(s.head?.generation===m.generation&&s.head.rev===m.base,'Base local distinta')
   await t.scan('stage',g.uid,async(entry,k)=>entry.removed?await delConfirmed(t,g.uid,k):await putConfirmed(t,g.uid,k,entry.row))
   s.head={generation:m.generation,rev:m.rev,origin:m.origin,mapping:m.mapping,legacyMap:m.base===null?m.legacyMap:s.head.legacyMap}
   await cleanStage(t,g.uid,s);s.version++;await save(t,g,s)
   return {complete:true,head:s.head}
  })
 }
 // Reúne en un envío los guardados seguidos que aún no han salido: un estudio largo sin conexión no llena la cola.
 async function join(g0,last,c){
  if(last?.status!=='queued')return null
  const changes=new Map(last.command.changes.map((x,i)=>[rid(x.row||x),{x,prior:last.prior[i]}]))
  for(const x of c.changes){
   const id=rid(x.row||x),old=changes.get(id)
   // Cada corrección de una sesión terminada conserva su propio paso.
   if(old?.prior?.kind==='session'&&old.prior.payload.done)return null
   if(!old){changes.set(id,{x,prior:undefined});continue}
   if(x.op==='delete'&&!old.prior||x.op==='put'&&x.row.digest===old.prior?.digest)changes.delete(id)
   else changes.set(id,{prior:old.prior,x:x.op==='put'?putChange(x.row,old.prior):{...x,expected:old.prior.digest}})
  }
  if(!changes.size)return null
  const prior=[]
  for(const [,v] of changes)prior.push(v.prior===undefined?(v.x.expected===null?null:await get(g0,(v.x.row||v.x).kind,(v.x.row||v.x).key)):v.prior)
  try{
   const cmd=command({uid:c.uid,generation:c.generation,baseRev:last.command.baseRev,operationId:token(),changes:[...changes.values()].map(v=>v.x)})
   return {seq:last.seq,command:cmd,digest:await commandDigest(cmd),prior}
  }catch{return null}
 }
 async function enqueue(g,changes,{expectedVersion,merge=false}={}){
  const before=await state(g)
  if(expectedVersion!==undefined&&before.version!==expectedVersion)fail('STALE','La copia de trabajo cambió en otra pestaña')
  if(!before.head)fail('EMPTY','Primero descarga una copia')
  const c=command({uid:g.uid,generation:before.head.generation,baseRev:before.head.rev+before.pending,operationId:token(),changes})
  const digest=await commandDigest(c)
  for(const x of c.changes){rowIdentity(x.row||x);if(x.op==='put')await verifyEntity(x.row)}
  const joined=merge&&before.pending?await join(g,(await pending(g)).at(-1),c):null
  return rw(g,async(t,s)=>{
   if(s.version!==before.version)fail('STALE','Otra pestaña cambió el estudio')
   if(s.pending>=64)fail('LIMIT','Sincroniza la cola antes de añadir más cambios')
   const qs=await queue(t,g.uid)
   if(qs.some(q=>['conflict','blocked'].includes(q.status)))fail('CONFLICT','Hay cambios pendientes de revisión')
   const prior=[]
   for(const x of c.changes){
    const r=await effective(t,g.uid,x.row||x,qs)
    if((r?.digest??null)!==x.expected)fail('CONFLICT','El registro local cambió')
    prior.push(r)
   }
   await cleanStage(t,g.uid,s)
   if(joined){
    const q={...qs.at(-1),...joined};check(q.seq===joined.seq&&q.status==='queued','La cola cambió')
    await t.put('queue',[g.uid,q.seq],q);s.version++;await save(t,g,s);return {...q,localVersion:s.version,localPending:s.pending}
   }
   const q={seq:++s.seq,command:c,digest,status:'queued',prior}
   await t.put('queue',[g.uid,q.seq],q)
   s.pending++;s.version++;await save(t,g,s);return {...q,localVersion:s.version,localPending:s.pending}
  })
 }
 async function flushOne(g){
  const q=await rw(g,async(t,s)=>{
   const q=(await queue(t,g.uid))[0]
   if(!q)return null
   if(['conflict','blocked'].includes(q.status))return q
   check(q.command.generation===s.head.generation&&q.command.baseRev===s.head.rev,'Base de cola incorrecta')
   if(q.status!=='sending'){q.status='sending';await t.put('queue',[g.uid,q.seq],q);s.version++;await save(t,g,s)}
   return q
  })
  if(!q)return {status:'empty'}
  if(['conflict','blocked'].includes(q.status))return {status:q.status,seq:q.seq}
  check(await commandDigest(q.command)===q.digest,'Comando local dañado')
  let ack
  try{ack=await network(g,()=>remote.execute(q.command))}
  catch(e){
   if([409,400,413,422].includes(e.status))return rw(g,async(t,s)=>{
    const cur=await t.get('queue',[g.uid,q.seq])
    if(!cur)return {status:'already-confirmed'}
    if(cur.command.operationId!==q.command.operationId)return {status:'changed'}
    cur.status=e.status===409?'conflict':'blocked';cur.error=e.status
    await t.put('queue',[g.uid,q.seq],cur);s.version++;await save(t,g,s)
    return {status:cur.status,seq:q.seq}
   })
   // No response is not a rejection. Keep the exact operation id and bytes.
   throw e
  }
  if(ack?.uid!==g.uid){await revoke(g);fail('LOCKED','La cuenta ha cambiado')}
  check(ack.generation===q.command.generation&&ack.operationId===q.command.operationId&&ack.digest===q.digest&&ack.rev===q.command.baseRev+1&&integer(ack.latestRev)&&ack.latestRev>=ack.rev,'Recibo no válido')
  return rw(g,async(t,s)=>{
   const cur=await t.get('queue',[g.uid,q.seq])
   if(!cur){
    const saved=await t.get('archive',[g.uid,q.seq])
    check(saved?.status==='confirmed'&&saved.receipt.digest===ack.digest,'Recibo local no encontrado')
    return {status:'confirmed',receipt:ack}
   }
   check(cur.digest===q.digest&&s.head.rev===q.command.baseRev&&s.head.generation===q.command.generation,'La base local cambió')
   for(const x of q.command.changes){
    const k=key(g.uid,x.row||x),r=await t.get('rows',k)
    check((r?.digest??null)===x.expected,'Base local dañada')
    if(x.op==='put')await putConfirmed(t,g.uid,k,x.row);else await delConfirmed(t,g.uid,k)
   }
   await t.put('archive',[g.uid,q.seq],{status:'confirmed',receipt:ack})
   await t.del('queue',[g.uid,q.seq]);s.head.rev=ack.rev;s.pending--;s.version++;await save(t,g,s)
   return {status:'confirmed',receipt:ack}
  })
 }
 // Otro dispositivo guardó antes, pero en registros distintos: se incorpora lo suyo y se mantiene lo mío.
 // Si tocan lo mismo, o el resultado no es un diario válido, no cambia nada y sigue la revisión manual.
 // Excepción: tras un cierre brusco aquí solo faltaba por enviar un rato de reloj, y la sesión ya siguió
 // en otro dispositivo. Vale la de la cuenta; lo de aquí queda archivado.
 async function rebase(g){
  const start=await state(g),qs=await pending(g)
  if(qs[0]?.status!=='conflict')return false
  const h=await checkAccount(g,await network(g,()=>remote.head()))
  if(h.generation!==start.head.generation||h.rev<=start.head.rev)return false
  const m=await manifest(g,h,start.head.rev),mine=new Set(qs.flatMap(q=>q.command.changes.map(x=>rid(x.row||x))))
  if(m.count>400||m.mapping!==start.head.mapping)return false
  const theirs=[];let cursor=null
  do{const p=await page(g,m,cursor);theirs.push(...p.rows);cursor=p.next;check(theirs.length<=m.count,'Copia paginada incompleta')}while(cursor)
  check(theirs.length===m.count,'Copia paginada incompleta')
  const settled=new Set()
  for(const e of theirs.filter(e=>mine.has(rid(e)))){
   const id=rid(e),steps=qs.flatMap(q=>q.command.changes.map((x,i)=>({x,prior:q.prior[i]}))).filter(z=>rid(z.x.row||z.x)===id),last=steps.at(-1).x.row
   const seconds=e.kind==='session'&&e.row&&last&&steps[0].prior?clockOnly(steps[0].prior.payload,last.payload):null
   if(e.row?.digest!==last?.digest&&(seconds===null||seconds<0||seconds>CLOCK_GAP))return false
   settled.add(id)
  }
  const base=await snapshot(g,{confirmed:true}),rows=new Map(base.snapshot.rows.map(r=>[rid(r),r]))
  for(const e of theirs)if(e.removed)rows.delete(rid(e));else rows.set(rid(e),e.row)
  // Dos altas a la vez ocupan el mismo lugar en la lista: la mía pasa al final.
  const place=r=>canonicalJSON([r.kind,r.parent,r.rank]),used=new Map([...rows.values()].map(r=>[place(r),rid(r)])),moved=new Map(),queue=[]
  for(const q of qs){
   const changes=[],prior=[]
   for(const x of q.command.changes){
    const id=rid(x.row||x),old=rows.get(id)??null
    if(settled.has(id))continue
    let row=x.row
    if(row){
     const taken=used.get(place(row))
     if(moved.has(id))row=await makeEntity({...row,rank:moved.get(id)})
     else if(!old&&taken&&taken!==id){
      const last=Math.max(...[...rows.values()].filter(r=>r.kind===row.kind&&r.parent===row.parent).map(r=>r.rank))
      row=await makeEntity({...row,rank:last+1024});moved.set(id,row.rank)
     }
     if(old)used.delete(place(old));used.set(place(row),id);rows.set(id,row);changes.push(putChange(row,old))
    }else{if(!old)return false;used.delete(place(old));rows.delete(id);changes.push({...x,expected:old.digest})}
    prior.push(old)
   }
   if(!changes.length)continue
   const c=command({uid:g.uid,generation:h.generation,baseRev:h.rev+queue.length,operationId:token(),changes})
   queue.push({seq:q.seq,command:c,digest:await commandDigest(c),status:'queued',prior})
  }
  try{await reconstruct({...base.snapshot,rows:[...rows.values()]})}catch{return false}
  return rw(g,async(t,s)=>{
   if(s.version!==start.version)fail('STALE','La copia local cambió')
   for(const e of theirs){const k=key(g.uid,e);if(e.removed)await delConfirmed(t,g.uid,k);else await putConfirmed(t,g.uid,k,e.row)}
   for(const q of qs){await t.put('archive',[g.uid,q.seq],{...q,status:'rebased'});await t.del('queue',[g.uid,q.seq])}
   for(const q of queue){q.seq=++s.seq;await t.put('queue',[g.uid,q.seq],q)}
   s.pending=queue.length
   await cleanStage(t,g.uid,s);s.head.rev=h.rev;s.version++;await save(t,g,s);return true
  })
 }
 // Con el reloj en marcha no se interrumpe el estudio: el envío rechazado espera en la cola a la próxima pausa.
 async function hold(g){
  return rw(g,async(t,s)=>{
   const q=(await queue(t,g.uid))[0];if(!['conflict','blocked'].includes(q?.status))return
   q.status='queued';delete q.error;await t.put('queue',[g.uid,q.seq],q);s.version++;await save(t,g,s)
  })
 }
 async function inspectConflict(g){
  const start=await state(g),qs=await pending(g)
  if(!qs.length||!['conflict','blocked'].includes(qs[0].status))fail('INVALID','No hay conflicto confirmado')
  const h=await checkAccount(g,await network(g,()=>remote.head())),entries=[]
  for(const x of qs[0].command.changes){
   const r=x.row||x;let server=null
   try{
    const res=await network(g,()=>remote.entity(h.rev,r.kind,r.key))
    if(res?.uid!==g.uid){await revoke(g);fail('LOCKED','La cuenta ha cambiado')}
    check(res.rev===h.rev&&res.row.kind===r.kind&&res.row.key===r.key)
    await verifyEntity(res.row);server=res.row
   }catch(e){if(e.status!==404)throw e}
   entries.push({kind:r.kind,key:r.key,before:qs[0].prior[entries.length],desired:x.row||null,server})
  }
  const end=await state(g)
  if(end.version!==start.version)fail('STALE','El borrador cambió durante la revisión')
  const review={version:start.version,head:h,entries,queue:qs}
  return {...review,entries:entries.map(e=>({...e,canKeepLocal:canKeepLocal(review,e)}))}
 }
 // Explicit review: all original pending commands stay durable until the
 // pinned remote snapshot is fully staged and committed atomically. The
 // optional replacement command is created against that exact revision.
 async function resolveConflict(g,review,{choices={},approved=false}={}){
  check(approved===true&&review&&choices&&typeof choices==='object'&&!Array.isArray(choices),'Requiere revisión y confirmación')
  const fresh=await inspectConflict(g)
  const target=fresh.head
  if(fresh.version!==review.version||target.rev!==review.head?.rev||target.generation!==review.head?.generation||target.uid!==review.head?.uid||fresh.queue[0].digest!==review.queue?.[0]?.digest)fail('STALE','La cuenta o el borrador cambió; vuelve a revisar')
  const ids=new Set(fresh.entries.map(e=>rid(e)))
  check(Object.keys(choices).length===ids.size,'Elige una versión para cada registro')
  for(const [id,value] of Object.entries(choices))check(ids.has(id)&&['account','mine'].includes(value),'Elección no válida')
  const chosen=fresh.entries.filter(e=>choices[rid(e)]==='mine')
  for(const e of chosen)check(canKeepLocal(fresh,e),'Este registro necesita revisión manual')
  const changes=chosen.filter(e=>e.server.digest!==e.desired.digest).map(e=>putChange(e.desired,e.server))
  const replacement=changes.length?command({uid:g.uid,generation:target.generation,baseRev:target.rev,operationId:token(),changes}):null
  const digest=replacement?await commandDigest(replacement):null
  const initial=await state(g)
  if(initial.version!==fresh.version)fail('STALE','El borrador cambió')
  const base=initial.head.generation===target.generation?initial.head.rev:null
  const m=await manifest(g,target,base)
  if(base!==null)check(m.mapping===initial.head.mapping&&m.origin===initial.head.origin)
  const approvedScope=canonicalJSON([fresh.version,fresh.queue.map(q=>q.digest),target.generation,target.rev])
  let st=await rw(g,async(t,s)=>{
   if(s.version!==fresh.version||s.pending!==fresh.queue.length)fail('STALE','Los borradores cambiaron')
   if(s.stage?.review===approvedScope)return s.stage
   await cleanStage(t,g.uid,s)
   s.stage={id:token(),review:approvedScope,m,cursor:null,processed:0,done:false}
   await save(t,g,s);return s.stage
  })
  while(!st.done){
   const p=await page(g,st.m,st.cursor)
   st=await rw(g,async(t,s)=>{
    const a=s.stage
    if(s.version!==fresh.version||!a||a.id!==st.id||!same(a.cursor,st.cursor)||a.processed!==st.processed)fail('STALE','La revisión cambió mientras se descargaba')
    for(const entry of p.rows){
     const k=key(g.uid,entry);check(!await t.get('stage',k),'Entidad repetida')
     await t.put('stage',k,entry)
    }
    a.processed+=p.rows.length;a.cursor=p.next;a.done=p.next===null
    check(a.processed<=a.m.count&&(a.done?a.processed===a.m.count:a.processed<a.m.count),'Copia paginada incompleta')
    await save(t,g,s);return a
   })
  }
  const now=await checkAccount(g,await network(g,()=>remote.head()))
  if(now.rev!==target.rev||now.generation!==target.generation)fail('STALE','Hay cambios nuevos en la cuenta; vuelve a revisar')
  return rw(g,async(t,s)=>{
   if(s.version!==fresh.version||s.stage?.id!==st.id||!s.stage.done)fail('STALE','Los borradores cambiaron')
   const qs=await queue(t,g.uid)
   check(qs.length===fresh.queue.length&&qs.every((q,i)=>q.digest===fresh.queue[i].digest&&q.status===fresh.queue[i].status)&&!qs.some(q=>q.status==='sending'),'Cola distinta o respuesta pendiente')
   if(m.base===null){await clearConfirmed(t,g.uid);s.indexReady=true}
   else check(s.head.generation===m.generation&&s.head.rev===m.base,'Base local distinta')
   await t.scan('stage',g.uid,async(entry,k)=>entry.removed?await delConfirmed(t,g.uid,k):await putConfirmed(t,g.uid,k,entry.row))
   const prior=[]
   for(const x of changes){
    const row=await t.get('rows',key(g.uid,x.row))
    check(row?.digest===x.expected,'La versión revisada no coincide')
    prior.push(row)
   }
   for(const q of qs){
    await t.put('archive',[g.uid,q.seq],{...q,status:'archived',resolution:{generation:target.generation,rev:target.rev,kept:chosen.map(rid)}})
    await t.del('queue',[g.uid,q.seq])
   }
   s.head={generation:m.generation,rev:m.rev,origin:m.origin,mapping:m.mapping,legacyMap:m.base===null?m.legacyMap:s.head.legacyMap}
   if(replacement)await t.put('queue',[g.uid,++s.seq],{seq:s.seq,command:replacement,digest,status:'queued',prior})
   s.pending=replacement?1:0;await cleanStage(t,g.uid,s);s.version++;await save(t,g,s)
   return {status:s.pending?'pending':'confirmed',pending:s.pending,revision:s.head.rev,archived:qs.length}
  })
 }
 async function archivePending(g,version,{approved=false}={}){
  check(approved===true,'Requiere confirmación')
  return rw(g,async(t,s)=>{
   if(s.version!==version)fail('STALE','Los borradores han cambiado')
   const qs=await queue(t,g.uid)
   if(qs.some(q=>q.status==='sending'))fail('UNCERTAIN','Hay una operación sin recibo; reintenta antes de archivar')
   for(const q of qs){
    await t.put('archive',[g.uid,q.seq],{...q,status:'archived'})
    await t.del('queue',[g.uid,q.seq])
   }
   await cleanStage(t,g.uid,s);s.pending=0;s.version++;await save(t,g,s);return qs.length
  })
 }
 // Conservative compatible merge: only one rejected command, existing
 // independent day/activity edits, no creation, deletion, rank or date move.
 async function tryRebase(g){
  const initial=await state(g),qs=await pending(g),q=qs[0]
  if(initial.pending!==1||qs.length!==1||q.status!=='conflict')return {status:'review'}
  const independent=(a,b)=>a&&b&&['day','activity'].includes(a.kind)&&rid(a)===rid(b)&&a.parent===b.parent&&a.rank===b.rank&&a.payload.date===b.payload.date
  if(!q.command.changes.every((x,i)=>x.op==='put'&&independent(x.row,q.prior[i])))return {status:'review'}
  const h=await checkAccount(g,await network(g,()=>remote.head()))
  if(h.generation!==initial.head.generation||h.rev<=initial.head.rev)return {status:'review'}
  const m=await manifest(g,h,initial.head.rev)
  if(m.count<1||m.count>32||m.origin!==initial.head.origin||m.mapping!==initial.head.mapping)return {status:'review'}
  const touched=new Set(q.command.changes.map(x=>rid(x.row))),rows=[];let cursor=null
  do{
   const p=await page(g,m,cursor)
   for(const e of p.rows){
    if(e.removed||touched.has(rid(e))||!['activity','day'].includes(e.kind)||rows.some(r=>rid(r)===rid(e)))return {status:'review'}
    rows.push(e.row)
   }
   cursor=p.next
   if(rows.length>m.count)return {status:'review'}
  }while(cursor)
  if(rows.length!==m.count||byteLength(canonicalJSON(rows))>1024*1024)return {status:'review'}
  const next=command({...q.command,baseRev:h.rev,operationId:token()}),digest=await commandDigest(next)
  return rw(g,async(t,s)=>{
   if(s.version!==initial.version||s.pending!==1)fail('STALE','Los borradores cambiaron')
   const old=await t.get('queue',[g.uid,q.seq])
   check(old?.digest===q.digest&&old.status==='conflict')
   for(const r of rows)if(!independent(r,await t.get('rows',key(g.uid,r))))return {status:'review'}
   for(const x of q.command.changes)check((await t.get('rows',key(g.uid,x.row)))?.digest===x.expected)
   for(const r of rows)await putConfirmed(t,g.uid,key(g.uid,r),r)
   await t.put('archive',[g.uid,q.seq],{...old,status:'rebased'})
   await t.del('queue',[g.uid,q.seq]);const replacement={...q,seq:++s.seq,command:next,digest,status:'queued'}
   delete replacement.error
   await t.put('queue',[g.uid,replacement.seq],replacement)
   await cleanStage(t,g.uid,s);s.head.rev=h.rev;s.version++;await save(t,g,s);return {status:'rebased',seq:replacement.seq}
  })
 }
 // Checkpoints for an active session/editor, independent of confirmed diary
 // changes. Per-slot CAS prevents another tab from overwriting a newer draft.
 async function writeWork(g,slot,value,expectedVersion){
  check(typeof slot==='string'&&slot.length>0&&slot.length<=128&&integer(expectedVersion))
  const copy=jsonClone(value);check(byteLength(canonicalJSON(copy))<=1024*1024,'Borrador demasiado grande')
  return rw(g,async(t)=>{
   const k=[g.uid,slot],prior=await t.get('work',k)
   if((prior?.version??0)!==expectedVersion)fail('STALE','Otra pestaña guardó el borrador')
   const next={slot,version:expectedVersion+1,value:copy,updatedAt:Date.now()}
   await t.put('work',k,next);return next
  })
 }
 const readWork=(g,slot)=>ro(g,t=>t.get('work',[g.uid,slot]))
 // Export only the authorized account. Full replica streaming/export is separate.
 async function recoverDrafts(g){
  return ro(g,async(t,s)=>{
   const work=[],archived=[]
   await t.scan('work',g.uid,x=>{work.push(x)})
   await t.scan('archive',g.uid,x=>{if(x.status!=='confirmed')archived.push(x)})
   return {format:'aire-offline-drafts-1',uid:g.uid,head:s.head,pending:await queue(t,g.uid),work,archived}
  })
 }
 async function recoverLegacy(g){
  await state(g)
  const h=await checkAccount(g,await network(g,()=>remote.head()))
  const evidence=await legacyReader(g.uid)
  await state(g)
  if(evidence!==null)check(evidence.uid===g.uid,'Cuenta anterior incorrecta')
  // An export, not a conversion or a command. Keep the old base, raw text
  // (including oversize branches), tokens, archives, and verification flags.
  return {format:'aire-legacy-drafts-evidence-1',uid:g.uid,remoteHead:h,evidence}
 }
 return {grant,reopen,revoke,state,checkConnection,get,list,windows,snapshot,pending,refresh,enqueue,flushOne,inspectConflict,resolveConflict,archivePending,tryRebase,rebase,hold,writeWork,readWork,recoverDrafts,recoverLegacy}
}
