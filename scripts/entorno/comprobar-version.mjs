// AIRE-056 · Comprueba una versión concreta de Aire con datos sintéticos, en esta máquina. No despliega ni usa credenciales.
// node scripts/entorno/comprobar-version.mjs --version=SHA [--anterior=SHA] [--sin-pantalla]
// Actualiza de la anterior a la nueva sobre la misma base ficticia, vuelve atrás y comprueba que no se pierde nada.
import {execFileSync,spawn,spawnSync} from 'node:child_process'
import {createHash,randomUUID} from 'node:crypto'
import {cpSync,existsSync,mkdirSync,mkdtempSync,readFileSync as read,readdirSync,rmSync,writeFileSync as write} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {isDeepStrictEqual} from 'node:util'
import {pathToFileURL} from 'node:url'

const git=(args,cwd='.')=>execFileSync('git',args,{cwd,encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim()
// Un nombre de rama se fija a su commit: el informe siempre dice qué se probó de verdad.
export function commitOf(ref,cwd='.'){
 if(!/^[\w./^~-]+$/.test(ref||'')||ref.startsWith('-'))throw Error('Versión no válida: '+ref)
 try{return git(['rev-parse','--verify','--quiet',ref+'^{commit}'],cwd)}catch{throw Error('No existe la versión '+ref+'. Probar antes: git fetch origin')}
}
export const STEPS=['Identificación','Actualización','Dos dispositivos','Vuelta atrás','Recorrido en pantalla']
// Lo que falta o se omite nunca parece aprobado.
export function report({next,before,steps,migrations}){
 const by=n=>steps.find(x=>x.name===n),failed=STEPS.filter(n=>by(n)?.ok===false),missing=STEPS.filter(n=>!by(n)||by(n).ok==null)
 const title=failed.length?'No apta: falla '+failed.join(', ').toLowerCase():missing.length?'Incompleta: falta '+missing.join(', ').toLowerCase():'Apta en local'
 return ['# '+title,'','| | Versión | Commit | Dependencias |','| --- | --- | --- | --- |',...[['Comprobada',next],['Anterior',before]].map(([k,x])=>`| ${k} | ${x.text} | \`${x.sha}\` | \`${x.lock}\` |`),'',
  '| Paso | Resultado | Detalle |','| --- | --- | --- |',...STEPS.map(n=>{const x=by(n);return `| ${n} | ${x?.ok===true?'Correcto':x?.ok===false?'**Falla**':'Sin hacer'} | ${String(x?.detail||'—').replace(/\|/g,'\\|').replace(/\s+/g,' ').slice(0,400)} |`}),'',
  migrations.length?'**Cambia la base de datos:** '+migrations.join(', ')+'. Antes de publicarla hacen falta una copia y la autorización de Juan.':'No cambia la base de datos.','',
  'No prueba iPhone ni iPad reales, Cloudflare ni el diario de Juan. No autoriza a integrar ni a publicar.'].join('\n')+'\n'
}
const home=resolve('outputs/versiones'),lock=dir=>createHash('sha256').update(read(join(dir,'package-lock.json'))).digest('hex').slice(0,12)
const run=(cwd,cmd,args)=>{const r=spawnSync(cmd,args,{cwd,encoding:'utf8',maxBuffer:1e8,env:{...process.env,AIRE_D1:'',WRANGLER_SEND_METRICS:'false'}});if(r.status)throw Error(cmd+' '+args.join(' ')+' · '+(r.stdout+r.stderr).trim().split('\n').slice(-6).join(' '));return r.stdout}
// Copia aparte de ese commit exacto, con sus propias dependencias y compilación. Si ya se preparó, se reutiliza.
function prepare(sha){
 const dir=join(home,sha.slice(0,12)),done=join(dir,'outputs/entorno/.preparada')
 if(existsSync(done)&&read(done,'utf8')===sha&&!git(['status','--porcelain','--untracked-files=no'],dir))return dir
 if(!existsSync(dir))git(['worktree','add','--detach',dir,sha])
 git(['checkout','--quiet','--detach','--force',sha],dir)
 if(!existsSync(join(dir,'scripts/entorno/preparar.mjs')))throw Error('La versión '+sha.slice(0,7)+' es anterior al entorno de pruebas: no se puede comprobar así.')
 if(!existsSync(join(dir,'node_modules'))){
  if(existsSync('node_modules')&&lock('.')===lock(dir))cpSync('node_modules',join(dir,'node_modules'),{recursive:true,verbatimSymlinks:true})
  else run(dir,'npm',['run','install:ci'])
 }
 run(dir,'npm',['run','build']);run(dir,'npm',['run','entorno:preparar']);write(done,sha);return dir
}
async function describe(dir,sha){const {version}=await import(pathToFileURL(join(dir,'scripts/entorno/version.mjs'))),here=process.cwd();try{process.chdir(dir);return {sha,lock:lock(dir),...version()}}finally{process.chdir(here)}}

async function main(){
 const option=k=>process.argv.find(x=>x.startsWith('--'+k+'='))?.slice(k.length+3)
 if(!option('version'))throw Error('Falta --version=SHA')
 const sha=commitOf(option('version')),old=commitOf(option('anterior')||sha+'^1');if(sha===old)throw Error('La versión anterior es la misma.')
 mkdirSync(home,{recursive:true});console.log('Preparando '+old.slice(0,7)+' y '+sha.slice(0,7));const beforeDir=prepare(old),nextDir=prepare(sha)
 const before=await describe(beforeDir,old),next=await describe(nextDir,sha),names=d=>readdirSync(join(d,'drizzle')).filter(x=>x.endsWith('.sql')),migrations=names(nextDir).filter(x=>!names(beforeDir).includes(x))
 const data=mkdtempSync(join(tmpdir(),'aire-version-')),steps=[];let server,url
 const stop=async()=>{if(!server)return;const p=server;server=null;if(p.exitCode===null){const end=new Promise(r=>p.on('close',r));p.kill('SIGTERM');await end}}
 const start=async dir=>{
  await stop();const cwd=join(dir,'outputs/entorno'),cli=join(dir,'node_modules/wrangler/bin/wrangler.js'),port=11000+Math.floor(Math.random()*9000);url='http://127.0.0.1:'+port
  run(cwd,process.execPath,[cli,'d1','migrations','apply','DB','--config','wrangler.json','--local','--persist-to',data])
  const p=server=spawn(process.execPath,[cli,'dev','--config','wrangler.json','--local','--persist-to',data,'--ip','127.0.0.1','--port',String(port),'--inspector-port','0','--var','AIRE_LOCAL:1'],{cwd,env:{...process.env,CI:'1',WRANGLER_SEND_METRICS:'false'},stdio:'ignore'})
  for(let i=0;i<240;i++){if(p.exitCode!==null)throw Error('El servidor se cerró al arrancar');const r=await fetch(url+'/prueba/version').catch(()=>null);if(r?.ok)return r.json();await new Promise(r=>setTimeout(r,250))}
  throw Error('El servidor no contestó en 60 s')
 }
 const diary=async()=>{const r=await fetch(url+'/api/log');if(!r.ok)throw Error('Leer el diario: '+r.status);return r.json()}
 const save=(from,change)=>{const log=structuredClone(from.log);change(log);return fetch(url+'/api/log',{method:'POST',headers:{'content-type':'application/json','x-aire':'1'},body:JSON.stringify({expectedUid:from.uid,rev:from.rev,operationId:randomUUID(),log})})}
 // Que el servidor acepte no basta: se relee y debe estar exactamente lo enviado.
 const stored=async(from,change,why)=>{const sent=structuredClone(from.log);change(sent);must((await save(from,change)).ok,why);const x=await diary();must(isDeepStrictEqual(x.log,sent),why+': dice guardar y no conserva lo enviado');return x}
 const note=text=>log=>{log.sessions.at(-1).takeaway=text},kept=x=>x.log.sessions.at(-1).takeaway
 const must=(ok,why)=>{if(!ok)throw Error(why)}
 const step=async(name,f)=>{try{steps.push({name,ok:true,detail:await f()})}catch(e){steps.push({name,ok:false,detail:e.message});throw e}finally{const x=steps.at(-1);console.log((x.ok?'OK    ':'FALLO ')+name+' · '+x.detail)}}
 let last
 try{
  await step('Identificación',async()=>{
   const a=await start(beforeDir);must(sha!==old&&before.sha.startsWith(a.commit),'la anterior dice ser '+a.commit)
   const {previewFixture}=await import(pathToFileURL(join(beforeDir,'scripts/preview-fixture.mjs'))),{today}=await import(pathToFileURL(join(beforeDir,'app/model.js')))
   must((await fetch(url+'/prueba/reiniciar',{method:'POST',headers:{'x-aire':'1'},body:JSON.stringify(previewFixture(today()))})).ok,'no se cargan los ejemplos')
   last=await stored(await diary(),note('Anotado en la anterior'),'la anterior no guarda')
   const b=await start(nextDir);must(next.sha.startsWith(b.commit),'la nueva dice ser '+b.commit);return a.commit+' → '+b.commit
  })
  await step('Actualización',async()=>{const x=await diary();must(x.rev===last.rev&&isDeepStrictEqual(x.log,last.log),'el diario cambia al actualizar');return x.log.sessions.length+' sesiones iguales, revisión '+x.rev})
  await step('Dos dispositivos',async()=>{
   const phone=await diary(),tablet=await diary();await stored(phone,note('Desde el iPhone'),'no guarda el primero')
   const late=await save(tablet,note('Desde el iPad, con datos antiguos'));must(late.status===409,'un dispositivo atrasado debe recibir un conflicto y recibe '+late.status);must(kept(await diary())==='Desde el iPhone','el atrasado pisa lo anterior')
   last=await stored(await diary(),note('Desde el iPad, al día'),'no guarda el segundo al ponerse al día');return 'el atrasado no pisa al otro y puede continuar'
  })
  await step('Vuelta atrás',async()=>{
   await start(beforeDir);const x=await diary();must(isDeepStrictEqual(x.log,last.log),'la anterior no lee igual lo guardado con la nueva');last=await stored(x,note('Tras volver atrás'),'la anterior ya no guarda')
   await start(nextDir);must(isDeepStrictEqual((await diary()).log,last.log),'no se puede volver a la nueva');return 'se conserva lo registrado con la nueva, y se puede volver a ella'
  })
  await stop()
  if(!process.argv.includes('--sin-pantalla'))// Siempre Chromium: el recorrido solo prueba el uso sin conexión con ese motor.
  await step('Recorrido en pantalla',async()=>{const r=spawnSync(process.execPath,['scripts/entorno/recorrido.cjs'],{cwd:nextDir,encoding:'utf8',maxBuffer:1e8,env:{...process.env,AIRE_NAVEGADOR:'chromium'}});const out=(r.stdout+r.stderr).trim().split('\n');must(!r.status,out.filter(x=>/FALLO|Error/.test(x))[0]||out.at(-1));return out.filter(x=>x.startsWith('OK')).length+' comprobaciones con iPhone e iPad simulados, sin conexión y recuperación de borradores'})
 }catch{}finally{await stop();rmSync(data,{recursive:true,force:true})}
 const text=report({next,before,steps,migrations}),file=join(home,'informe-'+sha.slice(0,7)+'.md');write(file,text);console.log('\n'+text+'\n'+file);if(!text.startsWith('# Apta'))process.exitCode=1
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)main().catch(e=>{console.error(e.message);process.exit(1)})
