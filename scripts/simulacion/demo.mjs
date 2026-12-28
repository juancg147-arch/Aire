// Página ficticia y editable de la simulación. `npm run simulacion`.
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {dirname,join} from 'node:path'
const here=dirname(fileURLToPath(import.meta.url)),out=join(here,'../../outputs/aire-simulacion-semana.html')
const core=readFileSync(join(here,'semana.mjs'),'utf8').replace(/^export /gm,'')
const ui=`
const ids=['C','A','B'],fresh=()=>Object.fromEntries(ids.map(id=>[id,model(id)]));let weeks=fresh(),open={A:0,B:0,C:0},error=''
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n}
const button=(text,on,cls)=>{const b=el('button',text,cls);b.type='button';b.onclick=on;return b}
const pick=(label,options,value,on)=>{const l=el('label',label),s=el('select');for(const [v,t] of options){const o=el('option',t);o.value=v;s.append(o)}s.value=value;s.onchange=()=>on(s.value);l.append(s);return l}
const amount=(label,value,on,max=120)=>{const l=el('label',label),n=el('input');n.type='number';n.inputMode='numeric';n.min=0;n.max=max;n.value=value??'';n.onchange=()=>on(n.value===''?null:+n.value);l.append(n);return l}
const mark={emphasis:'●',habitual:'○',integrated:'◇',optional:'+'}
function apply(id,f){error='';try{weeks[id]=f(weeks[id])}catch(e){error=e.message}draw()}
function matrix(id,x){
 const box=el('div',null,'tabla'),t=el('table'),head=el('tr');head.append(el('th','Aspecto'))
 weekdays.slice(0,6).forEach((d,i)=>{const h=el('th');const b=button(d.slice(0,2),()=>{open[id]=i;draw()});b.setAttribute('aria-label','Ver '+d);b.setAttribute('aria-pressed',open[id]===i);h.append(b);head.append(h)});t.append(head)
 for(const p of aspects){const r=el('tr');r.append(el('td',p));for(const d of weekdays.slice(0,6)){const s=stateOf(x,p,d),c=el('td',s?mark[s]:'·',s||'nada');c.setAttribute('aria-label',p+', '+d+': '+(s?stateNames[s]:'sin trabajo'));r.append(c)}t.append(r)}
 box.append(t);const legend=el('p',Object.entries(mark).map(([k,v])=>v+' '+stateNames[k]).join('  ·  '),'leyenda');return [box,legend]
}
function totals(w,x){
 const t=el('table'),head=el('tr');for(const h of ['Aspecto','Min','Días'])head.append(el('th',h));t.append(head)
 for(const p of w.aspects){const v=x.byAspect[p],r=el('tr'),c=el('td',p);if(v.integrated.length)c.append(el('small','Integrado en '+v.integrated.length+' · sin sumar'));if(v.optional)c.append(el('small','Opcional · '+v.optional+' min aparte'));r.append(c,el('td',v.minutes),el('td',Object.keys(v.days).map(d=>d.slice(0,2)).join(', ')||'—'));t.append(r)}
 return t
}
function dayView(id,w,x){
 const i=open[id],d=w.days[i],info=x.days[i],box=el('div'),now=resolve(w).days[i]
 box.append(el('h3',d.name+' · '+({study:info.total+' min'+(info.optional?' + '+info.optional+' opcionales':''),rest:'Descanso protegido',optional:'Opcional, sin plan',omitted:'No realizado'})[info.kind]))
 for(const c of now.context)box.append(el('p',contextText(c),'aviso'))
 if(d.kind==='study'){
  const g=el('div',null,'campos dia');g.append(amount('Tiempo disponible (opcional)',d.adjust.available,v=>apply(id,w=>fit(w,i,v)),600))
  const a=el('div',null,'acciones');a.append(button(d.adjust.omitted?'Recuperar el día':'Omitir el día',()=>apply(id,w=>omit(w,i,!d.adjust.omitted))))
  if(id!=='C')for(const type of ['Clase','Ensayo exigente'])a.append(button(d.adjust.replaced===type?'Recuperar el tramo':type+' en el tramo',()=>apply(id,w=>replaceWindow(w,i,d.adjust.replaced===type?null:type))))
  box.append(g,a);if(now.free!=null)box.append(el('p',now.free>0?now.free+' min libres. No hace falta llenarlos.':now.free<0?'Los descansos superan el tiempo disponible.':'Ocupa el tiempo disponible.'))
  if(now.notes.length){const n=el('div',null,'aviso');n.append(el('b','Queda fuera ese día'));now.notes.forEach(t=>n.append(el('p',t.text)));n.append(el('small','El plan se conserva: quita el ajuste para recuperarlo.'));box.append(n)}
 }
 d.blocks.forEach((b,j)=>{const e=el('details',null,'bloque '+b.role),s=el('summary');e.open=!!opened[id+i+'-'+j];e.ontoggle=()=>{opened[id+i+'-'+j]=e.open}
  s.append(el('b',(id==='C'?mark[b.role]+' '+b.primary:b.exercise)+' · '+minutes(b)+' min'),el('small',[id==='C'?roles[b.role]:b.primary,b.also.length&&'también: '+b.also.join(', '),b.noTempo&&'sin BPM',isReturn(w,i,b)&&'ya trabajado esta semana'].filter(Boolean).join(' · ')));e.append(s)
  const g=el('div',null,'campos')
  if(b.kind==='priority'||b.kind==='aspect')g.append(pick('Aspecto principal',w.aspects.map(p=>[p,p]),b.primary,v=>apply(id,w=>setPrimary(w,i,j,v))))
  if(id==='C')g.append(pick('Papel hoy',Object.entries(roles),b.role,v=>apply(id,w=>setRole(w,i,j,v))))
  for(const k of ['play','off','rest'])g.append(amount(partNames[k],b[k],v=>apply(id,w=>setPart(w,i,j,k,v))));e.append(g)
  if(id==='C'){e.append(el('p','También trabaja, sin sumar minutos:','sub'));const c=el('div',null,'chips');for(const p of aspects.filter(p=>p!==b.primary)){const t=button(p,()=>apply(id,w=>toggleAlso(w,i,j,p)));t.setAttribute('aria-pressed',b.also.includes(p));c.append(t)}e.append(c,button('Quitar de este día',()=>{opened={};apply(id,w=>removeBlock(w,i,j))},'quitar'))}
  box.append(e)})
 if(id==='C'&&d.kind!=='rest')box.append(pick('Añadir otro aspecto',[['','Elegir…'],...aspects.map(p=>[p,p])],'',v=>v&&apply(id,w=>addBlock(w,i,v))))
 return box
}
let opened={}
function card(id){
 const w=weeks[id],x=summary(w),c=el('section');c.id='modelo-'+id;c.append(el('h2',id+' · '+w.title),el('p',x.total+' min en la semana'+(x.optional?' + '+x.optional+' opcionales':'')))
 const t=el('dl',null,'partes');for(const k of parts){const d=el('div');d.append(el('dt',partNames[k]),el('dd',x.parts[k]+' min'));t.append(d)}c.append(t)
 if(id==='C'){c.append(...matrix(id,x),dayView(id,w,x));const m=el('details');m.append(el('summary','Minutos por aspecto'),totals(w,x));c.append(m)}
 else{c.append(totals(w,x));const tabs=el('div',null,'dias');w.days.forEach((d,i)=>{const b=button(d.name.slice(0,2),()=>{open[id]=i;draw()});b.setAttribute('aria-label',d.name);b.setAttribute('aria-pressed',open[id]===i);tabs.append(b)});c.append(tabs,dayView(id,w,x))}
 return c
}
function draw(){
 document.getElementById('aviso').textContent=error
 document.getElementById('propuesta').replaceChildren(card('C'));document.getElementById('modelos').replaceChildren(card('A'),card('B'))
 const [a,b]=['A','B'].map(id=>summary(weeks[id]).total)
 document.getElementById('igual').textContent=a===b?'A y B usan el mismo tiempo: '+a+' min.':'Tras tus cambios ya no usan el mismo tiempo: A '+a+' min, B '+b+' min.'
}
document.getElementById('reiniciar').onclick=()=>{weeks=fresh();opened={};error='';draw()};draw()`
const html=`<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Simulación semanal · datos ficticios</title><style>
:root{color-scheme:light;--g:#24736a;--l:#dce5e1}*{box-sizing:border-box}body{margin:0;background:#f1f5f5;color:#20302c;font:16px/1.45 -apple-system,system-ui,sans-serif}header{background:#824a27;color:#fff;padding:8px 16px;display:flex;justify-content:space-between;align-items:center;gap:12px}main{max-width:1180px;margin:auto;padding:16px}h1{font-size:1.7rem;margin:8px 0}h2{font-size:1.25rem;margin:0}h3{margin:16px 0 6px}p{margin:6px 0}#modelos{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:14px;align-items:start}section{background:#fff;border:1px solid var(--l);border-radius:18px;padding:16px;min-width:0}button,select,input{font:inherit;min-height:44px;border:1px solid var(--l);border-radius:12px;background:#fff;color:inherit;padding:0 12px;max-width:100%}button{color:var(--g);font-weight:600}header button{background:transparent;color:#fff}button[aria-pressed=true]{background:var(--g);color:#fff}.dias{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin-top:14px}.dias button{padding:0}table{width:100%;border-collapse:collapse}td,th{text-align:left;padding:7px 4px;border-top:1px solid var(--l);vertical-align:top}th{font-size:.85rem}td small,.bloque small{display:block;color:#53665f}.partes{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:10px 0}.partes dt{font-size:.75rem;color:#53665f}.partes dd{margin:0;font-weight:700}.bloque{border-top:1px solid var(--l);padding:10px 0}.campos{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:6px;align-items:end}.campos label{font-size:.8rem}.campos label:has(select),.campos.dia label{grid-column:1/-1}.campos select,.campos input{display:block;width:100%;font-size:16px}.acciones{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.tabla{overflow-x:auto}.tabla th,.tabla td{padding:3px 2px;text-align:center;font-size:.9rem}.tabla th:first-child,.tabla td:first-child{text-align:left;width:34%}.tabla table{table-layout:fixed}.tabla th button{padding:0;width:100%;min-width:0}.emphasis{color:var(--g);font-weight:800}.integrated{color:#824a27}.nada{color:#a9b8b2}.leyenda,.sub{font-size:.8rem;color:#53665f}.bloque summary{cursor:pointer;min-height:44px}.bloque.emphasis{color:inherit;font-weight:400}.bloque.emphasis summary b{color:var(--g)}.chips{display:flex;flex-wrap:wrap;gap:6px}.chips button{font-size:.85rem;padding:0 10px}.quitar{margin-top:10px;color:#93451f}main>section,main>details{margin-top:14px}main>details>summary{min-height:44px;font-weight:700;cursor:pointer}[role=alert]{color:#93451f}[role=alert]:empty{display:none}.aviso{background:#e9f2ef;border-radius:12px;padding:10px 12px;margin-top:10px}
</style><header><span>Simulación · datos ficticios</span><button id="reiniciar">Restablecer</button></header><main><h1>Repartir la semana</h1><p>Datos ficticios. Los minutos son un ejemplo, no una recomendación, y nada se guarda.</p><p id="aviso" role="alert"></p><div id="propuesta"></div>
<details><summary>Comparar con los modelos anteriores</summary><p id="igual"></p><div id="modelos"></div></details>
<section><h2>Qué se compara</h2><p><b>C</b> toca varios aspectos cada día y cambia el énfasis. Los días duran distinto; no compares sus minutos con A y B.</p><p><b>A</b> y <b>B</b> usan un tramo de 14 minutos: A vuelve a cada objetivo otro día, B le da más tiempo seguido.</p><p>«Integrado» significa que otro ejercicio también lo trabaja. No suma minutos, porque no se sabe cuántos le corresponden.</p><p>No se sabe qué reparto te funciona mejor. El tiempo incluye pausas y trabajo mental: no equivale a tiempo tocando ni a la misma carga física.</p></section></main><script>
${core}
${ui}
</script></html>`
if(core.includes('</script'))throw Error('Contenido no válido')
mkdirSync(dirname(out),{recursive:true});writeFileSync(out,html);console.log(out)
