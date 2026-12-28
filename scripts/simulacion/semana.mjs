// AIRE-008 · Simulación descriptiva de la distribución semanal. Prototipo aislado:
// la aplicación no lo importa y no escribe en ningún diario. Los minutos son
// datos de prueba, no recomendaciones. Todas las funciones devuelven una copia.
//
// `days[].blocks` es el plan editable. Los ajustes de un día (tiempo disponible,
// omisión, clase en el tramo) se guardan aparte en `adjust` y se aplican al leer con
// resolve(): cambiarlos o quitarlos recupera siempre el plan completo.
export const parts=['play','off','rest','other']
export const partNames={play:'Con instrumento',off:'Sin instrumento',rest:'Descansos',other:'Otros'}
export const roles={habitual:'Habitual',emphasis:'Énfasis',optional:'Opcional'}
export const stateNames={...roles,integrated:'Integrado'}
export const priorities=['Ligado','Coordinación','Articulación','Fraseo','Registro funcional']
export const aspects=['Notas largas','Bending','Cichowicz / Friedrich','Clarke','Flexibilidad','Articulación','Escalas','Arpegios','Intervalos','Registro']
export const weekdays=['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo']
const copy=x=>structuredClone(x),sum=xs=>xs.reduce((a,b)=>a+b,0)
export const minutes=b=>sum(parts.map(k=>b[k]))
export const active=b=>b.play+b.off+b.other
const zero=()=>({play:0,off:0,rest:0,other:0})
const check=(ok,text)=>{if(!ok)throw Error(text)}
const day=(name,kind,blocks=[],context=[])=>({name,kind,blocks,context,adjust:{}})

// Modelos A y B: casos de comparación con el mismo tiempo.
const tasks={Ligado:{exercise:'Ligados ficticios',also:[]},Coordinación:{exercise:'Escala ficticia',also:['Articulación'],noTempo:true},Articulación:{exercise:'Picado ficticio',also:[]},Fraseo:{exercise:'Frase ficticia',also:['Ligado']},'Registro funcional':{exercise:'Agudo ficticio',also:['Fraseo']}}
const windowBlock=(primary,window)=>({kind:'priority',role:'emphasis',primary,...copy(tasks[primary]),...(window===7?{play:4,off:1,rest:2,other:0}:{play:8,off:2,rest:4,other:0})})
const pairs=[['Ligado','Coordinación'],['Articulación','Fraseo'],['Registro funcional','Ligado'],['Coordinación','Articulación'],['Fraseo','Registro funcional']]
const lesson=()=>({type:'Clase',planned:60,recorded:true}),rehearsal=()=>({type:'Ensayo exigente',planned:120,recorded:false})
const contexts=i=>i===2?[lesson()]:i===3?[rehearsal()]:[]

// Modelo C: varios aspectos cada día y énfasis cambiante. [aspecto, papel, minutos
// con instrumento, sin instrumento y de descanso, aspectos integrados]. Las
// relaciones de integración son ejemplos editables, no equivalencias acreditadas.
const H='habitual',E='emphasis',O='optional'
const varied=[
 [['Notas largas',H,5,0,3],['Bending',H,3,0,2],['Cichowicz / Friedrich',H,5,0,2],['Flexibilidad',E,10,0,5],['Clarke',H,5,1,1,'Articulación'],['Arpegios',E,8,2,4,'Intervalos'],['Escalas',H,4,1,1],['Registro',O,4,0,4]],
 [['Notas largas',E,9,0,7],['Cichowicz / Friedrich',H,5,0,2],['Flexibilidad',H,4,0,2],['Articulación',E,10,2,4],['Escalas',E,9,1,3,'Articulación'],['Intervalos',H,4,0,2,'Registro'],['Bending',O,3,0,2]],
 [['Notas largas',H,4,0,2],['Cichowicz / Friedrich',E,8,0,4,'Registro'],['Clarke',H,5,1,1],['Escalas',H,4,1,1,'Articulación'],['Flexibilidad',O,4,0,2]],
 [['Notas largas',H,5,0,3],['Bending',E,7,0,5],['Flexibilidad',H,5,0,2],['Clarke',E,12,2,3,'Articulación'],['Arpegios',H,4,1,1,'Flexibilidad'],['Intervalos',E,8,1,4],['Cichowicz / Friedrich',O,5,0,2]],
 [['Notas largas',H,4,0,2],['Cichowicz / Friedrich',H,4,0,2],['Registro',E,8,1,8],['Flexibilidad',H,4,0,2],['Articulación',H,4,0,1],['Arpegios',H,4,0,2,'Registro'],['Clarke',O,5,0,1]]
]
export function model(id){
 check(['A','B','C'].includes(id),'Modelo desconocido.')
 const base={id,aspects:id==='C'?[...aspects]:[...priorities],title:{A:'Dos objetivos por día',B:'Un objetivo por día',C:'Varios aspectos cada día'}[id]}
 const own=i=>id==='C'?varied[i].map(([primary,role,play,off,rest,...also])=>({kind:'aspect',role,primary,exercise:primary+' · ejemplo',also,play,off,rest,other:0}))
  :[{kind:'prep',role:'habitual',primary:'Preparación',exercise:'Preparación breve ficticia',also:[],play:4,off:0,rest:2,other:0},...(id==='A'?pairs[i].map(p=>windowBlock(p,7)):[windowBlock(priorities[i],14)]),{kind:'transfer',role:'habitual',primary:'Transferencia técnica',exercise:'Enlace ficticio de ligado a escala',also:[],play:3,off:1,rest:1,other:0}]
 return {...base,days:weekdays.map((name,i)=>i===5?day(name,'optional'):i===6?day(name,'rest'):day(name,'study',own(i),contexts(i)))}
}

