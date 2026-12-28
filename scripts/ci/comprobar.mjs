// Comprobación única de Aire: la misma en un ordenador y en GitHub Actions.
// npm run comprobar                      todo
// npm run comprobar -- --base=origin/main solo lo relacionado con los archivos cambiados
// npm run comprobar -- --archivos=app/Library.tsx --lista   muestra qué se elegiría
// npm run comprobar -- --actualizar-deuda guarda el recuento de lint después de reducirlo
import {readFileSync as read,readdirSync,writeFileSync as write,mkdirSync,existsSync} from 'node:fs'
import {spawn,execFileSync} from 'node:child_process'
import {availableParallelism} from 'node:os'
import {dirname,join,normalize,relative} from 'node:path'
import {summary} from './resumen.mjs'
const args=process.argv.slice(2),base=args.find(x=>x.startsWith('--base='))?.slice(7),debtFile='scripts/ci/deuda-lint.json'
const out='outputs/informe';mkdirSync(out+'/registros',{recursive:true})
const git=(...x)=>execFileSync('git',x,{encoding:'utf8',maxBuffer:1e8}).trim()
const files=args.find(x=>x.startsWith('--archivos='))?.slice(11)
const changed=files?files.split(','):base?git('diff','--name-only',base+'...HEAD').split('\n').filter(Boolean):null
const code=x=>!/\.(md|txt)$/.test(x)&&!x.startsWith('docs/')
// Un cambio en dependencias, compilación o en esta herramienta obliga a comprobarlo todo.
const global=x=>/^(package(-lock)?\.json|tsconfig\.json|vite\.config\.ts|next\.config\.ts|\.npmrc|\.openai\/|\.github\/|scripts\/ci\/|scripts\/vite\/|vendor\/)/.test(x)
const all=!changed||changed.some(global),none=!!changed&&!changed.some(code)

// Archivos de los que depende una prueba: importaciones y rutas que lee.
const cache=new Map()
function needs(file){
 if(cache.has(file))return cache.get(file)
 const found=new Set([file]);cache.set(file,found)
 for(const [,text] of read(file,'utf8').matchAll(/['"`]([^'"`\n]{2,160})['"`]/g)){
  for(const at of text.startsWith('.')?[normalize(join(dirname(file),text)),normalize(text)]:/^(app|scripts|drizzle|worker|db|public|lib)\//.test(text)?[text]:[]){
   const hit=['','.tsx','.ts','.mjs','.js','/index.ts','/route.ts'].map(x=>at+x).find(x=>!x.startsWith('..')&&/\.\w+$/.test(x)&&existsSync(x))
   if(hit&&!found.has(hit)){for(const x of /\.(tsx?|mjs|js)$/.test(hit)?needs(hit):[hit])found.add(x)}
  }
 }
 return found
}
const checks=readdirSync('scripts').filter(x=>/^check-.*\.mjs$/.test(x)).map(x=>'scripts/'+x)
// Las pruebas de Aire en curso se ejecutan siempre; las históricas, si algo suyo cambia.
const always=x=>/check-aire-/.test(x)
const closure=file=>{const seen=new Set(),queue=[file];while(queue.length)for(const x of needs(queue.pop()))if(!seen.has(x)){seen.add(x);if(/\.(tsx?|mjs|js)$/.test(x))queue.push(x)}return seen}
const chosen=none?[]:all?checks:checks.filter(x=>{if(always(x))return true;const files=closure(x);return changed.some(y=>files.has(y))})

if(args.includes('--lista')){console.log(chosen.length+' de '+checks.length+'\n'+chosen.map(x=>x.slice(8,-4)).join(' '));process.exit()}

const results=[]
const run=(name,cmd,argv,{limit=240,ok=code=>code===0}={})=>new Promise(done=>{
 const start=Date.now();let log='';const p=spawn(cmd,argv,{env:{...process.env,FORCE_COLOR:'0',NO_COLOR:'1'}})
 p.stdout.on('data',x=>log+=x);p.stderr.on('data',x=>log+=x)
 const stop=setTimeout(()=>{log+='\nTiempo agotado: '+limit+' s';p.kill('SIGKILL')},limit*1000)
 p.on('close',exit=>{clearTimeout(stop);const row={name,ok:!!ok(exit,log),seconds:Math.round((Date.now()-start)/100)/10,log};results.push(row)
  write(out+'/registros/'+name.replace(/[^\wáéíóúñ-]+/gi,'-')+'.txt',log);console.log((row.ok?'OK    ':'FALLO ')+name+' · '+row.seconds+' s');if(!row.ok)console.log(log.split('\n').slice(-25).join('\n'));done(row)})
})
const node=process.execPath,bin=x=>'node_modules/'+x
async function lint(){
 const r=await run('lint',node,[bin('eslint/bin/eslint.js'),'.','--quiet','-f','json'],{ok:(exit,log)=>exit<2&&log.trim().startsWith('[')})
 if(!r.ok)return
 const now=Object.fromEntries(JSON.parse(r.log.slice(0,r.log.lastIndexOf(']')+1)).filter(x=>x.errorCount).map(x=>[relative(process.cwd(),x.filePath),x.errorCount]).sort())
 if(args.includes('--actualizar-deuda')){write(debtFile,JSON.stringify(now,null,1)+'\n');return}
 const old=JSON.parse(read(debtFile,'utf8')),sum=x=>Object.values(x).reduce((a,b)=>a+b,0)
 const worse=Object.entries(now).filter(([f,n])=>n>(old[f]||0)).map(([f,n])=>f+': '+(old[f]||0)+' → '+n)
 r.note='Errores de lint anteriores: '+sum(old)+'. Ahora: '+sum(now)+'.'
 if(worse.length){r.ok=false;r.note+=' Aumentan en '+worse.join('; ');console.log('FALLO lint nuevo · '+worse.join('; '))}
}
if(!none){
 const jobs=[()=>run('compilación',node,['scripts/run-framework.mjs','build']),()=>run('tipos',node,[bin('typescript/bin/tsc'),'--noEmit','--incremental','false']),lint,...chosen.map(x=>()=>run(x.slice(8,-4),node,[x],{limit:90}))]
 // Se deja un núcleo libre: compilar, tipos y lint ya usan varios hilos.
 await Promise.all(Array.from({length:Math.max(2,availableParallelism()-1)},async()=>{while(jobs.length)await jobs.shift()()}))
}
const failed=results.filter(x=>!x.ok)
const report={commit:git('rev-parse','HEAD'),base:base||null,scope:none?'documentación':all?'completo':'relacionado',available:checks.length,ran:chosen.length,results:results.map(({log,...x})=>x)}
write(out+'/informe.json',JSON.stringify(report,null,1))
write(out+'/resumen.md',summary({report,changed:changed||[],titles:base?git('log','--no-merges','--format=%s',base+'..HEAD').split('\n').filter(Boolean):[]}))
console.log(failed.length?'\nFALLAN '+failed.length+': '+failed.map(x=>x.name).join(', '):'\nTodo correcto · '+results.length+' comprobaciones')
process.exit(failed.length?1:0)
