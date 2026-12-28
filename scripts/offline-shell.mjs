// Copia de Aire que se abre sin conexión. Se genera con cada compilación, a partir del mismo
// código: antes se hacía a mano y podía quedarse en una versión anterior.
import {build} from 'esbuild'
import {createHash} from 'node:crypto'
import {readFileSync as read,readdirSync,writeFileSync as write,existsSync} from 'node:fs'
import {join} from 'node:path'
// El mismo código da siempre el mismo identificador; cualquier cambio obliga a renovar la copia.
export function shellId(){
 const hash=createHash('sha256'),files=readdirSync('app',{recursive:true,withFileTypes:true}).filter(x=>x.isFile()).map(x=>join(x.parentPath,x.name)).sort()
 for(const file of [...files,'package-lock.json','public/aire-sw.js','scripts/offline-shell.mjs'])hash.update(file).update('\0').update(read(file)).update('\0')
 return hash.digest('hex').slice(0,12)
}
export async function shellHtml(id){
 const {outputFiles:[file]}=await build({stdin:{contents:"import {createRoot} from 'react-dom/client';import App from './app/page';createRoot(document.getElementById('root')).render(<App local={false}/>)",loader:'tsx',resolveDir:process.cwd()},jsx:'automatic',bundle:true,write:false,define:{__AIRE_DEMO__:'false',__AIRE_SHELL__:JSON.stringify(id),'process.env.NODE_ENV':'"production"'},minify:true,target:'safari16'})
 const js=file.text.replaceAll('</script','<\\/script').replaceAll('/aire.svg','data:image/svg+xml;base64,'+read('public/aire.svg').toString('base64'))
 return '<!doctype html><html lang="es" data-aire-shell="'+id+'"><meta charset=utf-8><title>Aire</title><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="apple-mobile-web-app-capable" content="yes"><link rel="manifest" href="/manifest.webmanifest"><link rel="apple-touch-icon" href="/icono-180.png"><meta name="theme-color" content="#F2F5F5"><style>'+read('app/globals.css','utf8')+'</style><div id="root"></div><script>'+js+'</script></html>'
}
export const shellWorker=id=>read('public/aire-sw.js','utf8').replaceAll('b745',id)
// Los archivos de public/ quedan como referencia de desarrollo; la compilación los sustituye.
export function offlineShell(){
 const id=shellId()
 return {
  name:'aire-offline-shell',apply:'build',enforce:'post',
  config:()=>({define:{__AIRE_SHELL__:JSON.stringify(id)}}),
  writeBundle:{order:'post',async handler({dir}){
   if(this.environment?.name!=='client')return
   if(!existsSync(join(dir,'aire-sw.js')))throw Error('No se encuentra el inicio sin conexión en '+dir)
   write(join(dir,'offline.html'),await shellHtml(id));write(join(dir,'aire-sw.js'),shellWorker(id));write(join(dir,'version.json'),JSON.stringify({shell:id}))
  }}
 }
}