// Orden provisional de C al faltar tiempo: primero lo opcional, después lo habitual y
// al final el énfasis. A y B recortan desde el último ejercicio. Está por decidir.
export const cutOrder=['optional','habitual','emphasis']
function resolveDay(source,order){
 const d=copy(source),notes=[],a=d.adjust
 const aside=(b,why)=>{notes.push({minutes:minutes(b),rest:b.rest,text:b.exercise+', '+minutes(b)+' min ('+b.rest+' de descanso), '+why+'.'+(b.also.length?' Con él sale lo integrado: '+b.also.join(', ')+'.':'')});d.blocks.splice(d.blocks.indexOf(b),1)}
 if(a.omitted){for(const b of [...d.blocks])aside(b,'no realizado y sin compensar');return {...d,kind:'omitted',notes,free:null}}
 if(a.replaced){
  for(const b of d.blocks.filter(b=>b.kind==='priority'))aside(b,'sustituido por '+a.replaced.toLowerCase())
  const known=d.context.find(x=>x.type===a.replaced)
  // Si ya constaba en la agenda se usa ese dato; si no, su duración se desconoce.
  if(known)known.replaces=true;else d.context.push({type:a.replaced,planned:null,recorded:false,replaces:true})
 }
 let free=null
 if(a.available!=null){
  let over=sum(d.blocks.map(minutes))-a.available
  // Solo se recorta tiempo activo. Un ejercicio que se queda sin él sale entero, y
  // se dice con su descanso: nunca se acorta una pausa en silencio.
  const queue=[...d.blocks].reverse()
  if(order)queue.sort((x,y)=>order.indexOf(x.role)-order.indexOf(y.role))
  for(const b of queue){
   if(over<=0)break
   if(active(b)>over){
    let cut=over;const before=minutes(b)
    for(const k of ['other','off','play']){const n=Math.min(b[k],cut);b[k]-=n;cut-=n}
    notes.push({minutes:over,rest:0,text:b.exercise+' pasa de '+before+' a '+minutes(b)+' min; conserva '+b.rest+' de descanso.'});over=0
   }else{over-=minutes(b);aside(b,'fuera por falta de tiempo')}
  }
  free=a.available-sum(d.blocks.map(minutes))
 }
 return {...d,notes,free}
}
export const resolve=(week,order=week.id==='C'?cutOrder:null)=>({...copy(week),days:week.days.map(d=>resolveDay(d,order))})

