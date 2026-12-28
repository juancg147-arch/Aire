// Cerradura del entorno de pruebas: una clave larga que solo tiene Juan.
// GitHub deriva de ella un valor y Cloudflare lo guarda como secreto. La clave no se almacena en Cloudflare.
const bytes=x=>new TextEncoder().encode(x),hex=x=>[...new Uint8Array(x)].map(n=>n.toString(16).padStart(2,'0')).join('')
const mac=async(key,text)=>hex(await crypto.subtle.sign('HMAC',await crypto.subtle.importKey('raw',bytes(key),{name:'HMAC',hash:'SHA-256'},false,['sign']),bytes(text)))
// Sin atajos al comparar: el tiempo no revela cuánto se ha acertado.
const same=(a,b)=>{if(a.length!==b.length)return false;let n=0;for(let i=0;i<a.length;i++)n|=a.charCodeAt(i)^b.charCodeAt(i);return n===0}
export const COOKIE='__Host-aire-pruebas',DAYS=30
const LIFE=DAYS*86400,valid=lock=>/^[0-9a-f]{64}$/.test(lock||'')
export const derive=key=>mac(key.trim(),'aire-pruebas/cerradura/1')
// Una clave corta o repetitiva se podría adivinar.
export const strong=key=>{const x=(key||'').trim();return x.length>=20&&x.length<=200&&new Set(x).size>=10}
export async function opens(key,lock){return valid(lock)&&strong(key)&&same(await derive(key),lock)}
export async function session(lock,now=Date.now()/1000){
 const until=Math.floor(now)+LIFE
 return COOKIE+'='+until+'.'+await mac(lock,'sesion/'+until)+'; Path=/; Max-Age='+LIFE+'; Secure; HttpOnly; SameSite=Lax'
}
// Devuelve los segundos que quedan de sesión; 0 si no vale.
export async function remaining(header,lock,now=Date.now()/1000){
 if(!valid(lock))return 0
 const found=(header||'').split(';').map(x=>x.trim()).filter(x=>x.startsWith(COOKIE+'='))
 const [,until,sign]=found.length===1&&/^(\d{10})\.([0-9a-f]{64})$/.exec(found[0].slice(COOKIE.length+1))||[]
 const left=Number(until)-now
 if(!sign||!(left>0)||left>LIFE+60)return 0
 return same(await mac(lock,'sesion/'+until),sign)?left:0
}
