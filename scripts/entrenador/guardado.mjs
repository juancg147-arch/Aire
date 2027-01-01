// Diseño del entrenador (#178): ¿cabe la semana por huecos en lo que Aire ya guarda?
// Escribe semanas al azar con las funciones de la aplicación en un diario ficticio en memoria (`encaje.mjs`), valida el diario entero,
// las lee de vuelta y comprueba que se nota lo que se cambia a mano y que se sabe qué había aceptado Juan. No guarda nada.
// Uso: node scripts/entrenador/guardado.mjs        (todo) · … 1/4, 2/4… (una parte, para repartir el trabajo)
import {addDays,addPlan,copyPlan,findPlan} from '../../app/agenda.mjs'
import {catalogueEntries} from '../../app/catalogue.mjs'
import {begin} from '../../app/engine.mjs'
import {canonicalJSON} from '../../app/entities/canonical.mjs'
import {importV9,reconstruct} from '../../app/entities/codec.mjs'
import {historyKey} from '../../app/evolution.mjs'
import {exerciseId,isLong} from '../../app/identity.mjs'
import {cleanNote,noteRoute,routeSeconds} from '../../app/notes.mjs'
import {validBackup} from '../../app/practice.mjs'
import {minimumMinutes,proposeWeek} from '../../app/week.mjs'
import {weeklySummary} from '../../app/weekly-summary.mjs'
import {fnOf,fresh,weekdays} from './datos.mjs'
import {effectOf,effects} from './efectos.mjs'
import {baseOf,piece,readWeek,sessionsIn,shape,writeWeek} from './encaje.mjs'
import {buildWeek,sessionsFor} from './semana.mjs'

const [part,parts]=(process.argv[2]??'1/1').split('/').map(Number);let seed=10+part
const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},int=n=>Math.floor(rnd()*n),pick=a=>a[int(a.length)],J=JSON.stringify,clone=structuredClone
const fails=new Map(),must=(ok,name,detail)=>{if(!ok){const f=fails.get(name)??{n:0,detail};f.n++;fails.set(name,f)}}
const start='2027-01-04',now='2027-01-03',library=catalogueEntries(fresh()).map(e=>e.b).filter(b=>minimumMinutes(b)<=15),cycle=fresh().cycles[0].plans

// «Mis rutinas» al azar, con ejercicios reales de la que trae Aire: las de la semana llevan su turno; otras, sueltas, no.
function diary(){
 const d=fresh(),some=p=>{
  const items=clone(p.items).filter((b,i)=>!i||rnd()<.8),used=[...new Set(items.map(b=>b.group))]
  return copyPlan({title:p.title,groups:used.map(i=>clone(p.groups[i])),items:items.map(b=>({...b,group:used.indexOf(b.group)}))})
 },plans=cycle.filter(()=>rnd()<.7)
 d.templates=(plans.length?plans:cycle.slice(0,1)).map((p,n)=>({...some(p),title:(n+1)+' · '+p.title,turn:n+1}))
 // A veces ya ha hecho las notas largas más cortas: las primeras notas, enteras.
 if(rnd()<.5)for(const t of d.templates)if(rnd()<.4)t.items=t.items.map(b=>isLong(b)&&+b.min>5?{...piece(b,5),min:5}:b)
 for(let k=int(3);k>0;k--)d.templates.splice(int(d.templates.length+1),0,{...some(pick(cycle)),title:'Suelta '+k})
 return d
}
// Un registro cerrado de antes de esa semana.
function past(d,b,outcome,days){
 const {p}=addPlan(d,{title:'Antes',items:[{...clone(b),group:0}],groups:[{title:'',pause:0}]}),s=begin(null,p)
 Object.assign(s,{done:true,date:addDays(start,-days)});s.results[0]={...s.results[0],done:true,bpm:String(b.bpm||''),sets:[{purpose:'consolidate',outcome,...(b.bpm?{bpm:String(b.bpm)}:{})}]};d.sessions.push(s)
 return {sessionId:historyKey(d,s),index:0}
}
// Lo que Juan acepta, con la historia que lo justifica. Cubre todos los efectos de la tabla y la indicación del profesor.
function decide(d,sessions,others){
 const taken=new Set(others.map(x=>x.fn)),action=pick([...Object.keys(effects),'profesor']),all=baseOf(d).flatMap(t=>t.items),b=pick(all),id=exerciseId(b),fn=fnOf(b),used=new Set(all.map(exerciseId))
 const up=effects[action]?.moment==='avanzar',other=b.c===1?(s=>({play:s,rest:s}))(up?'18':'14'):+b.bpm?{bpm:String(+b.bpm+pick(up?[4,8]:[-8,-4]))}:{articulation:'Picado '+int(9)}
 if(taken.has(fn))return null
 const t={id:'decisión '+others.length+' '+action,fn,target:id,mode:'en-lugar',action,...(action==='profesor'?{by:'profesor',action:'simplificar-un-eje'}:{})}
 if(['siguiente-contenido','buscar-alternativa','recuperar','complemento'].includes(action)){
  const item=pick(library);if(taken.has(fnOf(item)))return null
  const free=action==='complemento'||rnd()<.3;if(used.has(exerciseId(item))||others.some(c=>c.item&&exerciseId(c.item)===exerciseId(item)))return null
  if(action==='recuperar')past(d,item,'yes',40);else if(rnd()<.3)past(d,item,'no',40)
  Object.assign(t,{item,min:Math.max(minimumMinutes(item),pick([5,10])),fn:fnOf(item)})
  // «En lugar» exige que la función sea la misma; si no, se añade.
  if(free||fnOf(item)!==fn){delete t.target;t.mode='añadir';if(sessions.some(s=>s.slots.some(x=>x.fn===t.fn)))return null}
  return t
 }
 if(action==='comprobar')return {...t,check:past(d,b,'yes',5)}
 if(action==='profesor')return {...t,patch:{aim:'Con claridad'}}
 // Avanzar parte de algo que salía; resolver, de algo que no salía o vuelve a lo que salía.
 if(effects[action].moment==='avanzar')past(d,b,'yes',9);else if(action==='volver-a-lo-que-salio'){past(d,b,'no',9);past(d,{...b,...other},'yes',20)}else past(d,b,'no',9)
 return {...t,patch:other}
}

