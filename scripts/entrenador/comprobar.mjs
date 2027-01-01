// Propiedades del diseño con rutinas, tiempos y decisiones al azar (semilla fija). Busca fallos, no los esconde.
// Uso: node scripts/entrenador/comprobar.mjs   (termina con error si alguna no se cumple)
import {dayOptions,everything,functionsOf,least,pack,whole} from './dia.mjs'
import {aims,buildDay,buildWeek,changeAvailability,matrix,rebuildRest,rotation,sessionsFor,shorts} from './semana.mjs'
import {weekdays} from './datos.mjs'
import {alternatives,preview} from '../../app/session-adjust.mjs'

let seed=20270101;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/2**32},pick=xs=>xs[Math.floor(rnd()*xs.length)],int=n=>Math.floor(rnd()*n)
const shuffle=xs=>{const a=xs.slice();for(let i=a.length-1;i>0;i--){const j=int(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
const base=['largas','bending','flujo','pedales','flexibilidad','dedos'],more=['picado simple','escalas','arpegios','intervalos','registro']
function session(title='r'){
 const slots=[];let pos=0
 for(const fn of base)if(rnd()<.9)for(let n=1+(rnd()<.3)+(rnd()<.1);n--;)slots.push({fn,role:'base'})
 for(let n=int(5);n--;)slots.push({fn:pick(more),role:'complemento'})
 if(!slots.length)slots.push({fn:'largas',role:'base'})
 let group=0
 for(const s of slots){if(pos&&rnd()<.35)group++;s.pos=pos++;s.group=group;s.key=s.pos+'·'+s.fn+title;s.ex=s.fn+pick(['·a','·a','·b']);s.min=pick([5,5,10,10,15,20,25]);s.used=rnd()<.5?[s.min]:[s.min,pick([3,5,8,10])];s.floor=rnd()<.7?1:Math.max(1,int(s.min))}
 const work=Array(group+1).fill(0);for(const s of slots)work[s.group]+=s.min
 const x={title,cap:Math.max(...work),pause:pick([0,3,5,5,10]),slots};x.total=work.reduce((a,b)=>a+b,0)+group*x.pause;return x
}
const fails=new Map(),must=(ok,rule,detail)=>{if(!ok){const f=fails.get(rule)??{n:0,detail};f.n++;fails.set(rule,f)}},J=x=>JSON.stringify(x)
// Lo mínimo que ocupa la base: un hueco por función con su dosis más corta, probando todas las combinaciones.
const lowest=s=>{
 const all=functionsOf(s.slots,true).reduce((sets,f)=>sets.flatMap(xs=>s.slots.filter(x=>x.role==='base'&&x.fn===f).map(x=>[...xs,{...x,min:least(x)}])),[[]])
 return all.map(xs=>xs.sort((a,b)=>a.pos-b.pos)).reduce((a,xs)=>pack(xs,s).total<pack(a,s).total?xs:a)
}

// Un día.
const DAYS=20000;let short=0
for(let i=0;i<DAYS;i++){
 const s=session(),T=int(200),{options,recommended,complete}=dayOptions(s,T),need=functionsOf(s.slots,true)
 must(options[0].id==='mantener','mantener está siempre',{s,T})
 if(!complete)short++
 for(const o of options.slice(1)){
  must(o.total<=T,'cabe en el tiempo',{s,T,o})
  must(o.slots.every((x,j)=>!j||x.pos>o.slots[j-1].pos),'conserva el orden',{s,T,o})
  for(const x of o.slots){const was=s.slots.find(y=>y.key===x.key);must(x.min===was.min||was.used.includes(x.min)||x.min===was.floor,'no inventa dosis',{x,was});must(x.min>=was.floor,'no corta una serie',{x,was})}
  must(dayOptions({...s,slots:o.slots,total:o.total},T).recommended==='mantener','recalcular lo aceptado no cambia nada',{s,T,o})
 }
 if(pack(lowest(s),s).total<=T)must([whole(s,T),everything(s,T)].every(x=>need.every(f=>functionsOf(x,true).includes(f))),'la base está siempre que cabe',{s,T})
 if(complete&&recommended!=='mantener'){const longer=functionsOf(whole(s,T+1+int(20)),true);must(functionsOf(whole(s,T),true).every(f=>longer.includes(f)),'más tiempo no quita una función',{s,T})}
}

// Una semana.
const WEEKS=5000,days=()=>weekdays.map(day=>({date:day,day,available:rnd()<.2?0:int(200),inside:rnd()<.1?int(60):0}))
// La tabla de DISENO.md §6.2 y §7, escrita aparte: si el código cambia sin cambiar el diseño, esto falla.
const table={'consolidar-lo-explorado':['avanzar',2],'explorar-un-eje':['avanzar',2],'siguiente-contenido':['renovar',2],complemento:['renovar',2],'buscar-alternativa':['renovar',7],'volver-a-lo-que-salio':['resolver',7],'simplificar-un-eje':['resolver',7],'bajar-exigencia':['resolver',7],'repetir-lo-que-ayudo':['resolver',7],comprobar:['afianzar',1],recuperar:['recuperar',1]}
const rule=x=>x.by==='profesor'?['resolver',7]:table[x.action]
const decision=i=>{
 const x={id:'decisión '+i,fn:pick([...base,...more]),min:pick([5,10,15]),mode:pick(['añadir','en-lugar']),by:pick(['juan','juan','profesor']),action:pick(Object.keys(table))}
 return x.mode==='en-lugar'&&rnd()<.5?{...x,target:x.fn+pick(['·a','·b'])}:x
}
const wide=['consolidar-lo-explorado','explorar-un-eje','volver-a-lo-que-salio','simplificar-un-eje','bajar-exigencia','repetir-lo-que-ayudo','buscar-alternativa'] // llegan a todos los huecos del ejercicio
const print=x=>x.plan?J([x.week,[...x.plan].sort()]):J(x)
for(let t=0;t<WEEKS;t++){
 const sessions=Array.from({length:1+int(6)},(_,i)=>session('sesión '+i)),ds=days(),decisions=Array.from({length:int(4)},(_,i)=>decision(i)),main=rotation(sessions)
 const last=rnd()<.3?[]:buildWeek({sessions,days:days()}).week.filter(d=>d.T).map(d=>({day:d.day,session:d.session})),all={sessions,days:ds,decisions,last},a=buildWeek(all)
 must(print(a)===print(buildWeek({...all,decisions:shuffle(decisions)})),'da igual el orden en que se acepta',{t})
 must(print(a)===print(buildWeek(all)),'recalcular sin cambios no cambia nada',{t})
 for(const d of a.week){
  must(d.total<=d.T,'cada día cabe',{t,d});must(d.T>0||!d.slots.length,'un día sin tiempo no lleva nada',{t})
  must(new Set(d.slots.map(s=>s.key)).size===d.slots.length,'nada se repite el mismo día',{t});must(d.how==='mantener'||!d.added.length,'lo añadido espera si la sesión no cabe entera',{t})
  // Con lo de siempre cabía la base: lo decidido no puede quitar ninguna función. Espera a otro día.
  const usual=d.T&&d.session?buildDay(sessions.find(x=>x.title===d.session),{date:d.date,day:d.day,available:d.available,inside:d.inside},[],shorts(sessions)):null
  if(usual?.complete)must(usual.base.every(f=>d.base.includes(f)),'lo decidido no quita una función de la base que cabía',{t,d:d.date})
  const s=main.find(x=>x.title===d.session);if(s&&d.T&&d.complete)must(functionsOf(s.slots,true).every(f=>d.base.includes(f)),'la base está cuando cabe',{t})
  // Lo decidido sobre un ejercicio no toca otro, y cambiar cómo se toca llega a todos sus huecos del día.
  for(const x of decisions.filter(x=>x.mode==='en-lugar')){
   const mine=d.slots.filter(s=>s.decided===x.id);must(mine.every(s=>aims(x,s)),'lo decidido sobre un ejercicio no toca otro',{t,id:x.id})
   if(mine.length&&x.target)must(wide.includes(x.action)||x.by==='profesor'?d.slots.every(s=>s.ex!==x.target||s.decided===x.id):mine.length===1,'cambiar cómo se toca llega a todos sus huecos; lo demás, a uno',{t,id:x.id})
  }
  // Una novedad por función y día, y nunca dos cambios en el mismo ejercicio.
  const here=decisions.filter(x=>x.mode==='en-lugar'&&d.slots.some(s=>s.decided===x.id)),fresh=here.filter(x=>['avanzar','renovar'].includes(rule(x)[0])&&rule(x)[1]===2)
  must(new Set(fresh.map(x=>x.fn)).size===fresh.length,'una novedad por función y día',{t,d:d.date})
  for(const id of decisions.filter(x=>a.plan.get(x.id).includes(d.date)).map(x=>x.id))must(d.slots.some(s=>s.decided===id)||d.lost.includes(id),'lo decidido que no entra se dice',{t,id})
 }
 // El momento de cada función sale solo de lo aceptado, y nada ocupa más días de los que le tocan.
 for(const r of matrix([a.week],[decisions])){const own=new Set(a.week.flatMap(d=>d.slots).filter(s=>s.fn===r.fn&&s.decided).map(s=>rule(decisions.find(x=>x.id===s.decided))[0]));must(J(r.cells[0].moments)===J(own.size?[...own]:r.cells[0].days?['sostener']:[]),'el momento sale de lo aceptado',{t,fn:r.fn})}
 for(const x of decisions)must(a.week.filter(d=>d.slots.some(s=>s.decided===x.id)).length<=rule(x)[1],'lo aceptado no ocupa más días de los que le tocan',{t,id:x.id})
 // Cambiar un día.
 const k=pick(weekdays),to=int(200),i=weekdays.indexOf(k),c=changeAvailability(a,all,{[k]:to})
 must(a.week.every((d,j)=>j===i||J(d)===J(c.week[j])),'cambiar un día no toca los demás',{t})
 const now=c.week[i];must(now.total<=now.T&&(now.how==='mantener'||!now.added.length),'el día cambiado cabe y lo añadido espera',{t,k,to})
 for(const s of a.week[i].slots.filter(s=>s.decided))must(now.slots.some(x=>x.decided===s.decided)||now.lost.includes(s.decided),'lo decidido que sale del día cambiado se dice',{t,k,to})
 if(a.week[i].session)must(print(changeAvailability(c,all,{[k]:ds[i].available}))===print(a),'deshacer el cambio devuelve el plan',{t,k,to})
 const hand={slots:[{key:'mío',fn:'flujo',role:'base',min:40,pos:0,group:0}],total:40,base:['flujo'],functions:['flujo'],added:[],lost:[],complete:true},edited=buildWeek({...all,edits:{[k]:hand}})
 const after=changeAvailability(edited,all,{[k]:30}).week[i];must(after.slots[0]?.key==='mío'&&!!after.notice,'lo editado a mano no se pisa, y avisa',{t})
 // Rehacer lo que queda: lo hecho y lo editado no cambian, todo cabe y nada se reparte en más días de los pedidos.
 const past=edited.week.map((d,j)=>j<2?{...d,done:true}:d),again=rebuildRest({week:past},all,{[weekdays[6]]:to})
 must(past.every((d,j)=>!d.done&&!d.edited||J(d.slots)===J(again.week[j].slots)),'rehacer lo que queda no toca lo hecho ni lo editado',{t,k})
 must(again.week.every((d,j)=>past[j].done||d.edited||d.total<=d.T),'al rehacer, cada día cabe',{t,k})
 for(const x of decisions){const n=again.week.filter(d=>d.slots.some(s=>s.decided===x.id)).length;must(n<=rule(x)[1],'al rehacer, lo decidido no se multiplica',{t,id:x.id})}
 // Lo aceptado se queda en sus días aunque Juan rehaga otro.
 const pinned=decisions.map(x=>({...x,dates:a.plan.get(x.id).slice()})),other=buildWeek({...all,decisions:pinned,edits:a.week[i].slots.some(s=>s.decided)||a.week[i].lost.length?{}:{[k]:hand}})
 must(pinned.every(x=>J(other.plan.get(x.id))===J(x.dates)),'lo aceptado no se mueve por un cambio en otro día',{t})
 must(a.week.every((d,j)=>j===i||J(d.slots)===J(other.week[j].slots)),'rehacer un día a mano no cambia los demás',{t})
}
// Rotación: con los mismos días cada semana, todas las sesiones salen y ninguna falta dos semanas seguidas si cabe evitarlo.
for(let t=0;t<2000;t++){
 const n=1+int(7),k=1+int(7),main=Array.from({length:n},(_,i)=>({title:'s'+i})),ds=weekdays.slice(0,k).map(day=>({date:day,day,available:60})),seen=[];let last=[]
 for(let w=0;w<8;w++){const m=sessionsFor(ds,main,last);last=ds.map(d=>({day:d.day,session:m.get(d.date).title}));seen.push(new Set(last.map(x=>x.session)))}
 must(new Set(seen.flatMap(x=>[...x])).size===n,'todas las sesiones de la rutina salen',{n,k})
 if(2*k>=n)must(seen.every((x,w)=>!w||main.every(s=>x.has(s.title)||seen[w-1].has(s.title))),'ninguna sesión falta dos semanas seguidas',{n,k})
 if(k>=n)must(J([...seen[1]])===J([...seen[7]]),'si caben todas, cada día conserva la suya',{n,k})
}
// Turnos: con días de distinta duración, a cada sesión le llega un día en que cabe entera (o el más largo). Ninguna se queda cortada para siempre.
for(let t=0;t<2000;t++){
 const n=1+int(7),k=1+int(7),main=Array.from({length:n},(_,i)=>({title:'s'+i,total:60+10*int(7)})),ds=weekdays.slice(0,k).map(day=>({date:day,day,available:30+15*int(8)})),longest=Math.max(...ds.map(d=>d.available)),past=[],wait=new Map(main.map(s=>[s.title,0]));let last=[]
 for(let w=0;w<4*n;w++){
  const m=sessionsFor(ds,main,last,wait);last=ds.map(d=>({day:d.day,session:m.get(d.date).title}));past.push(last)
  for(const s of main)wait.set(s.title,ds.some(d=>m.get(d.date)===s&&(s.total<=d.available||d.available===longest))?0:wait.get(s.title)+1)
  must([...wait.values()].every(x=>x<(k>=n?n:n+3)),'ninguna sesión se queda cortada para siempre',{n,k,w,wait:[...wait]})
 }
 if(main.every(s=>ds.every(d=>s.total<=d.available))&&k>=n)must(J(past[1])===J(past.at(-1)),'si todas caben, los días no cambian',{n,k})
}
console.log('días',DAYS,'(la base no cabe en '+short+') · semanas',WEEKS,'· rotaciones 4000')
console.log(fails.size?'FALLOS\n'+[...fails].map(([k,v])=>'  '+k+': '+v.n+' · '+J(v.detail).slice(0,400)).join('\n'):'Todas las propiedades se cumplen.')

// El ajuste actual (`session-adjust.mjs`) ante la misma pregunta.
const c={largas:1,bending:2,flujo:3,pedales:9,flexibilidad:4,dedos:5,'picado simple':6,escalas:7,arpegios:7,intervalos:7,registro:8}
let could=0,lost=0,offers=0,tiny=0;seed=7
for(let i=0;i<4000;i++){
 const s=session(),T=20+int(100);if(s.total<=T)continue
 const plan={title:'x',groups:Array.from({length:s.slots.at(-1).group+1},()=>({title:'',pause:s.pause})),items:s.slots.map(x=>({c:c[x.fn],method:'m',name:'n'+x.pos,min:x.min,group:x.group,slotId:x.key,bpm:'60'}))}
 const by=new Map(s.slots.map(x=>[x.key,x])),{options}=alternatives(plan,T),less=options.find(o=>o.id==='menos'),all=options.find(o=>o.id==='cortos'),need=functionsOf(s.slots,true)
 if(less&&pack(lowest(s),s).total<=T){could++;const kept=preview(plan,less.edits,T).draft.items.map(b=>by.get(b.slotId));if(!need.every(f=>functionsOf(kept,true).includes(f)))lost++}
 if(all){offers++;if(preview(plan,all.edits,T).draft.items.some(b=>+b.min<least(by.get(b.slotId))))tiny++}
}
console.log('Hoy, «Menos ejercicios, completos» pierde una función de la base que cabría en',lost,'de',could,'casos.')
console.log('Hoy, «Todos, más cortos» baja algún ejercicio de la dosis más corta ya usada en',tiny,'de',offers,'casos.')
process.exitCode=fails.size?1:0
