// #202 · El renglón de encima del reloj de Estudio: una frase corta en cada momento, también al pararse. Datos ficticios.
import assert from 'node:assert/strict'
import {clockWords} from '../app/study-words.mjs'
const base={active:true,live:true,elapsed:30,count:0,i:0,verb:'Toca',plan:'',notice:''}
const notes={...base,series:true,route:true,note:'Do5',next:'Mi5',i:1,count:3,plan:'3 notas de 10 s, con 10 s de pausa'}
const rounds={...base,series:true,i:2,count:5,plan:'5 repeticiones de 4 s'}
const hidden='Pausa al ocultar la aplicación',recovered='Reloj recuperado en pausa · se conserva el último guardado.'
const cases=[
 // A su ritmo.
 [base,'A tu ritmo','A tu ritmo. Si sale bien, termina.'],
 [{...base,live:false,elapsed:0},'En pausa','Cuando quieras, pulsa Seguir.'],
 [{...base,live:false},'En pausa','En pausa. Sigue cuando quieras.'],
 [{...base,over:12},'Tiempo extra','Tiempo cumplido: ya es extra.'],
 [{...base,over:12,live:false},'En pausa, ya en tiempo extra','En pausa, ya en tiempo extra.'],
 [{...base,openClock:true},'Cronómetro','A tu ritmo: el reloj solo cuenta.'],
 [{...base,otherMode:true,over:12},'Otros tiempos','Esto no cuenta como ejecución.'],
 [{...base,otherMode:true,live:false},'Otros tiempos, en pausa','Otros tiempos, en pausa.'],
 [{...base,live:false,notice:hidden},hidden,hidden+'.'],
 [{...base,live:false,notice:recovered},'En pausa desde el último guardado','En pausa desde el último guardado.'],
 // Notas largas.
 [{...notes,countdown:3},'Prepárate','Prepárate: empiezas con Do5.'],
 [notes,'Toca','Toca Do5 hasta el final de la barra.'],
 [{...notes,still:true},'Toca','Toca Do5 hasta que acabe el reloj.'],
 [{...notes,over:20},'Toca','Toca Do5 hasta el final de la barra.'],
 [{...notes,verb:'Practica'},'Practica','Practica Do5 hasta el final de la barra.'],
 [{...notes,resting:true},'Descansa','Descansa y prepara Mi5.'],
 [{...notes,resting:true,i:2,next:undefined},'Descansa','Descansa. Era la última.'],
 [{...notes,live:false,elapsed:0},'En pausa','3 notas de 10 s, con 10 s de pausa.'],
 [{...notes,live:false},'En pausa','En pausa. Sigue cuando quieras.'],
 [{...notes,live:false,resting:true,notice:'Ejecución terminada · confirma el descanso'},'Pulsa Seguir para descansar','Pulsa Seguir para descansar.'],
 [{...notes,live:false,notice:'Vuelta terminada'},'Pulsa Seguir y toca Do5','Pulsa Seguir y toca Do5.'],
 [{...notes,live:false,i:3,notice:'Serie terminada'},'',''],
 // Repeticiones.
 [rounds,'Toca','Toca la repetición 3 de 5.'],
 [{...rounds,resting:true},'Descansa','Descansa. Luego, la 4 de 5.'],
 [{...rounds,live:false},'En pausa','En pausa en la 3 de 5.'],
 [{...rounds,live:false,resting:true},'En pausa','En pausa en el descanso.'],
 [{...rounds,live:false,verb:'Practica',notice:'Vuelta terminada'},'Pulsa Seguir y practica la 3 de 5','Pulsa Seguir y practica la 3 de 5.'],
 [{...rounds,live:false,i:5,notice:'Serie terminada'},'Serie terminada','Serie terminada: 5 de 5.'],
 // Entre tandas dice lo mismo en los dos modos.
 [{...base,pause:true},'Descansa','Descansa'],
 [{...base,pause:true,live:false},'En pausa','En pausa'],
 [{...base,pause:true,live:false,notice:hidden},hidden,hidden],
 [{...base,pause:true,live:false,rested:true,notice:'Descanso terminado'},'Cuando quieras','Cuando quieras'],
 // Sin empezar, el plan; sin plan, Guiado no gasta un renglón.
 [{...notes,active:false,live:false,elapsed:0},'Cuando quieras','3 notas de 10 s, con 10 s de pausa.'],
 [{...base,active:false,live:false,elapsed:0},'Cuando quieras',''],
]
for(const [x,focus,guided] of cases)assert.deepEqual(clockWords(x),{focus,guided})
// Un renglón: a 375 px caben unos 40 caracteres de Guiado. Si una frase crece, el reloj baja al pulsar.
for(const [,focus,guided] of cases)assert(focus.length<=35&&guided.length<=40,'no cabe en un renglón: '+guided)
console.log('AIRE-202: el renglón del reloj dice una cosa, en todos los casos')