const WEEKS=Math.ceil(1500/parts);let days=0,hands=0,decided=0,cuts=0;const sample=[]
for(let n=0;n<WEEKS;n++){
 const d=diary(),sessions=sessionsIn(d),decisions=[]
 for(let k=int(4);k>0;k--){const t=decide(d,sessions,decisions);if(t)decisions.push(t)}
 const {week}=buildWeek({sessions,days:weekdays.map(day=>({date:day,day,available:rnd()<.2?0:15+int(150)})),decisions})
 writeWeek(d,{week,sessions,decisions,start});if(n%25===0)sample.push(J(d))
 must(validBackup(d),'el diario sigue siendo válido',{n})
 must(J(baseOf(d).map(t=>t.title))===J(sessions.map(s=>s.title)),'se sabe qué rutinas forman la base',{n})
 const {days:back,decisions:found}=readWeek(d,start)
 week.forEach((day,i)=>{
  if(!day.slots.length)return
  days++
  must(back[i].slots.length===day.slots.length&&back[i].slots.every((s,k)=>s.min===day.slots[k].min&&!!s.decided===!!day.slots[k].decided),'lo que se lee es lo que se escribió',{n,day:day.day,escrito:shape(day.slots),leido:shape(back[i].slots)})
  must(back[i].total===day.total,'el tiempo del día coincide, con sus pausas',{n,day:day.day,a:back[i].total,b:day.total})
  must(!back[i].edited,'un día sin tocar no parece editado',{n,day:day.day})
 })
 for(const o of d.agenda)for(const b of findPlan(d,o.pid).p.items)must(minimumMinutes(b)<=+b.min,'lo escrito cabe en sus minutos',{n,b:b.name,min:b.min,pide:minimumMinutes(b),decidido:!!b.accepted})
 // Menos tiempo en las notas largas son menos notas, nunca menos segundos ni menos descanso.
 for(const o of d.agenda)for(const b of findPlan(d,o.pid).p.items.filter(b=>isLong(b)&&!b.accepted)){
  const own=baseOf(d).flatMap(t=>t.items).filter(x=>exerciseId(x)===exerciseId(b)).flatMap(x=>noteRoute(x).map(n=>J(cleanNote(n)))),mine=noteRoute(b).map(n=>J(cleanNote(n)));cuts+=mine.length<18
  must(routeSeconds(noteRoute(b))<=b.min*60&&mine.every(n=>own.includes(n)),'las notas largas se acortan quitando notas',{n,min:b.min,notas:mine.length})
 }
 // Lo aceptado se vuelve a leer: cuántas cosas, en qué días y en qué momento.
 const placed=decisions.filter(t=>week.some(x=>x.slots.some(s=>s.decided===t.id)));decided+=placed.length
 must(placed.length===found.length,'se leen tantas decisiones como se pusieron',{n,puestas:placed.map(t=>t.id),leidas:found.map(x=>x.id)})
 for(const t of placed){
  const at=week.map((x,i)=>x.slots.some(s=>s.decided===t.id)?addDays(start,i):0).filter(Boolean),f=found.find(x=>J(x.dates)===J(at)&&x.fn===t.fn)
  if(t.target&&f)must(f.target===t.target||f.was===undefined,'se sabe a qué ejercicio sustituye',{n,id:t.id,esperado:t.target,leido:f.target})
  must(f?.moment===effectOf(t).moment,'el momento se vuelve a leer de lo guardado: '+(t.by??t.action),{n,id:t.id,esperado:effectOf(t).moment,leido:f?.moment??found.map(x=>[x.fn,x.moment,x.dates])})
 }
 // Las pantallas de hoy leen la semana y no proponen nada encima.
 const view=proposeWeek(d,d.weeklyPlans[0],{now})
 must(view.goals.every(g=>g.added===0),'el planificador actual no añade nada encima',{n,añade:view.goals.filter(g=>g.added).map(g=>[g.c,g.target,g.planned,g.added])})
 weeklySummary(d,d.weeklyPlans[0],[],{now})
 // Cambios a mano, como los hace la pantalla de Plan.
 const open=week.map((x,i)=>i).filter(i=>week[i].slots.length>1)
 if(!open.length)continue
 const i=pick(open),p=findPlan(d,back[i].pid).p,kind=pick(['minutos','quitar','orden','sustituir','tempo']),k=int(p.items.length),own=back[i].slots[k].decided,was=structuredClone({...back[i],due:null});hands++
 if(kind==='minutos'){p.items[k].min=+p.items[k].min+3;p.items[k].revision++}
 if(kind==='quitar')p.items.splice(k,1)
 if(kind==='orden')p.items.reverse()
 if(kind==='tempo'){p.items[k].bpm=String(+(p.items[k].bpm||80)+7);p.items[k].revision++}
 const other=pick(library.filter(b=>!p.items.some(x=>exerciseId(x)===exerciseId(b))));if(kind==='sustituir')p.items[k]={...clone(other),slotId:p.items[k].slotId,revision:2,min:p.items[k].min,group:p.items[k].group}
 const whole=readWeek(d,start),after=whole.days[i],same=J(shape(after.slots))===J(shape(was.slots))
 // Lo que cambia a mano es de ese día: se nota y no aparece como algo aceptado que sigue la semana siguiente.
 must(whole.decisions.length<=found.length,'lo cambiado a mano no parece aceptado',{n,kind})
 // Cambiar los minutos de algo decidido, o quitarlo, es cambiar la decisión. Así se lee.
 const printed=x=>J(x.decisions.map(t=>[t.id,t.all,t.item.bpm]))
 must(after.edited||own&&(!same||printed(after)!==printed(was)),'un cambio a mano se nota: '+kind,{n,day:week[i].day,antes:shape(was.slots),despues:shape(after.slots)})
}
// Copia, sincronización y vuelta: el turno de cada rutina viaja como cualquier otro dato.
for(const raw of sample){const {snapshot}=await importV9(raw);must(canonicalJSON(baseOf(await reconstruct(snapshot)))===canonicalJSON(baseOf(JSON.parse(raw))),'la copia y la sincronización conservan la base')}
// Empezar la sesión guarda las tres versiones del día: previsto, acordado y hecho.
{
 const d=diary(),sessions=sessionsIn(d),{week}=buildWeek({sessions,days:weekdays.map(day=>({date:day,day,available:60}))});writeWeek(d,{week,sessions,start})
 const o=d.agenda[0],s=begin(null,findPlan(d,o.pid).p,undefined,o)
 must(s.prescription?.length===s.items.length&&s.results.length===s.items.length,'al empezar quedan lo previsto, lo acordado y lo hecho')
}
// ¿Y sin guardar el turno? Ir hacia atrás hasta que una semana no añada ninguna rutina nueva.
const byUse=weeks=>{const s=new Set();let some=false;for(const w of weeks.toReversed()){const more=w.filter(x=>!s.has(x));if(!w.length)continue;if(some&&!more.length)break;more.forEach(x=>s.add(x));some=true}return s}
const guess=loose=>{
 let ok=0,all=0
 for(let r=0;r<2000;r++){
  const main=Array.from({length:1+int(7)},(_,i)=>({title:String(i)})),habit=weekdays.map(()=>rnd()<.85),weeks=[];let last=[]
  for(let w=0;w<10;w++){
   const rare=rnd()<.15,list=weekdays.map((day,i)=>({date:day,day,available:habit[i]&&rnd()>.15&&!(rare&&rnd()<.7)?60:0})),m=sessionsFor(list,main,last)
   const used=list.filter(x=>m.has(x.date)).map(x=>({day:x.day,session:rnd()<loose?'suelta':m.get(x.date).title}));weeks.push(used.map(x=>x.session));if(used.length)last=used
   if(w>3){const s=byUse(weeks);all++;ok+=s.size===main.length&&!s.has('suelta')}
  }
 }
 return Math.round(100*ok/all)+' %'
}
console.log('semanas',WEEKS,'· días escritos y leídos',days,'· decisiones',decided,'· cambios a mano',hands,'· notas largas acortadas',cuts,'· copias',sample.length)
console.log('Deducir la base solo por el uso acierta el',guess(0),'de las semanas; si alguna vez se mete una rutina suelta (1 día de cada 20), el',guess(.05)+'.')
console.log(fails.size?'FALLOS\n'+[...fails].map(([k,v])=>'  '+k+': '+v.n+' · '+(J(v.detail)??'').slice(0,900)).join('\n'):'La semana cabe en lo que Aire ya guarda y dos datos opcionales (el turno de cada rutina y qué aceptó Juan): se escribe, se valida, se lee igual y se nota lo cambiado a mano.')
process.exitCode=fails.size?1:0
