// Prototipo del entrenador (#178): qué se puede hacer ahora con un ejercicio. La aplicación no lo importa.
// Tabla explícita: diez situaciones, la primera que se cumple. Sin puntuación y sin cifras propias: cada valor dice de dónde sale.
// Nada se aplica. «Mantener» está siempre y cada opción cambia, como mucho, una cosa.
import {fold,unique,direction,record} from './estado.mjs'

export const situations=Object.freeze(['sin-evidencia','exigente','se-repite','en-curso','dominado','conseguido','estable','una-vez','explorado','otra-condicion'])
// Qué clase de cambio es cada opción: lo que necesita la planificación para componerla (`efectos.mjs`).
export const kinds=Object.freeze({mantener:'mantener','a-la-rutina':'rutina','volver-a-la-rutina':'rutina','poner-lo-que-tocas':'rutina','consolidar-lo-explorado':'condicion','explorar-un-eje':'condicion','volver-a-lo-que-salio':'condicion','simplificar-un-eje':'condicion',
 'siguiente-contenido':'contenido','buscar-alternativa':'contenido',comprobar:'intencion',consolidar:'intencion','repetir-lo-que-ayudo':'apoyo','bajar-exigencia':'carga','otro-dia':'carga','corregir-registro':'registro','darlo-por-dominado':'declaracion'})
// El orden de los ejes: lo que ha dicho Juan y, en pedales, lo que se propone porque los usa para relajar. De lo demás no hay orden y elige él.
export const axisOrder=Object.freeze({4:{first:['register'],last:['tempo'],by:'juan',source:'#178 · 8254678028'},2:{first:['register'],by:'juan',source:'#178 · 8254380467'},9:{hold:true,by:'propuesta',source:'#178 · 8255128599 y 8255206389'}})
const widens=['consolidar-lo-explorado','explorar-un-eje','siguiente-contenido'],notYet=v=>v==='no'||v==='a-medias'||v==='mixto'

