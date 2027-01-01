// Datos ficticios del diseño del entrenador. Ni un minuto, tempo o resultado es de Juan.
import {migrate} from '../../app/engine.mjs'
import {total} from '../../app/blocks.mjs'
import {exerciseId,isLong} from '../../app/identity.mjs'
import {minimumMinutes} from '../../app/week.mjs'
import {pack} from './dia.mjs'

export const weekdays=['L','M','X','J','V','S','D']
export const fresh=()=>migrate(null)

// 1. La rutina que trae Aire de serie, leída de la aplicación.
const byTechnique={1:'largas',2:'bending',3:'flujo',4:'flexibilidad',5:'dedos',6:'picado simple',8:'registro',9:'pedales'},base=new Set(['largas','bending','flujo','pedales','flexibilidad','dedos','picado simple'])
// La técnica 7 reúne funciones distintas. Aquí se separan por el nombre; en Aire lo diría la faceta del material.
export const fnOf=b=>b.c!==7?byTechnique[b.c]:/picado/i.test(b.name)?'doble y triple':/arpegio/i.test(b.name)?'arpegios':/intervalo/i.test(b.name)?'intervalos':'escalas'
const id=b=>b.method+'|'+b.name
export const appRoutine=()=>sessionsOf(fresh().cycles[0].plans)
// `floor`: lo que dura entero una vez. Las notas largas se pueden acortar quitando notas, nunca segundos ni descanso. `b`: el ejercicio tal como está en la rutina.
// Un plan real de Aire leído como sesión de huecos. `used`: los minutos ya previstos con ese ejercicio.
export function sessionsOf(plans){
 const used={}
 for(const p of plans)for(const b of p.items)(used[id(b)]??=new Set()).add(+b.min)
 return plans.map((p,n)=>({title:(n+1)+' · '+p.title,total:total(p),pause:Math.max(...p.groups.map(g=>+g.pause)),
  cap:Math.max(...p.groups.map((_,g)=>p.items.filter(b=>b.group===g).reduce((n,b)=>n+ +b.min,0))),
  slots:p.items.map((b,pos)=>({key:pos+'·'+b.name,ex:exerciseId(b),fn:fnOf(b),role:base.has(fnOf(b))?'base':'complemento',min:+b.min,used:[...used[id(b)]],floor:isLong(b)?1:Math.min(+b.min,minimumMinutes(b)),pos,group:b.group,b}))}))
}

// 2. El contenido que Juan confirmó en #178 (8254678028 y anteriores), con minutos inventados para la prueba.
const daily=[['largas','Notas largas propias',15,[15,10],0],['bending','Moreno B1 cromático',5,[5],0],['bending','Moreno B2 diatónico',5,[5],0],['flujo','Friedrich corto',10,[10],1],
 ['flexibilidad','Molina · flexibilidad',15,[15,10],1],['dedos','Clarke II ligado',10,[10,5],2],['picado simple','Picado simple',5,[5],2]]
const last=[['escalas','Arban · escalas'],['doble y triple','Arban · doble picado'],['arpegios','Arban · arpegios'],['intervalos','Arban · intervalos'],['doble y triple','Arban · triple picado'],['escalas','Arban · escalas menores']]
export const sessions=last.map(([fn,name],n)=>{
 const slots=[...daily.map(([fn,name,min,used,group])=>({fn,role:'base',name,min,used,group})),{fn,role:'complemento',name,min:15,used:[15,10],group:3}].map((s,pos)=>({...s,pos,ex:s.name,key:pos+'·'+s.name}))
 const s={title:String(n+1),cap:25,pause:5,slots};s.total=pack(slots,s).total;return s
})

// 3. Las cuatro semanas de #178 (8265945165): tiempo de cada día y lo que el sujeto ficticio acepta en cada revisión.
const days=(minutes,inside={})=>minutes.map((available,i)=>({date:weekdays[i],day:weekdays[i],available,inside:inside[weekdays[i]]??0}))
export const time={1:days([120,120,90,120,90,150,0]),2:days([180,120,120,180,90,150,0]),3:days([60,0,90,45,120,60,0],{V:60}),4:days([120,120,90,120,90,150,0])}
const gekker='Gekker · Clarke II picado a 82'
export const decisions={1:[],
 2:[{id:gekker,fn:'picado simple',mode:'añadir',min:10,action:'complemento'},
  {id:'Clarke II en otra tonalidad',fn:'dedos',target:'Clarke II ligado',mode:'en-lugar',action:'explorar-un-eje',axis:'tonalidad'},
  {id:'Registro · subir y volver',fn:'registro',mode:'añadir',min:5,action:'complemento',axis:'registro'}],
 3:[],
 4:[{id:gekker+', con claridad',fn:'picado simple',target:'Picado simple',mode:'en-lugar',action:'simplificar-un-eje',by:'profesor'},
  {id:'Clarke II, fragmento conocido: comprobar',fn:'dedos',target:'Clarke II ligado',mode:'en-lugar',action:'comprobar'}]}
