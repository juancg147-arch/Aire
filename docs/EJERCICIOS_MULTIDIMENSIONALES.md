# Ejercicios que trabajan varias capacidades

Issue #29 (AIRE-010). **Juan aprobó el 28 de diciembre el campo «También trabaja» y su primer paso: ficha, edición y Estudio.** Ese paso está implementado. La lectura por capacidad (Evolución y Planificación) sigue siendo una demostración aislada: `npm run multidimensional` genera `outputs/aire-multidimensional.html` con datos ficticios; `node scripts/check-aire-010.mjs` comprueba lo que se afirma aquí.

## Qué había
- Cada ejercicio tiene una técnica (`c`), que recibe todos sus minutos. De ella dependen la semana, la carga, Evolución y las metas.
- Las fichas de la Biblioteca ya llevan varias etiquetas, pero solo se usan para buscar y mostrar.
- El validador acepta un campo de texto nuevo en el ejercicio y rechaza una lista. Por eso no hace falta migrar.

## Cómo funciona
Un campo opcional, `also`, con las capacidades que el ejercicio también trabaja. Por ejemplo, una escala ligada y picada: técnica principal, escalas; también, articulación y registro.

- **Tiempo y carga:** todo sigue en la técnica principal. Marcar capacidades no cambia ningún total, tempo, carga ni propuesta semanal.
- **Lo integrado son ocasiones, no minutos.** Repartir el tiempo por porcentajes inventaría un dato; sumarlo entero a cada capacidad lo duplicaría.
- **Plan y ejecución:** cuenta solo si el ejercicio se hizo. Un ejercicio omitido o con cero minutos no cuenta. Sin instrumento se indica aparte, y un tiempo sin medir se muestra como tal.
- **Historial:** la sesión guarda su copia. Cambiar la ficha después no reescribe lo estudiado, y los registros antiguos quedan igual.
- **Sugerencias:** las etiquetas de la ficha pueden proponer capacidades; Juan confirma. Ninguna se aplica sola.
- **Identidad:** no cambia. Un registro sigue comparándose con los anteriores del mismo ejercicio.

## Primer paso, implementado
| Lugar | Qué hace | Archivos |
| --- | --- | --- |
| Biblioteca | «También trabaja» en la ficha; se propone al planificar o estudiar | `catalogue.mjs`, `Library.tsx` |
| Editar ejercicio | El mismo selector; vale para hoy, la plantilla o las sesiones elegidas | `Plan.tsx` |
| Estudio | Una línea bajo la técnica | `Study.tsx` |
| Rutinas | Conservan lo editado y muestran la diferencia entre versiones | `routine-draft.mjs`, `routine-versions.mjs` |

`app/capacities.mjs` es la única fuente. Lo marcado en una sesión no se convierte en ficha, y la ficha no reescribe sesiones.

**Volver a una versión anterior.** Marcar capacidades en un ejercicio planificado o estudiado no lo impide. Marcarlas en una **ficha** sí: la versión anterior rechazaría ese diario, sin modificarlo, hasta desmarcarlas o volver a actualizar. Conviene actualizar todos los dispositivos antes de usarlo en las fichas.

## Pendiente de aprobar
| Lugar | Cambio | Archivos |
| --- | --- | --- |
| Planificación | «Integrado en…» por técnica, sin restar minutos previstos | `week.mjs` (lectura), `WeekPlanner.tsx` |
| Evolución | Columna de ocasiones y filtro que incluya lo integrado, señalado | `evolution.mjs`, `Evolution.tsx` |
| Entrenador | Solo como contexto observado, sin reglas | `trainer.mjs` |

## Límites
- Escalas, arpegios e intervalos comparten hoy una técnica («Arban · escalas y otros»). Se distinguen como capacidades integradas, pero sus minutos propios siguen juntos. Separarlos cambiaría las metas semanales y es otra decisión.
- La valoración y la dificultad son del ejercicio entero: una sesión buena no demuestra mejora en cada capacidad.

## Decisiones de Juan
1. ¿Separar escalas, arpegios e intervalos en técnicas propias, o basta con distinguirlos como integrados?
2. ¿Puede el trabajo integrado cubrir parte de una meta semanal? Hasta decidirlo, no cubre nada (issue #21).
3. ¿Mostrar las ocasiones integradas en Evolución y Planificación?
