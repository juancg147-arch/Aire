// Canonical format aire-json-1. For persisted JSON, not transient React objects.
// Deterministic lexicographic UTF-16 property order; JSON numeric representation;
// dense arrays, no coercion, accessors, symbols, prototypes or unsafe keys.
export const CANONICAL_FORMAT='aire-json-1'
export const CHUNK_BYTES=128*1024
const encoder=new TextEncoder(),decoder=new TextDecoder('utf-8',{fatal:true})
const dangerous=new Set(['__proto__','constructor','prototype'])
const maxDepth=128
export function canonicalJSON(value){
 const seen=new Set()
 function walk(v,depth){
  if(depth>maxDepth)throw Error('JSON demasiado anidado')
  if(v===null||typeof v==='string'||typeof v==='boolean')return JSON.stringify(v)
  if(typeof v==='number'){if(!Number.isFinite(v))throw Error('Número no JSON');return JSON.stringify(v)}
  if(typeof v!=='object')throw Error('Valor no JSON')
  if(seen.has(v))throw Error('Referencia circular')
  seen.add(v)
  try{
   if(Array.isArray(v)){
    if(Object.getPrototypeOf(v)!==Array.prototype||Reflect.ownKeys(v).length!==v.length+1)throw Error('Array no JSON')
    const parts=[]
    for(let i=0;i<v.length;i++){
     const d=Object.getOwnPropertyDescriptor(v,String(i))
     if(!d?.enumerable||!Object.hasOwn(d,'value'))throw Error('Array discontinuo o accessor')
     parts.push(walk(d.value,depth+1))
    }
    return '['+parts.join(',')+']'
   }
   if(![Object.prototype,null].includes(Object.getPrototypeOf(v)))throw Error('Objeto no JSON')
   const keys=Reflect.ownKeys(v)
   if(keys.some(k=>typeof k!=='string'||dangerous.has(k)))throw Error('Clave no admitida')
   return '{'+keys.sort().map(k=>{
    const d=Object.getOwnPropertyDescriptor(v,k)
    if(!d?.enumerable||!Object.hasOwn(d,'value'))throw Error('Propiedad no JSON')
    return JSON.stringify(k)+':'+walk(d.value,depth+1)
   }).join(',')+'}'
  }finally{seen.delete(v)}
 }
 return walk(value,0)
}
// JSON.parse alone silently overwrites duplicate member names; detect these even
// when escaped spellings differ. Parse syntax first, then scan keys of each object.
export function parseStrictJSON(raw){
 if(typeof raw!=='string')throw Error('Se requiere texto JSON')
 const value=JSON.parse(raw);let i=0
 const ws=()=>{while(i<raw.length&&' \t\r\n'.includes(raw[i]))i++}
 function string(){
  const start=i++;while(i<raw.length){const c=raw[i++];if(c==='\\')i++;else if(c==='"')return JSON.parse(raw.slice(start,i))}
  throw Error('Cadena incompleta')
 }
 function scan(depth){
  if(depth>maxDepth)throw Error('JSON demasiado anidado')
  ws();const c=raw[i]
  if(c==='{'){
   i++;ws();const keys=new Set()
   if(raw[i]==='}'){i++;return}
   while(true){ws();const k=string();if(dangerous.has(k)||keys.has(k))throw Error('Clave duplicada o peligrosa');keys.add(k);ws();i++;scan(depth+1);ws();if(raw[i++]==='}')return}
  }
  if(c==='['){
   i++;ws();if(raw[i]===']'){i++;return}
   while(true){scan(depth+1);ws();if(raw[i++]===']')return}
  }
  if(c==='"'){string();return}
  while(i<raw.length&&!',[\]} \t\r\n'.includes(raw[i]))i++
 }
 scan(0);ws();if(i!==raw.length)throw Error('JSON no íntegro')
 canonicalJSON(value)
 return value
}
export const jsonClone=value=>JSON.parse(canonicalJSON(value))
export const byteLength=text=>encoder.encode(text).length
export async function sha256(data){
 const b=typeof data==='string'?encoder.encode(data):data
 const h=await globalThis.crypto.subtle.digest('SHA-256',b)
 return Array.from(new Uint8Array(h),n=>n.toString(16).padStart(2,'0')).join('')
}
export const digestOK=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x)
export async function encodePayload(value,chunkBytes=CHUNK_BYTES){
 if(!Number.isSafeInteger(chunkBytes)||chunkBytes<1||chunkBytes>CHUNK_BYTES)throw Error('Tamaño de fragmento no válido')
 const raw=canonicalJSON(value),b=encoder.encode(raw),chunks=[]
 for(let i=0;i<b.length;i+=chunkBytes)chunks.push({seq:chunks.length,data:b.slice(i,i+chunkBytes)})
 return {format:CANONICAL_FORMAT,digest:await sha256(b),byteCount:b.length,chunkCount:chunks.length,chunkBytes,chunks}
}
export async function decodePayload(p){
 if(!p||p.format!==CANONICAL_FORMAT||!digestOK(p.digest)||!Number.isSafeInteger(p.byteCount)||p.byteCount<1||!Number.isSafeInteger(p.chunkBytes)||p.chunkBytes<1||p.chunkBytes>CHUNK_BYTES||!Number.isSafeInteger(p.chunkCount)||p.chunkCount!==Math.ceil(p.byteCount/p.chunkBytes)||!Array.isArray(p.chunks)||p.chunks.length!==p.chunkCount)throw Error('Manifiesto de fragmentos no válido')
 // Validate lengths BEFORE allocation, do not trust claimed byte count alone.
 for(let i=0;i<p.chunks.length;i++){
  const c=p.chunks[i],expected=i===p.chunkCount-1?p.byteCount-i*p.chunkBytes:p.chunkBytes
  if(!c||c.seq!==i||!(c.data instanceof Uint8Array)||c.data.length!==expected)throw Error('Fragmentos incompletos o fuera de orden')
 }
 const b=new Uint8Array(p.byteCount);let off=0
 for(const c of p.chunks){b.set(c.data,off);off+=c.data.length}
 if(await sha256(b)!==p.digest)throw Error('Huella de fragmentos no válida')
 const text=decoder.decode(b),v=parseStrictJSON(text)
 if(canonicalJSON(v)!==text)throw Error('Payload no canónico')
 return v
}
