// Genera una página única con la demostración. Uso: npm run multidimensional
import {build} from 'esbuild'
import {mkdirSync,writeFileSync} from 'node:fs'
import {dirname,resolve} from 'node:path'
import {Script} from 'node:vm'
const file=resolve(process.argv[2]||'outputs/aire-multidimensional.html')
const contents=`
import {multiFixture} from './scripts/multidimensional/fixture.mjs'
import {capacities,capacityName,capacityView,alsoOf,setAlso,allowed,planned} from './scripts/multidimensional/capacidades.mjs'
import {names} from './app/week.mjs'
import {itemTimes,rowRef} from './app/evolution.mjs'
import {hasResult} from './app/clock.mjs'
import {practiceLabel} from './app/practice-mode.mjs'
import {today} from './app/model.js'
const now=today(),el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n}
const min=s=>(Math.round(s/6)/10).toString().replace('.',',')+' min'
let data=multiFixture(now),open=0
const start=capacityView(data.d,now).times.total
function draw(){
 const {d,s}=data,v=capacityView(d,now),root=document.getElementById('app')
 const session=el('section');session.append(el('h2','Sesión de hoy'),el('p','Toca un ejercicio para cambiar lo que también trabaja.'))
 planned(s).forEach((x,i)=>{
  const b=s.items[i],t=itemTimes(rowRef(d,s,i)),e=el('details'),h=el('summary');e.open=open===i;e.ontoggle=()=>{if(e.open)open=i;else if(open===i)open=-1}
  h.append(el('b',b.name),el('small',names[b.c]+(practiceLabel(b)?' · '+practiceLabel(b)+' · sin instrumento':'')+' · '+(hasResult(s.results[i])?min(t.play+t.off):'no realizado')),el('small',alsoOf(b).length?'También: '+alsoOf(b).map(capacityName).join(', '):'Solo su técnica principal','tambien'));e.append(h)
  const chips=el('div',null,'chips')
  for(const k of Object.keys(capacities).filter(k=>allowed(b,k))){const c=el('button',capacityName(k));c.type='button';c.setAttribute('aria-pressed',alsoOf(b).includes(k));c.onclick=()=>{const list=alsoOf(b);setAlso(b,list.includes(k)?list.filter(z=>z!==k):[...list,k]);draw();root.querySelectorAll('details')[i].querySelectorAll('button')[[...chips.children].indexOf(c)].focus()};chips.append(c)}
  e.append(chips);session.append(e)})
 const week=el('section');week.append(el('h2','Esta semana'),el('p',min(v.times.total)+' en total'+(v.times.total===start?' · igual que al empezar':'')))
 const table=el('table'),head=el('tr');for(const t of ['Capacidad','Propio','Integrado'])head.append(el('th',t));table.append(head)
 const row=(name,own,list,sub)=>{const r=el('tr',null,sub?'sub':'');r.append(el('td',name),el('td',own),el('td',list.length?list.length+(list.length===1?' vez':' veces'):'—'));if(list.some(x=>x.off))r.lastChild.append(el('small',list.filter(x=>x.off).length+' sin instrumento'));if(list.some(x=>!x.known))r.lastChild.append(el('small',list.filter(x=>!x.known).length+' sin tiempo medido'));table.append(r)}
 for(const x of v.own){
  const own=[x.play&&min(x.play),x.off&&min(x.off)+' sin instr.'].filter(Boolean).join(' + ')||'—',ks=Object.keys(capacities).filter(k=>capacities[k][1]===x.c)
  if(!ks.length)continue
  row(x.name,own,ks.length===1?v.integrated[ks[0]]:[]);if(ks.length>1)for(const k of ks)row(capacityName(k),'',v.integrated[k],true)
 }
 week.append(table,el('p','«Integrado» cuenta las veces que otro ejercicio también lo trabajó. No suma minutos: no se sabe cuántos le corresponden.','nota'))
 root.replaceChildren(session,week)
}
document.getElementById('reiniciar').onclick=()=>{data=multiFixture(now);open=0;draw()}
draw()`
const result=await build({stdin:{contents,resolveDir:process.cwd(),loader:'js'},bundle:true,write:false,format:'iife',platform:'browser',target:'safari15',minify:true,define:{'process.env.NODE_ENV':'"production"'}})
const js=result.outputFiles[0].text;new Script(js)
const css=`:root{--g:#1f6f63;color-scheme:light}*{box-sizing:border-box}body{margin:0;background:#eef3f1;color:#1d2b27;font:16px/1.5 -apple-system,system-ui,sans-serif}header{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px max(16px,env(safe-area-inset-left));background:#824a27;color:#fff}header button{background:none;color:#fff;border-color:#ffffff90}main{max-width:1000px;margin:auto;padding:16px 16px 40px}h1{font-size:1.6rem;margin:12px 0 4px}h2{font-size:1.2rem;margin:0 0 4px}p{margin:4px 0 10px}#app{display:grid;gap:14px;align-items:start}@media(min-width:760px){#app{grid-template-columns:1fr 1fr}}section{background:#fff;border:1px solid #dbe5e1;border-radius:18px;padding:16px;min-width:0}details{border-top:1px solid #dbe5e1;padding:10px 0}summary{cursor:pointer;min-height:44px}small{display:block;color:#53665f;font-size:.85rem}.tambien{color:var(--g)}.chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}button{min-height:44px;padding:0 12px;border:1px solid #c9d8d2;border-radius:14px;background:#fff;color:var(--g);font:inherit;font-weight:600}button[aria-pressed=true]{background:var(--g);color:#fff}table{width:100%;border-collapse:collapse}th,td{text-align:left;vertical-align:top;padding:7px 4px;border-bottom:1px solid #e4ece9}th{font-size:.85rem}.sub td:first-child{padding-left:18px;color:#53665f}.nota{font-size:.9rem;color:#53665f;margin-top:10px}`
const html='<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Aire · Varias capacidades</title><meta name="viewport" content="width=device-width, initial-scale=1"><style>'+css+'</style></head><body><header><span>Demostración · datos ficticios</span><button type="button" id="reiniciar">Restablecer</button></header><main><h1>Un ejercicio, varias capacidades</h1><p>Marca qué más trabaja cada ejercicio y mira la semana: el tiempo no cambia. Nada se guarda.</p><div id="app"></div></main><script>'+js.replaceAll('</script','<\\/script')+'</script></body></html>'
mkdirSync(dirname(file),{recursive:true});writeFileSync(file,html);console.log(file)
