// El renglón de encima del reloj de Estudio: qué toca hacer ahora o por qué se ha parado.
// Siempre está y siempre es uno: al pausar, al descansar o al cumplirse el tiempo no se mueve nada.
// `guided` es una frase para Guiado; `focus`, unas pocas palabras para Foco. Aquí se comprueban todos los casos juntos.
const stops={'Ejecución terminada':'Pulsa Seguir para descansar','Reloj recuperado en pausa':'En pausa desde el último guardado'}
export function clockWords(x){
 const {live,series,route,note,i=0,count=0,verb='Toca'}=x
 const turn=route?note:'la '+(i+1)+' de '+count,why=(x.notice||'').split(' · ')[0]
 const stop=why==='Vuelta terminada'?'Pulsa Seguir y '+verb.toLowerCase()+' '+turn:stops[why]||why
 const same=(focus,guided=focus+'.')=>({focus,guided})
 // Entre tandas dice lo mismo en los dos modos.
 if(x.pause){const words=x.rested?'Cuando quieras':live?'Descansa':stop||'En pausa';return same(words,words)}
 // Al acabar un recorrido, su resumen ocupa el sitio de la nota.
 if(series&&i>=count)return route?same('',''):same('Serie terminada','Serie terminada: '+count+' de '+count+'.')
 if(stop)return same(stop)
 if(x.countdown)return same('Prepárate','Prepárate'+(route&&note?': empiezas con '+note:'')+'.')
 if(!live){
  if(!x.active)return same('Cuando quieras',x.plan?x.plan+'.':'')
  if(x.otherMode)return same('Otros tiempos, en pausa')
  if(x.over&&!series)return same('En pausa, ya en tiempo extra')
  if(!x.elapsed)return same('En pausa',x.plan?x.plan+'.':'Cuando quieras, pulsa Seguir.')
  return same('En pausa',series&&!route?'En pausa en '+(x.resting?'el descanso':turn)+'.':'En pausa. Sigue cuando quieras.')
 }
 if(x.otherMode)return same('Otros tiempos','Esto no cuenta como ejecución.')
 if(series&&x.resting)return same('Descansa',i+1>=count?'Descansa. Era la última.':route?'Descansa y prepara '+x.next+'.':'Descansa. Luego, la '+(i+2)+' de '+count+'.')
 if(route)return same(verb,verb+' '+note+(x.still?' hasta que acabe el reloj.':' hasta el final de la barra.'))
 if(series)return same(verb,verb+' la repetición '+(i+1)+' de '+count+'.')
 if(x.over)return same('Tiempo extra','Tiempo cumplido: ya es extra.')
 if(x.openClock)return same('Cronómetro','A tu ritmo: el reloj solo cuenta.')
 return same('A tu ritmo','A tu ritmo. Si sale bien, termina.')
}
