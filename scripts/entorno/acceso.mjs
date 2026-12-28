// Comprueba la credencial que Cloudflare Access añade tras identificar a la persona.
// https://developers.cloudflare.com/cloudflare-one/identity/authorization-cookie/validating-json/
const decode=x=>Uint8Array.from(atob(x.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))
const json=x=>JSON.parse(new TextDecoder().decode(decode(x)))
let keys={team:'',at:0,list:[]}
async function key(team,kid,load,now){
 const find=()=>keys.team===team&&keys.list.find(x=>x.kid===kid)
 // Una clave desconocida solo provoca otra consulta pasado un minuto.
 if(!find()&&(keys.team!==team||now-keys.at>60)||now-keys.at>3600){
  const r=await load('https://'+team+'/cdn-cgi/access/certs')
  if(!r.ok)return null
  keys={team,at:now,list:(await r.json()).keys||[]}
 }
 return find()||null
}
export async function allowed(token,{team,audience},{load=x=>fetch(x),now=Date.now()/1000}={}){
 if(!token||!audience||!/^[a-z0-9-]+\.cloudflareaccess\.com$/.test(team||''))return false
 try{
  const [head,body,signature,extra]=token.split('.')
  if(!signature||extra!==undefined)return false
  const {alg,kid}=json(head),claims=json(body)
  if(alg!=='RS256'||claims.iss!=='https://'+team||![claims.aud].flat().includes(audience)||!(claims.exp>now)||claims.nbf>now+60)return false
  const jwk=await key(team,kid,load,now);if(!jwk)return false
  const imported=await crypto.subtle.importKey('jwk',{kty:'RSA',n:jwk.n,e:jwk.e,alg:'RS256',ext:true},{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify'])
  return await crypto.subtle.verify('RSASSA-PKCS1-v1_5',imported,decode(signature),new TextEncoder().encode(head+'.'+body))
 }catch{return false}
}
