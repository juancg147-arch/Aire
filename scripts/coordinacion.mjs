// Panel de coordinación de Aire. Lee issues, PR y comentarios de GitHub; no guarda nada propio.
// node scripts/coordinacion.mjs             muestra el panel
// node scripts/coordinacion.mjs --publicar  lo escribe en el issue #17, entre sus dos marcas
// Procedimiento y formato de los comentarios: docs/COORDINACION.md
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {pathToFileURL} from 'node:url'

export const PANEL=17,REGISTER='Autorizaciones de Juan'
export const START='<!-- panel:inicio -->',END='<!-- panel:fin -->'
const HOUR=36e5,QUIET=24
const app=x=>x?.performed_via_github_app?.slug||null
// Todos escriben con la cuenta de Juan: lo que distingue a un agente es la aplicación que registra GitHub.
export const author=x=>x.user?.type==='Bot'?'automático':({claude:'Claude','chatgpt-codex-connector':'ChatGPT/Codex'})[app(x)]||(app(x)?app(x):'Juan')
// Un PR puede llegar sin aplicación registrada: entonces decide el prefijo de la rama.
export const origin=p=>author(p)!=='Juan'?author(p):/^claude\//.test(p.head.ref)?'Claude':/^(codex|docs)\//.test(p.head.ref)?'ChatGPT/Codex':'Juan'
// Quita lo citado y el código: una regla citada no es una conformidad ni una autorización.
const plain=x=>String(x||'').replace(/```[\s\S]*?```/g,'').split('\n').filter(l=>!/^\s*>/.test(l)).join('\n')
const labels=x=>(x.labels||[]).map(l=>l.name)
const cell=x=>String(x??'').replace(/<!--|-->/g,'').replace(/\|/g,'\\|').replace(/@/g,'@\u200b').replace(/\s+/g,' ').trim()
const cut=(x,n)=>{const t=cell(x);return t.length>n?t.slice(0,n-1).trimEnd()+'…':t}
const refs=x=>[...String(x).matchAll(/#(\d+)/g)].map(m=>+m[1])
const same=(a,b)=>a.startsWith(b)||b.startsWith(a)

// «Responsable: …», «Zonas: …» en el cuerpo del issue. Si se repite, vale la última.
export function field(body,name){
 const found=[...plain(body).matchAll(new RegExp('(?:^|\\n|\\. )[-*\\s]*(?:'+name+')\\s*:\\**[ \\t]*([^\\n]+)','gi'))].at(-1)?.[1]
 return found?found.split(/\.\s+\*\*/)[0].replace(/\*\*/g,'').replace(/\.$/,'').trim():''
}
export const needs=body=>{const line=plain(body).match(/Depende de\s*:\**\s*([^\n]*)/i)?.[1]||'';return refs(line)}
// Último dictamen: «Conforme en SHA» o «No conforme en SHA», al principio de una línea.
export function verdict(comments,family){
 let last=null
 for(const c of comments){
  const who=author(c);if(who===family||who==='automático')continue
  const m=plain(c.body).match(/^[\s*_#-]*(no )?conforme en[\s*:]*`?([0-9a-f]{7,40})\b/im)
  if(m)last={ok:!m[1],sha:m[2],who,url:c.html_url}
 }
 return last
}
// Autorizaciones: las de Juan valen en cualquier issue; las transmitidas, solo en el registro.
export function authorizations(comments,register,owner){
 const out=[]
 for(const c of comments){
  const at=+c.issue_url.split('/').pop(),who=author(c),direct=who==='Juan'&&c.user?.login===owner
  if(!direct&&(at!==register||who==='automático'||who==='Juan'))continue
  for(const line of plain(c.body).split('\n')){
   const m=line.match(/^[\s*_#-]*(no autorizo|no autorizado|autorizo|autorizado|retirado)\b[\s*:]*(.*)$/i);if(!m)continue
   const listed=refs(m[2].split('·')[0]),targets=listed.length?listed:at===register?[]:[at]
   if(targets.length)out.push({targets,yes:/^autoriz/i.test(m[1]),text:m[2],direct,who,date:c.created_at,url:c.html_url})
  }
 }
 return out
}
// La revisión automática de Codex orienta, pero no es la conformidad que exige AGENTS.md.
export function automatic(comments,sha){
 for(const c of [...comments].reverse()){
  if(!/^chatgpt-codex-connector/.test(c.user?.login||''))continue
  const m=c.body?.match(/<!-- codex-review-state:v1 (\{.*?\}) -->/);if(!m)continue
  let x;try{x=JSON.parse(m[1]).code_review}catch{continue}
  if(x?.commit_sha!==sha)return ''
  return x.status!=='completed'?'en marcha':x.has_unresolved_findings?'con hallazgos':'sin hallazgos'
 }
 return ''
}
export function requests(comments){
 const open=[]
 for(const c of comments){
  const text=plain(c.body),at=c.issue_url.split('/').pop()
  if(/^[\s*_#-]*resuelto\b/im.test(text)){for(let i=open.length;i--;)if(open[i].at===at)open.splice(i,1)}
  for(const m of text.matchAll(/^[\s*_#-]*solicitud (?:para|→|->) ([^:\n]{2,40}):\**\s*(.+)$/gim))open.push({at,to:m[1],text:m[2],from:author(c),url:c.html_url})
 }
 return open
}
export function model({issues,comments,pulls,owner,now}){
 const byIssue=Map.groupBy([...comments].sort((a,b)=>a.created_at.localeCompare(b.created_at)),c=>+c.issue_url.split('/').pop())
 const talk=n=>byIssue.get(n)||[],openNumbers=new Set(issues.filter(x=>x.state==='open').map(x=>x.number))
 const register=issues.find(x=>!x.pull_request&&x.title===REGISTER)?.number||0
 const prs=pulls.map(p=>{
  const issue=refs(plain(p.body).match(/^.*\bIssue\s+#\d+/im)?.[0]||'')[0]||null,task=issues.find(x=>x.number===issue&&!x.pull_request)
  // Cuenta también lo que bloquea a su issue.
  const names=labels(p),family=origin(p),v=verdict(talk(p.number),family),waits=[...new Set([...needs(p.body),...(task?.blockedBy||[])])].filter(n=>n!==p.number&&openNumbers.has(n))
  const runs=p.checks||[],bad=runs.filter(r=>/failure|timed_out|cancelled|action_required|startup_failure/.test(r.conclusion||'')),busy=runs.some(r=>r.status!=='completed')
  const ci=bad.length?'fallan':busy?'en marcha':runs.some(r=>r.conclusion==='success')?'verde':'sin resultado'
  const current=v&&same(p.head.sha,v.sha),fix=[]
  if(p.mergeable===false)fix.push('conflicto con main')
  if(bad.length)fix.push('pruebas en rojo: '+bad.map(r=>r.name).join(', '))
  if(current&&!v.ok)fix.push('objeciones de '+v.who)
  const blocked=waits.length>0||names.includes('bloqueado')
  const ready=!p.draft&&p.mergeable===true&&ci==='verde'&&!!current&&v.ok&&!blocked
  return {number:p.number,title:p.title,draft:p.draft,sha:p.head.sha.slice(0,7),branch:p.head.ref,files:p.files||[],updated:p.updated_at,family,ci,fix,blocked,waits,ready,
   review:!p.draft&&!current?(v?'cambió desde '+v.sha.slice(0,7):'sin dictamen'):'',issue,auto:automatic(talk(p.number),p.head.sha)}
 })
 const tasks=issues.filter(x=>!x.pull_request&&x.state==='open'&&x.number!==PANEL&&x.number!==register).map(x=>{
  const names=labels(x),mine=prs.filter(p=>p.issue===x.number),waits=[...new Set([...(x.blockedBy||[]),...needs(x.body)])].filter(n=>openNumbers.has(n))
  let state=['referencia','aplazado','bloqueado','en curso','disponible'].find(n=>names.includes(n))||'sin clasificar'
  if(state==='disponible'&&waits.length)state='bloqueado'
  const moved=[x.updated_at,...mine.map(p=>p.updated)].sort().at(-1)
  return {number:x.number,title:x.title,state,decide:names.includes('decisión de Juan')?field(x.body,'Decide')||'ver el issue':'',
   // Cuenta como respuesta lo que Juan escriba a mano después de hacerle la pregunta, con las palabras que sean.
   answer:names.includes('decisión de Juan')?talk(x.number).filter(c=>author(c)==='Juan'&&c.user?.login===owner&&x.askedAt&&c.created_at>x.askedAt).at(-1)?.html_url||'':'',owner:field(x.body,'Responsable'),zones:field(x.body,'Zonas(?: de escritura| reservadas)?'),
   branch:field(x.body,'Rama'),prs:mine.map(p=>p.number),waits,moved,quiet:state==='en curso'&&now-new Date(moved)>QUIET*HOUR}
 })
 const overlaps=[]
 for(let i=0;i<prs.length;i++)for(let j=i+1;j<prs.length;j++){
  const a=prs[i],b=prs[j],files=a.files.filter(f=>b.files.includes(f))
  if(files.length)overlaps.push({a:a.number,b:b.number,files,ordered:a.waits.includes(b.number)||b.waits.includes(a.number)})
 }
 // Primero los PR de los que dependen otros.
 const weight=p=>prs.filter(x=>x.waits.includes(p.number)).length
 return {prs,tasks,overlaps,weight,ready:prs.filter(p=>p.ready).sort((a,b)=>weight(b)-weight(a)||a.number-b.number),register,
  auth:authorizations(comments,register,owner).sort((a,b)=>b.date.localeCompare(a.date)),requests:requests([...byIssue.values()].flat().sort((a,b)=>a.created_at.localeCompare(b.created_at))).filter(r=>openNumbers.has(+r.at)),
  done:issues.filter(x=>!x.pull_request&&x.state==='closed'&&now-new Date(x.closed_at)<7*24*HOUR).sort((a,b)=>b.closed_at.localeCompare(a.closed_at))}
}
const day=x=>new Date(x).toLocaleString('es-ES',{timeZone:'Europe/Madrid',day:'numeric',month:'numeric',hour:'2-digit',minute:'2-digit'})
const list=x=>x.map(n=>'#'+n).join(', ')
const other=family=>family==='Claude'?'Codex o ChatGPT':family==='ChatGPT/Codex'?'Claude':'cualquiera'
export function render(m,now){
 const out=[],add=(...x)=>out.push(...x),section=(title,rows,none)=>add('','**'+title+'**','',...(rows.length?rows:[none]))
 const decide=m.tasks.filter(t=>t.decide&&!t.answer).sort((a,b)=>a.number-b.number),answered=m.tasks.filter(t=>t.answer),work=m.tasks.filter(t=>['en curso','disponible','bloqueado'].includes(t.state)),rank={'disponible':0,'en curso':1,'bloqueado':2}
 add('## Para Juan')
 section('Integrar, en este orden',m.ready.map((p,i)=>`${i+1}. #${p.number} · ${cut(p.title,90)}${decide.some(t=>t.number===p.issue)?` · su tarea tiene una decisión pendiente, #${p.issue}`:''}`),'Nada preparado ahora.')
 section('Decidir',decide.map(t=>`- #${t.number} · ${cut(t.title,70)} — ${cut(t.decide,320)}`),'Nada pendiente.')
 add('','Para responder, comenta en ese mismo issue: **Autorizo**, **No autorizo** o lo que haga falta.')
 add('','## Para los agentes')
 if(answered.length)section('Juan ha respondido: aplicarlo y quitar la etiqueta',answered.map(t=>`- #${t.number} · ${cut(t.title,70)} · [respuesta](${t.answer})`))
 section('Revisar (trabajo siempre autorizado), por orden de utilidad',m.prs.filter(p=>p.review).sort((a,b)=>(b.ci==='verde')-(a.ci==='verde')||m.weight(b)-m.weight(a)||a.number-b.number).map(p=>`- #${p.number} \`${p.sha}\` · revisa ${other(p.family)} · ${p.review} · pruebas: ${p.ci}${p.auto?' · Codex automático: '+p.auto:''}${p.waits.length?' · espera a '+list(p.waits):''}`),'Ninguna revisión pendiente.')
 section('Corregir, por su autor',m.prs.filter(p=>p.fix.length).map(p=>`- #${p.number} · ${cell(p.fix.join('; '))}`),'Nada.')
 section('Tareas',work.length?['| Issue | Estado | Responsable | PR o rama | Zonas de escritura | Espera a |','| --- | --- | --- | --- | --- | --- |',...work.sort((a,b)=>rank[a.state]-rank[b.state]||a.number-b.number).map(t=>
  `| #${t.number} ${cut(t.title,60)} | ${t.state}${t.quiet?' · sin movimiento desde '+day(t.moved)+', se puede relevar':''} | ${cut(t.owner,50)||'—'} | ${list(t.prs)||cut(t.branch,60)||'—'} | ${cut(t.zones,140)||'—'} | ${list(t.waits)||(t.decide&&!t.answer?'Juan':'—')} |`)]:[],'Ninguna.')
 section('PR que tocan los mismos archivos',m.overlaps.map(o=>`- #${o.a} y #${o.b}: ${o.files.slice(0,4).map(f=>'`'+f+'`').join(', ')}${o.files.length>4?' y '+(o.files.length-4)+' más':''}${o.ordered?' · orden ya declarado':' · **acordar el orden**'}`),'Ninguno.')
 section('Solicitudes abiertas',m.requests.map(r=>`- [#${r.at}](${r.url}) · para ${cut(r.to,40)}, de ${r.from}: ${cut(r.text,200)}`),'Ninguna.')
 section('Últimas autorizaciones'+(m.register?` (registro en #${m.register})`:''),m.auth.slice(0,8).map(a=>`- [${day(a.date)}](${a.url}) · ${a.yes?'Autorizado':'**No autorizado o retirado**'} ${list(a.targets)} · ${a.direct?'escrito por Juan':'transmitido por '+a.who}`),'Ninguna registrada.')
 section('Terminadas en los últimos 7 días',m.done.length?[m.done.slice(0,15).map(x=>'#'+x.number).join(', ')+(m.done.length>15?' y '+(m.done.length-15)+' más':'')]:[],'Ninguna.')
 const rest=(s,t)=>{const x=m.tasks.filter(y=>y.state===s&&!y.decide);if(x.length)add('',`${t}: ${list(x.map(y=>y.number))}.`)}
 rest('aplazado','Aplazadas');rest('referencia','De consulta');rest('sin clasificar','**Sin clasificar, poner etiqueta**')
 add('','_Calculado el '+day(now)+' (hora de Madrid) con `scripts/coordinacion.mjs`. No editar a mano entre las marcas._')
 return out.join('\n')
}
export function place(body,panel){
 const a=body.indexOf(START),b=body.indexOf(END)
 if(a<0||b<a||body.indexOf(START,a+1)>=0)throw Error('El issue #'+PANEL+' no tiene las dos marcas del panel: no se escribe nada.')
 return body.slice(0,a+START.length)+'\n'+panel+'\n'+body.slice(b)
}

async function main(){
 const run=promisify(execFile),repo=process.env.GITHUB_REPOSITORY||'juancg147-arch/Aire'
 const gh=async(path,...more)=>JSON.parse((await run('gh',['api','repos/'+repo+path,...more],{maxBuffer:1e9})).stdout)
 const all=async path=>(await gh(path+(path.includes('?')?'&':'?')+'per_page=100','--paginate','--slurp')).flat()
 const [issues,comments,open]=await Promise.all([all('/issues?state=all'),all('/issues/comments'),all('/pulls?state=open')])
 const pulls=[]
 // De uno en uno: GitHub limita las peticiones simultáneas.
 for(const {number} of open){
  let p=await gh('/pulls/'+number)
  for(let i=0;i<3&&p.mergeable===null;i++){await new Promise(r=>setTimeout(r,2000));p=await gh('/pulls/'+number)}
  const [files,checks]=await Promise.all([all('/pulls/'+number+'/files'),gh('/commits/'+p.head.sha+'/check-runs?per_page=100')])
  pulls.push({...p,performed_via_github_app:issues.find(x=>x.number===number)?.performed_via_github_app,files:files.map(f=>f.filename),checks:checks.check_runs})
 }
 for(const x of issues)if(x.state==='open'&&x.issue_dependencies_summary?.blocked_by)x.blockedBy=(await all('/issues/'+x.number+'/dependencies/blocked_by')).filter(y=>y.state==='open').map(y=>y.number)
 // Cuándo se hizo cada pregunta: la última vez que se puso la etiqueta.
 for(const x of issues)if(x.state==='open'&&labels(x).includes('decisión de Juan'))x.askedAt=(await all('/issues/'+x.number+'/events')).filter(e=>e.event==='labeled'&&e.label?.name==='decisión de Juan').at(-1)?.created_at||''
 const now=Date.now(),panel=render(model({issues,comments,pulls,owner:repo.split('/')[0],now}),now)
 if(!process.argv.includes('--publicar')){console.log(panel);return}
 // Se vuelve a leer el cuerpo justo antes de escribir, para no pisar otro cambio.
 const {body}=await gh('/issues/'+PANEL)
 const next=place(body,panel),child=execFile('gh',['api','-X','PATCH','repos/'+repo+'/issues/'+PANEL,'--input','-','--silent'])
 let error='';child.stderr.on('data',x=>error+=x);child.stdin.end(JSON.stringify({body:next}))
 const code=await new Promise(r=>child.on('close',r));if(code)throw Error('No se pudo publicar: '+error)
 console.log('Panel publicado en #'+PANEL)
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)main().catch(e=>{console.error(e.message);process.exit(1)})
