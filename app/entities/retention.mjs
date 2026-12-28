// Limpieza de versiones intermedias del diario por piezas.
// Se conservan las últimas 256 revisiones, el cierre de cada día y el inicio y el final de cada formato.
// Una versión solo se borra cuando ninguna de esas revisiones la usa; la última de cada registro, nunca.
import {sql,all,reject,currentRev} from './d1.mjs'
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
 // En otro guardado, para no sumar las consultas de las dos limpiezas en la misma petición.
 if(rev%EVERY===EVERY/2)try{await sweepAbandoned(db,u)}catch{}
}

// Preparaciones de migración o restauración abandonadas. Solo se vacía una que ya no puede activarse nunca:
// no llegó a activarse y la cuenta ha pasado de su revisión de partida. Esa condición no puede deshacerse y la
// comprueba también cada tanda al escribir, así que una que llegue tarde se rechaza antes o después de la limpieza.
// Con la misma revisión de partida sigue siendo recuperable y no se toca. La ficha del intento se conserva: su
// `mapping` queda como huella, sin contenido, y nada la lee porque la preparación se rechaza primero.
const abandoned=`g.uid=?1 AND g.base<${currentRev('?1')} AND g.gen IS NOT (SELECT gen FROM aire_heads WHERE uid=?1)
  AND NOT EXISTS(SELECT 1 FROM aire_commits c WHERE c.uid=?1 AND c.gen=g.gen)`
// Correspondencias de una abandonada que no necesita ninguna preparación viva ni versión de otra. Las que solo
// comparten varias abandonadas también sobran.
const spare=`NOT EXISTS(SELECT 1 FROM aire_generations o WHERE o.uid=?1 AND o.mapping=g.mapping AND o.gen NOT IN (SELECT g.gen FROM aire_generations g WHERE ${abandoned}))`
export async function sweepAbandoned(db,u){
 // Una cortada nada más empezar no tiene versiones, solo su correspondencia.
 const job=await sql(db,`SELECT g.gen FROM aire_generations g WHERE ${abandoned}
  AND (EXISTS(SELECT 1 FROM aire_versions v WHERE v.uid=?1 AND v.gen=g.gen)
   OR EXISTS(SELECT 1 FROM aire_payloads p WHERE p.uid=?1 AND p.digest=g.mapping) AND ${spare}
    AND NOT EXISTS(SELECT 1 FROM aire_versions v WHERE v.uid=?1 AND v.body=g.mapping)) LIMIT 1`,u).first()
 if(!job)return {generations:0}
 // Primero el contenido que nadie más usa, mientras las versiones dicen cuál es; todo en una operación.
 const unused=`uid=?1 AND digest IN (SELECT body FROM aire_versions WHERE uid=?1 AND gen=?2 UNION SELECT mapping FROM aire_generations WHERE uid=?1 AND gen=?2)
  AND digest NOT IN (SELECT body FROM aire_versions WHERE uid=?1 AND gen<>?2
   UNION SELECT mapping FROM aire_generations WHERE uid=?1 AND gen NOT IN (SELECT g.gen FROM aire_generations g WHERE ${abandoned}))`
 await db.batch([
  ...['aire_chunks','aire_payloads'].map(t=>sql(db,`DELETE FROM ${t} WHERE ${unused}`,u,job.gen)),
  ...['aire_refs','aire_current','aire_versions'].map(t=>sql(db,`DELETE FROM ${t} WHERE uid=?1 AND gen=?2`,u,job.gen))
 ])
 return {generations:1}
}
