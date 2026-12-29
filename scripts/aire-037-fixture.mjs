// AIRE-037 · Casos ficticios de evaluación individual (docs/PROGRESION_TECNICA.md). `content`: qué parte de lo previsto consta en cada registro. Sirven para dos cosas:
// `legacy` es lo que Aire calcula hoy y no debe cambiar sin autorización;
// `expected` es lo que debe decir `app/progress.mjs` (`check-aire-038`). Recuentos: [limpios, intentos, días].
// `compare`: nivel entre el primer y el último intento, y qué cambia. `supports`: qué permite concluir.
import {reviewFixture} from './b743-fixture.mjs'
import {addScheduledPlan} from '../app/agenda.mjs'
import {begin} from '../app/engine.mjs'

export const now='2026-12-27'
const flex={c:4,sub:'Corcheas',reg:'Do4–Sol5',articulation:'Ligado'},tongue={c:6,sub:'Semicorcheas',reg:'Do5',articulation:'Simple',dynamic:'mf'}
const set=(purpose,bpm,ok,attempt,more={})=>({...(purpose?{purpose}:{}),bpm:String(bpm),...(ok==null?{}:{ok:String(ok)}),...(attempt==null?{}:{attempt:String(attempt)}),...more})
const sets=(...xs)=>({done:true,sets:xs}),yes={outcome:'yes'},no={outcome:'no'}
const base=sets(set('consolidate',96,3,3,yes))
export const cases=[
 {id:'exploracion-lograda',title:'Consolidar 96 y explorar 116 con un acierto',b:flex,days:[['2026-12-01',sets(set('consolidate',96,3,3,yes),set('explore',116,1,2,yes))]],
  legacy:{good:[116],reliability:['4/5']},expected:{96:{consolidate:[3,3,1],retention:'no-reevaluado'},116:{explore:[1,2,1],retention:'no-reevaluado'}}},
 {id:'comprobado-tras-explorar',title:'Comprobar 96 después de haber explorado 116',b:flex,days:[['2026-12-01',{...sets(set('consolidate',96,3,3,yes),set('explore',116,1,2,yes)),recheck:'2026-12-04'}],['2026-12-04',sets(set('check',96,3,3,yes))]],
  legacy:{good:[116,96],reliability:['4/5','3/3'],checks:['lost']},expected:{96:{consolidate:[3,3,1],check:[3,3,1],retention:'comprobado'},116:{explore:[1,2,1],retention:'no-reevaluado'}}},
 {id:'exploracion-fallida',title:'Un reto más rápido que no sale',b:flex,days:[['2026-12-01',{...base,recheck:'2026-12-04'}],['2026-12-04',sets(set('explore',112,0,2,no),{purpose:'explore',bpm:'116'})]],
  legacy:{good:[96,null],reliability:['3/3',null],checks:['lost']},expected:{96:{consolidate:[3,3,1],retention:'no-reevaluado'},112:{explore:[0,2,1],retention:'sin-referencia'},116:{uncounted:1,retention:'sin-referencia'}}},
 {id:'retorno-explorando',title:'Volver a 96 solo para explorar',b:flex,days:[['2026-12-01',{...base,recheck:'2026-12-04'}],['2026-12-04',sets(set('explore',96,2,2,yes))]],
  legacy:{good:[96,96],reliability:['3/3','2/2'],checks:['held']},expected:{96:{consolidate:[3,3,1],explore:[2,2,1],retention:'solo-explorado'}}},
 {id:'respuesta-al-volver',title:'Explorar 96 y responder que sigue costando',b:flex,days:[['2026-12-01',{...base,recheck:'2026-12-04'}],['2026-12-04',{...sets(set('explore',96,2,2,yes)),returned:'hard'}]],
  legacy:{good:[96,96],reliability:['3/3','2/2'],checks:['lost']},expected:{96:{consolidate:[3,3,1],explore:[2,2,1],answers:['hard'],retention:'comprobado'}}},
 {id:'sin-reevaluar',title:'No se ha vuelto a probar',b:flex,days:[['2026-12-01',{...base,recheck:'2026-12-04'}]],
  legacy:{good:[96],reliability:['3/3'],checks:['due']},expected:{96:{consolidate:[3,3,1],retention:'no-reevaluado'}}},
 {id:'regularidad',title:'1/2 un día y 9/10 otro',b:flex,days:[['2026-12-01',sets(set('consolidate',96,1,2))],['2026-12-03',sets(set('consolidate',96,9,10))]],
  legacy:{good:[null,null],reliability:['1/2','9/10']},expected:{96:{consolidate:[10,12,2],retention:'no-reevaluado'}}},
 {id:'recuento-contradictorio',title:'El total no coincide con las series',b:flex,days:[['2026-12-01',{...sets(set('consolidate',96,5,6),set('consolidate',96,5,6)),attempt:'12',ok:'8'}]],
  legacy:{good:[null],reliability:['8/12']},expected:{96:{uncounted:2,retention:'sin-referencia'}},conflicts:1},
 {id:'respuesta-inmediata',title:'Corregir y comprobar el mismo día',b:tongue,days:[['2026-12-01',sets(set('consolidate',100,4,5))],['2026-12-03',sets(set('correct',100,2,4),set('check',100,3,5))]],
  legacy:{good:[null,null],reliability:['4/5','5/9']},expected:{100:{consolidate:[4,5,1],correct:[2,4,1],immediate:[3,5,1],retention:'no-reevaluado'}}},
 {id:'comprobar-antes-de-corregir',title:'Comprobar al empezar y corregir después',b:tongue,days:[['2026-12-01',sets(set('consolidate',100,4,5))],['2026-12-03',sets(set('check',100,3,5),set('correct',100,4,4))]],
  legacy:{good:[null,null],reliability:['4/5','7/9']},expected:{100:{consolidate:[4,5,1],check:[3,5,1],correct:[4,4,1],retention:'comprobado'}}},
 {id:'otra-articulacion',title:'96 ligado y otro día 96 articulado',b:flex,days:[['2026-12-01',{...base,recheck:'2026-12-04'}],['2026-12-04',{...sets(set('check',96,2,2,yes)),articulationReal:'Simple'}]],
  legacy:{good:[96,96],reliability:['3/3','2/2'],checks:['held']},expected:{'96 · Ligado':{consolidate:[3,3,1],retention:'no-reevaluado'},'96 · Simple':{check:[2,2,1],retention:'no-reevaluado'}},compare:['orientativa','articulation']},
 {id:'otras-repeticiones',title:'La misma tarea, con otras repeticiones previstas',b:{...flex,attempt:'3'},days:[['2026-12-01',{...base,recheck:'2026-12-04'}],['2026-12-04',sets(set('check',96,4,4,yes)),{attempt:'4'}]],
  legacy:{good:[96,96],reliability:['3/3','4/4'],checks:['due']},expected:{96:{consolidate:[3,3,1],check:[4,4,1],retention:'comprobado'}},compare:['parcial','repetitions'],supports:['precision']},
 {id:'dato-en-un-solo-lado',title:'La dinámica solo consta un día',b:{...tongue,dynamic:''},days:[['2026-12-01',sets(set('consolidate',100,3,3))],['2026-12-04',{...sets(set('check',100,3,3)),dynamicReal:'pp'}]],
  legacy:{good:[null,null],reliability:['3/3','3/3']},expected:{'100 · Simple':{consolidate:[3,3,1],retention:'no-reevaluado'},'100 · Simple · pp':{check:[3,3,1],retention:'no-reevaluado'}},compare:['parcial','dynamic']},
 {id:'mas-rapido-menos-registro',title:'Sube el tempo y se reduce la amplitud',b:flex,days:[['2026-12-01',base],['2026-12-04',{...sets(set('consolidate',104,3,3,yes)),reg:'Do4–Mi5'}]],
  legacy:{good:[96,104],reliability:['3/3','3/3']},expected:{'96 · Do4–Sol5':{consolidate:[3,3,1],retention:'no-reevaluado'},'104 · Do4–Mi5':{consolidate:[3,3,1],retention:'no-reevaluado'}},compare:['orientativa','tempo','register']},
 {id:'menos-esfuerzo',title:'Mismo resultado con menos esfuerzo',b:flex,days:[['2026-12-01',sets(set('consolidate',96,3,3,{effort:'7'}))],['2026-12-04',sets(set('consolidate',96,3,3,{effort:'5'}))]],
  legacy:{good:[null,null],reliability:['3/3','3/3']},expected:{96:{consolidate:[6,6,2],retention:'no-reevaluado'}},compare:['directa'],supports:['precision']},
 {id:'fatiga',title:'Comprobación floja con mucha fatiga',b:flex,days:[['2026-12-01',{...base,recheck:'2026-12-04'}],['2026-12-04',sets(set('check',96,1,3,no)),{},{after:9}]],
  legacy:{good:[96,null],reliability:['3/3','1/3'],checks:['lost']},expected:{96:{consolidate:[3,3,1],check:[1,3,1],retention:'comprobado'}},compare:['directa']},
 {id:'solo-valoracion',title:'96 con valoración 4, sin sonido ni control',b:flex,days:[['2026-12-01',{done:true,bpm:'96',rating:4}]],
  legacy:{good:[96],reliability:[null]},expected:{96:{uncounted:1,retention:'sin-referencia'}}},
 {id:'registro-antiguo',title:'Registro anterior, sin intención',b:flex,days:[['2026-11-01',{done:true,bpm:'96',attempt:'3',ok:'3',rating:4}]],
  legacy:{good:[96],reliability:['3/3']},expected:{96:{unspecified:[3,3,1],retention:'no-reevaluado'}}},
 {id:'cero-y-ausente',title:'Cero aciertos escritos y ningún recuento',b:tongue,days:[['2026-12-01',sets(set('consolidate',100,0,3))],['2026-12-03',sets(set('consolidate',100))]],
  legacy:{good:[null,null],reliability:['0/3',null]},expected:{100:{consolidate:[0,3,1],uncounted:1,retention:'sin-referencia'}}},
 {id:'cierre-manual',title:'Terminado a mano, sin ninguna medición',b:{...flex,bpm:''},days:[['2026-12-01',{done:true}]],
  legacy:{good:[null],reliability:[null]},expected:{'sin tempo':{uncounted:1,retention:'sin-referencia'}}},
 {id:'sin-instrumento',title:'Digitación silenciosa',b:{...tongue,practice:'finger'},days:[['2026-12-01',sets(set('correct',100,3,3))]],
  legacy:{good:[null],reliability:['3/3']},expected:{100:{correct:[3,3,1],retention:'no-reevaluado'}},off:true},
 // Las reglas actuales también leen la exploración: se fija aquí para que no cambie sin decidirlo.
 {id:'subida-explorando',title:'Dos días solo explorando',b:{...flex,attempt:'3'},days:[1,3].map(k=>['2026-12-0'+k,{...sets(set('explore',96,3,3,yes)),rating:4}]),
  legacy:{good:[96,96],reliability:['3/3','3/3'],tempo:4,review:'Probar 4 repeticiones en lugar de 3'},expected:{96:{explore:[6,6,2],retention:'solo-explorado'}},compare:['directa']},
 {id:'bajada-explorando',title:'Una exploración difícil',b:{...flex,attempt:'3'},days:[['2026-12-01',{...sets(set('explore',96,0,3,no)),rating:2}]],
  legacy:{good:[null],reliability:['0/3'],tempo:-4,review:'Reducir de 3 a 2 repeticiones'},expected:{96:{explore:[0,3,1],retention:'sin-referencia'}}}
]
// Caso L96 de la investigación 29: doce semanas con el mismo ejercicio.
const weeks=[['01-05','consolidate',3,3],['01-12','consolidate',4,5],['01-19','check',4,4],['02-09','check',1,3],['02-23','check',2,3],['03-02','check',3,3],['03-16','check',4,5],['03-23','check',3,3],['03-24','consolidate',1,2]]
const twelve=(id,title,before,expected,legacy)=>({id,title,b:flex,days:weeks.map(([day,p,ok,n])=>['2026-'+day,sets(...(day==='03-16'?before:[]),set(p,96,ok,n))]),legacy,expected:{96:{consolidate:[8,10,3],...expected,retention:'comprobado'}}})
const plain=['3/3','4/5','4/4','1/3','2/3','3/3','4/5','3/3','1/2']
cases.push(twelve('doce-semanas','Doce semanas, cada comprobación al empezar',[],{check:[17,21,6]},{good:Array(9).fill(null),reliability:plain}),
 twelve('doce-semanas-inmediata','Doce semanas, una comprobación tras corregir',[set('correct',96,2,4)],{check:[13,16,5],correct:[2,4,1],immediate:[4,5,1]},{good:Array(9).fill(null),reliability:plain.with(6,'6/9')}))

