# Registro del aprendizaje

Issues #14 (AIRE-006) y #15 (AIRE-007).

## Datos
Campos escalares opcionales sobre los registros existentes. No hay entidad, pantalla principal ni versión de esquema nuevas (`STUDY_SCHEMA` sigue en 9). Los diarios anteriores no se modifican.

| Dónde | Campo | Significado |
| --- | --- | --- |
| Ejercicio planificado | `practice` | Tipo de práctica sin instrumento. Ausente = con instrumento |
| Ejercicio planificado | `aim` | Objetivo específico |
| Serie (`sets[]`, en orden) | `purpose`, `outcome` | Tipo de intento y si se consiguió |
| Resultado | `goodBpm`, `aimMet`, `difficulty`, `strategy`, `recheck`, `returned` | Tempo satisfactorio, objetivo, dificultad, estrategia, fecha de comprobación y respuesta al volver |
| Resultado | `dynamicReal`, `articulationReal`, `regReached`, `regControlled`, `regArticulated`, `regDynamic`, `regFunctional` | Detalle realizado y registro agudo por situación |

Tempo, duración, repeticiones, descanso, sonido, control y esfuerzo usan los campos que ya existían. La fiabilidad se calcula con intentos limpios sobre el total; no se pide otra puntuación.

## Decisiones
- La práctica sin instrumento conserva la identidad del ejercicio, pero no suma a la ejecución, a los minutos semanales de la técnica, a la carga ni a las propuestas de tempo. Sí ocupa tiempo de la jornada.
- La fatiga final que anota el músico se respeta siempre, haya instrumento o no.
- El tempo satisfactorio sale, por orden, del valor anotado, del intento conseguido más rápido o de un resultado que cumpla el criterio favorable ya existente.
- Solo responde a una comprobación pendiente una serie marcada «Comprobación» o la respuesta «al volver» (decisión de Juan, 29/12/2026). Explorar o practicar el pasaje la deja abierta, y si el registro mezcla intenciones solo cuentan las series de comprobar: el tempo, los recuentos y la valoración generales no responden por ellas.
- Una mejora «se mantiene» si esa comprobación, en las mismas condiciones, alcanza al menos el tempo satisfactorio anterior; sin tempo, si cumple el criterio favorable. La fecha la elige el músico: Aire no propone intervalos. Si responde a la pregunta «al volver», manda su respuesta. Comprobar con otra articulación o dinámica realizada, cuando define la tarea en esa técnica y consta en los dos registros, es otra condición. Un registro sin valorar, otro pasaje u otra variante dejan la comprobación abierta.
- `app/trainer.mjs` ofrece hechos y un evaluador sin reglas. Una regla futura debe declarar fuente, revisor, fecha y parámetros, y citar registros. No escribe en el diario.
- El tiempo sin instrumento es un apartado propio, no una parte de «Otros»: los totales antiguos no cambian y nada se suma dos veces. Un ejercicio sin instrumento no pide valoración instrumental al terminar.

## Límites
- Un ejercicio es con instrumento o sin él. Para combinar ambos se planifican dos ejercicios vinculados al mismo material; no se reparte una pausa automáticamente.
- La versión publicada conserva estos campos, pero no los muestra y contaría la práctica sin instrumento como ejecución. Conviene publicar la nueva versión antes de usarlos con datos reales.
- Una sesión con varios tempos sigue sin servir para proponer un cambio de tempo, y los intentos fallidos de exploración cuentan en el total de limpios. Es el criterio anterior y no se ha cambiado.

## Pendiente de criterio pedagógico
1. Definiciones de los cinco tipos de registro agudo y de los cinco tipos de intento.
2. Si los intentos de exploración deben excluirse de la evaluación.
3. **Reglas anteriores que ya fijan incrementos**: `tempoAdvice` (`app/engine.mjs`) propone +4 BPM tras dos días favorables o −4 BPM con valoración baja; `technicalReview` propone +1 s por nota, +2 s de descanso o ±1 repetición. Contradicen el criterio de no fijar progresiones universales. No se han retirado porque cambiarían el comportamiento actual.
