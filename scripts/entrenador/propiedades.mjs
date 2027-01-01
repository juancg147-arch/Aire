// Propiedades del entrenador (#178) con historiales ficticios al azar, siempre los mismos para una semilla.
// node scripts/entrenador/propiedades.mjs [cuántos] [semilla]
import {progressDiary,planned} from '../aire-037-fixture.mjs'
import {estado,fold} from './estado.mjs'
import {progresion} from './progresion.mjs'
import {timed,flex} from './casos.mjs'

const total=+process.argv[2]||200,start=+process.argv[3]||20270101,now='2026-12-22',window={from:'2026-12-14',to:'2026-12-20'}
// mulberry32: no se repite en 4.000 millones de números. El generador de antes volvía a empezar cada 10.466, y «1800 historiales» eran unas decenas.
let seed=start|0;const random=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},pick=xs=>xs[Math.floor(random()*xs.length)],some=(p,x)=>random()<p?x():{}
const dates=Array.from({length:44},(_,i)=>new Date(Date.parse('2026-11-09')+i*864e5).toISOString().slice(0,10))
const plans=[flex,flex,flex,{c:5,ref:'Estudio 2',variant:'Nº 27',sub:'Semicorcheas',reg:'Fa♯4–Do5',articulation:'Ligado',attempt:'3'},{c:6,sub:'Semicorcheas',reg:'Do5',articulation:'Simple',dynamic:'mf',attempt:'3'},{c:3,reg:'Do4–Sol5',articulation:'Ligado',dynamic:'mf'},
 {c:8,bpm:'',reg:'Do5–Mi6',articulation:'Ligado',dynamic:'mf'},{c:2,bpm:'',ref:'B1',reg:'Sol4–Do4'},{c:9,bpm:'',reg:'Fa♯3–Do3',articulation:'Ligado',dynamic:'mf'}]
