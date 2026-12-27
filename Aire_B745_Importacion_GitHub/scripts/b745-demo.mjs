import {build} from 'esbuild'
import {readFileSync as read,writeFileSync as write} from 'node:fs'
import {Script} from 'node:vm'
const contents=`
import {reviewFixture} from './scripts/b743-fixture.mjs'
import {createRoot} from 'react-dom/client'
import App from './app/page'
import {today} from './app/model.js'
const root=document.getElementById('root')
try{
 localStorage.getItem('aire-b745-sintetica-1')
 createRoot(root).render(<App local initialPlanDay="2026-12-27" demoVersion={745} fixture={reviewFixture(today())}/>)
}catch{
 root.textContent='Abre esta prueba en un navegador con almacenamiento local habilitado.'
}
`
// Freeze just the app's calendar day in the synthetic build. The project keeps the device date.
const fixed={name:'synthetic-date',setup(b){
 b.onLoad({filter:/\/app\/model\.js$/},args=>{
 const source=read(args.path,'utf8')
 const contents=source.replace(/export function today\(\)\{[^\n]+/,"export function today(){return '2026-12-27'}")
 if(contents===source)throw Error('Fecha de ejemplo sin fijar')
 return {contents,loader:'js'}
 })
}}
const js=(await build({stdin:{contents,loader:'tsx',resolveDir:process.cwd()},plugins:[fixed],jsx:'automatic',bundle:true,write:false,define:{'__AIRE_DEMO__':'true','process.env.NODE_ENV':'"production"'},minify:true,charset:'utf8',target:'safari16',loader:{'.tsx':'tsx'}})).outputFiles[0].text
const file='../Aire_B745_Prueba.html'
const icon='data:image/svg+xml;base64,'+read('public/aire.svg').toString('base64')
write(file,'<!doctype html><html lang="es" data-aire-shell="b745-demo"><meta charset=utf-8><title>Aire · Estudio del día · B7.45</title><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#F2F5F5"><style>'+read('app/globals.css','utf8')+'</style><div id="root"></div><script>'+js.replaceAll('</script','<\\/script').replaceAll('/aire.svg',icon)+'</script></html>')
const html=read(file,'utf8')
new Script(html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>')))
if(!html.includes('Siguiente sesión de hoy')||!html.includes('Ajustar o ampliar la semana')||!html.includes('Preparar semana personalizada')||!html.includes('Probar este reparto')||!html.includes('Tiempo por ejercicio')||!html.includes('Deshacer sustitución')||!html.includes('Usar en el borrador')||!html.includes('Comparar variantes')||!html.includes('Guardar valoración')||!html.includes('Crear rutina personalizada')||!html.includes('Qué quieres variar')||html.split('aire-b745-sintetica-1').length<3||!js.includes('2026-12-27'))throw Error('Prueba incompleta')
console.log('HTML autónomo verificado · Estudio del día')
