// Diseño del entrenador (#178): qué hace en la semana cada cosa que Juan acepta. Una sola tabla para la progresión (§5), la semana (§6),
// la tabla de varias semanas (§7) y la lectura de semanas pasadas. Los códigos son los de `progresion.mjs`; los tres últimos son de la selección.
// `days`: en cuántos días se propone. Es reparto, no dosis, y se cambia con un toque. `all`: vale para todos los huecos de ese ejercicio en el día.
const always=Infinity
export const effects=Object.freeze({
 'consolidar-lo-explorado':{moment:'avanzar',days:2,all:true},'explorar-un-eje':{moment:'avanzar',days:2,all:true},
 'volver-a-lo-que-salio':{moment:'resolver',days:always,all:true},'simplificar-un-eje':{moment:'resolver',days:always,all:true},'bajar-exigencia':{moment:'resolver',days:always,all:true},
 'siguiente-contenido':{moment:'renovar',days:2},
 // Si algo no sale, su alternativa va en todos sus huecos: dejarlo cuatro días más no quita el obstáculo.
 'buscar-alternativa':{moment:'renovar',days:always,all:true},
 // Lo que ayudó va en «Recordatorio personal»: no cambia la tarea ni su objetivo.
 'repetir-lo-que-ayudo':{moment:'resolver',days:always,all:true},
 comprobar:{moment:'afianzar',days:1},recuperar:{moment:'recuperar',days:1},complemento:{moment:'renovar',days:2}
})
// Cambian la rutina, no una semana. Solo si Juan lo dice.
export const routineChanges=Object.freeze(['a-la-rutina','poner-lo-que-tocas'])
// Una indicación del profesor es siempre «resolver»: la misma tarea, de otra forma, cada vez que toca. Lo leído de una semana guardada ya trae su momento, sus días y sus huecos.
export const effectOf=t=>t.moment?{moment:t.moment,days:t.times??1,all:t.all}:t.by==='profesor'?{moment:'resolver',days:always,all:true}:effects[t.action]??{moment:'sostener',days:1}
