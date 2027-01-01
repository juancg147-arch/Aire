// Diseño del entrenador (#178): doce semanas seguidas, con las dos mitades dentro del mismo bucle.
// Revisión → lo que contesta Juan → semana → práctica → revisión. Sujetos ficticios, diario en memoria y las funciones de la aplicación.
// Uso: node scripts/entrenador/doce-semanas.mjs        (todos) · … 1/4, 2/4… (una parte) · … --tabla (una línea por semana) · … --semilla=7 (otros azares)
import {addDays,copyPlan,findPlan} from '../../app/agenda.mjs'
import {catalogueEntries} from '../../app/catalogue.mjs'
import {begin} from '../../app/engine.mjs'
import {exerciseId} from '../../app/identity.mjs'
import {validBackup} from '../../app/practice.mjs'
import {minimumMinutes} from '../../app/week.mjs'
import {fnOf,fresh} from './datos.mjs'
import {baseOf,condition,sessionsIn,toRoutine,writeWeek} from './encaje.mjs'
import {plannedAxes} from './estado.mjs'
import {effects,routineChanges} from './efectos.mjs'
import {MAX,accept,checksIn,history,inherit,review} from './revision.mjs'
import {buildWeek} from './semana.mjs'

const args=process.argv.slice(2),table=args.includes('--tabla'),[part,parts]=(args.find(a=>/^\d+\/\d+$/.test(a))??'1/1').split('/').map(Number),chance=+(args.find(a=>a.startsWith('--semilla='))??'=100').split('=')[1]
const WEEKS=12,first='2027-01-04',J=JSON.stringify,clone=structuredClone
const fails=new Map(),must=(ok,name,detail)=>{if(!ok){const f=fails.get(name)??{n:0,detail};f.n++;fails.set(name,f)}}
const library=catalogueEntries(fresh()).map(e=>e.b).filter(b=>minimumMinutes(b)<=10&&![0,9].includes(b.c)),shipped=fresh().cycles[0].plans

// Cada sujeto: qué puede, cuánto mejora, cómo contesta y cuánto tiempo tiene. Nada de esto es de Juan.
const time=[75,75,60,75,60,100,0],less=(f,weeks)=>w=>weeks.includes(w)?time.map(f):time
const people=[
 {name:'Mantiene todo',policy:'mantiene',margin:6,grow:.3},
 {name:'No contesta nunca',policy:'nada',margin:6,grow:.3},
 {name:'Acepta lo recomendado, sin foco',policy:'recomendado',margin:6,grow:.3},
 {name:'Acepta lo recomendado, con un foco y mejorando',policy:'recomendado',focus:'flexibilidad',margin:6,grow:.8},
 {name:'Con un foco que no avanza',policy:'recomendado',focus:'flexibilidad',margin:5,grow:0},
 {name:'Quiere avanzar en todo',policy:'avanza',margin:8,grow:.6},
 {name:'La rutina le queda grande',policy:'recomendado',margin:-6,grow:0},
 {name:'La rutina le queda grande y mejora',policy:'recomendado',margin:-6,grow:.5},
 {name:'Semanas cortas y unas vacaciones',policy:'avanza',margin:8,grow:.6,times:w=>w===6?time.map(()=>0):less(()=>35,[2,3,8])(w)},
 {name:'Casi nunca anota el resultado',policy:'avanza',margin:8,grow:.6,record:.15},
 {name:'Se cansa con lo nuevo',policy:'avanza',margin:3,grow:.1,effort:true},
 {name:'Con clase cada tres semanas',policy:'recomendado',margin:6,grow:.3,lessons:3},
 ...Array.from({length:12},(_,i)=>({name:'Contesta al azar '+(i+1),policy:'azar',margin:[-4,2,8][i%3],grow:[0,.3,.8][i%3],record:[1,.7,.4][i%3],dated:[0,.02,.05][i%3],effort:i%4===0,lessons:i%5===0?4:0,focus:i%2?'dedos':null,times:w=>[time,time.map(()=>30),time,time.map(x=>x*1.5)][(w*7+i)%4]}))
]

