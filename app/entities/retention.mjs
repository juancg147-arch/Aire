// Limpieza de versiones intermedias del diario por piezas.
// Se conservan las últimas 256 revisiones, el cierre de cada día y el inicio y el final de cada formato.
// Una versión solo se borra cuando ninguna de esas revisiones la usa; la última de cada registro, nunca.
import {sql,all,reject} from './d1.mjs'
export const KEEP=256,EVERY=32
const LIMIT=500,SPAN=1024
// ¿Es la revisión `c` un punto que se conserva? Recibe la última revisión que ya queda fuera de las recientes.
const kept=`(c.reason<>'edit' OR c.rev>? OR (SELECT n.gen=c.gen AND n.created/86400=c.created/86400 FROM aire_commits n WHERE n.uid=c.uid AND n.rev>c.rev ORDER BY n.rev LIMIT 1) IS NOT 1)`
const edge=async(db,u)=>(await sql(db,'SELECT max(rev) AS rev FROM aire_commits WHERE uid=?',u).first()).rev-KEEP
// La regla decide, no lo que quede guardado: una revisión a medio limpiar no se ofrece nunca como completa.
export async function assertKept(db,u,rev){
 const c=await sql(db,`SELECT c.gen FROM aire_commits c WHERE c.uid=? AND c.rev=? AND ${kept}`,u,rev,await edge(db,u)).first()
 if(!c)reject(404,'Revisión no disponible')
 return c.gen
}
export async function prune(db,u,{complete=false}={}){
 const head=await sql(db,'SELECT gen FROM aire_heads WHERE uid=?',u).first(),cut=await edge(db,u)
 if(!head||cut<1)return {versions:0}
 const found=await all(sql(db,`WITH s AS (SELECT v.kind,v.k,v.rev,v.body,
   (SELECT min(w.rev) FROM aire_versions w WHERE w.uid=v.uid AND w.gen=v.gen AND w.kind=v.kind AND w.k=v.k AND w.rev>v.rev) AS next
   FROM aire_versions v WHERE v.uid=? AND v.gen=? AND v.rev<=?)
  SELECT kind,k,rev,body FROM s WHERE next<=? AND next>?
   AND NOT EXISTS(SELECT 1 FROM aire_commits c WHERE c.uid=? AND c.rev>=s.rev AND c.rev<s.next AND ${kept}) LIMIT ${LIMIT}`,u,head.gen,cut,cut+1,complete?0:cut-SPAN,u,cut))
 if(!found.length)return {versions:0}
 const bodies=JSON.stringify([...new Set(found.map(r=>r.body))])
 // El contenido se comparte por huella: se borra solo si ya no lo usa ninguna versión, tampoco de otro formato.
 const unused=`uid=? AND digest IN (SELECT value FROM json_each(?)) AND digest NOT IN (SELECT body FROM aire_versions WHERE uid=? UNION SELECT mapping FROM aire_generations WHERE uid=?)`
 await db.batch([
  sql(db,"DELETE FROM aire_versions WHERE uid=? AND gen=? AND (kind,k,rev) IN (SELECT json_extract(value,'$[0]'),json_extract(value,'$[1]'),json_extract(value,'$[2]') FROM json_each(?))",u,head.gen,JSON.stringify(found.map(r=>[r.kind,r.k,r.rev]))),
  ...['aire_chunks','aire_payloads'].map(t=>sql(db,`DELETE FROM ${t} WHERE ${unused}`,u,bodies,u,u))
 ])
 return {versions:found.length,more:found.length===LIMIT}
}
// Tras guardar, de vez en cuando. Un fallo aquí no afecta al guardado: se reintenta más adelante.
export async function pruneAfter(db,u,rev){
 if(rev%EVERY===0)try{await prune(db,u)}catch{}
}