// Un ejercicio suma una sola vez, en su aspecto principal. Lo integrado cuenta como
// ocasión, sin minutos: no se sabe cuánto tiempo se dedicó a cada capacidad.
export function summary(week){
 const w=resolve(week),total=zero(),notes=[]
 const byAspect=Object.fromEntries(week.aspects.map(p=>[p,{minutes:0,optional:0,days:{},integrated:[]}]))
 const days=w.days.map(d=>{
  const t=zero();let optional=0
  for(const b of d.blocks){
   if(!active(b))continue // Sin tiempo activo no hay ocasión de trabajo.
   const p=byAspect[b.primary],n=minutes(b)
   if(b.role==='optional'){optional+=n;if(p)p.optional+=n}
   else if(p)p.minutes+=n
   if(p){const old=p.days[d.name];if(old!=='emphasis'&&(old!=='habitual'||b.role==='emphasis'))p.days[d.name]=b.role}
   for(const x of b.also)byAspect[x]?.integrated.push({day:d.name,exercise:b.exercise,role:b.role})
  }
  // Los descansos de un bloque sin tiempo activo siguen ocupando la sesión.
  for(const b of d.blocks)if(b.role!=='optional')for(const k of parts){t[k]+=b[k];total[k]+=b[k]}
  if(d.notes.length)notes.push(d.name+': '+d.notes.map(x=>x.text).join(' '))
  return {name:d.name,kind:d.kind,...t,total:sum(parts.map(k=>t[k])),optional,free:d.free}
 })
 return {days,parts:total,total:sum(parts.map(k=>total[k])),optional:sum(days.map(d=>d.optional)),aspectMinutes:sum(Object.values(byAspect).map(x=>x.minutes)),byAspect,notes}
}
// Cómo aparece un aspecto un día: por su propio ejercicio o dentro de otro.
export function stateOf(result,aspect,name){
 const x=result.byAspect[aspect]
 return x.days[name]||(x.integrated.some(y=>y.day===name)?'integrated':null)
}
// Hay ocasión de comprobar si el aspecto tuvo trabajo propio antes esa semana.
export const isReturn=(week,i,b)=>b.kind!=='prep'&&b.kind!=='transfer'&&active(b)>0&&resolve(week).days.slice(0,i).some(d=>d.blocks.some(x=>x.primary===b.primary&&active(x)>0))

// Ajustes reversibles de un día de estudio.
const adjust=(week,i,patch)=>{const w=copy(week),d=w.days[i];check(d?.kind==='study','Solo se ajustan los días de estudio.');for(const [k,v] of Object.entries(patch))if(v==null||v===false)delete d.adjust[k];else d.adjust[k]=v;return w}
export const omit=(week,i,value=true)=>adjust(week,i,{omitted:value})
export function fit(week,i,available){
 check(available==null||Number.isInteger(available)&&available>=0&&available<=600,'Indica minutos enteros entre 0 y 600.')
 return adjust(week,i,{available})
}
export function replaceWindow(week,i,type){
 check(type==null||week.days[i]?.blocks.some(b=>b.kind==='priority'),'Este modelo no tiene un tramo único que sustituir.')
 return adjust(week,i,{replaced:type})
}
// Ediciones del plan.
const edit=(week,i,j,f)=>{const w=copy(week),d=w.days[i],b=d?.blocks[j];check(b,'Ejercicio no encontrado.');f(b,d,w);return w}
export const setPart=(week,i,j,part,value)=>edit(week,i,j,b=>{check(parts.includes(part)&&Number.isInteger(value)&&value>=0&&value<=120,'Indica minutos enteros entre 0 y 120.');b[part]=value})
export const setRole=(week,i,j,role)=>edit(week,i,j,b=>{check(Object.hasOwn(roles,role),'Papel desconocido.');b.role=role})
// Cambiar de aspecto cambia de ejercicio: no se hereda nada del anterior salvo sus minutos.
export const setPrimary=(week,i,j,primary)=>edit(week,i,j,(b,d)=>{
 check(week.aspects.includes(primary),'Aspecto desconocido.')
 const {kind,role,play,off,rest,other}=b
 d.blocks[j]={kind,role,primary,...(kind==='priority'?copy(tasks[primary]):{exercise:primary+' · ejemplo',also:[]}),play,off,rest,other}
})
export const toggleAlso=(week,i,j,aspect)=>edit(week,i,j,b=>{
 check(week.aspects.includes(aspect)&&aspect!==b.primary,'Elige otro aspecto.')
 b.also=b.also.includes(aspect)?b.also.filter(x=>x!==aspect):[...b.also,aspect]
})
export const removeBlock=(week,i,j)=>edit(week,i,j,(b,d)=>{d.blocks.splice(j,1)})
export function addBlock(week,i,primary,role='habitual'){
 const w=copy(week),d=w.days[i]
 check(w.id==='C'&&w.aspects.includes(primary)&&Object.hasOwn(roles,role),'Elige un aspecto.');check(d&&d.kind!=='rest','El descanso está protegido.')
 d.kind='study';d.blocks.push({kind:'aspect',role,primary,exercise:primary+' · ejemplo',also:[],play:4,off:0,rest:1,other:0});return w
}
export function contextText(x){
 return x.type+(x.planned?' · '+x.planned+' min en agenda':'')+(x.recorded?' · ya registrada, no se suma otra vez':' · tiempo tocando desconocido')+(x.replaces?' · ocupa el tramo':'')
}
// Contexto de una semana real desde weekEvidence(). Solo lectura.
export const contextFrom=evidence=>evidence.days.map(x=>({date:x.date,rest:x.locked==='Descanso'||x.label?.label==='Descanso',activities:x.events.length,recorded:x.hasSession,minutes:x.used+x.actual/60}))
