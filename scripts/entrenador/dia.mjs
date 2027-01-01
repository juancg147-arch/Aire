// Diseño del entrenador (#178), parte D: un día. Prototipo aislado con datos ficticios:
// la aplicación no lo importa y no guarda nada.
//
// La unidad es el hueco de una sesión ordenada: qué función cumple, con qué ejercicio y cuántos minutos.
// {key, fn, role:'base'|'complemento', min, used:[minutos previstos o acordados otras veces], floor, pos, group}
// Aquí nada puntúa, nada suma deuda y nada rellena el tiempo libre.

// Confirmado por Juan (#33, 8213933678): en 20–30 minutos, primero sonido; si cabe, flexibilidad u otro complemento.
export const essential=new Set(['largas','flujo'])
export const nextWhenShort='flexibilidad'
const isBase=s=>s.role==='base',byOrder=(a,b)=>a.pos-b.pos
export const functionsOf=(slots,base=false)=>[...new Set(slots.filter(s=>!base||isBase(s)).map(s=>s.fn))]

// Las pausas caen solo donde Juan ya las ponía. Dos tandas vecinas se juntan solo si alguna ha quedado recortada
// y juntas no pasan de su tanda más larga: entre dos tandas intactas, su descanso no se toca.
const workOf=slots=>slots.reduce((m,s)=>m.set(s.group,(m.get(s.group)??0)+s.min),new Map())
export function pack(slots,session){
 const was=workOf(session.usual??session.slots),merged=[] // siempre frente a su rutina, también si lleva algo decidido
 for(const [group,work] of workOf(slots)){
  const cut=work<(was.get(group)??0),last=merged.at(-1)
  if(last&&(last.cut||cut)&&last.work+work<=session.cap){last.work+=work;last.cut=cut;last.from.push(group)}else merged.push({work,cut,from:[group]})
 }
 return {groups:merged,total:merged.reduce((n,g)=>n+g.work,0)+Math.max(0,merged.length-1)*session.pause}
}
// La dosis más corta que Juan ya ha previsto o acordado con ese ejercicio. Nunca se inventa otra ni se corta una serie (`floor`).
export const least=s=>Math.max(s.floor??1,Math.min(s.min,...(s.used??[s.min])))

// Los huecos entran por rondas y quedan en el orden de la base. Lo que no cabe se salta entero.
// Cada ronda se prueba primero completa: de uno en uno, un descanso a medio camino podría dejar fuera algo que al final cabía.
function admit(session,T,rounds){
 let kept=new Map()
 const now=m=>[...m.values()].sort(byOrder),fits=m=>pack(now(m),session).total<=T
 const grow=(m,xs)=>{const n=new Map(m);for(const {slot,min} of xs)if(!(n.get(slot.key)?.min>=min))n.set(slot.key,{...slot,min});return n}
 for(const round of rounds)for(const xs of fits(grow(kept,round))?[round]:round.map(x=>[x])){const next=grow(kept,xs);if(fits(next))kept=next}
 return now(kept)
}
export function parts(session){
 const seen=new Set(),first=[],again=[]
 for(const s of session.slots){if(seen.has(s.fn))again.push(s);else{seen.add(s.fn);first.push(s)}}
 // Una función está presente con un hueco: el que menos tiempo pide, contando el descanso que arrastra.
 // No depende del tiempo de hoy. Así, tener más nunca quita una función de la base.
 const choices=functionsOf(session.slots,true).map(f=>session.slots.filter(s=>isBase(s)&&s.fn===f)),cost=xs=>pack(xs.map(s=>({...s,min:least(s)})).sort(byOrder),session).total
 let brief=choices.map(xs=>xs.reduce((a,s)=>least(s)<least(a)?s:a))
 for(let better=true;better;){better=false;choices.forEach((xs,i)=>xs.forEach(s=>{const next=brief.with(i,s);if(cost(next)<cost(brief)){brief=next;better=true}}))}
 brief.sort((a,b)=>essential.has(b.fn)-essential.has(a.fn)||byOrder(a,b))
 return {brief,core:first.filter(s=>isBase(s)&&essential.has(s.fn)),rest:first.filter(s=>isBase(s)&&!essential.has(s.fn)),
  other:first.filter(s=>!isBase(s)),again:again.filter(isBase),extra:again.filter(s=>!isBase(s))}
}
const full=xs=>xs.map(slot=>({slot,min:slot.min})),low=xs=>xs.map(slot=>({slot,min:least(slot)}))
// «Lo fundamental, entero»: toda la base, su dosis habitual y sus repeticiones; después, lo posterior.
export const whole=(session,T)=>{const p=parts(session);return admit(session,T,[low(p.brief),full(p.core),full(p.rest),full(p.again),low(p.other),full(p.other),full(p.extra)])}
// «Un poco de todo»: lo posterior aparece antes de recuperar dosis o repeticiones.
export const everything=(session,T)=>{const p=parts(session);return admit(session,T,[low(p.brief),low(p.other),full(p.core),full(p.rest),full(p.other),full(p.again),full(p.extra)])}
// Si la base no cabe ni con sus dosis más cortas: lo esencial y una función más, que Juan cambia con un toque.
export function essentials(session,T,prefer=[]){
 const p=parts(session),core=admit(session,T,[low(p.core)])
 const fits=s=>pack([...core,{...s,min:least(s)}].sort(byOrder),session).total<=T
 const rank=s=>s.decided?0:prefer.includes(s.fn)?1:s.fn===nextWhenShort?2:3
 const order=p.rest.filter(fits).map((s,i)=>[rank(s),i,s]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(x=>x[2])
 return {slots:admit(session,T,[low(p.core),low(order),full(p.core),full(order)]),change:functionsOf(order)}
}

export function view(session,slots,T,keep=false){
 const total=keep?session.total:pack(slots,session).total,kept=new Map(slots.map(s=>[s.key,s]))
 return {slots,total,free:T-total,functions:functionsOf(slots),base:functionsOf(slots,true),
  out:session.slots.filter(s=>!kept.has(s.key)).map(s=>s.key),
  less:session.slots.filter(s=>kept.has(s.key)&&kept.get(s.key).min<s.min).map(s=>({key:s.key,from:s.min,to:kept.get(s.key).min}))}
}
const sameDose=o=>JSON.stringify(o.slots.map(s=>[s.key,s.min])),sameShape=o=>JSON.stringify(o.slots.map(s=>[s.fn,s.min]))
// Opciones de un día. «mantener» está siempre. `own`: sesiones cortas de la propia rutina que caben enteras.
export function dayOptions(session,T,own=[],prefer=[]){
 const options=[{id:'mantener',...view(session,session.slots,T,true)}]
 if(options[0].free>=0)return {options,recommended:'mantener',complete:true,change:[]}
 const push=(id,slots)=>{
  if(!slots.length)return
  const o={id,...view(session,slots,T)}
  if(!options.some(x=>sameDose(x)===sameDose(o)))options.push(o)
 }
 const a=whole(session,T),complete=functionsOf(session.slots,true).every(f=>functionsOf(a,true).includes(f))
 let change=[]
 if(complete){push('fundamental',a);push('un-poco-de-todo',everything(session,T))}
 else{const e=essentials(session,T,prefer);change=e.change;push('esencial',e.slots)}
 for(const x of own){
  const v={id:'otra-sesion',title:x.title,...view(x,x.slots,T,true)}
  if(v.free<0)continue
  const twin=options.slice(1).find(o=>sameShape(o)===sameShape(v))
  if(twin)twin.like=x.title;else options.push(v)
 }
 return {options,recommended:options[1]?.id??null,complete,change}
}