const other=b=>b.variant?{variant:'Nº 28'}:b.c===4?{reg:'Do4–Mi5'}:{reg:'Mi4–La4'}
function result(b){
 const purpose=pick(['','explore','learn','correct','consolidate','check']),outcome=pick(['','yes','partly','no']),n=pick([null,0,1,2,3]),bpm=b.bpm===''||random()<.25?{}:{bpm:pick(['88','96','96','96','104'])}
 const set={...(purpose?{purpose}:{}),...bpm,...(n==null?{}:{ok:String(n),attempt:'3'}),...(outcome?{outcome}:{}),...some(.08,()=>({effort:pick(['5','8'])}))}
 return timed({...bpm,done:random()<.95,...some(.5,()=>({rating:pick([1,2,3,4,5])})),...some(.12,()=>({difficulty:pick(['Salto','salto','Lengua'])})),...some(.1,()=>({strategy:'Cantar'})),...some(.1,()=>({returned:pick(['held','hard'])})),...some(.2,()=>({aimMet:pick(['yes','partly','no'])})),...(random()<.8?{sets:[set]}:{})})
}
const widens=['consolidar-lo-explorado','explorar-un-eje','siguiente-contenido'],worked=code=>!['sin-evidencia','explorado','otra-condicion'].includes(code)
const core=p=>JSON.stringify([p.situation.code,p.recommended,p.options.map(o=>[o.code,o.change?.axis,o.change?.from,o.change?.to]),p.question?.code])
const seen={},broken=new Map(),different=new Set();let asked=0,most=0
for(let i=0;i<total;i++){
 const b={...pick(plans),aim:pick(['','Igualdad']),rest:'20'},days=dates.filter(()=>random()<.22).map(x=>[x,result(b),random()<.15?other(b):{},{...some(.06,()=>({partial:true})),...some(.06,()=>({before:9})),...some(.06,()=>({after:9}))}])
 const home=random()<.3?pick([{...b,bpm:b.bpm===''?'':'88'},{...b,reg:'Mi4–La4'},{...b,aim:'Otro objetivo'},{...b,exerciseId:'de-siempre',name:'De siempre'}]):null // un cambio en marcha: la rutina dice esto
 const ctx={want:pick([null,null,'desarrollar','mantener']),next:random()<.3?{exerciseId:'x'}:null,asked:random()<.15?'no-sale':null,teacher:random()<.1},item={id:'a',title:'Ficticio',b,days}
 const d=progressDiary([item]);d.fatigueLimit=8;d.ensayos=dates.filter(()=>random()<.15).map(date=>({type:pick(['Ensayo','Clase','Actuación']),date}))
 const plan=planned(item),routine=home&&planned({...item,b:home}),read=(diary,x=plan,usual=routine)=>estado(diary,{planned:x,routine:usual},{now,window}),e=read(d),p=progresion(e,ctx),again=(diary,x,usual)=>progresion(read(diary,x,usual),ctx)
 const must=(name,ok,...detail)=>{if(!ok)broken.set(name,[...(broken.get(name)||[]),[i,...detail]])},last=e.conditions.find(c=>c.id===e.focus)?.days.filter(x=>x.value&&x.date>=window.from).at(-1)
 const edit=f=>{const z=structuredClone(d);f(z);return z},extra=(z,date,item,result)=>{const model=z.sessions.at(-1);if(model)z.sessions.push({...structuredClone(model),id:'mas-'+date,sessionId:'mas-'+date,date,done:true,partial:false,before:3,after:4,items:[item],results:[result]})}
 seen[p.situation.code]=(seen[p.situation.code]||0)+1;different.add(JSON.stringify([b,days,home,ctx]));asked+=!!p.question;most=Math.max(most,p.options.length)
 must('«Mantener» está siempre, y primero',p.options[0].code==='mantener')
 must('se recomienda algo que se ofrece',p.recommended===null||p.options.some(o=>o.code===p.recommended))
 must('cada opción cambia una cosa como mucho',p.options.every(o=>!Array.isArray(o.change)))
 must('ninguna opción repetida',new Set(p.options.map(o=>o.code+JSON.stringify(o.change))).size===p.options.length)
 const own=new Set(e.conditions.flatMap(c=>Object.values(c.axes).map(v=>String(fold(v)))))
 must('ningún valor que no haya tocado él',p.options.every(o=>o.change?.to==null||own.has(String(fold(o.change.to)))))
 const refs=new Set(d.sessions.map(s=>s.sessionId||s.id));must('cita registros que existen',[...p.situation.refs,...p.options.flatMap(o=>o.because)].every(r=>refs.has(r.sessionId)))
 must('no recomienda ampliar si lo último no salió',!widens.includes(p.recommended)||!last||last.value==='si')
 must('no recomienda ampliar con un límite',!widens.includes(p.recommended)||!p.limits.length)
 must('no recomienda volver a lo que costó 7 o más',p.recommended!=='consolidar-lo-explorado'||!p.options.find(o=>o.code===p.recommended).effort)
 must('volver nunca es ir a más',p.options.every(o=>o.code!=='volver-a-lo-que-salio'||o.change.way!=='mas'))
 must('atascado y sin saber por qué: pregunta antes de recomendar',p.situation.code!=='se-repite'||p.barrier||ctx.asked||p.recommended!=='simplificar-un-eje'&&(p.recommended||p.question))
 must('«quiero mantener» se respeta',ctx.want!=='mantener'||!widens.includes(p.recommended))
 must('recalcular no cambia nada',JSON.stringify(progresion(read(d),ctx))===JSON.stringify(p))
 must('el orden de la lista no cuenta',core(again(edit(z=>z.sessions.reverse())))===core(p))
 must('otro ejercicio de la técnica no lo cambia',core(again(edit(z=>{for(const date of ['2026-12-15','2026-12-18'])extra(z,date,{...plan,exerciseId:'otro'},timed({rating:1,sets:[{purpose:'consolidate',ok:'0',attempt:'3',outcome:'no'}]}))})))===core(p))
 if(![1,2,8,9].includes(plan.c)){
  must('la pausa y las repeticiones no separan la tarea',core(again(d,{...plan,rest:'35',attempt:'5'}))===core(p))
  must('otra pausa un día no separa la tarea',core(again(edit(z=>{for(const x of z.sessions.at(-1)?.items||[])x.rest='25'})))===core(p))
 }
 if([3,4,5,6].includes(plan.c)){
  const free={...plan,bpm:''},usual=routine&&{...routine,bpm:''},tempos=edit(z=>{for(const s of z.sessions)for(const r of s.results)for(const x of [r,...r.sets||[]])if(x.bpm)x.bpm=pick(['72','88','120'])})
  must('sin tempo en el plan, el tempo no separa la tarea',core(again(tempos,free,usual))===core(again(d,free,usual)))
 }
 // Un cambio en marcha.
 if(home){
  must('con un cambio en marcha no se abre otro',!p.options.some(o=>[...widens,'poner-lo-que-tocas'].includes(o.code)));must('un cambio en marcha siempre se puede quitar',p.options.some(o=>o.code==='volver-a-la-rutina'))
  must('a la rutina se recomienda solo si ha salido otro día, y a más solo sin límites',p.recommended!=='a-la-rutina'||['estable','conseguido','dominado'].includes(p.situation.code)&&(e.routine.way==='menos'||e.routine.way==='mas'&&!p.limits.length))
 }else must('sin un cambio en marcha no se habla de la rutina',!p.options.some(o=>['a-la-rutina','volver-a-la-rutina'].includes(o.code)))
 // Lo que hizo distinto un día: todos los días malos con ensayo, o ensayo todos los días.
 const gigs=xs=>edit(z=>{z.ensayos=xs.map(date=>({type:'Ensayo',date}))}),mine=e.conditions.find(c=>c.id===e.focus)?.days??[],stuck=p.situation.code==='se-repite',bare=again(gigs([])),dated=refs=>d.sessions.filter(s=>refs.some(r=>r.sessionId===(s.sessionId||s.id))).map(s=>s.date),behind=p.situation.why==='objetivo'?e.objective.dates:p.situation.why==='misma-dificultad'?dated(p.barrier.refs):[] // los días que sostienen esa situación, aunque alguno saliera
 must('si los días en que no salió hubo ensayo, pregunta antes de recomendar un cambio',!stuck||ctx.asked||(({recommended,question})=>['mantener','repetir-lo-que-ayudo'].includes(recommended)||recommended===null&&question?.code==='fue-por-eso')(again(gigs([...mine.filter(x=>x.value!=='si').map(x=>x.date),...behind])))) 
 must('lo que pasa todos los días no explica nada',!mine.some(x=>x.value==='si'&&!e.objective?.dates.includes(x.date)&&!x.refs.some(r=>e.signals.some(s=>s.code==='misma-dificultad'&&s.refs.some(y=>y.sessionId===r.sessionId))))||core(again(gigs(dates)))===core(bare))
 must('responder a «¿fue por eso?» deja recomendación, y deja de preguntarlo',p.question?.code!=='fue-por-eso'||['si','no'].every(context=>(({recommended,question},c)=>question?.code!=='fue-por-eso'&&(c==='no'||recommended==='mantener'))(progresion(e,{...ctx,context}),context)))
 // Desde cuándo.
 const since=p.situation.since;must('se sabe desde cuándo, y ese día consta',p.situation.code==='sin-evidencia'?since===null:days.some(x=>x[0]===since),p.situation)
 const more=again(edit(z=>{const s=z.sessions.at(-1);if(s&&s.date<now)z.sessions.push({...structuredClone(s),id:'igual',sessionId:'igual',date:now});z.ensayos=[...z.ensayos.filter(x=>x.date!==now),...z.ensayos.filter(x=>x.date===s?.date).map(x=>({...x,date:now}))]})).situation
 must('si todo sigue igual, «desde cuándo» no se mueve',p.limits.includes('dias-distintos')||more.code!==p.situation.code||more.why!==p.situation.why||more.since===since,p.situation,more)
 if(e.conditions.every(c=>c.days.every(x=>x.date<window.from||x.asPlanned)))must('no deshace un cambio que Juan ya ha hecho en el plan',again(d,{...plan,reg:'Do3–Do6'}).recommended!=='poner-lo-que-tocas')
 if(worked(p.situation.code))must('explorar lo mismo y que no salga no cuenta como un día',again(edit(z=>extra(z,now,structuredClone(plan),timed({bpm:plan.bpm,aimMet:'no',sets:[{purpose:'explore',bpm:plan.bpm,ok:'0',attempt:'3',outcome:'no'}]})))).situation.code===p.situation.code,p.situation.code)
 must('la falta de datos no es un «no»',read(edit(z=>{for(const s of z.sessions)for(const r of s.results)for(const k of ['rating','sets','aimMet','returned','difficulty','strategy','ok','attempt'])delete r[k]})).conditions.every(c=>c.days.every(x=>x.value===null)))
}
console.log(total+' historiales ficticios, '+different.size+' distintos (semilla '+start+') · '+Object.entries(seen).sort((a,b)=>b[1]-a[1]).map(x=>x.join(' ')).join(' · '))
console.log('Preguntas en '+asked+' · opciones por ejercicio, '+most+' como mucho')
for(const [name,xs] of broken)console.error('No se cumple: '+name+' · '+xs.length+' veces · '+JSON.stringify(xs[0]).slice(0,300))
if(broken.size)process.exit(1)
console.log('Se cumplen todas las propiedades')
