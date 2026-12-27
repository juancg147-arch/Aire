import {build} from 'esbuild'
import {readFileSync as read, writeFileSync as write} from 'node:fs'
import {Script} from 'node:vm'
const contents=`
import {fixture} from './scripts/b4-fixture.mjs'
import {createRoot} from 'react-dom/client'
import App from './app/page'
import {weekOptions,weekSettings,storeWeek} from './app/week.mjs'
import {setCatalogPref} from './app/catalogue.mjs'
import {today} from './app/model.js'
import {addDays,weekDays,setDayLabel} from './app/agenda.mjs'
const d=fixture(),start=addDays(weekDays(today())[0],7)
setDayLabel(d,addDays(start,2),'Recuperación',15)
setDayLabel(d,addDays(start,6),'Descanso')
const choices=weekOptions(d)
setCatalogPref(d,'exercise',choices[6][0].id,{favorite:true})
const prior=weekSettings(d,today())
prior.targets[1]=25
prior.targets[4]=20
prior.targets[2]=10
storeWeek(d,prior)
const sample=weekSettings(d,start)
sample.priorities[4]=true
sample.priorities[6]=true
sample.budgets=[25,25,15,20,20,25,0]
storeWeek(d,sample)
const root=document.getElementById('root')
try{
 localStorage.getItem('aire-b72-sintetica-1')
 createRoot(root).render(<App local demoVersion={72} fixture={d} initialPlanDay={start}/>)
}catch{
 root.textContent='Abre esta prueba en un navegador con almacenamiento local habilitado.'
}`
const js=(await build({stdin:{contents,loader:'tsx',resolveDir:process.cwd()},jsx:'automatic',bundle:true,write:false,define:{'__AIRE_DEMO__':'true','process.env.NODE_ENV':'"production"'},minify:true,target:'safari16',loader:{'.tsx':'tsx'}})).outputFiles[0].text
write('../Aire_B72_Prueba.html','<!doctype html><html lang="es" data-aire-shell="b72-demo"><meta charset=utf-8><title>Aire · Mi semana · B7.2</title><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="theme-color" content="#F2F5F5"><style>'+read('app/globals.css','utf8')+'</style><div id="root"></div><script>'+js.replaceAll('</script','<\\/script').replaceAll('/aire.svg','data:image/svg+xml;base64,'+read('public/aire.svg').toString('base64'))+'</script></html>')
const html=read('../Aire_B72_Prueba.html','utf8')
new Script(html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>')))
if(!html.includes('Priorizar ')||!html.includes('Planificar semana')||!html.includes('aire-b72-sintetica-1'))throw Error('Prueba incompleta')
console.log('HTML autónomo verificado')
