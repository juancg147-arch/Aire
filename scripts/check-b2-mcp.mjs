import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {teacher} from '../app/model.js'
import {migrate,begin} from '../app/engine.mjs'
import {schedule,addScheduledPlan,occurrenceFor,setDayLabel} from '../app/agenda.mjs'
const d=migrate(teacher()), day='2026-12-24', next='2026-12-25'
const a=d.cycles[0].plans[0], o=schedule(d,a.id,day,'09:00')
const b=addScheduledPlan(d,teacher().plans[1],null,'Sesión independiente',next,'17:00')
setDayLabel(d,next,'Recuperación',30)
const s=begin(null,b.p,undefined,occurrenceFor(d,b.p.id));s.date=day;s.done=true;s.partial=true;d.sessions.push(s)
let reads=0
globalThis.__fakeAgenda={prepare(sql){if(sql==='SELECT gen AS generation,rev FROM aire_heads WHERE uid=?')return{bind(){return {first:async()=>null}}};assert.match(sql,/^SELECT body FROM diaries WHERE uid=\?$/);return{bind(user){assert.equal(user,'fixture');return{first:async()=>{reads++;return{body:JSON.stringify(d)}}}}}}}
const {outputFiles}=await build({entryPoints:['app/mcp/route.ts'],platform:'node',bundle:true,format:'esm',write:false,plugins:[{name:'fixture',setup(ctx){ctx.onResolve({filter:/^cloudflare:workers$/},()=>({path:'db',namespace:'stub'}));ctx.onLoad({filter:/.*/,namespace:'stub'},()=>({contents:'export const env={DB:globalThis.__fakeAgenda}'}))}}]})
const {POST}=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'))
async function send(method,params,auth=true){const headers=auth?{'oai-authenticated-user-id':'fixture'}:{};return (await (await POST(new Request('https://example.invalid/mcp',{method:'POST',headers,body:JSON.stringify({id:1,method,params})}))).json()).result}
const listed=await send('tools/list',{});assert(listed.tools.find(x=>x.name==='consultar_agenda').annotations.readOnlyHint)
const args={name:'consultar_agenda',arguments:{desde:day,hasta:next,sin_fecha:true}}
assert((await send('tools/call',args,false)).isError);assert.equal(reads,0)
const response=await send('tools/call',args);assert(!response.isError)
const data=JSON.parse(response.content[0].text)
assert.equal(data.dias.length,2);assert.equal(data.dias[0].sesiones[0].id,o.id)
const actual=data.dias[0].sesiones.find(x=>x.ejecucion?.pid===b.p.id&&x.estado==='partial');assert(actual.esRegistroEnFecha);assert.equal(actual.programacion.id,s.oid);assert.equal(actual.id,s.sessionId)
assert.equal(data.dias[1].sesiones[0].plan.id,b.p.id);assert.equal(data.dias[1].sesiones[0].esRegistroEnFecha,false);assert.equal(data.dias[1].etiqueta.target,30)
assert(data.sesionesSinFecha.every(x=>x.plan.id!==a.id&&x.plan.id!==b.p.id))
assert((await send('tools/call',{name:'consultar_agenda',arguments:{desde:day,hasta:'2027-02-01'}})).isError)
delete globalThis.__fakeAgenda
console.log('OK B2.12 Consulta MCP simulada · permisos, solo lectura, fechas, datos sin ciclo, sesión sin fecha y separación plan/ejecución')
