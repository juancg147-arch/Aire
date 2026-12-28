// Read-only, revision-pinned export. No new schema or implicit migration.
import {all,sql,reject,content,readRows,metaColumns} from './d1.mjs'
import {canonicalJSON,sha256,byteLength} from './canonical.mjs'
import {entityKindOK} from './codec.mjs'
import {assertKept} from './retention.mjs'
const LIMIT=20, BUDGET=512*1024
async function scope(db,uid,rev,base){
 const j=await sql(db,`SELECT c.gen AS generation,g.origin,g.mapping FROM aire_commits c
 JOIN aire_generations g ON g.uid=c.uid AND g.gen=c.gen WHERE c.uid=? AND c.rev=? AND g.state='sealed'`,uid,rev).first()
 if(!j)reject(404,'Revisión no disponible')
 await assertKept(db,uid,rev)
 if(base!==null){
  if(!Number.isSafeInteger(base)||base<1||base>rev)reject(400,'Base no válida')
  const b=await sql(db,'SELECT gen FROM aire_commits WHERE uid=? AND rev=?',uid,base).first()
  if(!b||b.gen!==j.generation)reject(409,'Es necesaria una copia completa')
 }
 return {...j,scope:await sha256(canonicalJSON([uid,j.generation,rev,base]))}
}
function predicate(uid,j,rev,base,cursor){
 const args=[uid,j.generation,rev],conditions=['v.uid=?','v.gen=?','v.rev<=?']
 if(base!==null){conditions.push('v.rev>?');args.push(base)}
 else conditions.push('v.removed=0')
 if(cursor){conditions.push('(v.kind,v.k)>(?,?)');args.push(cursor.kind,cursor.key)}
 conditions.push('v.rev=(SELECT max(w.rev) FROM aire_versions w WHERE w.uid=v.uid AND w.gen=v.gen AND w.kind=v.kind AND w.k=v.k AND w.rev<=?)');args.push(rev)
 return {where:conditions.join(' AND '),args}
}
export async function replicaManifest(db,uid,rev,base=null){
 const j=await scope(db,uid,rev,base),{where,args}=predicate(uid,j,rev,base,null)
 const {n}=await sql(db,'SELECT count(*) AS n FROM aire_versions v WHERE '+where,...args).first()
 return {uid,generation:j.generation,rev,base,scope:j.scope,count:n,origin:j.origin,mapping:j.mapping,
  // Mapping belongs to the sealed generation, not to the moving head.
  legacyMap:base===null?await content(db,uid,j.mapping):null}
}
export async function replicaPage(db,uid,rev,base=null,cursor=null){
 const j=await scope(db,uid,rev,base)
 if(cursor&&(!entityKindOK(cursor.kind)||typeof cursor.key!=='string'||byteLength(cursor.key)>8192||cursor.scope!==j.scope))reject(409,'Cursor de otra réplica')
 const {where,args}=predicate(uid,j,rev,base,cursor)
 const ms=await all(sql(db,'SELECT '+metaColumns+',removed FROM aire_versions v WHERE '+where+' ORDER BY kind,k LIMIT ?',...args,LIMIT+1))
 let budget=0
 // Large entities are retrieved individually using the same immutable rev.
 const page=ms.slice(0,LIMIT),inline=page.filter(m=>!m.removed&&m.size+budget<=BUDGET&&(budget+=m.size,true))
 const found=await readRows(db,uid,inline),full=new Map(inline.map((m,i)=>[m,found[i]]))
 const rows=page.map(m=>({kind:m.kind,key:m.key,digest:m.digest,removed:!!m.removed,row:full.get(m)??null}))
 const last=rows.at(-1)
 return {uid,generation:j.generation,rev,base,scope:j.scope,rows,next:ms.length>LIMIT?{scope:j.scope,kind:last.kind,key:last.key}:null}
}
