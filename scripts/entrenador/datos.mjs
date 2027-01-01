// Datos ficticios del diseño del entrenador. Ni un minuto, tempo o resultado es de Juan.
import {migrate} from '../../app/engine.mjs'
import {copyPlan} from '../../app/agenda.mjs'
import {total} from '../../app/blocks.mjs'
import {catalogueEntries} from '../../app/catalogue.mjs'
import {exerciseId,isLong} from '../../app/identity.mjs'
import {freshId} from '../../app/notes.mjs'
import {minimumMinutes} from '../../app/week.mjs'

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

// 2. El contenido que Juan confirmó en #178 (8254678028 y anteriores): ejercicios de la biblioteca de Aire, con minutos, pulsaciones y registro inventados.
export function confirmed(){
 const all=catalogueEntries(fresh()).map(e=>e.b)
 const take=(method,name,min,more={})=>{const b=all.filter(b=>b.method===method&&b.name===name).at(-1);if(!b)throw Error('No está en la biblioteca: '+name);return {...structuredClone(b),min,slotId:freshId(),revision:1,...more}}
 const long=min=>take('Propio','Largas · Sol3 a Do5 cromático',min),b1=()=>take('Benjamín Moreno','Bending · B1 cromático',5),b2=()=>take('Benjamín Moreno','Bending · B2 diatónico',5),friedrich=()=>take('Cichowicz / Friedrich','Long Tone Studies · versión corta',10)
 const molina=min=>take('Tony Molina','Flexibilidad · ejercicios 1–2 (PDF 31)',min,{reg:'Do4–Sol5'}),simple=()=>take('J.-B. Arban','Picado simple y respuesta',5)
 const clarke=min=>take('Clarke','Estudio II · misma línea ligada y picada',min,{bpm:'96',sub:'Semicorcheas',articulation:'Ligado',aim:'Continuidad y limpieza'})
 const plan=(title,...groups)=>copyPlan({title,groups:groups.map(()=>({title:'',pause:5})),items:groups.flatMap((xs,group)=>xs.map(b=>({...b,group})))})
 const last=['Escalas mayores','Doble picado · 77','Arpegios mayores','Intervalos · estudio 1','Triple picado · 1','Escalas menores']
 return [...last.map((name,n)=>plan((n+1)+' · '+name,[long(15),b1(),b2()],[friedrich(),molina(15)],[clarke(10),simple()],[take('Arban',name,15)])),
  plan('Antes del ensayo',[long(10),b1(),friedrich()],[molina(10),clarke(5),simple()])].map((t,n)=>({...t,turn:n+1}))
}

// 3. Las cuatro semanas de #178 (8265945165): cuánto tiempo hay cada día y, en `ensayo`, lo que ya va dentro.
const days=(minutes,inside={})=>minutes.map((available,i)=>({day:weekdays[i],available,inside:inside[weekdays[i]]??0}))
export const time={1:days([120,120,90,120,90,150,0]),2:days([180,120,120,180,90,150,0]),3:days([60,0,90,45,120,60,0],{V:60}),4:days([120,120,90,120,90,150,0])}
