// Casos ficticios del entrenador (#178): qué propone hoy la revisión semanal y qué diría el diseño. Ningún dato real.
// node scripts/entrenador/casos.mjs          comprueba todos
// node scripts/entrenador/casos.mjs --tabla  además los escribe como tabla
import assert from 'node:assert/strict'
import {progressDiary,planned} from '../aire-037-fixture.mjs'
import {reviewWeek} from '../../app/week-review.mjs'
import {weekOptions} from '../../app/week.mjs'
import {validWeek} from '../../app/week-config.mjs'
import {exerciseId} from '../../app/identity.mjs'
import {estado,contexto,dominio} from './estado.mjs'
import {progresion} from './progresion.mjs'

const now='2026-12-22',week={from:'2026-12-14',to:'2026-12-20'},table=process.argv.includes('--tabla')
// Diez minutos de reloj: ocho tocando y dos de descanso.
export const timed=x=>({done:true,elapsed:600,timedPlay:480,timedRest:120,timedOther:0,...x})
export const take=(purpose,outcome,ok,more={},set={})=>timed({...more,sets:[{...(purpose?{purpose}:{}),...(ok==null?{}:{ok:String(ok),attempt:'3'}),...(outcome?{outcome}:{}),...set}]})
const at=(bpm,purpose,outcome,ok,more={})=>take(purpose,outcome,ok,{bpm:String(bpm),...more},{bpm:String(bpm)})
const good=(more={})=>at(96,'consolidate','yes',3,{rating:5,...more}),bad=(more={})=>at(96,'consolidate','no',0,{rating:2,...more}),half=(more={})=>at(96,'consolidate','partly',2,{rating:3,...more})
export const flex={c:4,sub:'Corcheas',reg:'Do4–Sol5',articulation:'Ligado',attempt:'3'}
const clarke={c:5,bpm:'88',sub:'Semicorcheas',reg:'Fa♯4–Do5',articulation:'Ligado',ref:'Estudio 2',variant:'Nº 27',attempt:'3'},notes=on=>['Do4','Do♯4','Re4'].map((note,i)=>({id:'n'+i,note,on,off:on}))
const played=(on,mark='Bien')=>notes(on).map(n=>({...n,mark,actualOn:on})),long={c:1,bpm:'',attempt:'1',noteRoute:notes(16)}
const tenth=ok=>take('learn','partly',ok,{bpm:'96',rating:3},{bpm:'96',attempt:'10'})
const on=(...xs)=>xs.map(([date,...x])=>['2026-'+date,...x]),twice=f=>on(['12-15',f()],['12-17',f()]),aim={aim:'Igualdad'}
const miss=()=>at(104,'consolidate','no',0,{rating:2}),failed=on(['12-10',good()],['12-15',miss()],['12-17',miss()]),rehearsals=(...days)=>d=>{d.ensayos=days.map(x=>({type:'Ensayo',date:'2026-'+x}))}
const weeks=['11-09','11-12','11-16','11-19','11-23','11-26','11-30','12-03','12-07','12-10','12-14','12-17']