// Revisión de Codex del PR #103: qué parte se tocó, qué permite concluir la comparación, orden dentro del día y respuesta general.
const other=(c,name)=>[{c,name,exerciseId:'otro-'+name,bpm:'80'},sets(set('learn',80,3,4))],colin=other(4,'Colin ficticio'),longs=other(1,'Sonido ficticio')
const again=sets(set('check',96,4,5)),two=p=>sets(set(p,96,3,3,yes),set(p,104,3,3,yes))
cases.push(
 {id:'otro-fragmento',title:'Las mismas condiciones en otro enlace',b:flex,days:[['2026-12-01',base,{fragment:'Primer enlace'}],['2026-12-04',base,{fragment:'Segundo enlace'}]],
  legacy:{good:[96,96],reliability:['3/3','3/3']},expected:{'96 · Primer enlace':{consolidate:[3,3,1],retention:'no-reevaluado'},'96 · Segundo enlace':{consolidate:[3,3,1],retention:'no-reevaluado'}},compare:['orientativa','material']},
 {id:'bloque-dividido',title:'Un bloque dividido por tiempo no es otra tarea',b:flex,days:[['2026-12-01',base,{fragment:1}],['2026-12-04',base,{fragment:2}]],
  legacy:{good:[96,96],reliability:['3/3','3/3']},expected:{96:{consolidate:[6,6,2],retention:'no-reevaluado'}},compare:['directa'],supports:['precision']},
 {id:'menos-esfuerzo-mas-pausa',title:'Menos esfuerzo, pero con más descanso',b:flex,days:[['2026-12-01',sets(set('consolidate',96,3,3,{effort:'7'})),{rest:'10'}],['2026-12-04',sets(set('consolidate',96,3,3,{effort:'5'})),{rest:'30'}]],
  legacy:{good:[null,null],reliability:['3/3','3/3']},expected:{96:{consolidate:[6,6,2],retention:'no-reevaluado'}},compare:['parcial','rest'],supports:['precision']},
 {id:'intervencion-misma-sesion',title:'Comprobar en una sesión con otra flexibilidad',b:flex,days:[['2026-12-01',base],['2026-12-04',again,{},{},[colin]]],
  legacy:{good:[96,null],reliability:['3/3','4/5']},expected:{96:{consolidate:[3,3,1],unordered:[4,5,1],retention:'observado'}}},
 {id:'intervencion-otro-dia',title:'La otra flexibilidad fue el día anterior',b:flex,days:[['2026-12-01',base],['2026-12-03',sets(set('explore',80,1,1)),{},{},[colin]],['2026-12-04',again]],
  legacy:{good:[96,null,null],reliability:['3/3','1/1','4/5']},expected:{96:{consolidate:[3,3,1],check:[4,5,1],retention:'comprobado'},80:{explore:[1,1,1],retention:'no-reevaluado'}}},
 {id:'otra-tecnica-misma-sesion',title:'Comprobar en una sesión con notas largas',b:flex,days:[['2026-12-01',base],['2026-12-04',again,{},{},[longs]]],
  legacy:{good:[96,null],reliability:['3/3','4/5']},expected:{96:{consolidate:[3,3,1],check:[4,5,1],retention:'comprobado'}}},
 {id:'volver-con-dos-tempos',title:'Una respuesta general tras explorar dos tempos',b:flex,days:[['2026-12-01',two('consolidate')],['2026-12-04',{...two('explore'),returned:'held'}]],
  legacy:{good:[104,104],reliability:['6/6','6/6']},expected:{96:{consolidate:[3,3,1],explore:[3,3,1],retention:'solo-explorado'},104:{consolidate:[3,3,1],explore:[3,3,1],retention:'solo-explorado'}},unattributed:1})

