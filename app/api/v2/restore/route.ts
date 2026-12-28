import {env} from 'cloudflare:workers'
import {beginRestore,putStep,finishSteps} from '../../../entities/migration-steps.mjs'
import {parseStrictJSON} from '../../../entities/canonical.mjs'
import {MAX_INLINE_BYTES} from '../../../entities/repository.mjs'
import {getHead} from '../../../entities/d1.mjs'
// Restaurar una copia por pasos cortos. Solo para un diario ya ampliado: nunca inicia la ampliación.
export const dynamic='force-dynamic'
const reply=(data:unknown,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store'}})
const steps:Record<string,(db:unknown,uid:string,data:never)=>Promise<object>>={empezar:beginRestore,guardar:putStep,activar:finishSteps}
export async function POST(req:Request){
 const uid=req.headers.get('oai-authenticated-user-id')
 if(!uid)return reply({message:'Inicia sesión'},401)
 if(req.headers.get('x-aire')!=='2'||!/^application\/json(?:;|$)/i.test(req.headers.get('content-type')||''))return reply({message:'Petición no válida'},403)
 if(Number(req.headers.get('content-length')||0)>MAX_INLINE_BYTES)return reply({message:'Paso demasiado grande'},413)
 let data:{paso?:unknown,datos?:unknown}|null
 try{const raw=await req.text();if(raw.length>MAX_INLINE_BYTES)return reply({message:'Paso demasiado grande'},413);data=parseStrictJSON(raw)}catch{return reply({message:'Petición no válida'},400)}
 const run=typeof data?.paso==='string'&&Object.hasOwn(steps,data.paso)?steps[data.paso]:null
 if(!run||!data?.datos||typeof data.datos!=='object')return reply({message:'Paso no válido'},400)
 try{
  if(!await getHead(env.DB!,uid))return reply({message:'Cuenta pendiente de migración'},409)
  return reply({...await run(env.DB!,uid,data!.datos as never),uid})
 }catch(e){
  const {status:code=0,message}=e as {status?:number,message?:string},status=[400,404,409,413,422].includes(code)?code:503
  return reply({message:status===503?'No se pudo completar el paso.':message},status)
 }
}
