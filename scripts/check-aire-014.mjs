// AIRE-014 · La puerta del entorno de pruebas: solo entra quien Cloudflare Access ha identificado.
import assert from 'node:assert/strict'
import {allowed,person} from './entorno/acceso.mjs'
const team='equipo.cloudflareaccess.com',audience='aplicacion',email='persona@example.com',now=2e9,b=x=>Buffer.from(typeof x==='string'?x:JSON.stringify(x)).toString('base64url')
const make=()=>crypto.subtle.generateKey({name:'RSASSA-PKCS1-v1_5',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['sign','verify'])
const [good,other]=await Promise.all([make(),make()]),jwk={...await crypto.subtle.exportKey('jwk',good.publicKey),kid:'k1'}
const sign=async(claims={},{key=good,head={alg:'RS256',kid:'k1'}}={})=>{const text=b(head)+'.'+b({iss:'https://'+team,aud:[audience],email,exp:now+60,...claims});return text+'.'+Buffer.from(await crypto.subtle.sign('RSASSA-PKCS1-v1_5',key.privateKey,new TextEncoder().encode(text))).toString('base64url')}
let loads=0;const load=async url=>{loads++;assert.equal(url,'https://'+team+'/cdn-cgi/access/certs');return Response.json({keys:[jwk]})}
const who=await person(' Persona@Example.com '),enter=(token,config={team,audience,who})=>allowed(token,config,{load,now})
assert.equal(await enter(await sign()),true);assert.equal(await enter(await sign()),true);assert.equal(loads,1,'la clave se reutiliza')
for(const [why,token] of Object.entries({
 'sin credencial':null,'texto cualquiera':'a.b.c','otra aplicación':await sign({aud:['otra']}),'otro equipo':await sign({iss:'https://otro.cloudflareaccess.com'}),
 caducada:await sign({exp:now-1}),'otra persona':await sign({email:'otra@example.com'}),'sin correo':await sign({email:undefined}),'sin caducidad':await sign({exp:undefined}),'firma ajena':await sign({},{key:other}),'sin firma':(await sign({},{head:{alg:'none',kid:'k1'}})),
 manipulada:(await sign()).replace(/\.[^.]+\./,'.'+b({iss:'https://'+team,aud:[audience],email,exp:now+9999})+'.')
}))assert.equal(await enter(token),false,why)
const token=await sign()
for(const config of [{},{team,who},{audience,who},{team,audience},{team,audience,who:'todos'},{team:'malo.example.com',audience,who},{team:team+'/x',audience,who}])assert.equal(await enter(token,config),false,'sin configurar no entra nadie')
console.log('OK Sin acceso configurado o sin credencial válida no se muestra nada.')
