// Recorre la aplicación en Chromium y WebKit, de dos en dos. Uso: node scripts/ci/recorridos.mjs [--navegadores=chromium] [--a-la-vez=2]
// Se repite una vez, y se dice, solo si Aire no llegó a ejecutarse. Un fallo de Aire o sin causa confirmada no se repite.
import {spawn} from 'node:child_process'
import {mkdirSync,writeFileSync as write} from 'node:fs'
import {basename} from 'node:path'
import {browserTests} from './alcance.mjs'
import {diagnose} from './diagnostico.mjs'
import {screens} from './resumen.mjs'
const option=(k,v)=>process.argv.find(x=>x.startsWith('--'+k+'='))?.split('=')[1]||v
const engines=option('navegadores','chromium,webkit').split(','),out='outputs/capturas',report='outputs/informe-pantallas';mkdirSync(report,{recursive:true})
// Los más largos primero, para que ninguno quede solo al final.
const weight=x=>/recorrido|026/.test(x)?0:/011|009/.test(x)?1:2
const jobs=browserTests().flatMap(test=>engines.map(engine=>({test,engine,name:engine+' · '+basename(test,'.cjs')}))).sort((a,b)=>weight(a.test)-weight(b.test)),results=[]
const attempt=({test,engine,name})=>new Promise(done=>{
 const dir=out+'/'+engine;mkdirSync(dir,{recursive:true})
 const start=Date.now();let log='';const p=spawn(process.execPath,[test,dir],{env:{...process.env,AIRE_NAVEGADOR:engine,AIRE_DETALLE:'1'}})
 p.stdout.on('data',x=>log+=x);p.stderr.on('data',x=>log+=x)
 const stop=setTimeout(()=>{log+='\nTiempo agotado: 240 s';p.kill('SIGKILL')},240e3)
 p.on('close',code=>{clearTimeout(stop);write(out+'/'+name.replace(/ · /,'-')+'.txt',log);done({name,ok:code===0,seconds:Math.round((Date.now()-start)/1000),log})})
})
async function run(job){
 let r=await attempt(job),d=r.ok?null:diagnose(r.log)
 if(d?.kind==='infraestructura'){const first=d.message;r=await attempt(job);d=r.ok?null:diagnose(r.log);r.retried=first}
 const command='AIRE_NAVEGADOR='+job.engine+' node '+job.test
 results.push({name:r.name,ok:r.ok,seconds:r.seconds,...(r.retried?{retried:r.retried}:{}),...(d?{command,...d}:{})})
 console.log((r.ok?'OK    ':'FALLO ')+r.name+' · '+r.seconds+' s'+(r.retried?' · segundo intento':''));if(d)console.log(d.tail.join('\n'))
}
await Promise.all(Array.from({length:+option('a-la-vez',2)},async()=>{while(jobs.length)await run(jobs.shift())}))
write(report+'/informe.json',JSON.stringify(results,null,1));write(report+'/resumen.md',screens(results))
process.exit(results.some(x=>!x.ok)?1:0)
