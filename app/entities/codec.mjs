// B6.3b.1 · pure persisted v9 codec; no write to legacy stores, API or UI.
import {validBackup} from '../practice.mjs'
import {canonicalJSON,parseStrictJSON,jsonClone,sha256,byteLength,digestOK,CANONICAL_FORMAT} from './canonical.mjs'

export const ENTITY_FORMAT='aire-entities-1'
export const RANK_STEP=1024
// plan has one identity whether it is nested in a cycle or standalone.
export const collections=Object.freeze({
 macros:'macro',mesos:'meso',cycles:'cycle',standalone:'plan',agenda:'occurrence',
 sessions:'session',ensayos:'activity',dayLabels:'day',custom:'custom',templates:'routine',
 savedGroups:'group',presets:'preset',goals:'goal',plans:'referencePlan',
 'libraryPrefs.methodPrefs':'methodPref','libraryPrefs.exercisePrefs':'exercisePref'
})
const idFields=Object.freeze({macro:'id',meso:'id',cycle:'id',plan:'id',occurrence:'id',session:'sessionId',
 activity:'id',day:'date',custom:'exerciseId',routine:'id',group:'id',preset:'id',goal:'id',
 referencePlan:'id',methodPref:'id',exercisePref:'id'})
const kinds=new Set(['root',...Object.values(collections)])
const own=(x,k)=>Object.hasOwn(x,k)
const record=x=>!!x&&typeof x==='object'&&!Array.isArray(x)
const text=x=>typeof x==='string'&&x.length>0
export const presentId=(kind,payload)=>{const v=payload?.[idFields[kind]];return text(v)?v:null}
export const idKey=id=>{if(!text(id))throw Error('ID no válido');return canonicalJSON(['id',id])}
export const localKey=token=>{if(typeof token!=='string'||!/^[A-Za-z0-9_-]{16,80}$/.test(token))throw Error('Identidad local no válida');return canonicalJSON(['local',token])}
const legacyKey=(digest,path,index)=>canonicalJSON(['legacy',digest,path,index])
// Mismo texto que canonicalJSON([kind,key]), sin recorrerlo como un documento: se pide miles de veces.
export const entityRef=(kind,key)=>typeof kind==='string'&&typeof key==='string'?'['+JSON.stringify(kind)+','+JSON.stringify(key)+']':canonicalJSON([kind,key])
export const entityKindOK=kind=>kinds.has(kind)
export function keyType(key){
 if(key==='$root')return 'root'
 const v=parseStrictJSON(key)
 if(canonicalJSON(v)!==key||!Array.isArray(v))throw Error('Clave no canónica')
 if(v[0]==='id'&&v.length===2&&text(v[1]))return 'id'
 if(v[0]==='local'&&v.length===2&&localKey(v[1])===key)return 'local'
 if(v[0]==='legacy'&&v.length===4&&digestOK(v[1])&&text(v[2])&&Number.isSafeInteger(v[3])&&v[3]>=0)return 'legacy'
 throw Error('Clave de entidad no válida')
}
export function rankBetween(before,after){
 if(before!=null&&(!Number.isSafeInteger(before)||before<0)||after!=null&&(!Number.isSafeInteger(after)||after<0))throw Error('Orden no válido')
 if(before==null&&after==null)return RANK_STEP
 if(before==null)return after>0?Math.floor(after/2):null
 if(after==null)return before<=Number.MAX_SAFE_INTEGER-RANK_STEP?before+RANK_STEP:null
 return after-before>1?before+Math.floor((after-before)/2):null
}
const keysExactly=(x,keys)=>record(x)&&Object.keys(x).length===keys.length&&keys.every(k=>own(x,k))
export function validateDescriptor(row){
 if(!keysExactly(row,['kind','key','parent','rank','payload','payloadDigest','digest'])||!kinds.has(row.kind)||typeof row.key!=='string'||!Number.isSafeInteger(row.rank)||row.rank<0||!record(row.payload)||!digestOK(row.payloadDigest)||!digestOK(row.digest))throw Error('Descriptor de entidad no válido')
 const type=keyType(row.key)
 if(row.kind==='root'){
  if(type!=='root'||row.parent!==null||row.rank!==0)throw Error('Raíz no válida')
 }else{
  if(type==='root')throw Error('Identidad reservada')
  const id=presentId(row.kind,row.payload)
  if(type==='id'&&idKey(id)!==row.key||type!=='id'&&id!==null)throw Error('Identidad no coincide con contenido')
  if(row.parent!==null&&(row.kind!=='plan'||keyType(row.parent)!=='id'))throw Error('Padre no válido')
  if(['macro','meso','cycle','plan','occurrence','day','custom','routine','methodPref','exercisePref'].includes(row.kind)&&type!=='id')throw Error('La entidad requiere su ID de dominio')
  if(row.kind==='cycle'&&own(row.payload,'plans'))throw Error('Los planes se guardan por separado')
 }
 return true
}
function rowDigestInput(row){return {kind:row.kind,key:row.key,parent:row.parent,rank:row.rank,payloadDigest:row.payloadDigest}}
export async function makeEntity({kind,key,parent=null,rank,payload}){
 const clean=jsonClone(payload),payloadDigest=await sha256(canonicalJSON(clean))
 const row={kind,key,parent,rank,payload:clean,payloadDigest,digest:''}
 row.digest=await sha256(canonicalJSON(rowDigestInput(row)))
 validateDescriptor(row)
 return row
}
export async function verifyEntity(input){
 // Own the input before asynchronous hashing, including no getters.
 const row=jsonClone(input)
 validateDescriptor(row)
 if(await sha256(canonicalJSON(row.payload))!==row.payloadDigest||await sha256(canonicalJSON(rowDigestInput(row)))!==row.digest)throw Error('Huella de entidad no válida')
 return true
}
export function assertV9(d){
 if(!record(d)||d.version!==9||!validBackup(d))throw Error('Diario v9 incompatible o inválido; conservar fuente sin transformar')
 return true
}
export function duplicateExecutionPlans(d){
 const seen=new Set(),duplicates=new Set()
 for(const s of d.sessions)if(s.sessionId&&s.pid){if(seen.has(s.pid))duplicates.add(s.pid);seen.add(s.pid)}
 return duplicates
}
export function validateLegacyMap(map,origin){
 if(!Array.isArray(map)||!digestOK(origin))throw Error('Mapa legacy no válido')
 const seen=new Set(),locations=new Set()
 for(const m of map){
  if(!keysExactly(m,['kind','key','sourceDigest','path','index'])||!kinds.has(m.kind)||m.kind==='root'||m.sourceDigest!==origin||!text(m.path)||!Number.isSafeInteger(m.index)||m.index<0||m.key!==legacyKey(m.sourceDigest,m.path,m.index))throw Error('Correspondencia legacy no válida')
  if(collections[m.path]!==m.kind)throw Error('Origen legacy no corresponde al tipo')
  const k=entityRef(m.kind,m.key),p=canonicalJSON([m.path,m.index])
  if(seen.has(k)||locations.has(p))throw Error('Correspondencia legacy duplicada')
  seen.add(k);locations.add(p)
 }
 return seen
}
// Exact persisted input; preserve original separately. No migrate()/prepare(), no
// new representation of old notes, no automatic new IDs written into the diary.
export async function importV9(raw){
 const d=parseStrictJSON(raw);assertV9(d)
 if(new TextDecoder('utf-8',{fatal:true}).decode(new TextEncoder().encode(raw))!==raw)throw Error('Texto fuente no UTF-8 reversible')
 const sourceDigest=await sha256(raw),semanticDigest=await sha256(canonicalJSON(d))
 const fields={},present=[],legacyMap=[],rows=[],refs=new Set()
 async function append(kind,key,parent,rank,payload){
  const ref=entityRef(kind,key);if(refs.has(ref))throw Error('Identidad duplicada: '+kind)
  refs.add(ref);rows.push(await makeEntity({kind,key,parent,rank,payload}))
 }
 async function add(path,value,index,parent=null,kind=collections[path]){
  const id=presentId(kind,value),key=id!==null?idKey(id):legacyKey(sourceDigest,path,index)
  if(id===null)legacyMap.push({kind,key,sourceDigest,path,index})
  const rank=(index+1)*RANK_STEP
  if(kind==='cycle'){
   const {plans,...rest}=value
   await append(kind,key,null,rank,rest)
   for(let j=0;j<plans.length;j++)await add('standalone',plans[j],j,key,'plan')
  }else await append(kind,key,parent,rank,value)
 }
 for(const [k,v] of Object.entries(d)){
  if(k==='libraryPrefs'&&record(v)){
   for(const name of ['methodPrefs','exercisePrefs']){
    const path='libraryPrefs.'+name
    present.push(path);for(let i=0;i<v[name].length;i++)await add(path,v[name][i],i)
   }
  }else if(own(collections,k)&&Array.isArray(v)){
   present.push(k);for(let i=0;i<v.length;i++)await add(k,v[i],i)
  }else fields[k]=v
 }
 await append('root','$root',null,0,{fields,collections:present.sort()})
 const snapshot={format:ENTITY_FORMAT,canonical:CANONICAL_FORMAT,origin:sourceDigest,legacyMap,rows}
 const rebuilt=await reconstruct(snapshot)
 if(await sha256(canonicalJSON(rebuilt))!==semanticDigest)throw Error('La reconstrucción no coincide con la fuente')
 return {snapshot,source:{raw,digest:sourceDigest,semanticDigest,byteCount:byteLength(raw),version:9}}
}
// Structural validation and reconstruction for trusted in-memory entity sets.
// Payload and descriptor hashes are verified by reconstruct(), never skipped
// for external inputs. This function is not itself a cryptographic verifier.
// `known` reúne registros y correspondencias ya comprobados que no se han modificado: no se repite su
// revisión individual ni se copian. La validación del diario resultante se hace siempre entera.
export function assemble(snapshot,known=null){
 const jsonOwn=known?x=>x:jsonClone
 if(!keysExactly(snapshot,['format','canonical','origin','legacyMap','rows'])||snapshot.format!==ENTITY_FORMAT||snapshot.canonical!==CANONICAL_FORMAT||!Array.isArray(snapshot.rows)||!digestOK(snapshot.origin))throw Error('Formato de entidades no válido')
 const legacy=known?.get(snapshot.legacyMap)??validateLegacyMap(snapshot.legacyMap,snapshot.origin)
 known?.set(snapshot.legacyMap,legacy)
 const refs=new Set(),sets=new Map(),used=new Set()
 for(const row of snapshot.rows){
  if(!known?.has(row)){validateDescriptor(row);known?.set(row,true)}
  const ref=entityRef(row.kind,row.key);if(refs.has(ref))throw Error('Identidad de almacenamiento duplicada')
  refs.add(ref)
  if(row.key.startsWith('["legacy"')&&!legacy.has(ref))throw Error('Falta correspondencia legacy')
  const bucket=entityRef(row.kind,row.parent)
  if(!sets.has(bucket))sets.set(bucket,[])
  sets.get(bucket).push(row)
 }
 function list(kind,parent=null){
  const bucket=entityRef(kind,parent),rs=(sets.get(bucket)||[]).slice().sort((a,b)=>a.rank-b.rank)
  for(let i=0;i<rs.length;i++){
   if(i&&rs[i-1].rank===rs[i].rank)throw Error('Orden ambiguo: '+kind)
   used.add(entityRef(rs[i].kind,rs[i].key))
  }
  return rs
 }
 const roots=list('root');if(roots.length!==1)throw Error('Debe existir una sola raíz')
 const root=roots[0].payload
 if(!keysExactly(root,['fields','collections'])||!record(root.fields)||!Array.isArray(root.collections)||new Set(root.collections).size!==root.collections.length||root.collections.some(k=>!own(collections,k)))throw Error('Colecciones de raíz no válidas')
 const d=jsonClone(root.fields)
 if(Object.keys(d).some(k=>own(collections,k)&&Array.isArray(d[k]))||record(d.libraryPrefs))throw Error('Colección de dominio almacenada indebidamente en raíz')
 const prefPaths=root.collections.filter(k=>k.startsWith('libraryPrefs.'))
 if(prefPaths.length){
  if(prefPaths.length!==2||own(d,'libraryPrefs'))throw Error('Representación ambigua de biblioteca')
  d.libraryPrefs={}
 }
 for(const path of root.collections){
  if(path.startsWith('libraryPrefs.')){
   d.libraryPrefs[path.split('.')[1]]=list(collections[path]).map(r=>jsonOwn(r.payload))
   continue
  }
  if(own(d,path))throw Error('Colección duplicada en raíz')
  if(path==='cycles')d.cycles=list('cycle').map(r=>({...jsonOwn(r.payload),plans:list('plan',r.key).map(p=>jsonOwn(p.payload))}))
  else d[path]=list(collections[path]).map(r=>jsonOwn(r.payload))
 }
 if(used.size!==refs.size)throw Error('Entidades huérfanas o colección no declarada')
 assertV9(d)
 return d
}
export function copySnapshot(input){
 // Own every row before asynchronous hashing. Do not retain aliases or combine
 // rows into one gigantic canonical string. The public contract is persisted JSON.
 const names=['format','canonical','origin','legacyMap','rows']
 if(!keysExactly(input,names)||![Object.prototype,null].includes(Object.getPrototypeOf(input))||Reflect.ownKeys(input).length!==names.length||names.some(k=>!Object.hasOwn(Object.getOwnPropertyDescriptor(input,k),'value')))throw Error('Formato de entidades no válido')
 if(!Array.isArray(input.rows)||Object.getPrototypeOf(input.rows)!==Array.prototype||Reflect.ownKeys(input.rows).length!==input.rows.length+1)throw Error('Lista de entidades no válida')
 const meta=jsonClone({format:input.format,canonical:input.canonical,origin:input.origin,legacyMap:input.legacyMap})
 const rows=[]
 for(let i=0;i<input.rows.length;i++){
  const d=Object.getOwnPropertyDescriptor(input.rows,String(i))
  if(!d?.enumerable||!Object.hasOwn(d,'value'))throw Error('Lista discontinua o accessor')
  rows.push(jsonClone(d.value))
 }
 return {...meta,rows}
}
export async function reconstruct(input){
 const snapshot=copySnapshot(input)
 for(const r of snapshot.rows)await verifyEntity(r)
 return assemble(snapshot)
}
export async function verifyImport(imported){
 if(!imported?.source||!imported?.snapshot)throw Error('Importación incompleta')
 const source=jsonClone(imported.source),snapshot=copySnapshot(imported.snapshot)
 if(source.version!==9||source.byteCount!==byteLength(source.raw)||source.digest!==await sha256(source.raw)||snapshot.origin!==source.digest)throw Error('Fuente original no coincide')
 // Recreate the initial map from frozen source; a semantically equal diary is
 // insufficient if anonymous identities were swapped or reassigned.
 const expected=await importV9(source.raw),reconstructed=await reconstruct(snapshot)
 const descriptors=x=>x.rows.map(r=>[r.kind,r.key,r.digest]).sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:a[1]<b[1]?-1:a[1]>b[1]?1:0)
 if(source.semanticDigest!==expected.source.semanticDigest||await sha256(canonicalJSON(reconstructed))!==source.semanticDigest||
 canonicalJSON(snapshot.legacyMap)!==canonicalJSON(expected.snapshot.legacyMap)||canonicalJSON(descriptors(snapshot))!==canonicalJSON(descriptors(expected.snapshot)))throw Error('Contenido o identidades no coinciden con origen')
 return true
}