function run(person,seed){
 const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},int=n=>Math.floor(rnd()*n),pick=a=>a[int(a.length)]
 const d=fresh(),{policy,margin,grow,record=.95,effort=false,lessons=0,focus=null,dated=0,times=()=>time}=person
 d.templates=shipped.map((p,n)=>({...copyPlan({title:p.title,groups:clone(p.groups),items:clone(p.items)}),title:(n+1)+' · '+p.title,turn:n+1}))
 if(focus){const b=baseOf(d)[0].items.find(b=>fnOf(b)===focus);d.goals=[{id:'foco',title:'Mi foco',focusCategory:b.c,focusExercise:exerciseId(b)}]}
 // Lo que puede: pulsaciones, o segundos en las notas largas. Sin ninguna de las dos, sale casi siempre.
 const level=b=>b.c===1?parseInt(plannedAxes(b).play):+b.bpm||null,skill=new Map(),can=b=>{const id=exerciseId(b);if(!skill.has(id))skill.set(id,(level(b)??80)+(b.c===1?margin/3:margin));return skill.get(id)}
 const goes=b=>{const t=level(b),top=can(b)+(rnd()-.5)*(b.c===1?1:4);return {top,outcome:t===null?(rnd()<.85?'yes':'partly'):t<=top?'yes':t<=top+3?'partly':'no'}}
 const own=()=>new Map(baseOf(d).flatMap(t=>t.items).map(b=>[exerciseId(b),b]))

 // Una semana de práctica, registrada como lo hace Aire.
 const practise=start=>{
  for(const o of d.agenda.filter(o=>o.date>=start&&o.date<addDays(start,7))){
   if(rnd()>.93)continue
   const {p}=findPlan(d,o.pid),s=begin(null,p,undefined,o);Object.assign(s,{done:true,date:o.date})
   s.items.forEach((b,j)=>{
    const id=exerciseId(b),t=level(b),{top,outcome}=goes(b),bpm=+b.bpm?{bpm:String(b.bpm)}:{}
    if(t!==null&&Math.abs(t-skill.get(id))<=12)skill.set(id,skill.get(id)+grow/(b.c===1?6:2))
    s.results[j]={...s.results[j],done:true,...bpm,...(rnd()<record?{sets:[{purpose:'consolidate',outcome,...bpm,...(effort&&t>top-1?{effort:'8'}:{})}]}:{}),...(b.aim&&rnd()<record?{aimMet:rnd()<.7?'yes':'partly'}:{}),...(outcome==='yes'&&rnd()<dated?{recheck:addDays(o.date,4+int(8))}:{})}
   })
   d.sessions.push(s)
  }
 }
 // Lo que contesta. Los valores que propone un sujeto son suyos; Aire no los trae.
 const moved=(x,o,sign)=>{const k=o.axes?.find(k=>['tempo','play'].includes(k))??o.axes?.find(k=>k!=='route');if(!k)return null;const last=o.steps?.find(s=>s.axis===k);return {axis:k,to:k==='tempo'?+x.item.bpm+sign*(last?last.to-last.from:4):k==='play'?parseInt(x.e.plan[k])+2*sign:{articulation:'Ligado de dos en dos',dynamic:'p',sub:'tresillos',register:'Sol3–Do5',rest:20}[k]}}
 const other=fn=>library.filter(b=>(!fn||fnOf(b)===fn)&&!own().has(exerciseId(b)))
 const fill=(x,o)=>{ // de una opción a una respuesta completa
  if(!o)return null
  const a={code:o.code},swap=b=>b?{...a,item:b,min:Math.max(5,minimumMinutes(b))}:null
  if(['consolidar-lo-explorado','volver-a-lo-que-salio','poner-lo-que-tocas'].includes(o.code))return {...a,change:o.change}
  if(['explorar-un-eje','simplificar-un-eje'].includes(o.code)){const change=moved(x,o,o.code==='explorar-un-eje'?1:-1);return change?{...a,change}:null}
  if(o.code==='bajar-exigencia')return {...a,change:{axis:'repeticiones',to:2}}
  if(o.code==='repetir-lo-que-ayudo')return {...a,text:o.text}
  if(['siguiente-contenido','buscar-alternativa'].includes(o.code))return swap(pick(other(x.fn)))
  if(o.code==='complemento')return swap(pick(other().filter(b=>minimumMinutes(b)<=x.minutes)))
  return o.code==='a-un-ejercicio'?null:a
 }
 const ahead=x=>fill(x,x.options.find(o=>o.code==='consolidar-lo-explorado')??x.options.find(o=>o.code==='explorar-un-eje'))
 // Lo que contesta a una pregunta va a su último registro, en los campos que ya existen: «Dificultad» y «Conseguido · A medias · No».
 const tell=x=>{const where=x.question.code==='donde-se-atasca';for(const s of d.sessions.toReversed()){const j=s.items.findIndex(b=>exerciseId(b)===x.exerciseId&&(where||condition(b)===condition(x.item)));if(j<0)continue
  if(where)s.results[j].difficulty='Se atasca en el cambio de posición'
  else s.results[j].sets=[{purpose:'consolidate',outcome:goes(s.items[j]).outcome,...(+s.items[j].bpm?{bpm:String(s.items[j].bpm)}:{})}]
  return}}
 const answer=(r,c)=>{
  if(policy==='nada')return []
  if(policy==='mantiene')return c.items.map(x=>[x.id,{code:'mantener'}])
  const random=policy==='azar'
  if(c.kind==='ya-salen'){if(policy==='recomendado'||random&&rnd()<.5)return [];const xs=random?[pick(c.items)]:c.items,x=xs.find(x=>ahead(x));return x?[[x.id,ahead(x)]]:[]}
  return c.items.flatMap(x=>{
   if(random&&rnd()<.25)return []
   if(c.kind==='profesor'){const on=pick([...r.entries.values()].filter(y=>y.item));return on?[[x.id,{code:'a-un-ejercicio',on:on.id,text:x.text}]]:[]}
   if(c.kind==='tiempo-libre'){const two=['complemento',...(random?[]:['siguiente-contenido'])].map(code=>fill({...x,fn:null},{code})).filter((a,i,all)=>a&&all.findIndex(b=>exerciseId(b.item)===exerciseId(a.item))===i);return policy==='avanza'||random&&rnd()<.5?[[x.id,two]]:[]}
   const o=random?pick(x.options):x.options.find(o=>o.code===(x.recommended??(c.kind==='cierre'?'a-la-rutina':c.kind==='se-repite'?'simplificar-un-eje':'mantener'))),a=fill(x,o);return a?[[x.id,a]]:[]
  })
 }

 const log=[],conditions=()=>J([...own()].map(([id,b])=>[id,condition(b)]));let shown=new Map(),tasks=conditions()
 for(let w=0;w<WEEKS;w++){
  const start=addDays(first,7*w),days=times(w).map((available,i)=>({date:addDays(start,i),day:new Date(addDays(start,i)+'T12:00:00Z').getUTCDay(),available:Math.round(available)})),where={persona:person.name,semana:w+1}
  if(lessons&&w%lessons===lessons-1)d.ensayos.push({id:'clase '+w,type:'Clase',date:addDays(start,-2),task:'Con claridad',correction:'Empieza más suave'})
  const frozen=J(d);let r=review(d,{start,days});const again=review(d,{start,days})
  must(J(d)===frozen&&J([r.cards,r.counts])===J([again.cards,again.counts]),'la revisión no cambia el diario y siempre dice lo mismo',where)
  // Primero la pregunta, después las opciones: con la respuesta escrita, lo recomendado cambia.
  if(!['nada','mantiene'].includes(policy)){const ask=r.cards.flatMap(c=>c.items).filter(x=>['donde-se-atasca','como-ha-salido'].includes(x.question?.code));ask.forEach(tell);if(ask.length)r=review(d,{start,days})}
  const named=r.cards.map(c=>c.kind+' × '+c.items.length)
  must(r.cards.length<=MAX&&new Set(r.cards.map(c=>c.kind)).size===r.cards.length,'tres tarjetas como mucho, una por situación',{...where,named})
  for(const c of [...r.cards,...r.more])for(const x of c.kind==='ya-salen'?[c]:c.items){
   must(x.recommended===null||x.options.some(o=>o.code===x.recommended),'lo recomendado está entre las opciones',{...where,kind:c.kind,id:x.id,rec:x.recommended,options:x.options.map(o=>o.code)})
   must(x.options.some(o=>['mantener','dejarlo'].includes(o.code)),'siempre se puede dejar como está',{...where,kind:c.kind,options:x.options.map(o=>o.code)})
  }
  must(!r.less||r.cards.every(c=>!['avanzar','ya-salen','tiempo-libre','conseguido','en-espera'].includes(c.kind)),'con menos tiempo no se propone nada nuevo',{...where,named})
  // Lo que se prueba dos días no tapa lo de siempre: todo lo que tocaba la última semana tiene su lectura.
  const prior=history(d,start)[0]
  for(const b of prior?own().values():[]){const id=exerciseId(b);if(prior.days.some(x=>x.due.has(id)))must([...r.entries.values()].some(x=>x.exerciseId===id&&(x.going?.times===Infinity||condition(x.item)===condition(b))),'todo lo que tocaba tiene su lectura',{...where,id})}
  // «Cómo ha ido» cuenta hechos de la última semana que no están ya en una tarjeta a la vista.
  const visible=new Set(r.cards.flatMap(c=>c.items));must(r.facts.every(f=>f.date>=prior.start&&f.date<start&&!visible.has(f.x)),'los hechos son de la última semana y no repiten una tarjeta',{...where,facts:r.facts.map(f=>[f.code,f.date])})
  // «Tienes más tiempo» solo sale si algún día tiene más que la última semana en que se propuso algo.
  if(r.cards.some(c=>c.kind==='tiempo-libre'))must(r.cards.find(c=>c.kind==='tiempo-libre').items[0].days.every(x=>x.minutes>=5),'el tiempo de más es de días que tienen más',where)
  // Nada se calla: todo lo que no sale está en una tarjeta o en la cuenta de lo que todavía no sale.
  for(const x of r.entries.values())if(['se-repite','exigente','en-curso'].includes(x.situation?.code))must([r.counts.failing,r.counts.going].some(xs=>xs.includes(x)),'lo que no sale siempre consta',{...where,id:x.id})
  // La misma pregunta no sale dos revisiones seguidas, salvo lo que Juan ha empezado o lo que ha puesto como foco.
  for(const c of r.cards)if(!['cierre','avanzar','tiempo-libre','profesor'].includes(c.kind))for(const x of c.items)if(!x.going)must(shown.get(c.kind+x.id)===undefined||shown.get(c.kind+x.id)!==x.situation?.since,'no se repite una pregunta sin nada nuevo',{...where,kind:c.kind,id:x.id,situation:x.situation})
  shown=new Map(r.cards.flatMap(c=>c.items.map(x=>[c.kind+x.id,x.situation?.since??''])))
  const answers=new Map(r.cards.flatMap(c=>answer(r,c)))
  // Quien quiere avanzar abre «ya salen» cuando no tiene nada en marcha. Está siempre, sin que nadie se lo pregunte.
  if(policy==='avanza'&&!r.less&&!r.going.length&&![...answers.values()].some(a=>a.change||a.item)){const x=r.counts.stable.find(x=>ahead(x));if(x)answers.set(x.id,ahead(x))}
  const {decisions:taken,routine,refused}=accept(r,answers),weeks=history(d,start)
  // Todo lo que se acepta hace algo: cambia la semana o la rutina, o consta por qué no.
  for(const [id,a] of answers)for(const y of [a].flat()){
   const x=r.entries.get(id),want=y.on?'simplificar-un-eje '+r.entries.get(y.on).exerciseId:effects[y.code]?y.code+' '+(id==='tiempo-libre'?exerciseId(y.item):x.exerciseId):y.code==='retomar'?id:null,noted='simplificar-un-eje '+x.exerciseId // lo mismo, con lo que dijo el profesor
   if(want)must([...taken,...refused].some(t=>t.id===want||y.code==='retomar'&&t.id===noted),'lo que se acepta tiene efecto',{...where,id,code:y.code})
   if(routineChanges.includes(y.code))must(routine.some(g=>g.id===id||g.target===x.exerciseId),'lo que se acepta tiene efecto',{...where,id,code:y.code})
  }
  for(const x of routine)toRoutine(d,x,weekSessions(weeks[0],x))
  const decisions=[...taken,...checksIn(d,start,taken)]
  const now=conditions();must(routine.length>0||now===tasks,'la rutina solo cambia si Juan lo dice',where);tasks=now
  const sessions=sessionsIn(d),{week,plan}=buildWeek({sessions,days,...inherit(weeks,sessions,days),decisions})
  writeWeek(d,{week,sessions,decisions,start})
  must(validBackup(d),'el diario sigue siendo válido',where)
  must(week.every(x=>x.total<=x.T),'ningún día pasa de su tiempo',where)
  if([...answers.values()].every(a=>a.code==='mantener'))must(J(accept(r).decisions)===J(taken),'contestar «igual» es lo mismo que no contestar',where)
  for(const b of baseOf(d).flatMap(t=>t.items).filter(b=>b.c===1)){const e=plannedAxes(b),n=k=>String(e[k]).split(' · ').map(Number);must(n('rest').every((x,i)=>x>=n('play')[i]),'en las notas largas el descanso no baja de la nota',{...where,play:e.play,rest:e.rest})}
  // Lo aceptado está en la semana o consta que no cabe, y se vuelve a leer igual.
  const back=history(d,addDays(start,7))[0]
  for(const t of decisions){const at=week.filter(x=>x.slots.some(s=>s.decided===t.id));must(at.length>0||!(plan.get(t.id)??[]).length||week.some(y=>y.lost.includes(t.id)),'lo aceptado está en la semana o consta que no cabe',{...where,id:t.id})
   if(at.length)must(back.decisions.some(x=>J(x.dates)===J(at.map(y=>y.date))&&x.fn===t.fn),'lo aceptado se vuelve a leer igual',{...where,id:t.id,leido:back.decisions.map(x=>[x.id,x.dates])})}
  // ¿Cabría lo decidido en el registro semanal de hoy? Una decisión por técnica, con el tempo y los campos de `week-technical.mjs`.
  const record=new Set(['bpm','play','rest','attempt','reg','articulation','dynamic','sub','noteRoute']),techniques=decisions.map(t=>own().get(t.target)?.c??t.item?.c),twice=new Set(techniques).size<techniques.length,beyond=decisions.some(t=>Object.keys(t.patch??{}).some(k=>!record.has(k)))
  if(decisions.length){measure.weeks++;measure.twice+=twice;measure.beyond+=beyond;measure.either+=twice||beyond}
  log.push({week:w+1,r,answers,decisions,routine,refused,plan:week.reduce((n,x)=>n+x.total,0),days:week.filter(x=>x.slots.length).length})
  practise(start)
 }
 return {d,log,own:own(),skill}
}
// Lo añadido pasa a las sesiones donde estuvo.
const weekSessions=(w,x)=>w?w.days.filter(y=>x.dates?.includes(y.date)).map(y=>y.session):[]

