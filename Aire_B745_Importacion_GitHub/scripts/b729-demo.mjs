import {build} from 'esbuild'
import {readFileSync as read,writeFileSync as write} from 'node:fs'
import {Script} from 'node:vm'
const contents=`
import {reviewFixture} from './scripts/b729-fixture.mjs'
import {createRoot} from 'react-dom/client'
import App from './app/page'
import {today} from './app/model.js'
const root=document.getElementById('root')
function launch(fatigue){
 try{
  localStorage.getItem(fatigue?'aire-b729-fatiga-1':'aire-b729-sintetica-1')
  const d=reviewFixture(today(),fatigue)
  createRoot(root).render(<App local demoVersion={fatigue?7291:729} fixture={d} initialPlanDay={today()}/>)
 }catch{
  root.textContent='Abre esta prueba en un navegador con almacenamiento local habilitado.'
 }
}
document.getElementById('normal729').onclick=()=>launch(false)
document.getElementById('alert729').onclick=()=>launch(true)
`
// Freeze just the app's calendar day in the synthetic build. The project keeps the device date.
const fixed={name:'synthetic-date',setup(b){
 b.onLoad({filter:/\/app\/model\.js$/},args=>{
 const source=read(args.path,'utf8')
 const contents=source.replace(/export function today\(\)\{[^\n]+/,"export function today(){return '2026-12-26'}")
 if(contents===source)throw Error('Fecha de ejemplo sin fijar')
 return {contents,loader:'js'}
 })
}}
const js=(await build({stdin:{contents,loader:'tsx',resolveDir:process.cwd()},plugins:[fixed],jsx:'automatic',bundle:true,write:false,define:{'__AIRE_DEMO__':'true','process.env.NODE_ENV':'"production"'},minify:true,charset:'utf8',target:'safari16',loader:{'.tsx':'tsx'}})).outputFiles[0].text
const welcome=`<main style="width:100%;max-width:510px;margin:9vh auto 0;padding:24px">
<img alt="Aire" width="56" height="56" src="/aire.svg"><p style="color:var(--green)">Aire · B7.29</p>
<h1 style="font-size:1.75rem;line-height:1.2">Adaptar la semana</h1>
<p>Prueba del sábado 26 de diciembre de 2026 con datos ficticios.</p>
<button id="normal729" class="wide dark" style="margin:12px 0">Sesión corta y sesión perdida</button>
<button id="alert729" class="wide soft">Aviso de fatiga</button>
<p class="note">En Planificar semana, pulsa «Adaptar lo que queda de semana». Recarga para cambiar de ejemplo. Cada caso conserva sus cambios por separado.</p></main>`
const file='../Aire_B729_Prueba.html'
const icon='data:image/svg+xml;base64,'+read('public/aire.svg').toString('base64')
write(file,'<!doctype html><html lang="es" data-aire-shell="b729-demo"><meta charset=utf-8><title>Aire · Adaptar la semana · B7.29</title><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#F2F5F5"><style>'+read('app/globals.css','utf8')+'</style><div id="root">'+welcome.replace('/aire.svg',icon)+'</div><script>'+js.replaceAll('</script','<\\/script').replaceAll('/aire.svg',icon)+'</script></html>')
const html=read(file,'utf8')
new Script(html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>')))
if(['aire-b729-sintetica-1','aire-b729-fatiga-1','Adaptar lo que queda de semana'].some(t=>html.split(t).length<3)||!js.includes('2026-12-26'))throw Error('Prueba incompleta')
console.log('HTML autónomo verificado · dos casos aislados')
