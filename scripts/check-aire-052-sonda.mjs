// AIRE-052 · La sonda distingue una pasarela que sanea de una que se deja engañar, y no prueba sitios con datos.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

const probe=new Function('module','window',readFileSync('scripts/sites-sonda.js','utf8')+';return module.exports')({},undefined)
const site=({trusts=false,data=false}={})=>async(path,o)=>{
 const fake=o.headers['oai-authenticated-user-id'],uid=trusts&&fake?fake:o.credentials==='omit'?null:'propio'
 const status=uid?200:401,text=!uid?'{"message":"Inicia sesión"}':JSON.stringify({uid,currentRev:data?3:0,revisions:[]})
 return {status,text:async()=>text}
}
assert((await probe(site())).every(x=>x.resultado==='PASA'))
const bad=await probe(site({trusts:true}));assert.equal(bad.filter(x=>x.resultado==='FALLA').length,bad.length)
await assert.rejects(probe(site({data:true})),/tiene datos/)
await assert.rejects(probe(async()=>({status:401,text:async()=>'{}'})),/Sin sesión/)
console.log('OK AIRE-052: sonda de identidad de la réplica')