// `want`: 'desarrollar' | 'mantener' | null, lo que Juan quiere ahora de este ejercicio. `next`: el siguiente documentado, si consta.
// `asked`: 'no-sale' cuando pide ayuda. `teacher`: Juan ha dicho que una indicación abierta afecta a este ejercicio.
// `added`: va añadido, sin sustituir a nada de su rutina. También es un cambio en marcha: entra en la rutina, sigue o se quita.
// `context`: 'si' | 'no', lo que ha respondido a «¿fue por eso?».
function leer(e,{want=null,next=null,asked=null,teacher=false,added=false,context=null}={}){
 const {keys,plan}=e,pref=axisOrder[e.exercise.technique]??{},goal=want??(pref.hold?'mantener':null),inside=date=>!e.window||date>=e.window.from
 const focus=e.conditions.find(c=>c.id===e.focus)??null,known=(focus?.days??[]).filter(x=>x.value),since=known.filter(x=>inside(x.date)),last=since.at(-1)??null
 const signal=(code,when)=>e.signals.find(s=>s.code===code&&(!when||s.when===when)),same=signal('misma-dificultad'),hard=signal('esfuerzo-alto','ultimo')
 const ending=test=>{const xs=[];for(const x of known.toReversed()){if(!test(x.value))break;xs.unshift(x)}return xs},run=ending(notYet),wins=ending(v=>v==='si')
 // Mejora si el último día es mejor que todos los anteriores de la racha, sin decir cuánto.
 const counted=run.every(x=>x.of&&x.value!=='mixto'),score=x=>counted?x.ok/x.of:+(x.value!=='no'),better=run.length>1&&run.slice(0,-1).every(x=>score(x)<score(run.at(-1)))
 const aim=e.objective,aimHere=aim?.met&&inside(aim.date),aimMissed=aimHere&&aim.met!=='si',checked=focus?.check?.value==='si'&&focus.check.date>=(known.filter(x=>notYet(x.value)).at(-1)?.date??'')

 // Condiciones propias que solo cambian una cosa. En las notas largas, la nota y su descanso van juntos si van en el mismo sentido.
 const near=e.conditions.filter(c=>c.id!==e.planId&&c.planned!=='otro').flatMap(c=>{
  const differs=keys.filter(k=>(fold(c.axes[k])??null)!==(fold(plan[k])??null)),way=k=>direction(k,plan[k],c.axes[k]),pair=differs.length===2&&differs.includes('play')&&differs.includes('rest')&&way('play')&&way('play')===way('rest'),axis=pair?'play':differs[0]
  return (differs.length===1||pair)&&c.axes[axis]!=null?[{c,axis,way:way(axis),along:pair?'rest':null}]:[]
 }),latest=(a,b)=>b.day.date.localeCompare(a.day.date),rank=x=>pref.first?.includes(x.axis)?0:pref.last?.includes(x.axis)?2:1
 const came=near.filter(x=>x.c.last?.value==='si'&&x.way!=='mas').map(x=>({...x,day:x.c.last})).sort(latest)[0]
 const mine=(focus?.days??[]).filter(x=>inside(x.date)).at(-1)?.date??'',other=near.map(x=>({...x,day:x.c.days.filter(y=>inside(y.date)&&y.value).at(-1)})).filter(x=>x.day&&!x.day.asPlanned&&x.day.date>mine).sort(latest)[0]
 // Lo que ha tocado después en cualquier otra condición, salvo lo que esta semana está en otro hueco.
 const later=e.conditions.filter(c=>c.id!==e.planId&&c.planned!=='otro').flatMap(c=>c.days.filter(x=>inside(x.date)&&x.date>mine).map(day=>({c,day}))).sort(latest),edited=later[0]?.day.asPlanned,settled=other?.c.last?.value==='si'&&other.c.streak>1
 // Lo que ya le ha salido sin estar en el plan: explorando, o trabajándolo antes y dejándolo. Lo que dejó solo se recomienda si ahora quiere avanzar.
 const ready=near.filter(x=>x.way!=='menos'&&x.c!==other?.c).map(x=>({...x,day:x.c.last??x.c.explored.filter(y=>y.value).at(-1),left:!!x.c.last})).filter(x=>x.day?.value==='si').sort((a,b)=>rank(a)-rank(b)||latest(a,b))
 // Lo que ya probó yendo a más, o a otra cosa, y todavía no le ha salido: se dice al explorar.
 const before=near.filter(x=>x.way!=='menos').map(x=>({axis:x.axis,to:x.c.axes[x.axis],day:x.c.last??x.c.explored.filter(y=>y.value).at(-1)})).filter(x=>x.day&&x.day.value!=='si').map(({day,...x})=>({...x,value:day.value,date:day.date,refs:day.refs}))
 // Se ofrece, pero no se recomienda volver a lo que le costó 7 o más, ni a lo que ya tenía y solo es distinto: eso no es avanzar.
 // Tampoco lo explorado que solo lleva una valoración general: no dice si salió esa condición (#178 · 8265945165).
 const best=ready.find(x=>!(x.c.effort?.value>=7)&&!(x.day.origin==='valoracion'&&!x.left)&&!(x.left&&x.way!=='mas'&&x.c.streak>1)&&!pref.last?.includes(x.axis)&&(goal==='desarrollar'||x.way==='mas'&&!x.left))??null
 // Solo un tramo del mismo estudio o recorrido, como en un día corto.
 const pieces=later.filter(x=>x.c.part)
 // Con un cambio en marcha: cómo salió lo de siempre la última vez.
 const usual=e.routine??(added?{kind:'añadido',way:null,last:null}:null),kept=usual?.last?.value??null
 const explored=(focus?.explored??[]).filter(x=>inside(x.date)),conflict=e.conflicts.some(c=>focus?.days.some(x=>inside(x.date)&&x.refs.some(r=>r.sessionId===c.ref.sessionId&&r.index===c.ref.index)))

 // — Situación: la primera que se cumple —
 const pick=()=>{
  if(!e.exercise.known)return ['sin-evidencia','sin-registros',[]]
  if(!e.exposure.each.length)return ['sin-evidencia','sin-practicar',[]]
  if(hard)return ['exigente','esfuerzo',hard.refs]
  if(last&&notYet(last.value)){
   const refs=run.flatMap(x=>x.refs)
   if(better)return ['en-curso','mejora',refs]
   if(same)return ['se-repite','misma-dificultad',unique([...refs,...same.refs])]
   if(run.filter(x=>x.value==='no').length>1)return ['se-repite','no-conseguido',refs]
   if(run.some(x=>e.window&&x.date<e.window.from))return ['se-repite','sin-cambio',refs]
   return ['en-curso',last.value,refs]
  }
  if(aimMissed)return [aim.dates.length>1?'se-repite':'en-curso','objetivo',aim.refs]
  if(e.mastery.declared)return ['dominado','juan',[]]
  if(aimHere)return ['conseguido','objetivo',aim.refs]
  if(last&&(wins.length>1||checked))return ['estable',checked?'comprobado':'otro-dia',wins.slice(-2).flatMap(x=>x.refs)]
  if(last)return ['una-vez',known.length>1?'tras-un-no':'primera',last.refs]
  if(conflict)return ['sin-evidencia','contradictorio',[]]
  if(explored.length)return ['explorado',explored.filter(x=>x.value).at(-1)?.value??'sin-resultado',explored.flatMap(x=>x.refs)]
  if(!mine)return !later.length?['sin-evidencia','sin-practicar',[]]:pieces.length&&(!other||other.c.part)?['otra-condicion','tramo',pieces[0].day.refs]:edited?['sin-evidencia','plan-nuevo',[]]:['otra-condicion',settled?'ya-sale':'plan-distinto',(other??later[0]).day.refs]
  return ['sin-evidencia',e.exposure.each.every(x=>x.ended==='interrumpido')?'interrumpido':'sin-resultado',[]]
 },[code,why,refs]=pick(),stuck=code==='se-repite'||asked==='no-sale'&&code!=='exigente'
 // Desde cuándo: el día en que empezó a cumplirse. Así la revisión lo cuenta una vez y no cada domingo.
 const improved=run.findLastIndex((x,i)=>i&&run.slice(0,i).every(y=>score(y)<score(x))),passed=(focus?.checks??[]).find(x=>x.value==='si'&&x.order!=='inmediata'&&x.date>=(known.filter(y=>notYet(y.value)).at(-1)?.date??''))?.date
 const began={'exigente':()=>hard.date,'dominado':()=>e.mastery.declared.date,'conseguido':()=>aim.dates[0],'una-vez':()=>last.date,'estable':()=>[wins[1]?.date,passed].filter(Boolean).sort()[0],
  'en-curso':()=>why==='objetivo'?aim.dates[0]:run[0].date,'se-repite':()=>why==='objetivo'?aim.dates[1]:why==='misma-dificultad'?[same.date,run[0].date].sort()[1]:why==='no-conseguido'?run.filter(x=>x.value==='no')[1].date:run[Math.max(improved,0)+1].date,
  'explorado':()=>{const xs=focus.explored.filter(x=>x.value);return why==='sin-resultado'?explored[0].date:xs[xs.findLastIndex(x=>x.value!==why)+1].date},
  'otra-condicion':()=>why==='ya-sale'?other.c.days.filter(x=>x.value).slice(-other.c.streak)[1].date:(why==='tramo'?pieces:later).at(-1).day.date}[code]?.()??null
 // Los días en que no salió que tuvieron algo distinto (ensayo, aviso de fatiga, sesión a medias), salvo que otro día así sí saliera.
 // No se descartan ni se dan por causa: si no hay dos días normales sin que salga, se pregunta antes de recomendar un cambio.
 const byDate=xs=>[...new Map(xs.map(x=>[x.date,x])).values()].sort((a,b)=>a.date.localeCompare(b.date))
 const tough=code!=='se-repite'?[]:why==='objetivo'?byDate(e.conditions.flatMap(c=>c.days).filter(x=>aim.dates.includes(x.date))):known.filter(x=>run.includes(x)||why==='misma-dificultad'&&x.refs.some(r=>same.refs.some(s=>record(s)===record(r))))
 const fine=known.filter(x=>x.value==='si'&&!tough.some(y=>y.date===x.date)),odd=x=>x.around.some(a=>!fine.some(y=>y.around.includes(a)))
 const unusual=tough.filter(odd),normal=tough.filter(x=>!odd(x))
 // Lo que ya se ha cambiado desde que empezó la dificultad, sin que saliera.
 const tried=!stuck||!run.length?[]:near.filter(x=>[...x.c.days,...x.c.explored].some(y=>y.date>=run[0].date&&notYet(y.value))).map(x=>({axis:x.axis,value:x.c.axes[x.axis]}))
 const barrier=!stuck?null:same?{text:same.text,source:'dificultad',refs:same.refs,tried}:aimMissed?{text:aim.text,source:'objetivo',refs:aim.refs,tried}:null
 const limits=[(['exigente','se-repite','en-curso'].includes(code)||asked==='no-sale')&&'no-aumentar',['antes','explorando','otra-condicion'].some(when=>signal('esfuerzo-alto',when))&&'esfuerzo-alto',signal('aviso-fatiga')&&'aviso-fatiga',
  last?.disagree.length&&'datos-que-no-coinciden',since.some(x=>notYet(x.value))&&last?.value==='si'&&'irregular',teacher&&'indicacion-del-profesor'].filter(Boolean)

 // — Opciones —
 const options=[],option=(code,more={})=>options.push({code,kind:kinds[code],change:null,because:[],...more}),step=x=>({axis:x.axis,from:plan[x.axis]??null,to:x.c.axes[x.axis],way:x.way,...(x.along?{along:{axis:x.along,from:plan[x.along],to:x.c.axes[x.along]}}:{}),source:'registrado',date:x.day.date})
 const open={axis:null,from:null,to:null,source:null},fields=keys.filter(k=>!['ref','variant'].includes(k)&&plan[k]!=null),axes=pref.hold?[]:[...(pref.first??[]).filter(k=>fields.includes(k)),...fields.filter(k=>!pref.first?.includes(k)&&!pref.last?.includes(k)),...(pref.last??[]).filter(k=>fields.includes(k))]
 const widen=()=>{for(const x of new Set([best,...ready].filter(Boolean)))option('consolidar-lo-explorado',{change:step(x),because:x.day.refs,...(x.c.effort?.value>=7?{effort:x.c.effort}:{})})}
 const explore=()=>{if(!axes.length)return;const own=pref.first?.includes(axes[0]);option('explorar-un-eje',{axes,steps:e.steps,before,change:own?{...open,axis:axes[0],from:plan[axes[0]],source:'juan'}:open})}
 const back=()=>option('volver-a-lo-que-salio',{change:step(came),because:came.day.refs}),played=()=>{if(other)option('poner-lo-que-tocas',{change:step(other),because:other.day.refs})}
 const ripe=!e.mastery.declared&&e.mastery.basis,master=()=>option('darlo-por-dominado',{because:e.mastery.basis})
 let recommended='mantener';option('mantener')
 // Un cambio en marcha se cierra antes de abrir otro: pasa a la rutina, se quita o sigue.
 // Lo que sale pasa a ser lo de siempre, sea a más o a menos: lo que aún no salía se vuelve a probar por el camino normal, en dos días y no en todos.
 // Si solo es distinto (otra articulación, otro ejercicio, otro objetivo), no hay más ni menos, y elige Juan.
 const close=()=>option('a-la-rutina',{because:refs}),undo=()=>option('volver-a-la-rutina')
 if(stuck){
  const helped=e.helped.filter(h=>!same||!h.difficulty||fold(h.difficulty)===fold(same.text)).at(-1)
  if(helped)option('repetir-lo-que-ayudo',{text:helped.text,because:[helped.ref]})
  if(usual)undo()
  if(came)back();else if(fields.length)option('simplificar-un-eje',{axes:fields,change:open})
  option('buscar-alternativa',{needs:barrier?'seleccion':'barrera'})
  if(asked)option('otro-dia')
  // Primero lo propio. Otro ejercicio, cuando se sabe qué falla y ya se ha cambiado algo sin que salga.
  const again=helped&&(asked||helped.date<(run.at(-1)?.date??'9999'))
  recommended=kept==='si'?again?'repetir-lo-que-ayudo':'volver-a-la-rutina':barrier&&tried.length?'buscar-alternativa':again?'repetir-lo-que-ayudo':came?'volver-a-lo-que-salio':!barrier&&!asked?null:fields.length?'simplificar-un-eje':'mantener'
 }else if(code==='exigente'){if(usual)undo();option('bajar-exigencia',{axes:['descanso','repeticiones','minutos'],change:open});option('otro-dia');recommended=kept==='si'?'volver-a-la-rutina':'bajar-exigencia'}
 else if(usual){
  const out=['dominado','conseguido','estable'].includes(code)
  if(out||code==='una-vez')close()
  if(code==='explorado'&&why==='si')option('consolidar',{because:refs})
  undo();if(ripe)master()
  recommended=out?usual.way?'a-la-rutina':null:code==='explorado'&&why==='si'?'consolidar':'mantener'
 }
 else if(code==='en-curso'){if(came&&why!=='objetivo')back()}
 else if(code==='dominado'||code==='conseguido'){
  option('siguiente-contenido',next?{next}:{needs:'seleccion'});widen();explore()
  if(ripe)master();else if(code==='conseguido')option('comprobar')
  const settled=code==='dominado'&&e.window&&e.mastery.declared.date<e.window.from
  recommended=goal==='mantener'||settled?'mantener':next?'siguiente-contenido':best?'consolidar-lo-explorado':goal==='desarrollar'&&axes.length?'explorar-un-eje':null
 }else if(code==='estable'){
  if(next||aim?.met==='si')option('siguiente-contenido',next?{next}:{needs:'seleccion'})
  widen();played();explore();if(ripe)master()
  recommended=goal==='mantener'?'mantener':best?'consolidar-lo-explorado':goal!=='desarrollar'?'mantener':next?'siguiente-contenido':axes.length?'explorar-un-eje':'mantener'
 }
 else if(code==='una-vez'){option('comprobar');widen();played()}
 else if(code==='explorado'){if(why==='si'){option('consolidar',{because:refs});recommended='consolidar'}}
 else if(code==='otra-condicion'){if(why!=='tramo')played();if(why==='ya-sale')recommended='poner-lo-que-tocas'}
 else if(why==='contradictorio')option('corregir-registro')
 const unsure=unusual.length&&!asked&&!['mantener','repetir-lo-que-ayudo'].includes(recommended),doubt=unsure&&normal.length<2&&context!=='no',from=unsure&&normal.length>1?[began,normal[1].date].sort()[1]:began
 if(doubt){limits.push('dias-distintos');recommended=context==='si'?'mantener':null}
 // No se recomienda mover el tempo si el de partida no consta. Con cualquier límite, ir a más se ofrece sin recomendarse; aflojar, sí se recomienda.
 if(widens.includes(recommended)&&options.find(o=>o.code===recommended).change?.axis==='tempo'&&last?.unconfirmed.includes('tempo'))limits.push('tempo-sin-confirmar')
 const way={'a-la-rutina':usual?.way,'poner-lo-que-tocas':other?.way}
 if(limits.length&&(widens.includes(recommended)||recommended in way&&way[recommended]!=='menos'))recommended='mantener'
 return {version:0,asOf:e.asOf,exerciseId:e.exercise.id,situation:{code,why,since:from,days:(wins.length||run.length)||null,around:doubt?unusual.map(x=>({date:x.date,codes:x.around})):[],refs},barrier,options,recommended,limits,focus}
}

