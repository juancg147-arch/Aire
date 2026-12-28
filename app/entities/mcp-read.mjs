// Server-only bounded reads over the same D1 entities that back Aire.
// No monolithic diary reconstruction or access to the frozen v1 copy.
import {all,sql,getMeta,readRows,assertHead,reject,metaColumns} from './d1.mjs'
import {canonicalJSON,sha256,byteLength,parseStrictJSON} from './canonical.mjs'
import {idKey,entityRef,keyType} from './codec.mjs'
import {validDay,addDays,createAgendaProjection} from '../agenda.mjs'
import {today} from '../model.js'
export const recordKinds=Object.freeze({
 sesion:'session',plan:'plan',programacion:'occurrence',actividad:'activity',dia:'day',objetivo:'goal',microciclo:'cycle',mesociclo:'meso',macrociclo:'macro',
 rutina:'routine',tanda:'group',personalizado:'custom',preferencia_ejercicio:'exercisePref',preferencia_metodo:'methodPref',preajuste:'preset'
})
const validId=x=>typeof x==='string'&&x.length>0&&byteLength(x)<=2048
const MAX_RECORDS=100,MAX_BYTES=512*1024
const bound=(ok,msg='Consulta no válida')=>{if(!ok)reject(400,msg)}
function dateRange(a,{required=false}={}){
 const from=a.desde??(required?today():null),to=a.hasta??(required?from:null)
 bound((from===null||validDay(from))&&(to===null||validDay(to))&&(!from||!to||from<=to),'Fechas no válidas')
 if(required)bound(to<=addDays(from,30),'Elige un periodo de 1 a 31 días')
 return {from,to}
}
function checkRevision(h,a){
 if(a.revision!==undefined)bound(Number.isSafeInteger(a.revision)&&a.revision>=1,'Revisión no válida')
 if(a.generacion!==undefined)bound(typeof a.generacion==='string'&&a.generacion.length>0,'Generación no válida')
 if(a.revision!==undefined&&a.revision!==h.rev||a.generacion!==undefined&&a.generacion!==h.generation)reject(409,'La revisión cambió. Vuelve a consultar.')
}
export function scopedReader(db,uid,h){
 const cache=new Map(),absent=new Set();let total=0
 const meta=(kind,key)=>getMeta(db,uid,h,kind,key)
 // Una lectura por grupo de registros: el plan gratuito limita las consultas por petición.
 async function many(ms){
  const fresh=[...new Map(ms.map(m=>[entityRef(m.kind,m.key),m])).entries()].filter(([ref])=>!cache.has(ref))
  for(const [,m] of fresh)total+=m.size
  if(cache.size+fresh.length>MAX_RECORDS||total>MAX_BYTES)reject(413,'Consulta demasiado amplia. Reduce el periodo o el límite de registros.')
  const rows=await readRows(db,uid,fresh.map(([,m])=>m));fresh.forEach(([ref],i)=>cache.set(ref,rows[i]))
  return ms.map(m=>cache.get(entityRef(m.kind,m.key)))
 }
 const read=async m=>m?(await many([m]))[0]:null
 async function load(kind,keys){
  const want=[...new Set(keys)].filter(k=>{const ref=entityRef(kind,k);return !cache.has(ref)&&!absent.has(ref)});if(!want.length)return
  const ms=await all(sql(db,'SELECT '+metaColumns+' FROM aire_current WHERE uid=? AND gen=? AND kind=? AND k IN (SELECT value FROM json_each(?))',uid,h.generation,kind,JSON.stringify(want)))
  await many(ms);const found=new Set(ms.map(m=>m.key));for(const k of want)if(!found.has(k))absent.add(entityRef(kind,k))
 }
 async function one(kind,key){await load(kind,[key]);return cache.get(entityRef(kind,key))??null}
 // pred/order are exclusively fixed server literals, never user SQL.
 async function metas(kind,pred='',args=[],order='parent,rank,k',limit=51){
  return all(sql(db,'SELECT '+metaColumns+' FROM aire_current WHERE uid=? AND gen=? AND kind=?'+pred+' ORDER BY '+order+' LIMIT ?',uid,h.generation,kind,...args,limit))
 }
 async function limited(kind,pred,args,order,limit=60){
  const ms=await metas(kind,pred,args,order,limit+1)
  if(ms.length>limit)reject(413,'Demasiados registros. Acota el periodo o usa consultar_registros.')
  return many(ms)
 }
 async function finish(data){
  await assertHead(db,uid,h)
  const out={revision:h.rev,generacion:h.generation,...data}
  if(byteLength(canonicalJSON(out))>MAX_BYTES)reject(413,'Respuesta demasiado amplia. Acota la consulta.')
  return out
 }
 return {meta,read,one,load,metas,many,limited,finish}
}
const linked=(target,alias='aire_current')=>'EXISTS (SELECT 1 FROM aire_refs r WHERE r.uid='+alias+'.uid AND r.gen='+alias+'.gen AND r.kind='+alias+'.kind AND r.k='+alias+'.k AND r.target=? AND r.dest=?)'
const unscheduled=' AND NOT EXISTS (SELECT 1 FROM aire_refs r WHERE r.uid=aire_current.uid AND r.gen=aire_current.gen AND r.target=\'plan\' AND r.dest=aire_current.k AND r.kind IN (\'occurrence\',\'session\'))'
const byDate='coalesce(day,\'\'),rank,k'
const byRank='parent,rank,k'
const payloads=rows=>rows.map(r=>r.payload)
export async function recordsV2(db,uid,h,a){
 checkRevision(h,a)
 const kind=recordKinds[a.tipo],limit=a.limite??10
 bound(Object.hasOwn(recordKinds,a.tipo)&&Number.isInteger(limit)&&limit>=1&&limit<=25,'Tipo o límite no válido')
 const {from,to}=dateRange(a),cycle=a.microciclo_id??null,exercise=a.ejercicio_id??null,noDate=a.sin_fecha??false
 bound((cycle===null||validId(cycle)&&['plan','session'].includes(kind))&&(exercise===null||validId(exercise)&&['plan','session','routine','group','custom','exercisePref','referencePlan'].includes(kind))&&typeof noDate==='boolean'&&(!noDate||kind==='plan'),'Filtros no compatibles con el tipo')
 const filter={kind,from,to,cycle,exercise,noDate,order:from||to||['session','occurrence','activity','day'].includes(kind)?'date':'rank'}
 const scope=await sha256(canonicalJSON([uid,h.generation,h.rev,filter]))
 let cursor=null;const args=[];let pred=''
 if(from){pred+=' AND day>=?';args.push(from)}
 if(to){pred+=' AND day<=?';args.push(to)}
 if(cycle){pred+=' AND '+linked('cycle');args.push('cycle',idKey(cycle))}
 if(exercise){pred+=' AND '+linked('exercise');args.push('exercise',idKey(exercise))}
 if(noDate)pred+=unscheduled
 if(a.cursor!==undefined){
  try{bound(typeof a.cursor==='string'&&byteLength(a.cursor)<=12000);cursor=parseStrictJSON(a.cursor)}catch{reject(400,'Cursor no válido')}
  if(cursor?.scope!==scope)reject(409,'Página desfasada. Vuelve a consultar.')
  bound(typeof cursor.key==='string'&&typeof cursor.position==='string'&&Number.isSafeInteger(cursor.rank),'Cursor no válido')
  try{keyType(cursor.key)}catch{reject(400,'Cursor no válido')}
  pred+=filter.order==='date'?" AND (coalesce(day,''),rank,k)>(?,?,?)":' AND (parent,rank,k)>(?,?,?)'
  args.push(cursor.position,cursor.rank,cursor.key)
 }
 const r=scopedReader(db,uid,h),ms=await r.metas(kind,pred,args,filter.order==='date'?byDate:byRank,limit+1)
 const page=ms.slice(0,limit),last=page.at(-1),rows=await r.many(page)
 const next=ms.length>limit?canonicalJSON({scope,position:filter.order==='date'?last.day??'':last.parent??'',rank:last.rank,key:last.key}):null
 return r.finish({tipo:a.tipo,registros:rows.map(x=>({identidad:x.key,padre:x.parent,huella:x.digest,contenido:x.payload})),siguiente_cursor:next})
}
// Agenda parity: include linked sessions even when execution and appointment
// are on distinct dates. Only fetch plans, cycles and occurrences referenced.
export async function agendaV2(db,uid,h,a){
 checkRevision(h,a)
 const {from,to}=dateRange(a,{required:true}),r=scopedReader(db,uid,h)
 bound(a.sin_fecha===undefined||typeof a.sin_fecha==='boolean')
 const range=' AND day>=? AND day<=?',args=[from,to]
 const occurrences=await r.limited('occurrence',range,args,byDate)
 const sessions=await r.limited('session',range,args,byDate)
 const activities=await r.limited('activity',range,args,byRank)
 const days=await r.limited('day',range,args,byRank)
 const om=new Map(occurrences.map(x=>[x.key,x])),sm=new Map(sessions.map(x=>[x.key,x])),pm=new Map(),cm=new Map()
 const addCycle=async key=>{if(key&&!cm.has(key)){const c=await r.one('cycle',key);if(c)cm.set(key,{...c.payload,plans:[]})}}
 const addPlan=async key=>{
  if(pm.has(key))return
  const p=await r.one('plan',key);if(!p)reject(503,'Plan enlazado no disponible')
  pm.set(key,p);await addCycle(p.parent)
 }
 if(occurrences.length){
  const links=await r.limited('session',' AND EXISTS (SELECT 1 FROM aire_refs r WHERE r.uid=aire_current.uid AND r.gen=aire_current.gen AND r.kind=aire_current.kind AND r.k=aire_current.k AND r.target=? AND r.dest IN (SELECT value FROM json_each(?)))',['occurrence',JSON.stringify(occurrences.map(o=>o.key))],byRank,2*occurrences.length)
  for(const s of links)sm.set(s.key,s)
 }
 const held=[...sm.values()].map(s=>s.payload),keys=(xs,f)=>xs.filter(x=>x[f]).map(x=>idKey(x[f]))
 await r.load('occurrence',keys(held,'oid'))
 const plans=[...keys(occurrences.map(o=>o.payload),'pid'),...keys(held,'pid')];await r.load('plan',plans)
 const parents=[];for(const k of plans)parents.push((await r.one('plan',k))?.parent)
 await r.load('cycle',[...parents.filter(Boolean),...keys(held,'cid')])
 for(const o of occurrences)await addPlan(idKey(o.payload.pid))
 for(const s of [...sm.values()]){
  if(s.payload.cid)await addCycle(idKey(s.payload.cid))
  if(s.payload.oid&&!om.has(idKey(s.payload.oid))){
   const o=await r.one('occurrence',idKey(s.payload.oid))
   if(o)om.set(o.key,o)
  }
  // Existing sessions without a current plan remain visible as historical.
  if(s.payload.pid&&!pm.has(idKey(s.payload.pid))){
   const p=await r.one('plan',idKey(s.payload.pid))
   if(p){pm.set(p.key,p);await addCycle(p.parent)}
  }
 }
 for(const o of om.values())if(!pm.has(idKey(o.payload.pid)))await addPlan(idKey(o.payload.pid))
 const standalone=[]
 for(const p of [...pm.values()].sort((a,b)=>a.rank-b.rank)){if(p.parent)cm.get(p.parent).plans.push(p.payload);else standalone.push(p.payload)}
 const d={cycles:[...cm.values()],standalone,agenda:payloads([...om.values()].sort((a,b)=>a.rank-b.rank)),sessions:payloads([...sm.values()].sort((a,b)=>a.rank-b.rank)),ensayos:payloads(activities),dayLabels:payloads(days)}
 const agenda=createAgendaProjection(d),out=[],sessionKeys=new Map([...sm.values()].map(s=>[s.payload,s.key]))
 for(let date=from;date<=to;date=addDays(date,1)){
  out.push({fecha:date,etiqueta:agenda.label(date)||null,sesiones:agenda.entries(date).map(x=>({id:x.actual&&!x.session?.sessionId?sessionKeys.get(x.session):x.key||x.session?.sessionId||null,estado:x.state,esRegistroEnFecha:!!x.session&&x.session.date===date,programacion:x.o||null,plan:x.actual?null:x.p,ejecucion:x.session||null,microciclo:x.c?.id||x.session?.cid||null})),actividades:agenda.events(date)})
 }
 const result={dias:out}
 if(a.sin_fecha){
  const ms=await r.metas('plan',unscheduled,[],byRank,26)
  result.sesionesSinFecha=(await r.many(ms.slice(0,25))).map(x=>({plan:x.payload,microciclo:x.parent?JSON.parse(x.parent)[1]:null}))
  result.sesionesSinFechaCompletas=ms.length<=25
  if(ms.length>25)result.aviso='Hay más planes sin fecha. Usa consultar_registros con tipo plan y sin_fecha.'
 }
 return r.finish(result)
}
export async function cycleV2(db,uid,h,a){
 checkRevision(h,a)
 bound(a.microciclo===undefined||Number.isSafeInteger(a.microciclo)&&a.microciclo>=1&&a.microciclo<=100000,'Microciclo no válido')
 const r=scopedReader(db,uid,h)
 // One metadata lookup, no load of every previous cycle.
 let selected
 if(a.microciclo!==undefined)selected=await sql(db,'SELECT '+metaColumns+" FROM aire_current WHERE uid=? AND gen=? AND kind='cycle' ORDER BY rank,k LIMIT 1 OFFSET ?",uid,h.generation,a.microciclo-1).first()
 else{
  const latest=(await r.metas('session','',[],'rank DESC,k DESC',1))[0],s=latest?await r.read(latest):null
  selected=s?.payload.cid?await r.meta('cycle',idKey(s.payload.cid)):null
  if(!selected)selected=(await r.metas('cycle','',[],byRank,1))[0]
 }
 if(!selected)reject(404,'Ese microciclo aún no existe.')
 const cycle=await r.read(selected),n=await sql(db,"SELECT count(*) AS n FROM aire_current WHERE uid=? AND gen=? AND kind='cycle' AND (rank,k)<=(?,?)",uid,h.generation,cycle.rank,cycle.key).first()
 const meso=cycle.payload.meso?await r.one('meso',idKey(cycle.payload.meso)):null
 const plans=await r.limited('plan',' AND parent=?',[cycle.key],byRank,50)
 const sessions=await r.limited('session',' AND '+linked('cycle'),['cycle',cycle.key],byRank,50)
 const acts=await r.metas('activity','',[],byRank,21),goals=await r.metas('goal','',[],byRank,21)
 return r.finish({microciclo:n.n,microciclo_id:cycle.payload.id,titulo:cycle.payload.title,objetivo:cycle.payload.goal??null,mesociclo:meso?.payload??null,sesiones:payloads(sessions),actividades:payloads(await r.many(acts.slice(0,20))),objetivos:payloads(await r.many(goals.slice(0,20))),plantillas:payloads(plans),actividadesCompletas:acts.length<=20,objetivosCompletos:goals.length<=20})
}
