// Comprobación única de Aire: la misma en un ordenador y en GitHub Actions.
// npm run comprobar                      todo
// npm run comprobar -- --base=origin/main solo lo relacionado con los archivos cambiados
// npm run comprobar -- --archivos=app/Library.tsx --lista   muestra qué se elegiría
// npm run comprobar -- --base=origin/main --alcance  qué hace falta, para GitHub Actions; no necesita dependencias
// npm run comprobar -- --actualizar-deuda guarda el recuento de lint después de reducirlo
import {readFileSync as read,writeFileSync as write,appendFileSync as append,mkdirSync,existsSync} from 'node:fs'
import {spawn,execFileSync} from 'node:child_process'
import {availableParallelism} from 'node:os'
import {relative} from 'node:path'
import {summary} from './resumen.mjs'
import {scope} from './alcance.mjs'
import {diagnose} from './diagnostico.mjs'
const args=process.argv.slice(2),base=args.find(x=>x.startsWith('--base='))?.slice(7),debtFile='scripts/ci/deuda-lint.json'
const out='outputs/informe';mkdirSync(out+'/registros',{recursive:true})
const git=(...x)=>execFileSync('git',x,{encoding:'utf8',maxBuffer:1e8}).trim()
const files=args.find(x=>x.startsWith('--archivos='))?.slice(11)
const changed=files?files.split(','):base?git('diff','--name-only',base+'...HEAD').split('\n').filter(Boolean):null
const plan=scope(changed),{checks,chosen}=plan,none=plan.name==='documentación',all=plan.name==='completo'
if(args.includes('--alcance')){
 const line=k=>v=>process.env.GITHUB_OUTPUT?append(process.env.GITHUB_OUTPUT,k+'='+v+'\n'):console.log(k+'='+v)
 line('codigo')(none?'no':'si');line('pantallas')(plan.screens?'si':'no');line('motivo')(plan.why.replace(/\s+/g,' '))
 process.exit()
}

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
 // En un PR basta con los archivos cambiados: la deuda se compara archivo por archivo. En main se revisan todos.
 const target=plan.lint&&!args.includes('--actualizar-deuda')?plan.lint:['.'];if(!target.length)return
 const r=await run('lint',node,[bin('eslint/bin/eslint.js'),...target,'--quiet','--no-warn-ignored','-f','json'],{ok:(exit,log)=>exit<2&&log.trim().startsWith('[')})
 if(!r.ok)return
 const now=Object.fromEntries(JSON.parse(r.log.slice(0,r.log.lastIndexOf(']')+1)).filter(x=>x.errorCount).map(x=>[relative(process.cwd(),x.filePath),x.errorCount]).sort())
 if(args.includes('--actualizar-deuda')){write(debtFile,JSON.stringify(now,null,1)+'\n');return}
 const old=JSON.parse(read(debtFile,'utf8')),sum=x=>Object.values(x).reduce((a,b)=>a+b,0)
 const worse=Object.entries(now).filter(([f,n])=>n>(old[f]||0)).map(([f,n])=>f+': '+(old[f]||0)+' → '+n)
 r.note=plan.lint?'Lint de '+target.length+(target.length===1?' archivo cambiado: ':' archivos cambiados: ')+(worse.length?'aumentan los errores.':'sin errores nuevos.'):'Errores de lint anteriores: '+sum(old)+'. Ahora: '+sum(now)+'.'
 if(worse.length){r.ok=false;r.note+=' Aumentan en '+worse.join('; ');console.log('FALLO lint nuevo · '+worse.join('; '))}
}
if(!none){
 const jobs=[lint,()=>run('compilación',node,['scripts/run-framework.mjs','build']),()=>run('tipos',node,[bin('typescript/bin/tsc'),'--noEmit','--incremental','false']),...chosen.map(x=>()=>run(x.slice(8,-4),node,[x],{limit:90}))]
 // Se deja un núcleo libre: compilar, tipos y lint ya usan varios hilos.
 await Promise.all(Array.from({length:Math.max(2,availableParallelism()-1)},async()=>{while(jobs.length)await jobs.shift()()}))
}
const failed=results.filter(x=>!x.ok)
const command=x=>x.name==='compilación'?'npm run build':x.name==='tipos'?'npx tsc --noEmit':x.name==='lint'?'npx eslint . --quiet':'node scripts/'+x.name+'.mjs'
const report={commit:git('rev-parse','HEAD'),base:base||null,scope:plan.name,why:plan.why,available:checks.length,ran:chosen.length,skipped:checks.filter(x=>!chosen.includes(x)).map(x=>x.slice(8,-4)),
 results:results.map(({log,...x})=>x.ok?x:{...x,command:command(x),...diagnose(log)})}
write(out+'/informe.json',JSON.stringify(report,null,1))
write(out+'/resumen.md',summary({report,changed:changed||[],titles:base?git('log','--no-merges','--format=%s',base+'..HEAD').split('\n').filter(Boolean):[]}))
console.log(failed.length?'\nFALLAN '+failed.length+': '+failed.map(x=>x.name).join(', '):'\nTodo correcto · '+results.length+' comprobaciones')
process.exit(failed.length?1:0)
