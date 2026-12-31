import {build} from 'esbuild'
import {readFileSync as read, writeFileSync as write} from 'node:fs'
const demo=process.argv.includes('--demo')||process.argv.includes('--fixture')
const shell=process.argv.includes('--shell')
// Referencia de desarrollo. La copia sin red que se publica la genera la compilación.
if(shell){const {shellHtml}=await import('./offline-shell.mjs');write('public/offline.html',await shellHtml('b745'));process.exit()}
const test=process.argv.includes('--fixture')
const js=(await build({stdin:{contents:(test?"import {fixture} from './scripts/b4-fixture.mjs';":"")+"import {createRoot} from 'react-dom/client';import App from './app/page';createRoot(document.getElementById('root')).render(<App local={"+(!shell)+"} " +(test?"fixture={fixture()}":"")+"/>)",loader:'tsx',resolveDir:process.cwd()},jsx:'automatic',bundle:true,write:false,define:{'__AIRE_DEMO__':String(demo),'process.env.NODE_ENV':'"production"'},minify:true,target:'safari16',loader:{'.tsx':'tsx'}})).outputFiles[0].text
write(shell?'public/offline.html':test?'../b63-validation-preview/dist/app.html':demo?'../Aire_B63a_Validada.html':'public/local/aire.html','<!doctype html><html lang="es" data-aire-shell="'+(shell?'b745':'b63av')+'"><meta charset=utf-8><title>Aire</title><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="theme-color" content="#FAF9F5"><style>'+read('app/globals.css','utf8')+'</style><div id="root"></div><script>'+js.replaceAll('</script','<\\/script').replaceAll('/aire.svg','data:image/svg+xml;base64,'+read('public/aire.svg').toString('base64'))+'</script></html>')
