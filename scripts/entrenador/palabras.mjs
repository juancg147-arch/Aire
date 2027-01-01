// Diseño del entrenador (#178): cómo se dice cada tarjeta de la revisión. Una frase, un motivo con su fecha y los botones. La aplicación no lo importa.
// Solo cuenta lo que consta. «Dejarlo como está» está siempre, y lo recomendado va primero y marcado.
import {addDays} from '../../app/agenda.mjs'

const last=s=>s.replace(/^.*\s(?=\S+$)/,''),days=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'],months=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre']
// Corto y sin confundir dos números del mismo estudio: «Clarke · Estudio II · nº 27».
export const nombre=b=>{const name=b.name.replace(/ \(PDF.*\)$/,''),n=b.ref?.match(/nº \d+/)?.[0];return (b.method==='Propio'?'':last(b.method)+' · ')+(n&&!name.includes(n)?name.split(' · ')[0]+' · '+n:name)}
// «El jueves» si fue en los últimos siete días; si no, la fecha.
export const fecha=(date,today)=>{const x=new Date(date+'T12:00:00Z');return date>addDays(today,-7)?'el '+days[x.getUTCDay()]:'el '+x.getUTCDate()+' de '+months[x.getUTCMonth()]}
const unit=c=>c.axis==='tempo'?c.to+' BPM':['play','rest'].includes(c.axis)?c.to+' s':String(c.to)
const botones={mantener:'Dejarlo como está','a-la-rutina':'Pasarlo a mi rutina','volver-a-la-rutina':'Volver a lo de antes','poner-lo-que-tocas':'Poner lo que toco','explorar-un-eje':'Avanzar en una cosa','simplificar-un-eje':'Simplificar una cosa','siguiente-contenido':'Pasar al siguiente',
 'buscar-alternativa':'Otro ejercicio',comprobar:'Comprobarlo otro día',consolidar:'Trabajarlo así','repetir-lo-que-ayudo':'Repetir lo que ayudó','bajar-exigencia':'Aflojar una cosa','otro-dia':'Dejarlo para otro día','corregir-registro':'Corregir el registro','darlo-por-dominado':'Ya lo domino',
 retomar:'Retomarlo',dejarlo:'Dejarlo','a-un-ejercicio':'Elegir ejercicio','avanzar-en-uno':'Avanzar en uno',complemento:'Un complemento',recuperar:'Recuperar algo'}
