// AIRE-063 · Piloto de #148: decide si un PR PODRÍA fusionarse solo. Solo calcula: no lee GitHub, no escribe y no fusiona.
// Falla cerrado: un dato que falte o no se reconozca excluye.

// Rutas exactas que describen, no deciden. Ampliarla exige revisión y el visto bueno de Juan.
export const PATHS=['docs/BIBLIOTECA_COBERTURA.md','docs/BIBLIOTECA_PRIORIDADES.md','docs/BIBLIOTECA_SIGUIENTE_LOTE.md','docs/ENTORNO_PRUEBAS.md']
export const CHECKS=['Compilación y pruebas','Recorridos en Chromium y WebKit','Resumen en el PR']
export const FAMILIES=['Claude','ChatGPT/Codex']
const DAYS=7*864e5,SHA=/^[0-9a-f]{40}$/
const SENSITIVE=/BEGIN [A-Z ]*PRIVATE KEY|gh[pousr]_[A-Za-z0-9]{20,}|sk-[A-Za-z0-9_-]{20,}|AKIA[0-9A-Z]{16}|[\w.+-]+@[\w-]+\.[a-z]{2,}/

// El parche entero: tantas líneas añadidas y quitadas como declara GitHub para el archivo.
const whole=f=>{if(typeof f.patch!=='string')return false
 const n=s=>f.patch.split('\n').filter(l=>l.startsWith(s)).length
 return f.additions+f.deletions>0&&n('+')===f.additions&&n('-')===f.deletions}
// Solo los recorridos pueden omitirse, y con su motivo: ningún archivo admitido llega a una pantalla.
const passed=r=>r.status==='completed'&&(r.conclusion==='success'||r.conclusion==='skipped'&&r.name===CHECKS[1]&&r.skipReason==='sin pantalla')

export function window_(pilot,now){
 const a=Date.parse(pilot?.start),b=Date.parse(pilot?.end),t=+now
 if(pilot?.enabled!==true)return 'el piloto no está activado'
 if(!(a<b)||b-a>DAYS)return 'el piloto no tiene un inicio y un fin válidos, de siete días como máximo'
 if(pilot.stopped!==false)return 'parada activada o sin confirmar'
 return t>=a&&t<b?'':'fuera del plazo del piloto'
}
export function eligible({pilot,pr,now}){
 const out=[],no=(bad,why)=>{if(bad)out.push(why)}
 const closed=window_(pilot,now);no(closed,closed)
 if(!pr){return {ok:false,reasons:[...out,'sin datos del PR']}}
 no(pr.state!=='open'||pr.draft!==false,'no está abierto y listo')
 no(pr.base!=='main'||pr.sameRepository!==true,'no va de una rama del repositorio hacia main')
 no(!SHA.test(pr.head)||!SHA.test(pr.baseSha),'falta el SHA')
 no(pr.baseSha!==pr.mainSha||pr.behindBy!==0,'no está al día con main')
 no(pr.mergeable!==true,'conflicto o sin calcular')
 const files=pr.files
 no(!Array.isArray(files)||!files.length||files.length!==pr.changedFiles,'lista de archivos vacía o incompleta')
 const list=Array.isArray(files)?files.filter(f=>f&&typeof f.path==='string'):[]
 no(Array.isArray(files)&&(list.length!==files.length||new Set(list.map(f=>f.path)).size!==list.length),'archivos repetidos o sin datos')
 for(const f of list){
  // Las pruebas, aun nuevas, ejecutan código: manual mientras no haya una verificación de su diff completo.
  no(!(PATHS.includes(f.path)&&f.status==='modified'),'archivo excluido: '+f.path+' ('+f.status+')')
  no(!whole(f),'diff vacío, incompleto o binario: '+f.path)
  no(typeof f.patch==='string'&&SENSITIVE.test(f.patch),'posible dato sensible: '+f.path)
 }
 for(const name of CHECKS){
  const runs=(pr.checks||[]).filter(r=>r.name===name&&r.sha===pr.head)
  // La comprobación debe ser de esta versión sobre esta base.
  no(runs.some(r=>r.baseSha!==pr.baseSha),'comprobación hecha sobre otra base o sin constancia: '+name)
  no(!runs.length||!runs.every(passed),'comprobación sin superar: '+name)
 }
 no((pr.checks||[]).some(r=>r.sha!==pr.head||!passed(r)),'hay comprobaciones de otra versión, en marcha o en rojo')
 const r=pr.review
 no(!r||r.ok!==true||r.sha!==pr.head||r.authenticated!==true||!FAMILIES.includes(r.family)||!FAMILIES.includes(pr.family)||r.family===pr.family,'sin conformidad independiente y autenticada de esta versión')
 // Quien revisa declara que leyó el diff entero y que no cambia decisiones ni instrucciones.
 no(r?.fullDiff!==true,'sin revisión semántica del diff completo')
 no(pr.objections!==false,'hay objeciones o no se han comprobado')
 no(pr.authorizedIssue!==true,'su issue no consta autorizado')
 no(pr.pendingDecision!==false,'hay una decisión pendiente o sin comprobar')
 no(pr.dependenciesMet!==true,'dependencias sin integrar o sin comprobar')
 no(pr.deploys!==false,'podría publicar o desplegar')
 return {ok:!out.length,reasons:out}
}