const today=(d,b)=>{
 const empty=x=>Array(10).fill(x),w={...structuredClone(d.weeklyPlans.at(-1)),start:'2026-12-21',targets:empty(0),exercises:empty(''),settings:empty(null),tempi:empty(null),priorities:empty(false)}
 w.exercises[b.c]=exerciseId(b);w.targets[b.c]=10;assert(validWeek(w))
 const r=reviewWeek(d,w,{now,choices:weekOptions(d)}),t=r.tempi[b.c],x=r.technical[b.c]
 return [t?.to&&t.to!==t.from?t.from+'→'+t.to+' BPM':'',x?.fields?x.title:''].filter(Boolean).join(' + ')||'nada'
}
const word=p=>p.situation.code+' · '+p.situation.why+' → '+(p.recommended??'elige Juan')
// `hoy`: lo que propone la aplicación. `diseño`: situación, matiz y recomendación. `ofrece` y `pregunta`, solo si importan en ese caso.
export const cases=[
 {t:'Dos días 3/3 «Conseguido», valoración 5',days:twice(good),hoy:'96→100 BPM + Probar 4 repeticiones en lugar de 3',diseño:'estable · otro-dia → mantener',ofrece:['mantener','explorar-un-eje']},
 {t:'Lo mismo, y Juan quiere avanzar en ese ejercicio',days:twice(good),ctx:{want:'desarrollar'},diseño:'estable · otro-dia → explorar-un-eje'},
 {t:'Lo mismo sin pulsar «Confirmar tempo»',days:twice(()=>take('consolidate','yes',3,{rating:5})),hoy:'nada',diseño:'estable · otro-dia → mantener'},
 {t:'Solo valoración 4 y tempo',days:twice(()=>timed({rating:4,bpm:'96'})),hoy:'96→100 BPM',diseño:'estable · otro-dia → mantener'},
 {t:'«Conseguido» 3/3 sin valoración',days:twice(()=>at(96,'consolidate','yes',3)),hoy:'nada',diseño:'estable · otro-dia → mantener'},
 {t:'Una vez por semana, seis semanas, siempre bien',days:on(...['11-10','11-17','11-24','12-01','12-08','12-15'].map(x=>[x,good()])),hoy:'nada',diseño:'estable · otro-dia → mantener'},
 {t:'Un solo día bueno',days:on(['12-15',good()]),hoy:'nada',diseño:'una-vez · primera → mantener',ofrece:['mantener','comprobar']},
 {t:'Un día flojo después de uno bueno',days:on(['12-15',good()],['12-17',bad()]),hoy:'96→92 BPM + Reducir de 3 a 2 repeticiones',diseño:'en-curso · no → mantener',ofrece:['mantener']},
 {t:'Dos días «No conseguido»',days:twice(bad),hoy:'96→92 BPM + Reducir de 3 a 2 repeticiones',diseño:'se-repite · no-conseguido → elige Juan',ofrece:['mantener','simplificar-un-eje','buscar-alternativa'],pregunta:'donde-se-atasca'},
 {t:'Dos «No» a 104, y a 96 salía',b:{bpm:'104'},days:on(['12-10',good()],['12-15',at(104,'consolidate','no',0,{rating:2})],['12-17',at(104,'consolidate','no',0,{rating:2})]),hoy:'104→100 BPM + Reducir de 3 a 2 repeticiones',diseño:'se-repite · no-conseguido → volver-a-lo-que-salio'},
 {t:'Lo mismo, pero el segundo día ya sale alguna',b:{bpm:'104'},days:on(['12-10',good()],['12-15',at(104,'consolidate','no',0,{rating:2})],['12-17',at(104,'consolidate','no',1,{rating:2})]),hoy:'104→100 BPM + Reducir de 3 a 2 repeticiones',diseño:'en-curso · mejora → mantener',ofrece:['mantener','volver-a-lo-que-salio']},
 {t:'Dos «No» a 96, y hace un mes salía a 104',days:on(['11-17',at(104,'consolidate','yes',3)],['12-15',bad()],['12-17',bad()]),hoy:'96→92 BPM + Reducir de 3 a 2 repeticiones',diseño:'se-repite · no-conseguido → elige Juan',ofrece:['mantener','simplificar-un-eje','buscar-alternativa']},
 {t:'Algo nuevo en tres semanas: 1, 4 y 7 de 10',days:on(['12-03',tenth(1)],['12-10',tenth(4)],['12-17',tenth(7)]),hoy:'nada',diseño:'en-curso · mejora → mantener'},
 {t:'Algo nuevo en tres semanas: 4, 7 y 7 de 10',days:on(['12-03',tenth(4)],['12-10',tenth(7)],['12-17',tenth(7)]),hoy:'nada',diseño:'se-repite · sin-cambio → elige Juan',pregunta:'donde-se-atasca'},
 {t:'La misma dificultad dos días, y algo que ayudó',days:on(['12-15',half({difficulty:'El salto al Sol5',strategy:'Cantarlo antes'})],['12-17',half({difficulty:'el salto al sol5'})]),hoy:'nada',diseño:'se-repite · misma-dificultad → repetir-lo-que-ayudo'},
 {t:'Doce días en seis semanas «A medias», con la misma dificultad',days:on(...weeks.map(x=>[x,half({difficulty:'El salto al Sol5'})])),hoy:'nada',diseño:'se-repite · misma-dificultad → simplificar-un-eje'},
 {t:'Lo mismo, y a 88 tampoco salió',days:on(...weeks.map(x=>[x,x==='12-10'?at(88,'consolidate','partly',2,{rating:3}):half({difficulty:'El salto al Sol5'})])),hoy:'nada',diseño:'se-repite · misma-dificultad → buscar-alternativa'},
 {t:'Doce días «A medias» sin anotar qué falla',days:on(...weeks.map(x=>[x,half()])),hoy:'nada',diseño:'se-repite · sin-cambio → elige Juan',pregunta:'donde-se-atasca'},
 {t:'Un día malo y ocho buenos después',days:on(['11-02',good()],['11-05',bad()],...['11-09','11-12','11-16','11-19','11-23','11-26','12-14','12-17'].map(x=>[x,good()])),diseño:'estable · otro-dia → mantener'},
 {t:'Objetivo «Conseguido» y valoración 3',b:aim,days:twice(()=>at(96,'consolidate','yes',3,{rating:3,aimMet:'yes'})),hoy:'nada',diseño:'conseguido · objetivo → elige Juan',ofrece:['mantener','siguiente-contenido','explorar-un-eje','darlo-por-dominado']},
 {t:'Objetivo conseguido, y consta cuál es el siguiente',b:aim,days:twice(()=>good({aimMet:'yes'})),ctx:{next:{exerciseId:'siguiente'}},diseño:'conseguido · objetivo → siguiente-contenido'},
 {t:'Objetivo conseguido hace un mes, y sigue saliendo',b:aim,days:on(['11-17',good({aimMet:'yes'})],['12-15',good()],['12-17',good()]),diseño:'estable · otro-dia → mantener',ofrece:['mantener','siguiente-contenido','explorar-un-eje','darlo-por-dominado']},
 {t:'Sale dos días, consta el siguiente y quiere avanzar',days:twice(good),ctx:{want:'desarrollar',next:{exerciseId:'siguiente'}},diseño:'estable · otro-dia → siguiente-contenido'},
 {t:'Objetivo conseguido, en mantenimiento',b:aim,days:twice(()=>good({aimMet:'yes'})),ctx:{want:'mantener',next:{exerciseId:'siguiente'}},diseño:'conseguido · objetivo → mantener'},
 {t:'3/3 limpio, objetivo sin responder',b:aim,days:twice(good),hoy:'96→100 BPM + Probar 4 repeticiones en lugar de 3',diseño:'estable · otro-dia → mantener',pregunta:'objetivo'},
 {t:'3/3 limpio, objetivo «No conseguido» dos días',b:aim,days:twice(()=>good({aimMet:'no'})),hoy:'nada',diseño:'se-repite · objetivo → simplificar-un-eje'},
 {t:'Lo conseguido era otro objetivo',b:aim,days:on(['12-15',good({aimMet:'yes'}),{aim:'Limpieza'}],['12-17',good()]),hoy:'96→100 BPM + Probar 4 repeticiones en lugar de 3',diseño:'estable · otro-dia → mantener',pregunta:'objetivo'},
 {t:'Explorar 104 con éxito tras dos días a 96',days:on(['12-15',good()],['12-17',good()],['12-18',at(104,'explore','yes',3)]),hoy:'96→100 BPM + Probar 4 repeticiones en lugar de 3',diseño:'estable · otro-dia → mantener',ofrece:['mantener','consolidar-lo-explorado','explorar-un-eje']},
 {t:'Explorar más registro con éxito tras dos días',days:on(['12-15',good()],['12-17',good()],['12-18',at(96,'explore','yes',3),{reg:'Do4–Do6'}]),diseño:'estable · otro-dia → consolidar-lo-explorado'},
 {t:'Explorar 116 sin conseguirlo',days:on(['12-15',good()],['12-17',good()],['12-18',at(116,'explore','no',0,{rating:3})]),diseño:'estable · otro-dia → mantener',ofrece:['mantener','explorar-un-eje']},
 {t:'Explorar con esfuerzo 8',days:on(['12-15',good()],['12-17',good()],['12-18',at(96,'explore','yes',3,{effort:'8'}),{reg:'Do4–Do6'}]),diseño:'estable · otro-dia → mantener',límite:'esfuerzo-alto'},
 {t:'Trabajar con esfuerzo 8 el último día',days:on(['12-15',good()],['12-17',good({effort:'8'})]),hoy:'Reducir de 3 a 2 repeticiones',diseño:'exigente · esfuerzo → bajar-exigencia'},
 {t:'Esfuerzo 8 el primer día y 5 después',days:on(['12-15',good({effort:'8'})],['12-17',good({effort:'5'})]),hoy:'Reducir de 3 a 2 repeticiones',diseño:'estable · otro-dia → mantener',límite:'esfuerzo-alto'},
 {t:'Solo ha explorado, y salió',days:on(['12-15',at(96,'explore','yes',3)]),hoy:'nada',diseño:'explorado · si → consolidar'},
 {t:'Previsto ligado, tocado picado dos días',days:twice(()=>good({articulationReal:'Simple'})),hoy:'96→100 BPM + Probar 4 repeticiones en lugar de 3',diseño:'otra-condicion · ya-sale → poner-lo-que-tocas'},
 {t:'Juan ya ha subido el plan a 100; la semana revisada fue a 96, como tocaba',b:{bpm:'100'},days:on(['12-15',good(),{bpm:'96'}],['12-17',good(),{bpm:'96'}]),diseño:'sin-evidencia · plan-nuevo → mantener',ofrece:['mantener']},
 {t:'En la misma semana tocaba un día a 100 y otro a 96',b:{bpm:'100'},days:on(['12-15',at(100,'consolidate','yes',3)],['12-17',good(),{bpm:'96'}]),diseño:'una-vez · primera → mantener',ofrece:['mantener','comprobar']},
 {t:'El plan no dice tempo: sale a 92 y a 96',b:{bpm:''},days:on(['12-15',at(92,'consolidate','yes',3,{rating:5})],['12-17',good()]),hoy:'Probar 4 repeticiones en lugar de 3',diseño:'estable · otro-dia → mantener'},
 {t:'Solo un fragmento, dos días bien',days:twice(()=>good({fragment:'Compases 5–8'})),diseño:'otra-condicion · tramo → mantener',ofrece:['mantener']},
 {t:'Otra pausa prevista el segundo día',b:{rest:'20'},days:on(['12-15',good()],['12-17',good(),{rest:'30'}]),hoy:'nada',diseño:'estable · otro-dia → mantener'},
 {t:'«Ligado» un día y «ligado» otro',days:on(['12-15',good()],['12-17',good(),{articulation:'ligado'}]),hoy:'96→100 BPM + Probar 4 repeticiones en lugar de 3',diseño:'estable · otro-dia → mantener'},
 {t:'Consolidar y comprobar 3/3 otro día',days:on(['12-14',good()],['12-17',at(96,'check','yes',3,{rating:4})]),diseño:'estable · comprobado → mantener'},
 {t:'Comprobar y no sale',days:on(['12-14',good()],['12-17',at(96,'check','no',1,{rating:2})]),diseño:'en-curso · no → mantener'},
 {t:'Otro día, solo responde «Se conserva»',days:on(['12-10',good()],['12-17',timed({bpm:'96',returned:'held'})]),diseño:'estable · comprobado → mantener'},
 {t:'Sale 3/3, pero responde «Sigue costando»',days:on(['12-14',good()],['12-17',good({returned:'hard'})]),hoy:'96→100 BPM + Probar 4 repeticiones en lugar de 3',diseño:'en-curso · a-medias → mantener'},
 {t:'9 de 10 dos días, sin decir el resultado',days:twice(()=>at(96,'consolidate','',null,{attempt:'10',ok:'9'})),hoy:'nada',diseño:'en-curso · a-medias → mantener',pregunta:'como-ha-salido'},
 {t:'9 de 10 dos días, y dice «Conseguido»',days:twice(()=>at(96,'consolidate','yes',null,{attempt:'10',ok:'9'})),diseño:'estable · otro-dia → mantener'},
 {t:'Terminado sin anotar nada',days:on(['12-15',timed({bpm:'96'})]),hoy:'nada',diseño:'sin-evidencia · sin-resultado → mantener',pregunta:'como-ha-salido'},
 {t:'Bien hace un mes, nada esta semana',days:on(['11-15',good()],['11-17',good()]),hoy:'nada',diseño:'sin-evidencia · sin-practicar → mantener'},
 {t:'El mismo, mirando la última semana en que tocaba',days:on(['11-15',good()],['11-17',good()]),window:{from:'2026-11-15',to:'2026-11-21'},diseño:'estable · otro-dia → mantener'},
 {t:'Fatiga en el límite de Juan y registro explorado',days:on(['12-14',good()],['12-16',good(),{},{after:9}],['12-18',at(96,'explore','yes',3),{reg:'Do4–Do6'}]),tune:d=>{d.fatigueLimit=8},diseño:'estable · otro-dia → mantener',límite:'aviso-fatiga'},
 {t:'Juan dice que una indicación del profesor le afecta',days:on(['12-14',good()],['12-16',good()],['12-18',at(96,'explore','yes',3),{reg:'Do4–Do6'}]),ctx:{teacher:true},diseño:'estable · otro-dia → mantener',límite:'indicacion-del-profesor'},
 {t:'«No me sale», el primer día que falla',days:on(['12-15',good()]),live:bad(),ctx:{asked:'no-sale'},diseño:'en-curso · no → simplificar-un-eje',pregunta:'donde-se-atasca'},
 {t:'«No me sale» a 104, y a 96 salía',b:{bpm:'104'},days:on(['12-10',good()]),live:at(104,'consolidate','no',0),ctx:{asked:'no-sale'},diseño:'en-curso · no → volver-a-lo-que-salio'},
 {t:'Termina antes y responde que lo ha conseguido',b:{...aim,min:20},days:on(['12-15',good()]),live:{...good({aimMet:'yes'}),elapsed:480},diseño:'conseguido · objetivo → elige Juan',ofrece:['mantener','siguiente-contenido','explorar-un-eje','comprobar']},
 {t:'Lo dio por dominado hace un mes y sigue saliendo',days:twice(good),declared:'2026-11-20',diseño:'dominado · juan → mantener'},
 {t:'Lo dio por dominado y dos días no sale',days:twice(bad),declared:'2026-11-20',diseño:'se-repite · no-conseguido → elige Juan'},
 {t:'Bending sin BPM: el B1 sale dos días',b:{c:2,bpm:'',sub:'',articulation:'',ref:'B1',reg:'Sol4–Do4'},days:twice(()=>take('consolidate','yes',3,{rating:5})),hoy:'nada',diseño:'estable · otro-dia → mantener'},
 {t:'Clarke: el Nº 28, que tiene su hueco, no se confunde con el 27',b:clarke,days:on(['12-15',at(88,'consolidate','yes',3)],['12-16',at(88,'consolidate','yes',3),{variant:'Nº 28'}],['12-17',at(88,'consolidate','yes',3)],['12-18',at(88,'consolidate','yes',3),{variant:'Nº 28'}]),siblings:[{variant:'Nº 28'}],diseño:'estable · otro-dia → mantener',ofrece:['mantener','explorar-un-eje']},
 {t:'Picado: tocado a 108 dos días con 100 en el plan',b:{c:6,bpm:'100',sub:'Semicorcheas',reg:'Do5',articulation:'Simple',dynamic:'mf'},days:twice(()=>at(108,'consolidate','yes',3)),diseño:'otra-condicion · ya-sale → poner-lo-que-tocas'},
 {t:'Registro: Fa6 explorado con éxito',b:{c:8,bpm:'',sub:'',reg:'Do5–Mi6',dynamic:'mf'},days:on(['12-15',take('consolidate','yes',3)],['12-17',take('consolidate','yes',3)],['12-18',take('explore','yes',3),{reg:'Do5–Fa6'}]),diseño:'estable · otro-dia → consolidar-lo-explorado'},
 {t:'Pedales, que usa para relajar: una nota más explorada',b:{c:9,bpm:'',sub:'',reg:'Fa♯3–Do3',dynamic:'mf'},days:on(['12-15',take('consolidate','yes',3)],['12-17',take('consolidate','yes',3)],['12-18',take('explore','yes',3),{reg:'Fa♯3–Si2'}]),diseño:'estable · otro-dia → mantener'},
 {t:'Notas largas 16/16, dos días «Bien»',b:long,days:twice(()=>timed({rating:4,noteRoute:played(16)})),hoy:'Probar 1 s más por nota',diseño:'estable · otro-dia → mantener'},
 {t:'Notas largas: 18 s con 18 de descanso, explorado con éxito',b:long,days:on(['12-15',timed({rating:4,noteRoute:played(16)})],['12-17',timed({rating:4,noteRoute:played(16)})],['12-18',timed({rating:4,noteRoute:played(18),sets:[{purpose:'explore',outcome:'yes'}]}),{noteRoute:notes(18)}]),diseño:'estable · otro-dia → consolidar-lo-explorado'},
 {t:'Notas largas: una nota «Revisar» el último día',b:long,days:on(['12-15',timed({rating:4,noteRoute:played(16)})],['12-17',timed({rating:3,noteRoute:played(16,'Revisar')})]),hoy:'Añadir 2 s de descanso por nota',diseño:'en-curso · a-medias → mantener'},
 // Un tramo de lo de siempre, como en un día corto: no es otra cosa, ni dice que salga entera.
 {t:'Notas largas: un día enteras y otro solo las dos primeras',b:long,days:on(['12-15',timed({rating:4,noteRoute:played(16)})],['12-17',timed({rating:4,noteRoute:played(16).slice(0,2)}),{noteRoute:notes(16).slice(0,2)}]),diseño:'una-vez · primera → mantener'},
 {t:'Notas largas: dos días cortos, solo las dos últimas',b:long,days:twice(()=>timed({rating:4,noteRoute:played(16).slice(1)})).map(x=>[...x,{noteRoute:notes(16).slice(1)}]),hoy:'Probar 1 s más por nota',diseño:'otra-condicion · tramo → mantener',ofrece:['mantener']},
 // Un cambio en marcha: esta semana el hueco lleva algo distinto de lo que dice la rutina.
 {t:'En marcha, de 88 a 96: sale los dos días, y a 88 salía',rutina:{bpm:'88'},days:on(['12-08',at(88,'consolidate','yes',3),{bpm:'88'}],['12-15',good()],['12-17',good()]),diseño:'estable · otro-dia → a-la-rutina',ofrece:['mantener','a-la-rutina','volver-a-la-rutina'],desde:'2026-12-17'},
 {t:'En marcha, de 88 a 96: sale un día',rutina:{bpm:'88'},days:on(['12-08',at(88,'consolidate','yes',3),{bpm:'88'}],['12-15',good()]),diseño:'una-vez · primera → mantener',desde:'2026-12-15'},
 {t:'En marcha, de 88 a 96: no sale ninguno, y a 88 salía',rutina:{bpm:'88'},days:on(['12-08',at(88,'consolidate','yes',3),{bpm:'88'}],['12-15',bad()],['12-17',bad()]),diseño:'se-repite · no-conseguido → volver-a-la-rutina',desde:'2026-12-17'},
 {t:'En marcha, de 88 a 96: sale, pero con esfuerzo 8',rutina:{bpm:'88'},days:on(['12-08',at(88,'consolidate','yes',3),{bpm:'88'}],['12-15',good()],['12-17',good({effort:'8'})]),diseño:'exigente · esfuerzo → volver-a-la-rutina'},
 {t:'En marcha, de 104 a 96 porque a 104 no salía: sale',rutina:{bpm:'104'},days:on(['12-08',at(104,'consolidate','no',0),{bpm:'104'}],['12-15',good()],['12-17',good()]),hoy:'nada',diseño:'estable · otro-dia → a-la-rutina',ofrece:['mantener','a-la-rutina','volver-a-la-rutina']},
 {t:'Lo mismo, y a 104 había costado un esfuerzo de 8',rutina:{bpm:'104'},days:on(['12-14',at(104,'consolidate','no',0,{effort:'8'}),{bpm:'104'}],['12-15',good()],['12-17',good()]),diseño:'estable · otro-dia → a-la-rutina',límite:'esfuerzo-alto'},
 {t:'En marcha, de 88 a 96, y un día de los tres no salió',rutina:{bpm:'88'},days:on(['12-14',bad()],['12-15',good()],['12-17',good()]),diseño:'estable · otro-dia → mantener',límite:'irregular'},
 {t:'En marcha, de ligado a picado: sale los dos días',b:{articulation:'Simple'},rutina:{articulation:'Ligado'},days:twice(good),diseño:'estable · otro-dia → elige Juan',ofrece:['mantener','a-la-rutina','volver-a-la-rutina']},
 {t:'En marcha, otro ejercicio en su sitio: sale los dos días',rutina:{exerciseId:'otro',name:'Otro'},days:twice(good),diseño:'estable · otro-dia → elige Juan',ofrece:['mantener','a-la-rutina','volver-a-la-rutina']},
 {t:'En marcha, lo mismo con otro objetivo: sale los dos días',b:aim,rutina:{aim:''},days:twice(()=>good({aimMet:'yes'})),diseño:'conseguido · objetivo → elige Juan'},
 {t:'En marcha, y Juan quiere avanzar: no se abre otro cambio',rutina:{bpm:'88'},days:on(['12-08',at(88,'consolidate','yes',3),{bpm:'88'}],['12-15',good()],['12-17',good()],['12-18',at(104,'explore','yes',3),{bpm:'104'}]),ctx:{want:'desarrollar'},diseño:'estable · otro-dia → a-la-rutina',ofrece:['mantener','a-la-rutina','volver-a-la-rutina']},
 {t:'En marcha, de 88 a 96, y esta semana solo ha tocado lo de siempre',rutina:{bpm:'88'},siblings:[{bpm:'88'}],days:twice(()=>at(88,'consolidate','yes',3)).map(x=>[...x,{bpm:'88'}]),diseño:'sin-evidencia · sin-practicar → mantener',ofrece:['mantener','volver-a-la-rutina']},
 // Lo que salió en una condición más exigente y una semana corta dejó fuera se puede retomar.
 {t:'Clarke: a 96 salió dos días, la semana corta volvió a 88, y quiere avanzar',b:clarke,days:on(['12-08',good(),{bpm:'96'}],['12-10',good(),{bpm:'96'}],['12-15',at(88,'consolidate','yes',3)],['12-17',at(88,'consolidate','yes',3)]),ctx:{want:'desarrollar'},diseño:'estable · otro-dia → consolidar-lo-explorado'},
 {t:'Clarke: a 96 quedó a medias, la semana corta volvió a 88, y quiere avanzar',b:clarke,days:on(['12-08',good(),{bpm:'96'}],['12-10',half(),{bpm:'96'}],['12-15',at(88,'consolidate','yes',3)],['12-17',at(88,'consolidate','yes',3)]),ctx:{want:'desarrollar'},diseño:'estable · otro-dia → explorar-un-eje'},
 {t:'Clarke: 88 ya es lo de siempre, a 96 no salió en su día, y quiere avanzar',b:clarke,days:on(['12-08',bad(),{bpm:'96'}],['12-15',at(88,'consolidate','yes',3)],['12-17',at(88,'consolidate','yes',3)]),ctx:{want:'desarrollar'},diseño:'estable · otro-dia → explorar-un-eje',antes:[['tempo',96,'no']]},
 {t:'Clarke: a 96 salió con esfuerzo 8 hace un mes, ahora va a 88, y quiere avanzar',b:clarke,days:on(['11-24',good(),{bpm:'96'}],['11-26',good({effort:'8'}),{bpm:'96'}],['12-15',at(88,'consolidate','yes',3)],['12-17',at(88,'consolidate','yes',3)]),ctx:{want:'desarrollar'},diseño:'estable · otro-dia → explorar-un-eje',ofrece:['mantener','consolidar-lo-explorado','explorar-un-eje'],cuesta:8},
 {t:'Lo mismo, pero después volvió a salir a 96 con esfuerzo 4',b:clarke,days:on(['11-24',good({effort:'8'}),{bpm:'96'}],['11-26',good({effort:'4'}),{bpm:'96'}],['12-15',at(88,'consolidate','yes',3)],['12-17',at(88,'consolidate','yes',3)]),ctx:{want:'desarrollar'},diseño:'estable · otro-dia → consolidar-lo-explorado',cuesta:null},
 {t:'Clarke: dejó el ligado, que salía, por el picado, que ya sale, y quiere avanzar',b:{...clarke,articulation:'Simple'},days:on(['12-08',at(88,'consolidate','yes',3),{articulation:'Ligado'}],['12-10',at(88,'consolidate','yes',3),{articulation:'Ligado'}],['12-15',at(88,'consolidate','yes',3)],['12-17',at(88,'consolidate','yes',3)]),ctx:{want:'desarrollar'},diseño:'estable · otro-dia → explorar-un-eje',ofrece:['mantener','consolidar-lo-explorado','explorar-un-eje']},
 {t:'Clarke: el picado salió un día, la semana corta lo dejó fuera, y quiere avanzar',b:clarke,days:on(['12-10',at(88,'consolidate','yes',3),{articulation:'Simple'}],['12-15',at(88,'consolidate','yes',3)],['12-17',at(88,'consolidate','yes',3)]),ctx:{want:'desarrollar'},diseño:'estable · otro-dia → consolidar-lo-explorado'},
 // El esfuerzo cuenta donde pasó.
 {t:'A 96 sale tranquilo; a 104, trabajado, esfuerzo 8',days:on(['12-15',good()],['12-16',good()],['12-17',at(104,'consolidate','yes',3,{effort:'8'}),{bpm:'104'}]),ctx:{want:'desarrollar'},hoy:'nada',diseño:'estable · otro-dia → mantener',límite:'esfuerzo-alto',desde:'2026-12-16'},
 // Dos días malos que no fueron normales: se pregunta antes de recomendar un cambio.
 {t:'Dos «No» a 104, los dos con ensayo, y a 96 salía',b:{bpm:'104'},days:failed,tune:rehearsals('12-15','12-17'),hoy:'104→100 BPM + Reducir de 3 a 2 repeticiones',diseño:'se-repite · no-conseguido → elige Juan',ofrece:['mantener','volver-a-lo-que-salio','buscar-alternativa'],límite:'dias-distintos',pregunta:'fue-por-eso',desde:'2026-12-17'},
 {t:'Lo mismo, y Juan dice que fue por los ensayos',b:{bpm:'104'},days:failed,tune:rehearsals('12-15','12-17'),ctx:{context:'si'},diseño:'se-repite · no-conseguido → mantener'},
 {t:'Lo mismo, y Juan dice que no fue por eso',b:{bpm:'104'},days:failed,tune:rehearsals('12-15','12-17'),ctx:{context:'no'},diseño:'se-repite · no-conseguido → volver-a-lo-que-salio'},
 {t:'Solo uno de los dos días hubo ensayo',b:{bpm:'104'},days:failed,tune:rehearsals('12-15'),diseño:'se-repite · no-conseguido → elige Juan',pregunta:'fue-por-eso'},
 {t:'Dos días de ensayo sin salir, y después dos días normales que tampoco',b:{bpm:'104'},days:on(['12-02',good(),{bpm:'96'}],['12-08',miss()],['12-10',miss()],['12-15',miss()],['12-17',miss()]),tune:rehearsals('12-08','12-10'),diseño:'se-repite · no-conseguido → volver-a-lo-que-salio',desde:'2026-12-17'},
 {t:'Ensayo los dos días, pero otro día de ensayo sí salió a 104',b:{bpm:'104'},days:on(['12-01',at(104,'consolidate','yes',3)],['12-02',good(),{bpm:'96'}],['12-15',miss()],['12-17',miss()]),tune:rehearsals('12-01','12-15','12-17'),diseño:'se-repite · no-conseguido → volver-a-lo-que-salio'},
 {t:'Dos «No» a 104 y empezó los dos días en su aviso de fatiga',b:{bpm:'104'},days:on(['12-02',good(),{bpm:'96'}],['12-15',miss(),{},{before:8}],['12-17',miss(),{},{before:9}]),tune:d=>{d.fatigueLimit=8},diseño:'se-repite · no-conseguido → elige Juan',límite:'dias-distintos',pregunta:'fue-por-eso'},
 {t:'Una sesión a medias y otra normal, sin salir a 104',b:{bpm:'104'},days:on(['12-02',good(),{bpm:'96'}],['12-15',miss(),{},{partial:true}],['12-17',miss()]),diseño:'se-repite · no-conseguido → elige Juan',pregunta:'fue-por-eso'},
 {t:'En marcha, dos días a 104 con ensayo sin salir, y lo de siempre salía',b:{bpm:'104'},rutina:{bpm:'96'},days:failed,tune:rehearsals('12-15','12-17'),diseño:'se-repite · no-conseguido → elige Juan',ofrece:['mantener','volver-a-la-rutina','volver-a-lo-que-salio','buscar-alternativa'],pregunta:'fue-por-eso'},
 {t:'Con ensayo los dos días, la misma dificultad y algo que ayudó',days:on(['12-10',half({difficulty:'Salto',strategy:'Cantar antes'})],['12-15',half({difficulty:'Salto'})],['12-17',half({difficulty:'salto'})]),tune:rehearsals('12-10','12-15','12-17'),diseño:'se-repite · misma-dificultad → repetir-lo-que-ayudo'},
 // Lo que encontró el azar: la revisión se abre después de haber vuelto a tocar, y explorar tampoco cuenta para el objetivo.
 {t:'Salió martes y jueves, y hoy, antes de abrir la revisión, no',days:on(['12-15',good()],['12-17',good()],['12-22',bad()]),diseño:'en-curso · no → mantener',desde:'2026-12-22'},
 {t:'La semana pasada no lo tocó; hoy sí, y sale',days:on(['12-02',good()],['12-22',good()]),diseño:'estable · otro-dia → mantener',desde:'2026-12-22'},
 {t:'Sale dos días; explorando 104 responde «No» al objetivo',b:aim,days:on(['12-15',good()],['12-16',good()],['12-17',at(104,'explore','no',0,{aimMet:'no'})],['12-18',at(104,'explore','no',0,{aimMet:'no'})]),diseño:'estable · otro-dia → mantener',pregunta:'objetivo'},
 {t:'Exploró con resultado en noviembre; esta semana, sin anotarlo',days:on(['11-17',at(96,'explore','yes',3)],['12-16',at(96,'explore',null,null)]),diseño:'explorado · sin-resultado → mantener',desde:'2026-12-16'},
 {t:'Pide ayuda en un día de ensayo: se le responde ya',b:{bpm:'104'},days:failed,tune:rehearsals('12-15','12-17'),ctx:{asked:'no-sale'},diseño:'se-repite · no-conseguido → volver-a-lo-que-salio'}
]