const measure={weeks:0,twice:0,beyond:0,either:0},started=Date.now(),label=b=>b?b.name+(+b.bpm?' '+b.bpm:''):''
people.forEach((person,i)=>{
 if(i%parts!==part-1)return
 const {log}=run(person,chance+i),n=k=>log.reduce((s,x)=>s+k(x),0),top=k=>Math.max(...log.map(k))
 console.log('\n'+person.name+' · tarjetas',n(x=>x.r.cards.length),'('+log.map(x=>x.r.cards.length).join(' ')+') · más allá de tres',n(x=>x.r.more.length),'· cambios aceptados',n(x=>x.decisions.filter(t=>t.action).length),'· a la rutina',n(x=>x.routine.length),'· a la vez en marcha',top(x=>x.decisions.length),'· rechazados',n(x=>x.refused.length))
 if(table)for(const x of log){
  const {going,failing,stable,unknown}=x.r.counts,said=c=>c.items.filter(y=>x.answers.has(y.id)).map(y=>{const a=x.answers.get(y.id);return (label(y.item)||'')+' → '+a.code+(a.change?' '+a.change.axis+' '+a.change.to:a.item?' '+label(a.item):'')}).join(', ')
  console.log('  ',String(x.week).padStart(2),'· plan',x.plan,'en',x.days,'·',going.length+'/'+failing.length+'/'+stable.length+'/'+unknown.length,x.r.less?'· menos tiempo':'','·',x.r.cards.map(c=>c.kind+(c.items.length>1?' × '+c.items.length:'')+' ['+(said(c)||'igual')+']').join(' | ')||'nada que preguntar',x.decisions.length?'· SEMANA '+x.decisions.map(t=>t.id.startsWith('[')?'sigue '+label(x.r.going.find(g=>g.id===t.id)?.item??x.r.waiting.find(g=>g.id===t.id)?.item):t.action+' '+t.fn).join(', '):'',x.routine.length?'· RUTINA '+x.routine.map(g=>label(g.item)).join(', '):'')
 }
})
console.log('\nRegistro semanal de hoy: de',measure.weeks,'semanas con algo decidido, no cabrían',measure.either,'(dos en la misma técnica',measure.twice,'· objetivo o recordatorio',measure.beyond+')')
console.log('\n'+(fails.size?'FALLOS\n'+[...fails].map(([k,v])=>'  '+k+': '+v.n+' · '+(J(v.detail)??'').slice(0,700)).join('\n'):'Se cumplen todas las propiedades.'),'·',Math.round((Date.now()-started)/100)/10,'s')
process.exitCode=fails.size?1:0
