import {validDay,addDays,entriesOn,planEntries,occurrenceFor} from '../agenda.mjs'
import {today} from '../model.js'
import {getHead} from '../entities/d1.mjs'
import {agendaV2,cycleV2,recordsV2,recordKinds} from '../entities/mcp-read.mjs'
import {createProposal,listProposals} from '../entities/proposals.mjs'
import {env} from 'cloudflare:workers'
const tools:any[]=[{name:"consultar_trompeta",description:"Lee el plan, los resultados y la fatiga de un microciclo de Aire. Sin número devuelve el último con actividad.",annotations:{readOnlyHint:true},inputSchema:{type:"object",properties:{microciclo:{type:"integer",minimum:1}}}},{name:"proponer_estudio",description:"Deja una propuesta en la pestaña Plan de Aire. Guarda una recomendación de texto sin cambiar rutinas ni registros (en el diario antiguo sustituye la nota anterior).",inputSchema:{type:"object",properties:{texto:{type:"string",maxLength:3000}},required:["texto"]}},{name:"consultar_agenda",description:"Consulta las sesiones planificadas y ejecutadas, actividades y objetivos del día. Incluye sesiones sin ciclo y permite consultar las sesiones aún sin fecha. Solo lectura.",annotations:{readOnlyHint:true},inputSchema:{type:"object",properties:{desde:{type:"string",description:"Fecha local AAAA-MM-DD"},hasta:{type:"string",description:"Fecha local AAAA-MM-DD, hasta 31 días"},sin_fecha:{type:"boolean"}}}}]
tools.push(
 {name:"consultar_registros",description:"Consulta registros v2 paginados por tipo, fechas, microciclo o ejercicio; contiene parámetros, objetivos e historial. Usa revision y generacion de la respuesta en propuestas.",annotations:{readOnlyHint:true},inputSchema:{type:"object",properties:{tipo:{type:"string",enum:Object.keys(recordKinds)},desde:{type:"string"},hasta:{type:"string"},microciclo_id:{type:"string"},ejercicio_id:{type:"string"},sin_fecha:{type:"boolean"},limite:{type:"integer",minimum:1,maximum:25},cursor:{type:"string"},revision:{type:"integer"},generacion:{type:"string"}},required:["tipo"]}},
 {name:"proponer_cambios",description:"Envía hasta 12 modificaciones a la bandeja de Aire, nunca las aplica. Solo planes sin ejecución: minutos (1–120), tempo (20–300) o reprogramar una sesión pendiente. Identidades tomadas de consultar_registros. Aire exige revisión y aprobación del usuario.",inputSchema:{type:"object",properties:{texto:{type:"string",maxLength:3000},id_propuesta:{type:"string",minLength:16,maxLength:80},revision:{type:"integer"},generacion:{type:"string"},cambios:{type:"array",minItems:1,maxItems:12,items:{type:"object",properties:{tipo:{type:"string",enum:["parametro","programacion"]},plan_id:{type:"string"},slot_id:{type:"string"},campo:{type:"string",enum:["min","bpm"]},valor:{type:"integer"},programacion_id:{type:"string"},fecha:{type:"string"},hora:{type:"string"}},required:["tipo"]}}},required:["texto","id_propuesta","revision","generacion","cambios"]}},
 {name:"consultar_propuestas",description:"Consulta las últimas propuestas y su estado, sin aprobar ni modificar ninguna.",annotations:{readOnlyHint:true},inputSchema:{type:"object",properties:{before:{type:"string"}}}}
)
export async function POST(req:Request){
let body:any
try{
 const reader=req.body?.getReader(),decoder=new TextDecoder('utf-8',{fatal:true})
 if(!reader)throw Error()
 let raw='',size=0
 while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>65536){await reader.cancel();return Response.json({error:'Petición demasiado extensa'},{status:413})}raw+=decoder.decode(value,{stream:true})}
 body=JSON.parse(raw+decoder.decode())
}catch{return Response.json({error:'Petición no válida'},{status:400})}
let {id,method,params={}}=body||{}
function ok(result:any){return Response.json({jsonrpc:'2.0',id,result},{headers:{'Cache-Control':'private, no-store'}})}
if(method=='server/discover')return ok({supportedVersions:['2026-07-28'],capabilities:{tools:{}}})
if(method=='initialize')return ok({protocolVersion:params.protocolVersion,capabilities:{tools:{}},serverInfo:{name:'aire',version:'2'}})
if(method=='tools/list')return ok({tools})
if(id==null)return new Response(null,{status:202})
let u=req.headers.get('oai-authenticated-user-id')
function say(text:string,isError=false){return ok({content:[{type:'text',text}],isError})}
if(!u||method!='tools/call')return say('Se necesita sesión',true)
const db=env.DB!,a=params.arguments||{}
// Never fall back to frozen legacy data after cutover.
try{
const h=await getHead(db,u)
if(h){
 let result
 switch(params.name){
 case 'consultar_trompeta':result=await cycleV2(db,u,h,a);break
 case 'consultar_agenda':result=await agendaV2(db,u,h,a);break
 case 'consultar_registros':result=await recordsV2(db,u,h,a);break
 case 'proponer_estudio':result=await createProposal(db,u,h,{texto:a.texto});break
 case 'proponer_cambios':result=await createProposal(db,u,h,a);break
 case 'consultar_propuestas':result=await listProposals(db,u,h,a);break
 default:return say('Petición no válida',true)
 }
 return say(JSON.stringify(result))
}
if(['consultar_registros','proponer_cambios','consultar_propuestas'].includes(params.name))return say('Disponible al activar el diario v2.',true)

if(params.name===tools[0].name){
let row=await db.prepare('SELECT body FROM diaries WHERE uid=?').bind(u).first<any>()
if(await getHead(db,u))return say('El diario cambió. Vuelve a consultar.',true)
if(!row)return say('Aún no hay registros')
let log=JSON.parse(row.body)
if(log.version>=5){
 const index=a.microciclo?a.microciclo-1:Math.max(0,log.cycles.findIndex((x:any)=>x.id===log.sessions.findLast((s:any)=>s.cid)?.cid))
 const c=log.cycles[index]
 if(!c)return say('Ese microciclo aún no existe.',true)
 return say(JSON.stringify({microciclo:index+1,titulo:c.title,objetivo:c.goal,mesociclo:log.mesos.find((m:any)=>m.id===c.meso),sesiones:log.sessions.filter((s:any)=>s.cid===c.id),actividades:log.ensayos.slice(0,20),objetivos:log.goals||[],plantillas:c.plans}))
}
let n=a.microciclo||Math.max(1,Math.ceil(log.sessions.length/6))
return say(JSON.stringify({microciclo:n,sesiones:log.sessions.slice((n-1)*6,n*6),actividades:log.ensayos.slice(0,20),objetivos:log.goals||[],plantillas:log.plans}))}
if(params.name===tools[2].name){
 let row=await db.prepare('SELECT body FROM diaries WHERE uid=?').bind(u).first<any>()
 if(await getHead(db,u))return say('El diario cambió. Vuelve a consultar.',true)
if(!row)return say('Aún no hay registros')
 const log=JSON.parse(row.body),from=a.desde||today(),to=a.hasta||from
 if(!validDay(from)||!validDay(to)||to<from||to>addDays(from,30))return say('Elige un periodo de 1 a 31 días con fechas válidas.',true)
 const days=[] as any[]
 for(let date=from;date<=to;date=addDays(date,1)){
  const rows=log.version>=8?entriesOn(log,date):log.sessions.filter((s:any)=>s.date===date).map((s:any)=>({p:s,session:s,state:s.done?s.partial?'partial':'done':'active',actual:true}))
  days.push({fecha:date,etiqueta:log.dayLabels?.find((x:any)=>x.date===date)||null,sesiones:rows.map((x:any)=>({id:x.key||x.session?.sessionId||null,estado:x.state,esRegistroEnFecha:!!x.session&&x.session.date===date,programacion:x.o||null,plan:x.actual?null:x.p,ejecucion:x.session||null,microciclo:x.c?.id||x.session?.cid||null})),actividades:log.ensayos.filter((x:any)=>x.date===date)})
 }
 const sinFecha=a.sin_fecha&&log.version>=8?planEntries(log).filter(({p}:any)=>!occurrenceFor(log,p.id)&&!log.sessions.some((s:any)=>s.pid===p.id)).map(({p,c}:any)=>({plan:p,microciclo:c?.id||null})):undefined
 return say(JSON.stringify({dias:days,sesionesSinFecha:sinFecha}))
}
if(params.name===tools[1].name&&typeof a.texto=='string'&&a.texto.trim()&&a.texto.length<=3000){const w=await db.prepare('INSERT OR REPLACE INTO notes(uid,message) SELECT ?,? WHERE NOT EXISTS(SELECT 1 FROM aire_heads WHERE uid=?)').bind(u,a.texto,u).run();return w.meta.changes?say('Propuesta guardada.'):say('El diario cambió. Vuelve a enviar la propuesta.',true)}
return say('Petición no válida',true)
}catch(e:any){return say([400,403,404,409,413,422].includes(e.status)?e.message:'No se pudo completar la consulta. Inténtalo de nuevo.',true)}}