export function evaluate(x){
 const item={id:'a',title:'Ficticio',b:{...flex,...x.b},days:x.days},d=progressDiary([item]),b=planned(item);d.goals=[];x.tune?.(d)
 const e=estado(d,{planned:b,siblings:(x.siblings||[]).map(y=>({...b,...y})),routine:x.rutina?planned({...item,b:{...item.b,...x.rutina}}):null},{now,window:x.window??week,live:x.live??null})
 if(x.declared)e.mastery.declared={date:x.declared}
 return {d,b,e,p:progresion(e,x.ctx)}
}
if(import.meta.url==='file://'+process.argv[1]){
 const bad=[],check=(x,name,seen,wanted)=>{if(JSON.stringify(seen)!==JSON.stringify(wanted))bad.push(x.t+'\n   '+name+': '+JSON.stringify(seen)+'\n   se esperaba: '+JSON.stringify(wanted))}
 if(table)console.log('| Caso ficticio | Hoy | Diseño | Se ofrece |\n| --- | --- | --- | --- |')
 for(const x of cases){
  const {d,b,p}=evaluate(x);check(x,'diseño',word(p),x.diseño)
  if(x.hoy!==undefined)check(x,'hoy',today(d,b),x.hoy)
  if(x.ofrece)check(x,'ofrece',p.options.map(o=>o.code),x.ofrece)
  if(x.desde)check(x,'desde',p.situation.since,x.desde)
  if(x.cuesta!==undefined)check(x,'esfuerzo',p.options.find(o=>o.code==='consolidar-lo-explorado')?.effort?.value??null,x.cuesta)
  if(x.antes)check(x,'antes',p.options.find(o=>o.before)?.before.map(y=>[y.axis,y.to,y.value]),x.antes)
  if(x.límite)assert(p.limits.includes(x.límite),x.t+' · falta el límite '+x.límite)
  if(x.pregunta)check(x,'pregunta',p.question?.code??null,x.pregunta)
  if(table)console.log('| '+[x.t,x.hoy??'—',word(p),p.options.slice(1).map(o=>o.code+(o.change?.to!=null?' ('+o.change.from+' → '+o.change.to+')':'')).join(', ')||'—'].join(' | ')+' |')
 }
 // Otro ejercicio de la misma técnica, flojo un día, retira hoy la propuesta de este.
 const item={id:'a',title:'Ficticio',b:flex,days:twice(good)},d=progressDiary([item]),b=planned(item);d.goals=[]
 const before=today(d,b),state=JSON.stringify(progresion(estado(d,{planned:b},{now,window:week})))
 d.sessions.push({...structuredClone(d.sessions[0]),id:'otro',sessionId:'otro',date:'2026-12-18',items:[{...b,exerciseId:'otro'}],results:[timed({rating:2,bpm:'60'})]})
 assert.notEqual(today(d,b),before,'hoy, otro ejercicio cambia la propuesta');assert.equal(JSON.stringify(progresion(estado(d,{planned:b},{now,window:week}))),state,'en el diseño, no')
 // Cerrar antes no es quedar a medias, y lo de la semana va aparte.
 const ended=(more,s={})=>evaluate({b:{min:20},days:on(['12-15',{...good(),elapsed:480,timedPlay:400,timedRest:80,...more},{},s])}).e.exposure.each[0].ended
 assert.equal(ended({}),'antes');assert.equal(ended({},{partial:true}),'interrumpido')
 d.fatigueLimit=8;d.sessions[0].after=9;d.ensayos=[{type:'Clase',date:'2026-12-16',correction:'No subas el pulso',task:''},{type:'Ensayo',date:'2026-12-18'},{type:'Clase',date:'2026-12-10',closed:true,task:'x'}]
 const around=contexto(d,{now,window:week});assert.equal(around.fatigue.sessions.filter(x=>x.reached).length,1);assert.equal(around.teacher.length,1);assert.equal(around.external.length,1)
 d.sessions[0].results[0].aimMet='yes';assert.deepEqual(dominio(d,{now}).map(x=>[x.exerciseId,x.source,x.last.days]),[[exerciseId(b),'objetivo-conseguido',5]])
 if(bad.length){console.error(bad.join('\n'));process.exit(1)}
 console.log(cases.length+' casos ficticios, '+cases.filter(x=>x.hoy!==undefined).length+' comparados con la revisión actual: todos como se esperaba')
}
