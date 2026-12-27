// Temporary synthetic browser QA. Keep out of the shipped public/ tree.
import {build} from 'esbuild'
import {writeFileSync,readFileSync,copyFileSync,mkdirSync} from 'node:fs'
const root='../b62-validation-preview/dist/'
mkdirSync(root,{recursive:true})
const script=await build({stdin:{resolveDir:process.cwd(),contents:`
import {openDevice,deviceStore,deviceRecord,prepareShell} from './app/replica.mjs'
import {fixture} from './scripts/b4-fixture.mjs'
const out=document.querySelector('output'),show=x=>out.textContent+=x+'\\n'
async function check(){
 const uid='QA-'+crypto.randomUUID(),base=fixture(),store=deviceStore(await openDevice())
 const grant=await store.allow(uid,{rev:3,log:base})
 show('IndexedDB abierto')
 const mk=key=>({base,storage:key,uid,rev:3}),a=mk('A'),b=mk('B')
 await Promise.all([store.commit(grant,deviceRecord(a,{...base,preferences:'A'},true)),store.commit(grant,deviceRecord(b,{...base,preferences:'B'},true))])
 const second=deviceStore(await openDevice())
 if((await second.snapshot()).branches.length!==2)throw Error('Falló la recuperación de dos ediciones')
 show('Dos borradores recuperados en una segunda conexión a IndexedDB')
 a.rev=4;await store.commit(grant,deviceRecord(a,{...base,preferences:'A'},false))
 const x=await second.snapshot()
 if(x.branches.length!==1||x.head.rev!==4||x.branches[0].log.preferences!=='B')throw Error('Confirmación de rama incorrecta')
 show('Revisión confirmada sin eliminar el otro borrador')
 await second.revoke(grant)
 if(await store.snapshot())throw Error('Acceso revocado aún disponible')
 show('Revocación confirmada')
 await prepareShell()
 show('Inicio sin red instalado y verificado en Cache Storage')
}
check().catch(e=>show('Aviso de prueba · '+e.message))
`},write:false,bundle:true,format:'iife',platform:'browser',minify:true})
writeFileSync(root+'qa.html','<!doctype html><html lang="es"><meta charset="utf-8"><title>Aire · Prueba aislada</title><style>body{font:18px system-ui;color:#164139;padding:2rem}output{white-space:pre-wrap;line-height:2}</style><h1>Aire · B6.2</h1><output></output><script>'+script.outputFiles[0].text.replaceAll('</script','<\\/script')+'</script></html>')
for(const p of ['offline.html','aire-sw.js','version.txt'])copyFileSync('public/'+p,root+p)
copyFileSync('../Aire_B62_Validada.html',root+'index.html')
const shell=readFileSync(root+'offline.html','utf8')
const mock=`<aside style="padding:10px;background:#dcece4;display:flex;flex-wrap:wrap;gap:8px;align-items:center;"><strong>Ensayo con cuenta ficticia</strong><button id="wire">Desconectar</button><button id="remote">Editar en otro dispositivo</button><span id="rev"></span></aside>
<script>
const key='b62-qa-demo',wire=document.getElementById('wire'),rev=document.getElementById('rev')
const loadQA=()=>JSON.parse(localStorage.getItem(key)||'{"uid":"aire-qa-62","rev":0,"log":null}')
function saveQA(x){localStorage.setItem(key,JSON.stringify(x));showQA()}
const down=()=>localStorage.getItem('qa-down')==='yes'
function showQA(){wire.textContent=down()?'Reconectar':'Desconectar';rev.textContent='Cuenta de prueba · revisión '+loadQA().rev}
wire.onclick=()=>{localStorage.setItem('qa-down',down()?'no':'yes');showQA();window.dispatchEvent(new Event(down()?'offline':'online'))}
document.getElementById('remote').onclick=()=>{let x=loadQA();if(!x.log)return;x.log.preferences='Anotación del iPad';x.rev++;saveQA(x)}
const native=window.fetch.bind(window)
window.fetch=async (url,opt={})=>{
 if(url!=='/api/log')return native(url,opt)
 if(down())throw new TypeError('Red de prueba desconectada')
 let x=loadQA()
 if(opt.method!=='POST')return Response.json(x)
 const body=JSON.parse(opt.body)
 if(body.expectedUid!==x.uid)return Response.json({},{status:403})
 if(body.rev!==x.rev)return Response.json({},{status:409})
 x.log=body.log;x.rev++;saveQA(x)
 return Response.json({uid:x.uid,operationId:body.operationId,rev:x.rev,latestRev:x.rev})
}
showQA()
</script>`
writeFileSync(root+'sync.html',shell.replace('<div id="root">',mock+'<div id="root">'))
copyFileSync(root+'index.html',root+'demo.html')
writeFileSync(root+'index.html','<!doctype html><html lang="es"><meta charset="utf-8"><title>Aire · Prueba aislada</title><a href="/qa.html">Validación del dispositivo</a> · <a href="/demo.html">Aire local</a> · <a href="/sync.html">Aire con cuenta ficticia</a></html>')