// §12 · Casos que necesitaban los hechos de #99. Una faceta, un tiempo o una capacidad secundaria no son un logro.
const lift=[{c:5,name:'Digitación con cambios',exerciseId:'otro-secundaria',bpm:'80',also:'flexibilidad'},sets(set('consolidate',80,4,4,yes))]
const rounds={play:'10',rest:'10',attempt:'4'},round=(n,on)=>({id:'v'+n,complete:true,round:n,plannedOn:10,plannedOff:10,on,off:10,mark:'valid'})
cases.push(
 {id:'registro-alcanzado',title:'Una nota alcanzada no afirma nada más',b:{c:8,sub:'',reg:'Do5–Mi6',articulation:'Ligado',dynamic:'mf',bpm:''},days:[['2026-12-01',{...sets(set('explore','',0,2,no)),regReached:'Mi6'}]],
  legacy:{good:[null],reliability:['0/2']},expected:{'Mi6':{explore:[0,2,1],retention:'sin-referencia'}}},
 {id:'solo-descanso',title:'Trescientos segundos, todos de descanso',b:{...flex,bpm:''},days:[['2026-12-01',{done:true,elapsed:300,timedPlay:0,timedRest:300,timedOther:0},{},{coverage:1}]],
  legacy:{good:[null],reliability:[null]},expected:{'sin tempo':{uncounted:1,retention:'sin-referencia'}},content:['solo-tiempo']},
 {id:'capacidad-secundaria',title:'Otro ejercicio declara que también trabaja flexibilidad',b:flex,days:[['2026-12-01',base],['2026-12-04',again,{},{},[lift]]],
  legacy:{good:[96,null],reliability:['3/3','4/5']},expected:{96:{consolidate:[3,3,1],unordered:[4,5,1],retention:'observado'}}},
 {id:'contenido-parcial',title:'Dos de cuatro vueltas, y las dos limpias',b:{...flex,...rounds},days:[['2026-12-01',{...sets(set('consolidate',96,2,2,yes)),roundAttempts:[round(1,10),round(2,10)]},{},{coverage:1}]],
  legacy:{good:[96],reliability:['2/2']},expected:{96:{consolidate:[2,2,1],retention:'no-reevaluado'}},content:['parcial']},
 {id:'serie-vacia',title:'Una serie añadida y sin rellenar',b:flex,days:[['2026-12-01',sets(set('consolidate',96,3,3,yes),{})]],
  legacy:{good:[96],reliability:['3/3']},expected:{96:{consolidate:[3,3,1],retention:'no-reevaluado'}}},
 {id:'dos-sesiones-un-dia',title:'El mismo ejercicio en dos sesiones del mismo día',b:flex,days:[['2026-12-01',base],['2026-12-04',sets(set('correct',96,1,2))],['2026-12-04',again]],
  legacy:{good:[96,null,null],reliability:['3/3','1/2','4/5']},expected:{96:{consolidate:[3,3,1],correct:[1,2,1],unordered:[4,5,1],retention:'observado'}}})

