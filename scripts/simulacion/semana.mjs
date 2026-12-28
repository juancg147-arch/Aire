// AIRE-008 · Simulación descriptiva de la distribución semanal. Prototipo aislado:
// la aplicación no lo importa y no escribe en ningún diario. Los minutos son
// datos de prueba, no recomendaciones. Todas las funciones devuelven una copia.
export const parts=['play','off','rest','other']
export const partNames={play:'Con instrumento',off:'Sin instrumento',rest:'Descansos',other:'Otros'}
export const priorities=['Ligado','Coordinación','Articulación','Fraseo','Registro funcional']
const copy=x=>structuredClone(x),sum=xs=>xs.reduce((a,b)=>a+b,0)
export const minutes=b=>sum(parts.map(k=>b[k]))
const zero=()=>({play:0,off:0,rest:0,other:0})
const weekdays=['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo']

// Un ejercicio tiene un objetivo principal. `also` es informativo y no suma.
const tasks={Ligado:{exercise:'Ligados ficticios',also:[]},Coordinación:{exercise:'Escala ficticia',also:['Articulación'],noTempo:true},Articulación:{exercise:'Picado ficticio',also:[]},Fraseo:{exercise:'Frase ficticia',also:['Ligado']},'Registro funcional':{exercise:'Agudo ficticio',also:['Fraseo']}}
const block=(primary,window)=>({kind:'priority',primary,...tasks[primary],...(window===7?{play:4,off:1,rest:2,other:0}:{play:8,off:2,rest:4,other:0})})
const pairs=[['Ligado','Coordinación'],['Articulación','Fraseo'],['Registro funcional','Ligado'],['Coordinación','Articulación'],['Fraseo','Registro funcional']]
export function model(id){
 return {id,title:id==='A'?'Dos objetivos por día':'Un objetivo por día',
  days:weekdays.map((name,i)=>{
   if(i===5)return {name,kind:'optional',blocks:[],context:[],set:[]}
   if(i===6)return {name,kind:'rest',blocks:[],context:[],set:[]}
   const own=(id==='A'?pairs[i].map(p=>block(p,7)):[block(priorities[i],14)])
   return {name,kind:'study',set:[],
    blocks:[{kind:'prep',primary:'Preparación',exercise:'Preparación breve ficticia',also:[],play:4,off:0,rest:2,other:0},...own,{kind:'transfer',primary:'Transferencia técnica',exercise:'Enlace ficticio de ligado a escala',also:[],play:3,off:1,rest:1,other:0}],
    context:i===2?[{type:'Clase',planned:60,recorded:true}]:i===3?[{type:'Ensayo exigente',planned:120,recorded:false}]:[]}
  })}
}
// Hay ocasión de comprobar si el objetivo ya se trabajó antes esa misma semana.
export const isReturn=(week,i,b)=>b.kind==='priority'&&week.days.slice(0,i).some(d=>d.blocks.some(x=>x.kind==='priority'&&x.primary===b.primary))
export function summary(week){
 const total=zero(),byPriority=Object.fromEntries(priorities.map(p=>[p,{minutes:0,days:[],also:[]}])),notes=[]
 const days=week.days.map(day=>{
  const t=zero()
  for(const b of day.blocks){
   for(const k of parts){t[k]+=b[k];total[k]+=b[k]}
   if(b.kind==='priority'){const p=byPriority[b.primary];p.minutes+=minutes(b);if(!p.days.includes(day.name))p.days.push(day.name)}
   for(const x of b.also)byPriority[x]?.also.push(day.name+' · '+b.exercise)
  }
  if(day.set.length)notes.push(day.name+': '+day.set.map(x=>x.text).join(' '))
  return {name:day.name,kind:day.kind,...t,total:sum(parts.map(k=>t[k]))}
 })
 return {days,parts:total,total:sum(parts.map(k=>total[k])),priority:sum(Object.values(byPriority).map(x=>x.minutes)),byPriority,notes}
}
const edit=(week,i,f)=>{const w=copy(week);f(w.days[i]);return w}
const aside=(day,b,why)=>day.set.push({minutes:minutes(b),rest:b.rest,text:b.exercise+', '+minutes(b)+' min ('+b.rest+' de descanso), '+why+'.'})
// Un día omitido no pasa sus minutos a otro.
export const omit=(week,i)=>edit(week,i,day=>{for(const b of day.blocks)aside(day,b,'no realizado y sin compensar');day.blocks=[];day.kind='omitted'})
// Recorta desde el final y solo tiempo activo. Si un ejercicio se queda sin él, sale
// entero y se dice, con su descanso. Nunca se acorta una pausa en silencio.
export function shorten(week,i,limit){
 if(!Number.isInteger(limit)||limit<0)throw Error('Indica minutos enteros.')
 return edit(week,i,day=>{
  let over=sum(day.blocks.map(minutes))-limit
  for(const b of day.blocks.slice().reverse()){
   if(over<=0)break
   const active=b.play+b.off+b.other
   if(active>over){
    let cut=over;const before=minutes(b)
    for(const k of ['other','off','play']){const n=Math.min(b[k],cut);b[k]-=n;cut-=n}
    day.set.push({minutes:over,rest:0,text:b.exercise+' pasa de '+before+' a '+minutes(b)+' min; conserva '+b.rest+' de descanso.'});over=0
   }else{over-=minutes(b);aside(day,b,'fuera por falta de tiempo');day.blocks.splice(day.blocks.indexOf(b),1)}
  }
 })
}
// Cada día dura lo que haya disponible. No hay duración objetivo: el tiempo que
// sobra queda libre, sin rellenarlo ni pasarlo a otro día.
export function fit(week,i,available){
 if(!Number.isInteger(available)||available<0||available>600)throw Error('Indica minutos enteros entre 0 y 600.')
 const w=shorten(week,i,available),free=available-sum(w.days[i].blocks.map(minutes))
 w.days[i].available=available;w.days[i].free=free
 return w
}
// Una clase o un ensayo ocupa el tramo. Su tiempo de ejecución se desconoce: no se
// inventa ni se suma. Si ya estaba en la agenda, se usa ese mismo dato.
export const replaceWindow=(week,i,type)=>edit(week,i,day=>{
 for(const b of day.blocks.filter(b=>b.kind==='priority'))aside(day,b,'sustituido por '+type.toLowerCase())
 day.blocks=day.blocks.filter(b=>b.kind!=='priority')
 const known=day.context.find(x=>x.type===type)
 if(known)known.replaces=true
 else day.context.push({type,planned:null,recorded:false,replaces:true})
})
export const setPrimary=(week,i,j,primary)=>edit(week,i,day=>{if(!tasks[primary])throw Error('Objetivo desconocido.');day.blocks[j]={...day.blocks[j],primary,...tasks[primary]}})
export const setPart=(week,i,j,part,value)=>edit(week,i,day=>{if(!parts.includes(part)||!Number.isInteger(value)||value<0||value>120)throw Error('Indica minutos enteros entre 0 y 120.');day.blocks[j][part]=value})
export function contextText(x){
 return x.type+(x.planned?' · '+x.planned+' min en agenda':'')+(x.recorded?' · ya registrada, no se suma otra vez':' · tiempo tocando desconocido')+(x.replaces?' · ocupa el tramo':'')
}
// Contexto de una semana real desde weekEvidence(). Solo lectura.
export const contextFrom=evidence=>evidence.days.map(x=>({date:x.date,rest:x.locked==='Descanso'||x.label?.label==='Descanso',activities:x.events.length,recorded:x.hasSession,minutes:x.used+x.actual/60}))