export const boton=(o,{going=false,added=false,spare=false}={})=>o.code==='consolidar-lo-explorado'?'Trabajarlo a '+unit(o.change):o.code==='volver-a-lo-que-salio'?'Volver a '+unit(o.change):o.code==='mantener'&&going?'Seguir una semana más':o.code==='volver-a-la-rutina'&&added?'Quitarlo':o.code==='siguiente-contenido'&&spare?'Más de lo que ya trabajo':botones[o.code]
// Por qué sale la tarjeta: lo que pasó y cuándo.
function motivo(x,today){
 const {code,why,since,days:n}=x.situation,f=x.e.conditions.find(c=>c.id===x.e.focus),end=f?.last?.date??x.e.objective?.date,when=end?fecha(end,today):'',times=n>1?(n===2?'dos':n)+' días':'un día'
 if(code==='conseguido')return 'Conseguiste «'+x.e.objective.text+'» '+(x.e.objective.dates.length>1?x.e.objective.dates.length+' días; el último, ':'')+when+'.'
 if(code==='estable')return 'Ha salido '+times+'; el último, '+when+'.'
 if(code==='una-vez')return 'Salió '+when+'.'
 if(code==='exigente')return 'Te costó un '+x.e.signals.find(s=>s.code==='esfuerzo-alto').text.replace(/\D+/g,'').slice(0,2)+' de esfuerzo '+fecha(since,today)+'.'
 if(code==='se-repite')return why==='misma-dificultad'?'La misma dificultad: «'+x.e.signals.find(s=>s.code==='misma-dificultad').text+'».':'No termina de salir '+(n>1?'desde '+fecha(since,today).replace(/^el /,'el '):when)+'.'
 return code==='sin-evidencia'?'No consta cómo ha ido.':'Desde '+fecha(since??today,today)+'.'
}
// Cómo ha ido: una frase y, como mucho, tres hechos con su fecha.
const hechos={'se-mantiene':(n,f)=>n+' se mantiene: salió '+f,conseguido:(n,f)=>n+': conseguido '+f,estable:(n,f)=>n+' ya sale: lo confirmó '+f,mejora:(n,f)=>n+' mejora: '+f+', el mejor día'}
const conTempo=b=>nombre(b)+(+b.bpm?' a '+b.bpm:'')
export const comoHaIdo=(r,today)=>!r.practised?[]:[r.practised.done===r.practised.planned?'Los '+r.practised.planned+' días previstos.':r.practised.done+' de los '+r.practised.planned+' días previstos.',...r.facts.slice(0,3).map(f=>hechos[f.code](conTempo(f.x.item),fecha(f.date,today))+'.')]
const lista=xs=>xs.length<2?xs.join(''):xs.slice(0,-1).join(', ')+' y '+xs.at(-1)
export function tarjeta(c,today){
 const x=c.items[0],one=c.items.length===1,names=c.items.map(y=>y.item?nombre(y.item)+(+y.item.bpm?' a '+y.item.bpm:''):'')
 const put=(titulo,porque,y=x,how={})=>({titulo,porque,recomendado:y.recommended,botones:y.options.toSorted((a,b)=>(b.code===y.recommended)-(a.code===y.recommended)).map(o=>({code:o.code,texto:boton(o,how)}))})
 if(c.kind==='profesor')return [put('Tu profesor dijo: «'+x.text+'»','¿A qué ejercicio le toca?')]
 if(c.kind==='tiempo-libre')return [put('Tienes más tiempo '+lista(x.days.map(y=>fecha(y.date,y.date))),'Caben hasta '+x.minutes+' minutos más en un día. No hace falta llenarlo. ¿Añado algo?',x,{spare:true})]
 if(c.kind==='ya-salen')return [put(one?names[0]+' ya sale':'Ya salen: '+lista(names.slice(0,3))+(names.length>3?' y '+(names.length-3)+' más':''),one?'Lo mantengo. ¿Quieres avanzar en él?':'Los mantengo. ¿Quieres avanzar en alguno?',c)]
 if(c.kind==='en-espera')return c.items.map((y,i)=>put(names[i]+' se quedó esperando','No cupo la última semana. ¿Lo retomas?',y))
 const head={exigente:'te está costando','se-repite':'no termina de salir',cierre:'ya sale. ¿Pasa a tu rutina?','lo-que-tocas':'lo tocas de otra forma',avanzar:'sigue saliendo. ¿Avanzamos?',conseguido:'conseguido'}[c.kind]
 return c.items.map((y,i)=>{
  const silent=c.kind==='cierre'&&y.situation.code==='sin-evidencia'
  return {...put(silent?names[i]+': ¿cómo ha ido?':names[i]+': '+head,motivo(y,today),y,{going:!!y.going,added:!y.routine}),...(y.question?{pregunta:{'donde-se-atasca':'¿Dónde se atasca?','como-ha-salido':'¿Cómo ha salido?',objetivo:'¿Has conseguido el objetivo?'}[y.question.code]}:{})}
 })
}
// Debajo, siempre las mismas cuentas. Se abren para ver cuáles son.
export const cuentas=r=>[['En marcha',r.counts.going],['Todavía no salen',r.counts.failing],['Ya salen',r.counts.stable],['Sin datos nuevos',r.counts.unknown]].filter(([,xs])=>xs.length).map(([t,xs])=>t+' '+xs.length).join(' · ')
