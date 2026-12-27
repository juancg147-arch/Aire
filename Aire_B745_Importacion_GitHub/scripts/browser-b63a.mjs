// Isolated visual QA for B6.3a. All account data and responses are fictitious.
// This directory is never published and never connects to a real Aire.
import {fixture} from './b4-fixture.mjs'
import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from 'node:fs'
const root='../b63-validation-preview/dist/'
mkdirSync(root,{recursive:true})
const d=fixture(),old=structuredClone(d)
d.preferences='Preferencias ficticias de la revisión actual';old.preferences='Preferencias ficticias de la revisión anterior';old.sessions.pop()
const data=JSON.stringify({uid:'aire-b63av-qa',rev:2,log:d,revisions:[{rev:1,body:JSON.stringify(old),capturedAt:Math.floor(Date.now()/1000),reason:'migration',protected:true}]}).replaceAll('<','\\u003c')
const mock=`<aside style="padding:10px;background:#dcece4;display:flex;gap:12px;flex-wrap:wrap"><strong>Ensayo con cuenta ficticia</strong><span id="rev"></span></aside>
<script>
const key='b63av-qa-test1',initial=${data};
const load=()=>JSON.parse(localStorage.getItem(key)||JSON.stringify(initial)),save=x=>{localStorage.setItem(key,JSON.stringify(x));show()},show=()=>document.getElementById('rev').textContent='Revisión simulada '+load().rev;
async function digest(s){const v=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return Array.from(new Uint8Array(v),n=>n.toString(16).padStart(2,'0')).join('')}
const native=window.fetch.bind(window);
window.fetch=async (url,opt={})=>{
 if(typeof url!=='string'||!url.startsWith('/api/log'))return native(url,opt)
 const x=load(),q=new URL(url,'https://synthetic.invalid').searchParams;
 if(opt.method==='POST'){
  const p=JSON.parse(opt.body);if(p.expectedUid!==x.uid)return Response.json({},{status:403});if(p.rev!==x.rev)return Response.json({},{status:409});
  x.revisions.push({rev:x.rev,body:JSON.stringify(x.log),capturedAt:Math.floor(Date.now()/1000),reason:'automatic',protected:false});x.rev++;x.log=p.log;save(x);
  return Response.json({uid:x.uid,operationId:p.operationId,rev:x.rev,latestRev:x.rev})
 }
 if(q.has('history'))return Response.json({uid:x.uid,currentRev:x.rev,revisions:x.revisions.map(({body,...r})=>({...r,bytes:new TextEncoder().encode(body).length})).reverse()});
 if(q.has('revision')){
  const r=x.revisions.find(r=>r.rev===Number(q.get('revision')));if(!r)return Response.json({},{status:404});
  return Response.json({uid:x.uid,currentRev:x.rev,rev:r.rev,raw:r.body,digest:await digest(r.body),restorable:true,integrity:'unchecked'})
 }
 if(q.get('recovery')==='1'){const r=x.revisions.at(-1);return Response.json({uid:x.uid,rev:r?.rev??null,log:r?JSON.parse(r.body):null})}
 return Response.json({uid:x.uid,rev:x.rev,log:x.log});
};show();
</script>`
const shell=readFileSync('public/offline.html','utf8')
writeFileSync(root+'sync.html',shell.replace('<div id="root">',mock+'<div id="root">'))
copyFileSync('../Aire_B63a_Validada.html',root+'demo.html')
for(const p of ['offline.html','aire-sw.js','version.txt'])copyFileSync('public/'+p,root+p)
writeFileSync(root+'index.html','<!doctype html><html lang="es"><meta charset="utf-8"><title>Aire · Prueba aislada</title><a href="/sync.html">Aire con cuenta ficticia</a> · <a href="/demo.html">Aire local</a></html>')
