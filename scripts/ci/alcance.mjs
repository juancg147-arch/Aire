// Qué hay que comprobar según los archivos cambiados. Solo usa Node: puede consultarse antes de instalar nada.
// Documental: nada, salvo lo que lea ese documento. Funcional: lo que importa o lee lo cambiado. Crítico, general o desconocido: todo.
import {readFileSync as read,readdirSync,existsSync,statSync} from 'node:fs'
import {dirname,join,normalize} from 'node:path'
import {execFileSync} from 'node:child_process'
// Documentos: la carpeta docs, las notas de la raíz y las plantillas de GitHub. Un .txt de «public» es parte de la aplicación.
export const docs=x=>x.startsWith('docs/')||/^(\.github\/([^/]+\/)?)?[^/]+\.(md|txt)$/.test(x)
// Un archivo renombrado cuenta por sus dos nombres: quien lea el anterior dejará de encontrarlo.
export const changedFiles=(base,cwd='.')=>execFileSync('git',['diff','--no-renames','--name-only','-z',base+'...HEAD'],{cwd,encoding:'utf8',maxBuffer:1e8}).split('\0').filter(Boolean)
// Un cambio en dependencias, compilación o en esta herramienta obliga a comprobarlo todo.
const global=x=>/^(package(-lock)?\.json|tsconfig\.json|eslint\.config\.mjs|vite\.config\.ts|next\.config\.ts|\.npmrc|\.openai\/|\.github\/|scripts\/ci\/|scripts\/vite\/|vendor\/)/.test(x)
// Identificadores, guardado, copias, sincronización, acceso y consultas de ChatGPT: un fallo aquí puede costar datos. También se comprueba todo.
export const critical=x=>/^(drizzle|db|worker|app\/(entities|api|mcp))\/|^app\/(identity|model|persistence|recovery|replica|reconcile|chatgpt-auth)\.|^drizzle\.config\./.test(x)
const lists=/\breaddir(Sync)?\(/,cache=new Map()
// Archivos y carpetas que nombra uno: importaciones y rutas que lee. Una carpeta acaba en «/».
function needs(file){
 if(cache.has(file))return cache.get(file)
 const found=new Set(),source=read(file,'utf8'),walks=lists.test(source);cache.set(file,found)
 for(const [,text] of source.matchAll(/['"`]([^'"`\n]{2,160})['"`]/g)){
  for(const at of text.startsWith('.')?[normalize(join(dirname(file),text)),normalize(text)]:/^(app|scripts|drizzle|worker|db|public|lib|components|hooks)(\/|$)/.test(text)?[normalize(text)]:[]){
   if(at.startsWith('..')||at==='.'||at==='./')continue
   const hit=['','.tsx','.ts','.mjs','.js','/index.ts','/route.ts'].map(x=>at+x).find(x=>/\.\w+$/.test(x)&&existsSync(x)&&statSync(x).isFile())
   if(hit){found.add(hit);continue}
   // Ruta construida al vuelo («../drizzle/${x}», «public/icono-» + n) o carpeta que se lista: depende de toda la carpeta.
   const folder=existsSync(at)&&statSync(at).isDirectory()?at.replace(/\/$/,''):/\$\{|[-/]$/.test(text)?dirname(at.split('${')[0]+'x'):''
   if(folder&&folder!=='.'&&existsSync(folder)&&(walks||!['app','scripts'].includes(folder)))found.add(folder+'/')
  }
 }
 // Lista una carpeta que no se sabe cuál es: depende de todo.
 if(walks&&![...found].some(x=>x.endsWith('/')))found.add('')
 return found
}
export function closure(roots){
 const seen=new Set(roots),queue=[...roots]
 while(queue.length){const file=queue.pop();if(/\.(tsx?|[mc]?js|jsx)$/.test(file))for(const x of needs(file))if(!seen.has(x)){seen.add(x);queue.push(x)}}
 return seen
}
const touched=(files,changed)=>changed.filter(y=>files.has(y)||[...files].some(x=>(x===''||x.endsWith('/'))&&y.startsWith(x)))
// Pruebas que nombran un documento cambiado, ellas o los programas que usan. Un comentario no cuenta.
const readers=(checks,papers)=>papers.length?checks.filter(x=>[...closure([x])].some(f=>/^scripts\/.*js$/.test(f)&&papers.some(p=>read(f,'utf8').replace(/^\s*\/\/.*$/gm,'').includes(p)))):[]
export const browserTests=()=>[...readdirSync('scripts').filter(x=>/^browser-aire-.*\.cjs$/.test(x)).map(x=>'scripts/'+x),'scripts/entorno/recorrido.cjs']
export function scope(changed){
 const checks=readdirSync('scripts').filter(x=>/^check-.*\.mjs$/.test(x)).map(x=>'scripts/'+x),code=changed?.filter(x=>!docs(x)),full=why=>({name:'completo',checks,chosen:checks,screens:true,lint:null,why})
 const gone=code?.find(x=>!existsSync(x)&&!x.startsWith('/'))
 if(!changed)return full('se comprueba todo')
 if(gone)return full('desaparece '+gone+' y otra pieza podría usarlo')
 const key=code.find(critical),wide=code.find(global)
 if(key)return full('cambia '+key+', que es crítico para los datos o el acceso')
 if(wide)return full('cambia '+wide+', que afecta a todo')
 const reading=readers(checks,changed.filter(docs))
 if(!code.length&&!reading.length)return {name:'documentación',checks,chosen:[],screens:false,lint:[],why:'solo cambian documentos'}
 const chosen=checks.filter(x=>reading.includes(x)||touched(closure([x]),code).length)
 // No se sabe a qué afecta: está fuera de las carpetas de Aire, o es una herramienta que no usa ninguna prueba. Recorrer toda la carpeta «scripts» no es usarla.
 const viewer=closure([...browserTests(),'scripts/preview.mjs','scripts/entorno/preparar.mjs']),users=[viewer,...checks.map(x=>closure([x]))].map(files=>new Set([...files].filter(y=>y&&y!=='scripts/'))),known=x=>/^(app|components|hooks|lib|public)\//.test(x)||x.startsWith('scripts/')&&users.some(files=>touched(files,[x]).length)
 const unknown=code.find(x=>!known(x));if(unknown)return full('no se sabe a qué afecta '+unknown)
 // Todo lo que no sea una prueba o herramienta ajena a las pantallas cuenta como pantalla.
 const outside=code.filter(x=>!x.startsWith('scripts/')),used=touched(viewer,code.filter(x=>x.startsWith('scripts/')))
 return {name:'funcional',checks,chosen,screens:!!(outside.length||used.length),lint:code.filter(x=>/\.(tsx?|[mc]?js|jsx)$/.test(x)&&existsSync(x)),
  why:outside.length||used.length?'cambia '+[...outside,...used][0]:code.length?'ningún cambio llega a una pantalla':'una prueba lee '+changed.find(docs)}
}
