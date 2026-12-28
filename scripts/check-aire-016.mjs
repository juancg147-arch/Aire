// AIRE-016 · La copia sin red se genera del código actual y sustituye a la anterior sin tocar el diario.
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {shellId,shellHtml,shellWorker,offlineShell} from './offline-shell.mjs'
const id=shellId();assert.match(id,/^[0-9a-f]{12}$/);assert.equal(shellId(),id,'el mismo código da el mismo identificador')
const html=(await shellHtml(id)).replace(/\\x([0-9A-F]{2})/g,(_,x)=>String.fromCharCode(parseInt(x,16)))
assert(html.startsWith('<!doctype html><html lang="es" data-aire-shell="'+id+'">'))
for(const text of ['También trabaja','Práctica sin instrumento'])assert(html.includes(text),'falta lo actual: '+text)
assert(html.includes('/aire-sw.js?v=')&&html.includes('"'+id+'"'),'la copia busca su propia versión')
assert.equal(JSON.parse(offlineShell().config().define.__AIRE_SHELL__),id,'la aplicación y la copia comparten identificador')
const code=shellWorker(id);assert(!code.includes('b745'))
// Quien tenía la versión anterior: se instala la nueva, se retira solo la copia de inicio antigua.
const make=x=>new Map(x),stores=make([['aire-b745-shell-1',make([])],['otra-cosa',make([])]]),listeners={}
let response=new Response('<html data-aire-shell="b745">')
vm.runInNewContext(code,{URL,Response,location:{origin:'https://synthetic.invalid'},self:{addEventListener:(k,f)=>listeners[k]=f,skipWaiting:async()=>{},clients:{claim:async()=>{}}},fetch:async()=>response,
 caches:{keys:async()=>[...stores.keys()],delete:async x=>stores.delete(x),open:async x=>{if(!stores.has(x))stores.set(x,make([]));return {put:async(k,v)=>stores.get(x).set(k,v),match:async k=>stores.get(x).get(k)}}}})
const fire=name=>{let p;listeners[name]({waitUntil:x=>p=x});return p}
await assert.rejects(fire('install'));assert(stores.has('aire-b745-shell-1'),'si falla la descarga, se conserva la copia que había')
response=new Response(html);await fire('install');await fire('activate')
assert.deepEqual([...stores.keys()].sort(),['aire-'+id+'-shell-1','otra-cosa']);assert.equal(stores.get('aire-'+id+'-shell-1').size,1)
console.log('OK La copia sin red corresponde al código actual, se renueva y no toca nada más.')
