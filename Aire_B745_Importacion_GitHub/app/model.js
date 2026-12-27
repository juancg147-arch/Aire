export const categories=['Calentamiento','Sonido','Bending','Flujo','Flexibilidad','Digitación','Picado','Arban','Agudo']
export const catalog=[
['Propio|Emisión suave en el centro','Stamp|Calentamiento','Sachs|Fundamentos diarios','Levi Farrar|Rutina diaria','Tony Molina|Calentamiento'],
['Propio|Sol de segunda línea · 6 segundos a mp','Propio|Sol · piano a mezzo y regreso','Sachs|Notas largas','Schlossberg|Sonido sostenido','Tony Molina|Sonido'],
['Libro de bending|Escala ascendente y descendente','Stamp|Afinación y retorno','Propio|Sol al aire · flexión suave'],
['Cichowicz|Flujo ligado · fragmento habitual','Cichowicz|Flujo descendente','Tony Molina|Conexión entre registros'],
['Bai Lin|Armónicos ligados · fragmento habitual','Charles Colin|Flexibilidad ligada','Nathan Ost I|21 Lip Flexibilities · selección','Nathan Ost II|21 Lip Flexibilities · selección','Schlossberg|Ligaduras','Tony Molina|Flexibilidad','Propio|Do–Sol–Do–Sol–Do al aire'],
['Clarke|Estudio II · misma línea ligada y picada','Clarke|Estudio I · cromatismos','Clarke|Estudio III','Vizzutti|Estudios técnicos','Tony Molina|Digitación'],
['Propio|Sol · 2 pulsos largos, 4 corcheas, 2 largos','Chris Gekker|Articulación simple','Arban|Picado simple','Arban|Doble picado','Arban|Triple picado','Tony Molina|Articulación'],
['Arban|Escalas mayores','Arban|Arpegios mayores','Arban|Intervalos de tercera','Arban|Escalas menores','Arban|Intervalos de cuarta'],
['Cichowicz|Dos ascensos cómodos y vuelta a Sol suave','Propio|Sol–Do–Mi–Sol y regreso ligado']
]
export const titles=['Emisión y picado','Agudo cómodo','Recuperación','Coordinación','Agudo y retorno','Balance técnico']
export const phases=['Fijar referencias · 4 pruebas comparables de Clarke ligado y picado.','Regularidad · 2 de 3 limpios en cuatro sesiones, sonido y control ≥ 4.','Si dos sesiones dan 3/3, control y sonido ≥ 4, esfuerzo ≤ 4 y recuperación habitual, prueba +4 BPM en el siguiente ciclo.','Aligera repeticiones y repite la línea de Clarke inicial. Compara los tres primeros y los tres últimos registros.']
export function item(c,i=0,min=5){
let [method,name]=catalog[c][i].split('|')
return {c,method,name,min,ref:refs[c+'-'+i]||'',variant:'',bpm:c===6&&!i?'60':'',sub:c===6&&!i?'Corcheas':'',attempt:c===6&&!i?'3':'',reg:c===6&&!i?'Sol 2ª línea':'',rest:'',play:''}}
export function initial(){return {sessions:[],ensayos:[],custom:[],plans:titles.map((title,i)=>({title,items:[
item(0),item(1,0,10),item(6),item(2),
item(3,0,[10,10,15,10,10,10][i]),...([1,4].includes(i)?[item(8)]:[]),item(4,0,[15,10,10,15,10,15][i]),
item(5,0,[10,15,15,15,15,10][i]),item(6,[1,2,2,3,1,4][i],[15,10,10,10,10,15][i]),
item(7,[0,1,2,0,1,2][i],15)]}))}}
export function today(){let d=new Date();return new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)}
export function start(plan){return {...structuredClone(plan),date:today(),results:plan.items.map(()=>({sets:[]})),timer:{pos:0,left:1500,at:0}}}
export const spans=[25,5,25,5,25,5,15]
categories.push('Pedales')
catalog.push(['Exercicis rutinaris|Pedales · trompeta en Si♭','Propio|Pedales cómodos sin forzar'])
catalog[3].push('Cichowicz / Friedrich|Long Tone Studies · versión corta','Cichowicz|VC 1 · grupo A')
catalog[4].push('Tony Molina|Flexibilidad, ejercicio 1','Bai Lin|Parte I · ejercicio 2')
catalog[7].push('Arban|Intervalos · estudio 1','Arban|Doble picado · 77','Arban|Triple picado · 1')
const refs={'3-3':'PDF 1 · CICHOWICZ FRIEDRICH','3-4':'PDF 1 · CHICOVITZ','4-0':'PDF 6 · I, nº 1','4-7':'PDF 12 · nº 1','4-8':'PDF 7 · I, nº 2','5-0':'PDF 10 · II, nº 27','7-0':'PDF 59 · nº 1','7-1':'PDF 144 · nº 50','7-8':'PDF 145 · nº 51','7-5':'PDF 125 · nº 1','7-6':'PDF 175 · nº 77','7-7':'PDF 155 · nº 1','9-0':'PDF 1–2 · selección habitual'}
export function timeline(min){
 const out=[]
 for(let m=min;m>0;m-=25){if(out.length)out.push(5);out.push(Math.min(25,m))}
 return out.length?out:[0]
}
export function moveClock(t,parts,to,now,reset=false,flex=false){
 const saved={...t.saved}
 saved[t.pos]=(flex&&t.pos%2===0?t.left:Math.max(0,t.left))-(t.at?Math.floor((now-t.at)/1000):0)
 if(!flex||t.pos%2)saved[t.pos]=Math.max(0,saved[t.pos])
 if(reset)delete saved[to]
 return {saved,at:0,pos:to,left:saved[to]??parts[to]*60}
}
catalog[1].push('Propio|Largas · Sol3 a Do5 cromático','Propio|Largas · Do4 a Do6 en do mayor')
catalog[4].push('Bai Lin|IV · nº 17','Bai Lin|V · nº 23')
catalog[5].push('Clarke|Estudio V','Clarke|Estudio VI')
catalog[7].push('Arban|Arpegios menores')
export function teacher(){
 const a=initial()
 a.teacher=true;a.planVersion=3
 a.plans=['Escalas e intervalos','Agudo y doble picado','Arpegios y triple picado','Antes del ensayo','Agudo y doble picado','Balance y triple picado'].map((title,i)=>{
 const short=i===3, high=i===1||i===4
 const ex=(c,j,min,bpm='',variant='',ref='',sub='')=>({...item(c,j,min),bpm:String(bpm),variant,ref:ref||refs[c+'-'+j]||'',sub})
 const items=[
 ex(1,high?6:5,10,60,high?'Do4 → Sol4 → Do5 → Sol5 → Do6 por grados conjuntos. Si cuesta, termina antes.':'Do4 → Sol3 y después Do♯4 → Do5. Cromático, 18 notas.','16 s p–mf–p y ≥16 s de pausa','Negra'),
 ex(2,0,5,60,i%2?'Diatónico':'Cromático','Ida y vuelta','Negra'),
 ex(3,3,10,68,high?'Extensión opcional y regreso al centro.':'Corto → largo → corto, cómodo.','Friedrich · PDF de 3 páginas','Negra'),
 ex(9,0,5,'','Do4 → Do3 → Do4'),
 ex(4,9,5,60,'Una vuelta y repeticiones selectivas','PDF 19','Negra'),
 ...(short?[]:[ex(4,10,5,60,'Una vuelta de las siete posiciones','PDF 24','Negra')]),
 ex(5,2,short?5:15,80,short?'Selección ligada':'Ligado, todas las tonalidades','PDF 12–15 · nº 46–63','Blanca · corcheas')]
 if(!short)items.push(ex(5,i%2?6:5,5,i%2?92:80,'Picado · 4 compases',i%2?'PDF 31 · nº 118':'PDF 24 · nº 87','Negra · semicorcheas'))
 items.push(ex(7,[0,1,8][i%3],short?5:15,80,i%3?'Semicorcheas':'Picado',i%3===2?'PDF 145 · nº 51':'','Negra'),
 ex(7,[5,6,7][i%3],short?5:15,i%3?144:'',['Picado y última vuelta ligada','TA-KA','TA-TA-KA'][i%3],'',['Negra','Negra · 4 notas','Negra · 3 notas'][i%3]))
 return {title,items}
 })
 return a
}
