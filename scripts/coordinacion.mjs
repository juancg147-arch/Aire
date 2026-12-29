// Panel de coordinación de Aire. Lee issues, PR y comentarios de GitHub; no guarda nada propio.
// node scripts/coordinacion.mjs             muestra el panel
// node scripts/coordinacion.mjs --publicar  lo escribe en el issue #17, entre sus dos marcas, si algo ha cambiado
// node scripts/coordinacion.mjs --pendiente=Claude      solo lo que puede hacer esa familia; «Nada pendiente» si no hay nada
// node scripts/coordinacion.mjs --tomar=N --como="Claude · Tema" --rama=claude/tema   reserva una tarea disponible
// node scripts/coordinacion.mjs --revisar=N             pide la revisión automática de un PR, una vez por versión y con tope
// Procedimiento y formato de los comentarios: docs/COORDINACION.md
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {pathToFileURL} from 'node:url'

export const unstarted=message=>/^The job was not started because .*(payments have failed|spending limit)/i.test(message||'')
export const PANEL=17,REGISTER='Autorizaciones de Juan'
export const START='<!-- panel:inicio -->',END='<!-- panel:fin -->'
const HOUR=36e5,QUIET=24
// Revisiones automáticas por PR. Después decide una revisión a mano: corregir y volver a pedir no puede ser un ciclo sin fin.
export const ROUNDS=3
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
const depends=body=>plain(body).match(/Depende de\s*:\**\s*([^\n]*)/i)?.[1]?.split(' · ')[0]||''
export const needs=body=>refs(depends(body))
// «Depende de» con algo que no es un número ni «ninguno»: no se puede comprobar, así que bloquea.
export const unclear=body=>{const x=depends(body).replace(/[*_`]/g,'').trim();return !!x&&!refs(x).length&&!/^(ninguno|ninguna|nada|no)\b/i.test(x)}
// Un requisito solo está cumplido si consta: PR fusionado o issue cerrado como terminado.
export function met(x){
 if(!x)return 'no se encuentra'
 if(x.state==='open')return 'abierto'
 if(x.pull_request)return x.pull_request.merged_at?'':'cerrado sin integrar'
 return x.state_reason==='completed'?'':'cerrado sin terminar'
}
// Último dictamen, al principio de una línea: «Conforme en SHA» o «No conforme en SHA». Una objeción a una versión no la tapa
// otra conformidad de esa misma versión: hace falta «Objeciones resueltas en SHA», también de otra familia.
export function verdict(comments,family){
 let last=null,settled=null
 for(const c of comments){
  const who=author(c);if(who===family||who==='automático')continue
  for(const m of plain(c.body).matchAll(/^[\s*_#-]*(no conforme|conforme|objeciones resueltas) en[\s*:]*`?([0-9a-f]{7,40})\b/gim)){
   const kind=m[1].toLowerCase(),sha=m[2]
   if(kind.startsWith('objeciones')){settled={sha,date:c.created_at};if(last&&!last.ok&&same(last.sha,sha))last={...last,ok:true,who,url:c.html_url}}
   else if(kind==='conforme'&&last&&!last.ok&&same(last.sha,sha))continue
   else last={ok:kind==='conforme',sha,who,url:c.html_url}
  }
 }
 return last&&{...last,settled}
}
// Autorizaciones: las de Juan valen en cualquier issue; las transmitidas, solo en el registro.
export function authorizations(comments,register,owner){
 const out=[]
 for(const c of comments){
  const at=+c.issue_url.split('/').pop(),who=author(c),direct=who==='Juan'&&c.user?.login===owner
  if(!direct&&(at!==register||who==='automático'||who==='Juan'))continue
  for(const line of plain(c.body).split('\n')){
   const m=line.match(/^[\s*_#-]*(no autorizo|no autorizado|autorizo|autorizado|retirado)\b[\s*:]*(.*)$/i);if(!m)continue
   // Vale una lista clara, «#1, #2 y #3», y después el alcance. Con peros, condiciones u otros números antes del «·», alguien debe leerlo.
   const head=m[2].split('·')[0],lead=head.match(/^\s*#\d+(?:(?:\s*,\s*|\s+[ye]\s+)#\d+)*/)?.[0]||'',rest=head.slice(lead.length),listed=refs(head),targets=listed.length?listed:at===register?[]:[at]
   const positive=/^autoriz/i.test(m[1]),doubtful=/#\d/.test(rest)||/(^|[\s,;(])(pero|salvo|excepto|menos)(?=[\s,;:.)]|$)/i.test(rest)||positive&&/\?|(^|[\s,;(])(no|ni|si|cuando|hasta|aunque|solo|sólo|solamente|sin|todavía|aún)(?=[\s,;:.)]|$)/i.test(rest)
   if(targets.length)out.push({targets,no:!positive,yes:positive&&!doubtful,doubtful,text:m[2],direct,who,date:c.created_at,url:c.html_url})
  }
 }
 return out
}
// La revisión automática de Codex orienta, pero no es la conformidad que exige AGENTS.md.
export function automatic(comments,sha,settled){
 for(const c of [...comments].reverse()){
  if(!/^chatgpt-codex-connector/.test(c.user?.login||''))continue
  const m=c.body?.match(/<!-- codex-review-state:v1 (\{.*?\}) -->/);if(!m)continue
  let x;try{x=JSON.parse(m[1]).code_review}catch{continue}
  if(x?.commit_sha!==sha)return ''
  // Los hallazgos dejan de contar cuando otra familia escribe después «Objeciones resueltas» para esta versión.
  if(x.status==='completed'&&x.has_unresolved_findings&&settled&&same(sha,settled.sha)&&settled.date>(c.updated_at||c.created_at))return 'hallazgos resueltos'
  return x.status!=='completed'?'en marcha':x.has_unresolved_findings?'con hallazgos':'sin hallazgos'
 }
 return ''
}
// Quién tiene la tarea: el primer «La tomo» desde la última vez que quedó libre. Los comentarios tienen orden, así que nunca hay empate.
export function claim(comments){
 let held=null
 for(const c of [...comments].sort((a,b)=>a.id-b.id)){
  const m=plain(c.body).match(/^[\s*_#-]*(la tomo|la suelto|la relevo)\b[\s*:·]*(.*)$/im);if(!m)continue
  const kind=m[1].toLowerCase()
  if(kind==='la suelto')held=null
  else if(kind==='la relevo'||!held)held={id:c.id,by:m[2].trim(),who:author(c),date:c.created_at,url:c.html_url}
 }
 return held
}
// Pedir otra revisión automática: solo si esta versión no la tiene, las pruebas han terminado bien y quedan rondas.
export function askReview(p){
 if(p.family!=='Claude')return 'la revisión automática de Codex es para los PR de Claude'
 if(p.draft)return 'es un borrador'
 if(p.auto)return 'esta versión ya está revisada o en marcha: '+p.auto
 if(p.reviewer)return 'esta versión ya tiene dictamen de '+p.reviewer
 if(p.asked>=ROUNDS)return 'ya tuvo '+p.asked+' revisiones automáticas: toca una revisión a mano'
 if(p.pending)return 'ya está pedida y sin respuesta'
 if(p.fix.length)return 'antes hay que corregir: '+p.fix.join('; ')
 if(p.ci!=='verde')return 'pruebas: '+p.ci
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
// En un repositorio público cualquiera puede escribir: solo cuentan la cuenta de Juan (con la que trabajan los agentes) y los robots instalados.
// De los robots, solo las aplicaciones autorizadas: en un repositorio público puede comentar cualquiera.
const BOTS=['github-actions[bot]','chatgpt-codex-connector[bot]','claude[bot]','dependabot[bot]']
export const trusted=(x,owner)=>x.user?.login===owner||x.user?.type==='Bot'&&BOTS.includes(x.user.login)&&BOTS.includes(x.user.login)
export function model({issues:allIssues,comments:allComments,pulls:allPulls,owner,now}){
 const [issues,comments,pulls]=[allIssues,allComments,allPulls].map(list=>list.filter(x=>trusted(x,owner)))
 const byIssue=Map.groupBy([...comments].sort((a,b)=>a.created_at.localeCompare(b.created_at)),c=>+c.issue_url.split('/').pop())
 const talk=n=>byIssue.get(n)||[],openNumbers=new Set(issues.filter(x=>x.state==='open').map(x=>x.number))
 const register=issues.find(x=>!x.pull_request&&x.title===REGISTER)?.number||0
 const byNumber=new Map(issues.map(x=>[x.number,x])),missing=n=>met(byNumber.get(n))
 // Responder no es autorizar: la puerta sigue cerrada hasta que alguien interprete la respuesta y quite la etiqueta.
 const pendingDecision=x=>x&&x.state==='open'&&labels(x).includes('decisión de Juan')
 const answer=x=>talk(x.number).filter(c=>author(c)==='Juan'&&c.user?.login===owner&&x.askedAt&&c.created_at>x.askedAt).at(-1)?.html_url||''
 // Una negativa o una respuesta con condiciones sigue cerrando aunque se retire la etiqueta: solo abre una autorización clara posterior.
 const said=authorizations(comments,register,owner).filter(a=>a.direct).sort((a,b)=>a.date.localeCompare(b.date))
 const refused=x=>!!x&&x.state==='open'&&said.filter(a=>a.targets.includes(x.number)).at(-1)?.yes===false
 const prs=pulls.map(p=>{
  const issue=refs(plain(p.body).match(/^.*\bIssue\s+#\d+/im)?.[0]||'')[0]||null,task=issues.find(x=>x.number===issue&&!x.pull_request)
  // Cuenta también lo que bloquea a su issue.
  const names=labels(p),family=origin(p),v=verdict(talk(p.number),family),waits=[...new Set([...needs(p.body),...(task?.blockedBy||[])])].filter(n=>n!==p.number&&missing(n))
  const reasons=waits.map(n=>'#'+n+(missing(n)==='abierto'?'':' ('+missing(n)+')'));if(unclear(p.body))reasons.push('un requisito sin número');if(!reasons.length&&names.includes('bloqueado'))reasons.push('etiqueta «bloqueado»')
  const runs=p.checks||[],bad=runs.filter(r=>!r.unstarted&&/failure|timed_out|cancelled|action_required|startup_failure/.test(r.conclusion||'')),idle=runs.some(r=>r.unstarted),busy=runs.some(r=>r.status!=='completed')
  const ci=bad.length?'fallan':busy?'en marcha':idle?'no arrancaron (cuota o pago de Actions)':runs.some(r=>r.conclusion==='success')?'verde':'sin resultado'
  const files=p.files||[],auto=automatic(talk(p.number),p.head.sha,v?.settled),current=v&&same(p.head.sha,v.sha),fix=[]
  if(p.mergeable===false)fix.push('conflicto con main')
  if(bad.length)fix.push('pruebas en rojo: '+bad.map(r=>r.name).join(', '))
  if(current&&!v.ok)fix.push('objeciones de '+v.who)
  if(auto==='con hallazgos')fix.push('hallazgos de Codex')
  // Con la decisión de su tarea pendiente solo se integra lo preparatorio: documentos con su prueba, o herramientas si el PR lo declara. Nunca la aplicación.
  const onlyDocs=files.length>0&&files.every(f=>/^docs\/|^[^/]+\.md$|^scripts\/check-[^/]+\.mjs$/.test(f)),tools=files.length>0&&files.every(f=>/^(docs|scripts)\//.test(f)||/^[^/]+\.md$/.test(f))
  const open=pendingDecision(task)||refused(task),preparatory=onlyDocs||tools&&/\bAlcance\s*:\**\s*preparatorio\b/i.test(plain(p.body))
  const state=p.draft?'borrador':fix.length>(bad.length&&reasons.length?1:0)?'por corregir':reasons.length?'bloqueado por dependencias':ci!=='verde'||p.mergeable!==true?'pendiente de pruebas':!current?'pendiente de revisión':open&&!preparatory?'pendiente de autorización':'preparado'
  const asks=talk(p.number).filter(c=>/^\s*@codex review\b/im.test(plain(c.body))),lastAsk=asks.at(-1)
  const row={number:p.number,title:p.title,draft:p.draft,sha:p.head.sha.slice(0,7),branch:p.head.ref,files,updated:p.updated_at,family,ci,fix,state,reasons,waits,ready:state==='preparado',warn:open?issue:0,
   review:current?'':v?'cambió desde '+v.sha.slice(0,7):'sin dictamen',reviewer:current?v.who:'',approved:!!current&&v.ok,issue,auto,asked:asks.length,pending:!!lastAsk&&!talk(p.number).some(c=>/^chatgpt-codex-connector/.test(c.user?.login||'')&&(c.updated_at||c.created_at)>lastAsk.created_at)}
  return {...row,ask:askReview(row)}
 })
 const tasks=issues.filter(x=>!x.pull_request&&x.state==='open'&&x.number!==PANEL&&x.number!==register).map(x=>{
  const names=labels(x),mine=prs.filter(p=>p.issue===x.number),waits=[...new Set([...(x.blockedBy||[]),...needs(x.body)])].filter(n=>missing(n)),held=claim(talk(x.number))
  let state=['referencia','aplazado','bloqueado','en curso','disponible'].find(n=>names.includes(n))||'sin clasificar'
  if(state==='disponible'&&waits.length)state='bloqueado'
  const moved=[x.updated_at,...mine.map(p=>p.updated)].sort().at(-1)
  return {number:x.number,title:x.title,state,decide:names.includes('decisión de Juan')?field(x.body,'Decide')||'ver el issue':'',
   // Cuenta como respuesta lo que Juan escriba a mano después de hacerle la pregunta, con las palabras que sean.
   answer:names.includes('decisión de Juan')?answer(x):'',held,owner:field(x.body,'Responsable'),zones:field(x.body,'Zonas(?: de escritura| reservadas)?'),
   branch:field(x.body,'Rama'),prs:mine.map(p=>p.number),waits,
   unblocked:state==='bloqueado'&&!names.includes('decisión de Juan')&&!waits.length&&!!((x.blockedBy||[]).length+needs(x.body).length),moved,quiet:state==='en curso'&&now-new Date(moved)>QUIET*HOUR}
 })
 const overlaps=[]
 for(let i=0;i<prs.length;i++)for(let j=i+1;j<prs.length;j++){
  const a=prs[i],b=prs[j],files=a.files.filter(f=>b.files.includes(f))
  if(files.length)overlaps.push({a:a.number,b:b.number,files,ordered:a.waits.includes(b.number)||b.waits.includes(a.number)})
 }
 // Primero los PR de los que dependen otros.
 const weight=p=>prs.filter(x=>x.waits.includes(p.number)).length
 return {prs,tasks,overlaps,weight,ready:prs.filter(p=>p.ready).sort((a,b)=>weight(b)-weight(a)||a.number-b.number),authorize:prs.filter(p=>p.state==='pendiente de autorización'),register,
  auth:authorizations(comments,register,owner).sort((a,b)=>b.date.localeCompare(a.date)),requests:requests([...byIssue.values()].flat().sort((a,b)=>a.created_at.localeCompare(b.created_at))).filter(r=>openNumbers.has(+r.at)&&!(/revisi[oó]n/i.test(r.text)&&prs.some(p=>p.number===+r.at&&(p.reviewer||/hallazgos/.test(p.auto))))),
  done:issues.filter(x=>!x.pull_request&&x.state==='closed'&&now-new Date(x.closed_at)<7*24*HOUR).sort((a,b)=>b.closed_at.localeCompare(a.closed_at))}
}
const day=x=>new Date(x).toLocaleString('es-ES',{timeZone:'Europe/Madrid',day:'numeric',month:'numeric',hour:'2-digit',minute:'2-digit'})
const list=x=>x.map(n=>'#'+n).join(', ')
const other=family=>family==='Claude'?'Codex o ChatGPT':family==='ChatGPT/Codex'?'Claude':'cualquiera'
const STATES=['preparado','pendiente de autorización','por corregir','pendiente de revisión','pendiente de pruebas','bloqueado por dependencias','borrador']
const next=p=>({'preparado':'Juan','pendiente de autorización':'Juan','por corregir':p.family,'pendiente de revisión':other(p.family),'borrador':p.family})[p.state]||'nadie'
const detail=p=>cell([p.fix.join('; '),p.reasons.length?'espera a '+p.reasons.join(', '):'',p.review||(p.approved?'conforme · '+p.reviewer:''),'pruebas: '+p.ci,p.auto?'Codex automático: '+p.auto:'',p.asked>=ROUNDS?'tope de revisiones automáticas':''].filter(Boolean).join(' · '))
export function render(m,now){
 const out=[],add=(...x)=>out.push(...x),section=(title,rows,none)=>add('','**'+title+'**','',...(rows.length?rows:[none]))
 const decide=m.tasks.filter(t=>t.decide&&!t.answer).sort((a,b)=>a.number-b.number),answered=m.tasks.filter(t=>t.answer),work=m.tasks.filter(t=>['en curso','disponible','bloqueado'].includes(t.state)),rank={'disponible':0,'en curso':1,'bloqueado':2}
 add('## Para Juan')
 section('Integrar, en este orden',m.ready.map((p,i)=>`${i+1}. #${p.number} · ${cut(p.title,90)}${p.warn?` · prepara una decisión que sigue pendiente, #${p.warn}`:''}`),'Nada preparado ahora.')
 section('Decidir',[...decide.map(t=>`- #${t.number} · ${cut(t.title,70)} — ${cut(t.decide,320)}${m.authorize.some(p=>p.issue===t.number)?' **Hay trabajo terminado que espera esta respuesta:** '+list(m.authorize.filter(p=>p.issue===t.number).map(p=>p.number))+'.':''}`)],'Nada pendiente.')
 add('','Para responder, comenta en ese mismo issue: **Autorizo**, **No autorizo** o lo que haga falta.')
 add('','## Para los agentes')
 if(answered.length)section('Juan ha respondido: aplicarlo y quitar la etiqueta',answered.map(t=>`- #${t.number} · ${cut(t.title,70)} · [respuesta](${t.answer})`))
 section('Estado de los PR, sobre su último commit',m.prs.length?['| PR | Estado | Sigue | Detalle |','| --- | --- | --- | --- |',...[...m.prs].sort((a,b)=>STATES.indexOf(a.state)-STATES.indexOf(b.state)||m.weight(b)-m.weight(a)||a.number-b.number).map(p=>`| #${p.number} \`${p.sha}\` ${cut(p.title,60)} | **${p.state}** | ${next(p)} | ${detail(p)} |`)]:[],'Ninguno abierto.')
 const ask=m.prs.filter(p=>!p.ask);if(ask.length)add('','Se puede pedir la revisión automática: '+list(ask.map(p=>p.number))+'.')
 section('Tareas',work.length?['| Issue | Estado | Responsable | PR o rama | Zonas de escritura | Espera a |','| --- | --- | --- | --- | --- | --- |',...work.sort((a,b)=>rank[a.state]-rank[b.state]||a.number-b.number).map(t=>
  `| #${t.number} ${cut(t.title,60)} | ${t.state}${t.quiet?' · sin movimiento desde '+day(t.moved)+', se puede relevar':''} | ${cut(t.owner,50)||(t.held&&t.state==='en curso'?cut(t.held.by,50):'')||'—'} | ${list(t.prs)||cut(t.branch,60)||'—'} | ${cut(t.zones,140)||'—'} | ${list(t.waits)||(t.decide&&!t.answer?'Juan':'—')} |`)]:[],'Ninguna.')
 section('PR que tocan los mismos archivos',m.overlaps.map(o=>`- #${o.a} y #${o.b}: ${o.files.slice(0,4).map(f=>'`'+f+'`').join(', ')}${o.files.length>4?' y '+(o.files.length-4)+' más':''}${o.ordered?' · orden ya declarado':' · quien se integre después une `main` y revisa el cruce'}`),'Ninguno.')
 section('Solicitudes abiertas',m.requests.map(r=>`- [#${r.at}](${r.url}) · para ${cut(r.to,40)}, de ${r.from}: ${cut(r.text,200)}`),'Ninguna.')
 section('Últimas autorizaciones'+(m.register?` (registro en #${m.register})`:''),m.auth.slice(0,8).map(a=>`- [${day(a.date)}](${a.url}) · ${a.yes?'Autorizado':a.doubtful?'**Por interpretar, no vale como autorización:**':'**No autorizado o retirado**'} ${list(a.targets)} · ${a.direct?'escrito por Juan':'transmitido por '+a.who}`),'Ninguna registrada.')
 section('Terminadas en los últimos 7 días',m.done.length?[m.done.slice(0,15).map(x=>'#'+x.number).join(', ')+(m.done.length>15?' y '+(m.done.length-15)+' más':'')]:[],'Ninguna.')
 const rest=(s,t)=>{const x=m.tasks.filter(y=>y.state===s&&!y.decide);if(x.length)add('',`${t}: ${list(x.map(y=>y.number))}.`)}
 rest('aplazado','Aplazadas');rest('referencia','De consulta');rest('sin clasificar','**Sin clasificar, poner etiqueta**')
 add('','_Último cambio: '+day(now)+' (hora de Madrid) con `scripts/coordinacion.mjs`. No editar a mano entre las marcas._')
 return out.join('\n')
}
// Lo que puede hacer una familia ahora mismo. Vacío: terminar sin gastar más.
export function pending(m,family){
 const mine=new RegExp(family.split('/')[0].replace(/[^\p{L}\p{N} ]/gu,''),'i'),out=[]
 for(const t of m.tasks.filter(t=>t.answer))out.push(`Aplicar la respuesta de Juan en #${t.number}: ${t.answer}`)
 for(const p of m.prs){
  if(p.state==='por corregir'&&p.family===family)out.push(`Corregir #${p.number} (${p.sha}): ${cell(p.fix.join('; '))}`)
  if(p.state==='pendiente de revisión'&&p.family!==family)out.push(`Revisar #${p.number} (${p.sha})`)
  if(!p.ask&&p.family===family)out.push(`Pedir la revisión automática de #${p.number}`)
 }
 for(const q of m.requests)if(mine.test(q.to))out.push(`Solicitud en #${q.at}: ${cut(q.text,160)} ${q.url}`)
 for(const t of m.tasks.filter(t=>t.state==='disponible'))out.push(`Tomar #${t.number}: ${cut(t.title,90)}`)
 for(const t of m.tasks.filter(t=>t.unblocked))out.push(`Revisar si #${t.number} ya puede pasar a disponible: sus requisitos están cumplidos`)
 for(const t of m.tasks.filter(t=>t.quiet))out.push(`Relevar #${t.number}, sin movimiento desde ${day(t.moved)}`)
 for(const t of m.tasks.filter(t=>t.state==='sin clasificar'))out.push(`Poner etiqueta a #${t.number}`)
 return out
}
// Tomar una tarea exige que esté disponible de verdad: ni una etiqueta ni una propuesta sustituyen a la autorización.
export function takeable(t){
 if(!t)return 'no es una tarea abierta'
 if(t.held)return 'ya la tiene '+(t.held.by||t.held.who)+': '+t.held.url
 if(t.decide)return 'espera una decisión de Juan'
 if(t.waits.length)return 'espera a '+list(t.waits)
 return t.state==='disponible'?'':'su estado es «'+t.state+'»'
}
export function place(body,panel){
 const a=body.indexOf(START),b=body.indexOf(END)
 if(a<0||b<a||body.indexOf(START,a+1)>=0)throw Error('El issue #'+PANEL+' no tiene las dos marcas del panel: no se escribe nada.')
 return body.slice(0,a+START.length)+'\n'+panel+'\n'+body.slice(b)
}

const steady=x=>x.replace(/_Último cambio: [^\n]*/,'')
async function main(){
 const run=promisify(execFile),repo=process.env.GITHUB_REPOSITORY||'juancg147-arch/Aire',option=k=>process.argv.find(x=>x.startsWith('--'+k+'='))?.slice(k.length+3)
 const gh=async(path,...more)=>JSON.parse((await run('gh',['api','repos/'+repo+path,...more],{maxBuffer:1e9})).stdout||'null')
 const all=async path=>(await gh(path+(path.includes('?')?'&':'?')+'per_page=100','--paginate','--slurp')).flat()
 const write=(method,path,body)=>new Promise((done,fail)=>{const p=execFile('gh',['api','-X',method,'repos/'+repo+path,'--input','-'],{maxBuffer:1e8},(e,out)=>e?fail(Error('GitHub no lo aceptó: '+e.message)):done(out?JSON.parse(out):null));p.stdin.end(JSON.stringify(body))})
 const [issues,comments,open]=await Promise.all([all('/issues?state=all'),all('/issues/comments'),all('/pulls?state=open')])
 const pulls=[],queue=open.filter(p=>trusted(p,repo.split('/')[0])).map(p=>p.number)
 // De cuatro en cuatro: GitHub limita las peticiones simultáneas.
 await Promise.all([1,2,3,4].map(async()=>{while(queue.length){
  const number=queue.shift();let p=await gh('/pulls/'+number)
  for(let i=0;i<3&&p.mergeable===null;i++){await new Promise(r=>setTimeout(r,2000));p=await gh('/pulls/'+number)}
  const files=await all('/pulls/'+number+'/files'),checks=await gh('/commits/'+p.head.sha+'/check-runs?per_page=100')
  // Un trabajo que GitHub no llegó a arrancar por cuota o pago no es un fallo del código: tampoco cuenta como verde.
  for(const r of checks.check_runs)if(r.conclusion==='failure'&&r.output?.annotations_count)r.unstarted=(await gh('/check-runs/'+r.id+'/annotations')).some(a=>unstarted(a.message))
  pulls.push({...p,performed_via_github_app:issues.find(x=>x.number===number)?.performed_via_github_app,files:files.map(f=>f.filename),checks:checks.check_runs})
 }}))
 pulls.sort((a,b)=>b.number-a.number)
 for(const x of issues)if(x.state==='open'&&(x.issue_dependencies_summary?.total_blocked_by||x.issue_dependencies_summary?.blocked_by))x.blockedBy=(await all('/issues/'+x.number+'/dependencies/blocked_by')).map(y=>y.number)
 // Cuándo se hizo cada pregunta: la última vez que se puso la etiqueta.
 for(const x of issues)if(x.state==='open'&&labels(x).includes('decisión de Juan'))x.askedAt=(await all('/issues/'+x.number+'/events')).filter(e=>e.event==='labeled'&&e.label?.name==='decisión de Juan').at(-1)?.created_at||''
 const now=Date.now(),m=model({issues,comments,pulls,owner:repo.split('/')[0],now})
 if(option('pendiente')){const x=pending(m,option('pendiente'));console.log(x.length?x.join('\n'):'Nada pendiente');return}
 if(option('tomar')){
  const n=+option('tomar'),who=option('como'),branch=option('rama');if(!who||!branch)throw Error('Faltan --como="Claude · Tema" y --rama=claude/tema')
  const why=takeable(m.tasks.find(t=>t.number===n));if(why)throw Error('No se puede tomar #'+n+': '+why)
  const mine=await write('POST','/issues/'+n+'/comments',{body:'La tomo · '+who+' · `'+branch+'`'})
  // Se vuelve a leer: si dos la piden a la vez, vale la primera.
  const held=claim((await all('/issues/'+n+'/comments')).filter(c=>trusted(c,repo.split('/')[0])));if(held?.id!==mine.id)throw Error('Otro la tomó antes: '+held?.url+'. No se cambia nada.')
  const names=labels(issues.find(x=>x.number===n)).filter(x=>x!=='disponible');await write('PUT','/issues/'+n+'/labels',{labels:[...names,'en curso']})
  console.log('Tomada #'+n+' · '+who);return
 }
 if(option('revisar')){
  const n=+option('revisar'),p=m.prs.find(x=>x.number===n);if(!p)throw Error('#'+n+' no es un PR abierto')
  if(p.ask){console.log('No se pide en #'+n+': '+p.ask);return}
  await write('POST','/issues/'+n+'/comments',{body:'@codex review'});console.log('Pedida en #'+n+' para '+p.sha+' · '+(p.asked+1)+' de '+ROUNDS);return
 }
 const panel=render(m,now);if(!process.argv.includes('--publicar')){console.log(panel);return}
 // Se vuelve a leer el cuerpo justo antes de escribir, para no pisar otro cambio. Sin novedades no se escribe.
 const body=(await gh('/issues/'+PANEL)).body.replace(/\r\n/g,'\n'),next=place(body,panel)
 if(steady(next)===steady(body)){console.log('El panel ya estaba al día');return}
 await write('PATCH','/issues/'+PANEL,{body:next});console.log('Panel publicado en #'+PANEL)
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)main().catch(e=>{console.error(e.message);process.exit(1)})
