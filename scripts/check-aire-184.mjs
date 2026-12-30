// #184 · Destinos de la barra. Uso: node scripts/check-aire-184.mjs
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {fixture} from './b4-fixture.mjs'
import {destinations,everywhere,destination,destinationAt,viewFor} from '../app/navigation.mjs'
import {sectionLabel,routeKey,followRoute,previousRoute} from '../app/journey.mjs'
assert.deepEqual(destinations.map(x=>x.label),['Inicio','Plan','Estudio','Métodos','Diario','Evolución','Entrenador','Herramientas'])
assert.equal(new Set(everywhere.map(x=>x.id)).size,9)
// Cada pantalla y vista que ya existía pertenece a un solo destino.
for(const [tab,view,id] of [[0,0,'estudio'],[1,0,'plan'],[2,3,'metodos'],[3,0,'evolucion'],[3,1,'diario'],[3,2,'diario'],[3,3,'evolucion'],[4,0,'ajustes'],[5,1,'inicio'],['estudio',1,'estudio'],['entrenador',0,'entrenador'],['herramientas',0,'herramientas']]){
 assert.equal(destinationAt(tab,view),id)
 if(tab!==0)assert.equal(everywhere.filter(x=>x.tab===tab&&(!x.views||x.views.includes(view))).length,1)
}
// «Biblioteca» sigue siendo un nombre válido, y el nombre accesible contiene el texto visible.
assert.match(destination('metodos').name,/Biblioteca/);for(const x of everywhere)if(x.name)assert(x.name.includes(x.label))
// Diario y Evolución comparten pantalla: se conserva la vista si ya es suya.
assert.equal(viewFor(destination('diario'),0),1);assert.equal(viewFor(destination('diario'),2),null)
assert.equal(viewFor(destination('evolucion'),1),0);assert.equal(viewFor(destination('evolucion'),3),null);assert.equal(viewFor(destination('plan'),1),null)
assert.equal(sectionLabel(3,1),'Diario');assert.equal(sectionLabel(3),'Evolución');assert.equal(sectionLabel('estudio'),'Elegir estudio');assert.equal(sectionLabel('otra'),'Inicio')
// Volver desde Estudio lleva a la entrada de la que se salió.
const from={tab:'estudio',scroll:40},step=followRoute([],from,{tab:0,pid:'p'})
assert.equal(routeKey(from),'estudio');assert.equal(previousRoute(step.trail).destination,from)
// Plan y Entrenador abren la misma bandeja de propuestas: se bloquean y se liberan a la vez.
const dir=mkdtempSync(join(tmpdir(),'aire-184-'))
try{
 const out=join(dir,'ui.mjs')
 await build({entryPoints:['app/page.tsx'],platform:'node',format:'esm',bundle:true,outfile:out,jsx:'automatic',define:{'__AIRE_DEMO__':'false','process.env.NODE_ENV':'"production"'},plugins:[{name:'hooks',setup(b){b.onResolve({filter:/^react$/},x=>x.importer.endsWith('/app/page.tsx')?{path:'hooks',namespace:'synthetic'}:null);b.onLoad({filter:/.*/,namespace:'synthetic'},()=>({contents:['useState','useRef','useEffect'].map(k=>'export const '+k+'=(...a)=>globalThis.__hooks184.'+k+'(...a)').join('\n')}))}}]})
 Object.assign(globalThis,{location:{protocol:'https:',reload(){}},window:{scrollY:0,scrollTo(){},addEventListener(){},removeEventListener(){}},document:{hidden:false,addEventListener(){},removeEventListener(){},getElementById:()=>null},requestAnimationFrame:f=>f()})
 const {Diary}=await import(pathToFileURL(out))
 const parity=async reviewNeeded=>{
  const slots=[],effects=[];let index=0
  globalThis.__hooks184={useState(v){const i=index++;if(!(i in slots))slots[i]=typeof v==='function'?v():v;return [slots[i],x=>{slots[i]=typeof x==='function'?x(slots[i]):x}]},useRef(v){const i=index++;return slots[i]??={current:v}},useEffect(f,deps){const i=index++,p=slots[i];if(!p||!deps||deps.some((x,j)=>x!==p[j])){slots[i]=deps||[];effects.push(f)}}}
  const entityRepository={open:async()=>({diary:fixture(),revision:8,reviewNeeded}),listProposals:async()=>[],reviewProposal:async()=>null}
  const walk=function*(x){if(Array.isArray(x))for(const y of x)yield* walk(y);else if(x?.props){yield x;yield* walk(x.props.children)}}
  const text=x=>Array.isArray(x)?x.map(text).join(''):x?.props?text(x.props.children):typeof x==='string'||typeof x==='number'?String(x):''
  const find=f=>{index=0;const tree=Diary({entityRepository});while(effects.length)effects.shift()();return [...walk(tree)].find(f)}
  const button=x=>find(e=>e.type==='button'&&text(e).trim()===x)
  for(let i=0;i<100&&!button('Plan');i++)await new Promise(r=>setTimeout(r,5))
  button('Plan').props.onClick();const plan=button('Propuestas de ChatGPT');assert(plan,'Plan ofrece las propuestas')
  button('Entrenador').props.onClick();const coach=find(e=>'proposalsDisabled' in e.props);assert(coach?.props.proposals,'Entrenador ofrece las propuestas')
  // Tras guardar una semana futura, Entrenador sigue en ella y el calendario se abre ahí.
  coach.props.setDay('2027-02-01');const later=find(e=>'proposalsDisabled' in e.props);assert.equal(later.props.day,'2027-02-01')
  later.props.planDay(later.props.day);assert.equal(find(e=>e.props.day&&e.props.manage)?.props.day,'2027-02-01','el calendario conserva la semana')
  return [!!plan.props.disabled,!!coach.props.proposalsDisabled]
 }
 assert.deepEqual(await parity(true),[true,true],'con cambios por revisar');assert.deepEqual(await parity(false),[false,false],'sin nada pendiente')
}finally{rmSync(dir,{recursive:true,force:true})}
console.log('OK #184 · destinos, nombres, vistas compartidas, retorno y propuestas a la par')
