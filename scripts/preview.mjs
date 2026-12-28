// Versión de prueba: un único HTML con datos ficticios y memoria propia.
// Uso: node scripts/preview.mjs [salida.html] [--day=AAAA-MM-DD] [--aceptacion]
import {build} from 'esbuild'
import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs'
import {dirname,resolve} from 'node:path'
import {execFileSync} from 'node:child_process'
import {Script} from 'node:vm'
import {ACCEPTANCE_DAY} from './acceptance-fixture.mjs'
const args=process.argv.slice(2),acceptance=args.includes('--aceptacion'),day=args.find(x=>x.startsWith('--day='))?.slice(6)||(acceptance?ACCEPTANCE_DAY:'')
if(day&&!/^\d{4}-\d{2}-\d{2}$/.test(day))throw Error('Usa --day=AAAA-MM-DD')
const file=resolve(args.find(x=>!x.startsWith('--'))||(acceptance?'outputs/aire-aceptacion.html':'outputs/aire-prueba.html'))
let revision='sin-git'
try{revision=execFileSync('git',['rev-parse','--short','HEAD'],{encoding:'utf8'}).trim()+(execFileSync('git',['status','--porcelain','--untracked-files=no'],{encoding:'utf8'}).trim()?'+':'')}catch{}
const contents=`
${acceptance?"import {acceptanceFixture as previewFixture} from './scripts/acceptance-fixture.mjs'":"import {previewFixture} from './scripts/preview-fixture.mjs'"}
import {createRoot} from 'react-dom/client'
import App from './app/page'
import {today} from './app/model.js'
import {adaptViewer} from './scripts/preview-viewer.js'
const KEY='aire-prueba-1${acceptance?'-aceptacion':''}'
// Memoria separada: nunca se lee ni se escribe una clave de la aplicación publicada.
// Si el navegador no permite guardar, la prueba sigue funcionando hasta cerrarla.
let disk=null
try{const k=KEY+':prueba';localStorage.setItem(k,'1');localStorage.removeItem(k);disk=localStorage}catch{}
const memory=new Map(),name=k=>KEY+':'+k
const store={getItem:k=>disk?disk.getItem(name(k)):memory.get(k)??null,setItem:(k,v)=>disk?disk.setItem(name(k),v):void memory.set(k,String(v)),removeItem:k=>disk?disk.removeItem(name(k)):void memory.delete(k),
 key:i=>keys()[i]??null,get length(){return keys().length}}
const keys=()=>disk?Object.keys(disk).filter(k=>k.startsWith(KEY+':')).map(k=>k.slice(KEY.length+1)):[...memory.keys()]
Object.defineProperty(window,'localStorage',{value:store,configurable:true})
globalThis.sinRed=()=>Promise.reject(Error('La versión de prueba no se conecta a ninguna cuenta.'))
const bar=document.getElementById('prueba')
let shown=null
function notice(t){shown?.remove();const p=shown=document.createElement('p');p.setAttribute('role','status');p.textContent=t;bar.after(p);setTimeout(()=>p.remove(),6000)}
adaptViewer(notice)
bar.querySelector('span').textContent='Prueba · datos ficticios · ${revision}'+(disk?'':' · no se guarda al cerrar')
let armed=0
bar.querySelector('button').onclick=e=>{
 if(Date.now()-armed>4000){armed=Date.now();e.target.textContent='Pulsa otra vez para borrar';setTimeout(()=>e.target.textContent='Reiniciar',4000);return}
 for(const k of keys())store.removeItem(k)
 if(disk)location.reload();else render()
}
let root=null
function render(){root?.unmount();root=createRoot(document.getElementById('root'));root.render(<App local demoVersion={71} fixture={previewFixture(today())}/>)}
render()
`
const plugins=day?[{name:'day',setup(b){b.onLoad({filter:/\/app\/model\.js$/},x=>{
 const source=read(x.path,'utf8'),next=source.replace(/export function today\(\)\{[^\n]+/,"export function today(){return '"+day+"'}")
 if(next===source)throw Error('No se pudo fijar la fecha')
 return {contents:next,loader:'js'}})}}]:[]
// Toda llamada de red de la aplicación se sustituye por un rechazo.
const js=(await build({stdin:{contents,loader:'tsx',resolveDir:process.cwd()},plugins,jsx:'automatic',bundle:true,write:false,define:{fetch:'sinRed','__AIRE_DEMO__':'true','process.env.NODE_ENV':'"production"'},minify:true,charset:'utf8',target:'safari16'})).outputFiles[0].text
const icon='data:image/svg+xml;base64,'+read('public/aire.svg').toString('base64')
const css=read('app/globals.css','utf8')+'\n#prueba{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 14px;background:#824924;color:white;font-size:.82rem}#prueba+p{margin:0;padding:10px 14px;background:#f9f4e8}dialog[data-prueba]{width:min(420px,calc(100vw - 32px));border:0;border-radius:20px;padding:22px;box-shadow:0 12px 40px #0003;color:inherit;background:white}dialog[data-prueba]::backdrop{background:#0005}dialog[data-prueba] p{margin:0 0 18px;white-space:pre-line}dialog[data-prueba] div button:last-child{background:var(--green);color:white}dialog[data-prueba] div{display:flex;justify-content:flex-end;gap:10px}#prueba button{min-height:44px;background:transparent;color:white;border-color:#ffffff80;font-size:.82rem}'
const html='<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Aire · Prueba</title><meta name="claude:search" content="Versión de prueba de un diario de estudio de trompeta con datos ficticios. Se usa para revisar pantallas nuevas en ordenador, iPhone y iPad."><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#824924"><style>'+css+'</style></head><body><div id="prueba"><span></span><button type="button">Reiniciar</button></div><div id="root"></div><script>'+js.replaceAll('</script','<\\/script').replaceAll('/aire.svg',icon)+'</script></body></html>'
new Script(js)
mkdirSync(dirname(file),{recursive:true});write(file,html)
console.log(file+' · '+(html.length/1048576).toFixed(1)+' MB · '+revision)