// Mismo descanso previsto: solo el medido dice si la exposición fue la misma, y sin él no se sabe.
const paused=(effort,rest)=>({...sets(set('consolidate',96,3,3,{effort})),...(rest==null?{}:{elapsed:60+rest,timedPlay:60,timedRest:rest,timedOther:0})}),rested=(id,title,rest,exposure)=>({id,title,b:{...flex,rest:'10'},days:[['2026-12-01',paused('7',30)],['2026-12-04',paused('5',rest)]],
 legacy:{good:[null,null],reliability:['3/3','3/3']},expected:{96:{consolidate:[6,6,2],retention:'no-reevaluado'}},compare:['directa'],supports:exposure?['precision','effort']:['precision'],exposure})
cases.push(rested('misma-pausa-medida','Misma pausa prevista y medida',30,true),rested('otra-pausa-medida','Misma pausa prevista, otra medida',90,false),rested('pausa-sin-medir','Misma pausa prevista, sin medir un día',null,null))

// Notas largas: la primera entrega no crea recuentos por nota, así que ninguna crea referencia.
const route=['Do4','Mi4','Sol4'].map((note,i)=>({id:'n'+i,note,on:8,off:8,dynamic:'mf'})),long={c:1,kind:'long',bpm:'',noteRoute:route}
const held=(rating,marks=[])=>({done:true,rating,noteRoute:route.map((x,i)=>({...x,actualOn:8,actualOff:8,mark:marks[i]||'Bien'}))})
export const longCases=[
 {id:'largas-dos-dias',title:'Notas largas completas dos días',b:long,days:[['2026-12-01',held(5)],['2026-12-03',held(4)]],legacy:{good:[null,null],reliability:[null,null],review:'Probar 1 s más por nota'},expected:{'tres notas':{uncounted:2,retention:'sin-referencia'}},content:['no-evaluado','no-evaluado']},
 {id:'largas-revisar',title:'Notas largas con una nota por revisar',b:long,days:[['2026-12-01',held(3,['Bien','Revisar'])]],legacy:{good:[null],reliability:[null],review:'Añadir 2 s de descanso por nota'},expected:{'tres notas':{uncounted:1,retention:'sin-referencia'}},content:['no-evaluado']}
]

export const planned=c=>({method:'Método ficticio',name:c.title,min:6,bpm:'96',play:'',rest:'',attempt:'',ref:'',variant:'',group:0,exerciseId:'caso-'+c.id,...c.b})
export function progressDiary(list=[...cases,...longCases]){
 const d=reviewFixture(now);d.sessions=[];d.agenda=[]
 for(const c of list)for(const [date,r,b={},s={},others=[]] of c.days){
  const {c:cycle,p}=addScheduledPlan(d,{title:c.title,items:[{...planned(c),...b},...others.map(([x])=>({...planned(c),...x}))],groups:[{title:'',pause:0}]},undefined,'Ficticia',date),x=begin(cycle,p,undefined,d.agenda.at(-1))
  Object.assign(x,{date,done:true,...s});[r,...others.map(([,y])=>y)].forEach((y,j)=>{x.results[j]={...x.results[j],sets:[],...structuredClone(y)}});d.sessions.push(x)
 }
 return d
}
