// Página ficticia y editable de la simulación. `npm run simulacion`.
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {dirname,join} from 'node:path'
const here=dirname(fileURLToPath(import.meta.url)),out=join(here,'../../outputs/aire-simulacion-semana.html')
const core=readFileSync(join(here,'semana.mjs'),'utf8').replace(/^export /gm,'')
const ui=`
const fresh=()=>({A:model('A'),B:model('B')});let weeks=fresh(),open={A:0,B:0}
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n}
const pick=(label,options,value,on)=>{const l=el('label',label),s=el('select');for(const [v,t] of options){const o=el('option',t);o.value=v;s.append(o)}s.value=value;s.onchange=()=>on(s.value);l.append(s);return l}
function apply(id,f){try{weeks[id]=f(weeks[id]);draw()}catch(e){document.getElementById('aviso').textContent=e.message}}
function draw(){
 const root=document.getElementById('modelos');root.replaceChildren();document.getElementById('aviso').textContent=''
 for(const id of ['A','B']){
  const w=weeks[id],x=summary(w),card=el('section');card.append(el('h2',id+' · '+w.title),el('p',x.total+' min en la semana · '+x.priority+' de prioridades'))
  const t=el('dl',null,'partes');for(const k of parts){const d=el('div');d.append(el('dt',partNames[k]),el('dd',x.parts[k]+' min'));t.append(d)}card.append(t)
  const table=el('table'),head=el('tr');for(const h of ['Objetivo','Min','Días'])head.append(el('th',h));table.append(head)
  for(const p of priorities){const r=el('tr'),v=x.byPriority[p],c=el('td',p);if(v.also.length)c.append(el('small','Secundario en '+v.also.length+' · sin sumar'));r.append(c,el('td',v.minutes),el('td',v.days.map(d=>d.slice(0,2)).join(', ')||'—'));table.append(r)}card.append(table)
  const tabs=el('div',null,'dias');w.days.forEach((d,i)=>{const b=el('button',d.name.slice(0,2));b.setAttribute('aria-label',d.name);b.setAttribute('aria-pressed',open[id]===i);b.onclick=()=>{open[id]=i;draw()};tabs.append(b)});card.append(tabs)
  const i=open[id],day=w.days[i],info=x.days[i];card.append(el('h3',day.name+' · '+({study:info.total+' min',rest:'Descanso protegido',optional:'Opcional, sin plan',omitted:'No realizado'})[day.kind]))
  for(const c of day.context)card.append(el('p',contextText(c),'contexto'))
  day.blocks.forEach((b,j)=>{const box=el('div',null,'bloque');box.append(el('b',b.exercise+' · '+minutes(b)+' min'),el('small',b.primary+(isReturn(w,i,b)?' · ocasión para comprobar':'')+(b.noTempo?' · sin BPM':'')))
   const g=el('div',null,'campos')
   if(b.kind==='priority')g.append(pick('Objetivo',priorities.map(p=>[p,p]),b.primary,v=>apply(id,w=>setPrimary(w,i,j,v))))
   for(const k of ['play','off','rest']){const l=el('label',partNames[k]),n=el('input');n.type='number';n.inputMode='numeric';n.min=0;n.max=120;n.value=b[k];n.onchange=()=>apply(id,w=>setPart(w,i,j,k,n.value===''?NaN:+n.value));l.append(n);g.append(l)}
   box.append(g);card.append(box)})
  if(day.kind==='study'){const l=el('label','Tiempo disponible este día (opcional)'),n=el('input');n.type='number';n.inputMode='numeric';n.min=0;n.max=600;n.value=day.available??'';n.onchange=()=>{if(n.value!=='')apply(id,w=>fit(w,i,+n.value))};l.append(n);l.className='tiempo';card.append(l)
   if(day.available!=null){const left=day.available-info.total;card.append(el('p',left>0?left+' min libres. No hace falta llenarlos.':left<0?'Hay '+-left+' min más de los disponibles.':'Ocupa el tiempo disponible.'))}
   const a=el('div',null,'acciones');for(const [text,f] of [['Clase en el tramo',w=>replaceWindow(w,i,'Clase')],['Ensayo en el tramo',w=>replaceWindow(w,i,'Ensayo exigente')],['Omitir el día',w=>omit(w,i)]]){const b=el('button',text);b.onclick=()=>apply(id,f);a.append(b)}card.append(a)}
  if(x.notes.length){const n=el('div',null,'nota');n.append(el('b','Cambios'));x.notes.forEach(t=>n.append(el('p',t)));card.append(n)}
  root.append(card)
 }
}
document.getElementById('reiniciar').onclick=()=>{weeks=fresh();draw()};draw()`
const html=`<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Simulación semanal · datos ficticios</title><style>
:root{color-scheme:light;--g:#24736a;--l:#dce5e1}*{box-sizing:border-box}body{margin:0;background:#f1f5f5;color:#20302c;font:16px/1.45 -apple-system,system-ui,sans-serif}header{background:#824a27;color:#fff;padding:8px 16px;display:flex;justify-content:space-between;align-items:center;gap:12px}main{max-width:1180px;margin:auto;padding:16px}h1{font-size:1.7rem;margin:8px 0}h2{font-size:1.25rem;margin:0}h3{margin:16px 0 6px}p{margin:6px 0}#modelos{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:14px;align-items:start}section{background:#fff;border:1px solid var(--l);border-radius:18px;padding:16px;min-width:0}button,select,input{font:inherit;min-height:44px;border:1px solid var(--l);border-radius:12px;background:#fff;color:inherit;padding:0 12px;max-width:100%}button{color:var(--g);font-weight:600}header button{background:transparent;color:#fff}button[aria-pressed=true]{background:var(--g);color:#fff}.dias{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin-top:14px}.dias button{padding:0}table{width:100%;border-collapse:collapse}td,th{text-align:left;padding:7px 4px;border-top:1px solid var(--l);vertical-align:top}th{font-size:.85rem}td small,.bloque small{display:block;color:#53665f}.partes{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:10px 0}.partes dt{font-size:.75rem;color:#53665f}.partes dd{margin:0;font-weight:700}.bloque{border-top:1px solid var(--l);padding:10px 0}.campos{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:6px;align-items:end}.campos label{font-size:.8rem}.campos label:has(select){grid-column:1/-1}.campos select,.campos input{display:block;width:100%;font-size:16px}.tiempo{display:block;font-size:.8rem;margin-top:10px}.tiempo input{display:block;width:100%;font-size:16px}.acciones{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.contexto,.nota{background:#e9f2ef;border-radius:12px;padding:10px 12px;margin-top:10px}
</style><header><span>Simulación · datos ficticios</span><button id="reiniciar">Restablecer</button></header><main><h1>Dos formas de repartir la semana</h1><p>Mismo tiempo, distinto reparto. Los minutos son un ejemplo, no una recomendación. Cada día puede durar lo que quieras y nada se guarda.</p><p id="aviso" role="alert"></p><div id="modelos"></div>
<section style="margin-top:14px"><h2>Qué se compara</h2><p><b>A</b> vuelve a cada objetivo otro día. Da una segunda ocasión para comprobar lo aprendido, con tramos cortos.</p><p><b>B</b> deja más tiempo seguido para un problema. No hay segunda ocasión esa semana.</p><p>No se sabe cuál te funciona mejor. El tiempo del tramo incluye pausas y trabajo mental: no equivale a tiempo tocando ni a la misma carga física.</p></section></main><script>
${core}
${ui}
</script></html>`
if(core.includes('</script'))throw Error('Contenido no válido')
mkdirSync(dirname(out),{recursive:true});writeFileSync(out,html);console.log(out)
