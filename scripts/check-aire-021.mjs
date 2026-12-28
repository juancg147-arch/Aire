// AIRE-021 · Aire como aplicación: archivos, versión nueva sin interrumpir, pantalla encendida y acceso público mínimo.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {newVersion,idle,firstTry,keepAwake} from '../app/app-shell.mjs'
const read=p=>readFileSync(p,'utf8'),png=p=>{const b=readFileSync(p);assert.equal(b.toString('latin1',1,4),'PNG');return b.readUInt32BE(16)+'x'+b.readUInt32BE(20)}
const m=JSON.parse(read('public/manifest.webmanifest'));assert.equal(m.display,'standalone');assert.equal(m.start_url,'/');assert.equal(m.scope,'/')
for(const i of m.icons)assert.equal(png('public'+i.src),i.sizes)
for(const dir of ['public','scripts/entorno/iconos'])assert.equal(png(dir+'/icono-180.png'),'180x180')
assert.match(read('app/layout.tsx'),/viewportFit:'cover'/)
const v=(body,x={})=>async()=>({ok:true,redirected:false,json:async()=>body,...x})
assert.equal(await newVersion(v({shell:'b'}),'a'),'b');assert.equal(await newVersion(v({shell:'a'}),'a'),'')
assert.equal(await newVersion(v({shell:'b'},{ok:false}),'a'),'');assert.equal(await newVersion(v({shell:'b'},{redirected:true}),'a'),'');assert.equal(await newVersion(async()=>{throw Error()},'a'),'');assert.equal(await newVersion(v({shell:'b'}),''),'')
// Solo se abre sola sin nada a medias.
const calm={latest:{sessions:[{done:true}]}};assert.equal(idle(calm,false),true);assert.equal(idle(calm,true),false);assert.equal(idle({},false),false);assert.equal(idle({latest:{sessions:[{done:false}]}},false),false)
for(const k of ['pending','busy','action','inflight','conflict','localConflict','locked','offline','editorOpen','hasReview'])assert.equal(idle({...calm,[k]:true},false),false,k)
const box=new Map(),store={getItem:k=>box.get(k)??null,setItem:(k,x)=>box.set(k,x)};assert.equal(firstTry('b',store),true);assert.equal(firstTry('b',store),false,'nunca en bucle');assert.equal(firstTry('c',{getItem(){throw Error()}}),false)
// Pantalla encendida: se pide, se recupera al volver y se suelta al parar.
const events={},locks=[];Object.defineProperty(globalThis,'navigator',{configurable:true,value:{wakeLock:{request:async()=>{const x={on:true,addEventListener(_,f){x.drop=()=>{x.on=false;f()}},async release(){x.drop()}};locks.push(x);return x}}}})
globalThis.document={hidden:false,addEventListener:(n,f)=>events[n]=f,removeEventListener:n=>delete events[n]}
const turn=()=>new Promise(r=>setImmediate(r)),stop=keepAwake();await turn();assert.equal(locks.length,1);document.hidden=true;locks[0].drop();events.visibilitychange();await turn();assert.equal(locks.length,1)
document.hidden=false;events.visibilitychange();await turn();assert.equal(locks.length,2);stop();await turn();assert(!locks.some(x=>x.on));assert(!events.visibilitychange)
// En el entorno de pruebas, sin entrar solo se ven nombre e iconos.
const server=read('scripts/entorno/servidor.mjs');assert.match(server,/const PUBLIC=\['\/manifest\.webmanifest','\/icono-180\.png','\/icono-192\.png','\/icono-512\.png'\]/)
console.log('OK Aire como aplicación: iconos, versión nueva sin interrumpir y pantalla encendida.')
