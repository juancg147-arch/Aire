// Resumen para Juan: qué pantallas cambian y qué conviene saber antes de fusionar.
import {kinds} from './diagnostico.mjs'
const areas=[
 [/^app\/(Home|HomeAdapt|Journey|SessionReview)/,'Inicio'],
 [/^app\/(Study|clock|engine|NoteEditor|TimeSummary|note|interval)/,'Estudio'],
 [/^app\/(Plan|Week|week|Agenda|agenda|Routine|routine|Cycle|Scope|cycle)/,'Planificación'],
 [/^app\/(Library|catalogue|library|guides|SourceAccess|knowledge|Pedagogy|capacities|AlsoFields)/,'Biblioteca y ejercicios'],
 [/^app\/(Evolution|evolution|Quality|Personal|personal|LoadTrend|trainer)/,'Evolución y entrenador'],
 [/^app\/(Backup|entities|api|persistence|recovery|replica)|^(db|drizzle|worker|public)\//,'Datos, copias y sincronización'],
 [/^app\/mcp/,'Conexión con ChatGPT'],
 [/^app\/globals\.css|^components\//,'Aspecto general'],
 [/^app\/page\.tsx/,'Navegación y Ajustes'],
 [/^app\//,'Lógica común'],
 [/^(docs\/|[^/]+\.md$)/,'Documentación'],
 [/^(scripts|\.github)\//,'Pruebas y automatización']
]
const alerts=[
 [/^drizzle\/|^db\/schema/,'Cambia la base de datos: necesita tu autorización y una copia antes de publicar.'],
 [/^app\/(entities|api|persistence|recovery|replica)/,'Toca el guardado o la sincronización: revisar con especial cuidado.'],
 [/^app\/(mcp|chatgpt-auth)/,'Toca la conexión con ChatGPT o el inicio de sesión.'],
 [/^package-lock\.json$/,'Cambia dependencias.'],
 [/^\.github\/|^scripts\/entorno\//,'Cambia la automatización o el entorno de pruebas.']
]
// Lo necesario para localizar y repetir un fallo, sin abrir los registros.
const plain=x=>String(x).replace(/[<>@`]/g,'')
const failure=x=>['- **'+x.name+'** · '+(x.kind?kinds[x.kind]:'fallo')+(x.note?' · '+plain(x.note):''),...(x.message?['  - '+plain(x.message)]:[]),...(x.at?['  - Lugar: '+x.at]:[]),...(x.command?['  - Repetir: '+x.command]:[]),
 ...(x.tail?['','  <details><summary>Final del registro</summary>','','  ```text',...x.tail.map(t=>'  '+plain(t).slice(0,220)),'  ```','','  </details>','']:[])]
const only=xs=>['infraestructura','ejecución'].includes(xs[0]?.kind)&&xs.every(x=>x.kind===xs[0].kind)
export const headline=xs=>!xs.length?'Todo correcto':only(xs)?'No se pudo comprobar del todo: '+kinds[xs[0].kind]:'Hay algo que corregir antes de fusionar'
// Recorridos en pantalla. La primera línea es para el titular del comentario; está vacía si van bien.
export function screens(results){
 const failed=results.filter(x=>!x.ok),again=results.filter(x=>x.ok&&x.retried)
 return [failed.length?headline(failed):'','**Recorridos en pantalla:** '+(results.length-failed.length)+' de '+results.length+' correctos en Chromium y WebKit, el motor de Safari.',
  ...(failed.length?['',...failed.flatMap(failure)]:[]),...again.map(x=>'- '+x.name+': correcto al segundo intento, porque la primera vez no llegó a ejecutarse ('+plain(x.retried)+').')].join('\n')+'\n'
}
export function summary({report,changed,titles}){
 const failed=report.results.filter(x=>!x.ok),names=[...new Set(changed.map(f=>areas.find(([r])=>r.test(f))?.[1]||'Configuración'))]
 const screens=changed.some(f=>/^app\/.*\.(tsx|css)$/.test(f)),notes=alerts.filter(([r])=>changed.some(f=>r.test(f))).map(x=>x[1]),debt=report.results.find(x=>x.name==='lint')?.note
 return ['## '+(failed.length?headline(failed):report.results.length?'Todo correcto':'Solo cambia la documentación'),'',
  ...(titles.length?['**Qué trae**',...titles.slice(0,12).map(x=>'- '+x.replace(/[<>@`]/g,'')),...(titles.length>12?['- y '+(titles.length-12)+' más']:[]),'']:[]),
  ...(names.length?['**Dónde se nota:** '+names.join(', ')+'.'+(screens?'':' No cambia ninguna pantalla.'),'']:[]),
  ...(notes.length?['**Ten en cuenta**',...notes.map(x=>'- '+x),'']:[]),
  ...(failed.length?['**Falla**',...failed.flatMap(failure),'']:[]),
  '**Comprobaciones:** '+(report.results.length?report.results.length-failed.length+' de '+report.results.length+' correctas':'no hacían falta')+' ('+report.ran+' de '+report.available+' pruebas; '+report.why+').',
  ...(report.skipped?.length&&report.results.length?['','<details><summary>Omitidas: '+report.skipped.length+', porque no usan nada de lo que cambia</summary>','',report.skipped.map(x=>x.replace('check-','')).join(' '),'','</details>']:[]),
  ...(debt?['',debt]:[]),'','Commit '+(process.env.AIRE_COMMIT||report.commit).slice(0,7)].join('\n')+'\n'
}
