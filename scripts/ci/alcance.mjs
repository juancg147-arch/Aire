// Qué hay que comprobar según los archivos cambiados. Solo usa Node: puede consultarse antes de instalar nada.
// Una prueba se omite únicamente si no cambia nada de lo que importa o lee.
import {readFileSync as read,readdirSync,existsSync,statSync} from 'node:fs'
import {dirname,join,normalize} from 'node:path'
export const docs=x=>/\.(md|txt)$/.test(x)||x.startsWith('docs/')
// Un cambio en dependencias, compilación o en esta herramienta obliga a comprobarlo todo.
const global=x=>/^(package(-lock)?\.json|tsconfig\.json|eslint\.config\.mjs|vite\.config\.ts|next\.config\.ts|\.npmrc|\.openai\/|\.github\/|scripts\/ci\/|scripts\/vite\/|vendor\/)/.test(x)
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
export const browserTests=()=>[...readdirSync('scripts').filter(x=>/^browser-aire-.*\.cjs$/.test(x)).map(x=>'scripts/'+x),'scripts/entorno/recorrido.cjs']
export function scope(changed){
 const checks=readdirSync('scripts').filter(x=>/^check-.*\.mjs$/.test(x)).map(x=>'scripts/'+x),code=changed?.filter(x=>!docs(x))
 const gone=code?.find(x=>!existsSync(x)&&!x.startsWith('/'))
 if(!changed||gone||code.some(global))return {name:'completo',checks,chosen:checks,screens:true,lint:null,
  why:gone?'desaparece '+gone+' y otra pieza podría usarlo':changed?'cambia '+code.find(global)+', que afecta a todo':'se comprueba todo'}
 if(!code.length)return {name:'documentación',checks,chosen:[],screens:false,lint:[],why:'solo cambian documentos'}
 // Una prueba también puede leer un documento, así que se miran todos los archivos.
 const chosen=checks.filter(x=>touched(closure([x]),changed).length)
 // Todo lo que no sea una prueba o herramienta ajena a las pantallas cuenta como pantalla.
 const viewer=closure([...browserTests(),'scripts/preview.mjs','scripts/entorno/preparar.mjs']),outside=code.filter(x=>!x.startsWith('scripts/')),used=touched(viewer,code.filter(x=>x.startsWith('scripts/')))
 return {name:'relacionado',checks,chosen,screens:!!(outside.length||used.length),lint:code.filter(x=>/\.(tsx?|[mc]?js|jsx)$/.test(x)&&existsSync(x)),
  why:outside.length||used.length?'cambia '+[...outside,...used][0]:'ningún cambio llega a una pantalla'}
}
