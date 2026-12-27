import {build} from 'esbuild'
import {readFileSync as read, writeFileSync as write} from 'node:fs'
import {Script} from 'node:vm'
const contents=`
import {reviewFixture} from './scripts/b713-fixture.mjs'
import {createRoot} from 'react-dom/client'
import App from './app/page'
import {today} from './app/model.js'
const d=reviewFixture()
const root=document.getElementById('root')
try{
 localStorage.getItem('aire-b714-sintetica-1')
 createRoot(root).render(<App local demoVersion={714} fixture={d} initialPlanDay={d.weeklyPlans.at(-1).start}/>)
}catch{
 root.textContent='Abre esta prueba en un navegador con almacenamiento local habilitado.'
}`
const js=(await build({stdin:{contents,loader:'tsx',resolveDir:process.cwd()},jsx:'automatic',bundle:true,write:false,define:{'__AIRE_DEMO__':'true','process.env.NODE_ENV':'"production"'},minify:true,charset:'utf8',target:'safari16',loader:{'.tsx':'tsx'}})).outputFiles[0].text
write('../Aire_B714_Prueba.html','<!doctype html><html lang="es" data-aire-shell="b714-demo"><meta charset=utf-8><title>Aire · Revisión semanal · B7.14</title><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="theme-color" content="#F2F5F5"><style>'+read('app/globals.css','utf8')+'</style><div id="root"></div><script>'+js.replaceAll('</script','<\\/script').replaceAll('/aire.svg','data:image/svg+xml;base64,'+read('public/aire.svg').toString('base64'))+'</script></html>')
const html=read('../Aire_B714_Prueba.html','utf8')
new Script(html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>')))
if(!html.includes('Qué registros se han tenido en cuenta')||!html.includes('Planificar semana')||html.split('aire-b714-sintetica-1').length<3)throw Error('Prueba incompleta')
console.log('HTML autónomo verificado')