// Una pregunta solo se hace si alguna respuesta cambia lo que se ofrece o se recomienda. Como mucho, una por ejercicio.
const shape=p=>JSON.stringify([p.recommended,p.options.map(o=>[o.code,o.change?.axis,o.change?.to])]),replies=['si','a-medias','no']
// El día por el que se pregunta: el último que dice cómo salió. Si ese periodo ya lo dice, un día sin anotar no se pregunta.
const told=(focus,window)=>{const xs=(focus?.days??[]).filter(x=>!window||x.date>=window.from);return xs.findLast(x=>x.value)??xs.at(-1)}
function suppose(e,code,reply){
 const z=structuredClone(e),focus=z.conditions.find(c=>c.id===z.focus)
 if(code==='objetivo')z.objective={...z.objective,met:reply,date:z.exposure.each.at(-1)?.date??z.asOf,dates:[z.exposure.each.at(-1)?.date??z.asOf],refs:[]}
 if(code==='como-ha-salido'){const day=told(focus,z.window);Object.assign(day,{value:reply,origin:'juan',disagree:[]});focus.last=focus.days.filter(x=>x.value).at(-1);z.conflicts=[]}
 if(code==='donde-se-atasca')z.signals.push({code:'misma-dificultad',scope:'ejercicio',refs:[],text:'…',days:null,date:z.asOf})
 return z
}
function preguntar(e,ctx,base){
 const day=told(base.focus,e.window),{code}=base.situation,partial=day?.origin==='recuento'&&day.value==='a-medias'
 const asks=[base.limits.includes('dias-distintos')&&!ctx.context&&['fue-por-eso',['si','no']],day&&(!day.value||partial)&&['como-ha-salido',replies],e.objective&&!e.objective.met&&!['sin-evidencia','exigente'].includes(code)&&['objetivo',replies],(code==='se-repite'||ctx.asked==='no-sale')&&!base.barrier&&['donde-se-atasca',['texto']]].filter(Boolean)
 const found=asks.map(([ask,xs])=>{const ps=xs.map(x=>ask==='fue-por-eso'?leer(e,{...ctx,context:x}):leer(suppose(e,ask,x),ctx));return {code:ask,changes:ps.some(p=>p.recommended!==base.recommended)?'recomendacion':ps.some(p=>shape(p)!==shape(base)||p.barrier&&!base.barrier)?'opciones':null}}).filter(x=>x.changes)
 return found.sort((a,b)=>(a.changes==='recomendacion'?0:1)-(b.changes==='recomendacion'?0:1))[0]??null
}
export function progresion(e,ctx={}){const {focus,...p}=leer(e,ctx);return {...p,question:preguntar(e,ctx,{...p,focus})}}
