# Cuándo propone Aire subir o bajar

AIRE-065 · Issue [#160](https://github.com/juancg147-arch/Aire/issues/160). **Autorizado por Juan el 29/12/2026: los cinco cambios.** Desarrolla el encargo de [DECISIONES_PEDAGOGICAS.md](DECISIONES_PEDAGOGICAS.md) §5 y de [#21](https://github.com/juancg147-arch/Aire/issues/21).

## En resumen
Las reglas que sugieren subir o bajar son anteriores a las decisiones de Juan y a veces contradecían lo que él anota. Nunca aplican nada solas. Se corrigen en cinco puntos, **sin datos nuevos**:

| | Regla | Qué evita | Se apoya en |
| --- | --- | --- | --- |
| **A** | Explorar no cuenta, ni para subir ni para bajar | Subir por haber probado; bajar porque un reto no salió | P1.5 y «Solo si compruebo» |
| **B** | «A medias» o «No conseguido» impide proponer una subida | Subir cuando Juan ha dicho que no salió, solo por la valoración general | P1.2; «objetivo cumplido» es su respuesta |
| **C** | Una valoración floja solo pide bajar si es del último día | Bajar cuando ya se ha recuperado | P2.2 |
| **D** | Si caben dos subidas, se ofrece elegir una | Subir tempo y repeticiones a la vez | Variar un solo eje ([PROGRESION_TECNICA.md](PROGRESION_TECNICA.md) §7) |
| **E** | Una comprobación habla del tempo que se comprobó | Leer «No se mantiene» a 96 porque otro día se exploró 116 | P1.5 y «Solo si compruebo» |

Mantener sigue siendo siempre una opción.

## Las reglas, tal como estaban
Cada una sigue existiendo, ahora con A–D encima.

| Regla | Condición | Dónde se ve |
| --- | --- | --- |
| +4 BPM | Dos días al mismo tempo con valoración de 4 o 5. Solo en Flexibilidad, Digitación, Picado y Arban | Revisión semanal, sugerencias del plan y series de semanas |
| −4 BPM | Valoración de 1 o 2 en alguno de los dos últimos días | Los mismos sitios |
| +1 repetición | Dos días favorables con todas las repeticiones limpias. Las mismas cuatro técnicas | Revisión semanal y series de semanas |
| −1 repetición | Valoración de 1 o 2, o esfuerzo de 7 o más, en alguno de los dos últimos días. Las mismas cuatro técnicas | Los mismos sitios |
| +1 s por nota | Dos días con el recorrido completo, notas «Bien» y valoración de 4 o 5 | Revisión semanal |
| +2 s de descanso por nota | Valoración floja, esfuerzo alto o una nota por revisar | Revisión semanal |

La fatiga y el esfuerzo alto ya impiden subir. **Eso no cambia:** un esfuerzo alto explorando, desde el primero de los dos días favorables, también impide subir. Lo que deja de hacer es pedir por sí solo que bajes. En la Revisión semanal basta con que sea de esa semana y de la misma técnica.

## Antes y después
Diarios ficticios, 96 BPM y 3 repeticiones, o notas de 8 s con 8 s de descanso. `scripts/check-aire-065.mjs` comprueba la columna «Ahora», también en la Revisión semanal.

| Caso | Antes | Ahora |
| --- | --- | --- |
| Dos días consolidando, conseguido | +4 BPM y +1 repetición | +4 BPM o +1 repetición |
| Dos días solo explorando | +4 BPM y +1 repetición | Mantener |
| Un día consolidando y otro explorando | +4 BPM y +1 repetición | Mantener |
| Una exploración que sale mal tras un buen día | −4 BPM y −1 repetición | Mantener |
| Dos días con la serie «No conseguido» | +4 BPM y +1 repetición | Mantener |
| Dos días con el objetivo «A medias» | +4 BPM y +1 repetición | Mantener |
| Un día flojo y, después, uno bueno | −4 BPM y −1 repetición | Mantener |
| Un día bueno y, después, uno flojo | −4 BPM y −1 repetición | −4 BPM y −1 repetición |
| Esfuerzo alto el primer día | −1 repetición | −1 repetición |
| Dos días consolidando y, después, explorar con esfuerzo alto | −1 repetición | Mantener |
| Registros antiguos, sin intención ni resultado | +4 BPM y +1 repetición | +4 BPM o +1 repetición |
| Notas largas: dos días consolidando, conseguido | +1 s por nota | +1 s por nota |
| Notas largas: dos días solo explorando | +1 s por nota | Mantener |
| Notas largas: una exploración floja tras un buen día | +2 s de descanso | Mantener |
| Notas largas: dos días «No conseguido» | +1 s por nota | Mantener |
| Notas largas: un día flojo y, después, uno bueno | +2 s de descanso | Mantener |
| Notas largas: una nota por revisar el primer día | +2 s de descanso | +2 s de descanso |
| Notas largas: esfuerzo alto el primer día | +2 s de descanso | +2 s de descanso |

Los registros antiguos se siguen leyendo igual: lo que no consta no se interpreta.

### Comprobaciones (cambio E)
Lo que dicen Estudio y Evolución. «Antes» incluye ya «Solo si compruebo» ([#157](https://github.com/juancg147-arch/Aire/pull/157)):

| Caso | Antes | Ahora |
| --- | --- | --- |
| Consolidar 96, comprobar 96 y sale | Se mantiene | Se mantiene |
| Consolidar 96, comprobar 96 y no sale | No se mantiene todavía | No se mantiene todavía |
| Consolidar 96 y explorar 116; comprobar 96 y sale | No se mantiene todavía | Se mantiene |
| Consolidar 96, comprobar 90 y sale | No se mantiene todavía | Por comprobar |
| Consolidar 96, comprobar 104 y no sale | No se mantiene todavía | Por comprobar |
| Consolidar 96, comprobar 104 y sale | Se mantiene | Se mantiene |
| Consolidar 96, comprobar 96 con 3/3 y sin anotar resultado | Por comprobar | Se mantiene |
| Consolidar 96, comprobar 96 con 1/3 y sin anotar resultado | Por comprobar | Por comprobar |
| Solo explorar 116, comprobar 116 y sale | Se mantiene | Se mantiene |

Si el recuento de las series contradice el total del ejercicio, el 3/3 no responde por sí solo; el resultado o la valoración que anote Juan, sí.

La respuesta «al volver» manda siempre. Un tempo satisfactorio que escriba él también vale. Estudio y el estado semanal (entrega 5, [#147](https://github.com/juancg147-arch/Aire/pull/147)) dejan de contradecirse en los casos de 90 BPM, 104 BPM sin conseguir, 3/3 sin resultado y 96 tras explorar 116.

Quedan dos diferencias: con 1/3 sin resultado, la semana muestra que se comprobó y Estudio sigue preguntando si se mantiene; con 104 conseguido, Estudio da por respondido el 96 y la semana lo deja por comprobar.

## Límites
- **Un registro que mezcla consolidar y explorar** no sirve para subir ni bajar, porque la valoración general no dice de cuál habla. Quien explore siempre dentro del mismo registro verá menos propuestas.
- **El tamaño del paso sigue siendo 4 BPM, 1 repetición, 1 s o 2 s.** Elegirlo por ejercicio (P1.3) exige guardar un dato nuevo y va aparte. En las series de semanas Juan ya elige el paso; la propuesta inicial allí es de 2 BPM.
- **Los minutos por técnica** (`recommendLoad`) no cambian: siguen contando como favorables los días explorados. Es carga, no dificultad, y se decide aparte.
- **«Notas de progreso» del plan** (`progressNotes`) son textos, no propuestas, y siguen leyendo todos los registros.
- Dos días favorables siguen sin demostrar que algo se conserva. Exigir antes una comprobación haría a Aire mucho más lento en proponer; no se recomienda ahora.

## Cómo está hecho
- Los criterios A y B están en un solo sitio, `app/result-data.mjs`, y los usan `tempoAdvice`, `technicalReview` y `qualityWindow` con `progress`.
- D: cada subida nombra la otra. Al usar una, el ejercicio ya no es el mismo y la otra deja de ofrecerse.
- E: `compareLater` en `app/learning.mjs`.
- No se toca el diario. Volver atrás es revertir el cambio.
