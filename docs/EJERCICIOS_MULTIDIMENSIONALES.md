# Ejercicios que trabajan varias capacidades

Propuesta de integración (AIRE-010) con demostración aislada. **La aplicación no ha cambiado.** `npm run multidimensional` genera `outputs/aire-multidimensional.html` con datos ficticios; `node scripts/check-aire-010.mjs` comprueba lo que se afirma aquí.

## Qué hay ahora
- Cada ejercicio tiene una técnica (`c`), que recibe todos sus minutos. De ella dependen la semana, la carga, Evolución y las metas.
- Las fichas de la Biblioteca ya llevan varias etiquetas, pero solo se usan para buscar y mostrar.
- El validador acepta un campo de texto nuevo en el ejercicio y rechaza una lista. Por eso no hace falta migrar ni subir la versión del diario.

## Propuesta
Un campo opcional, `also`, con las capacidades que el ejercicio también trabaja. Por ejemplo, una escala ligada y picada: técnica principal, escalas; también, articulación y registro.

- **Tiempo y carga:** todo sigue en la técnica principal. Marcar capacidades no cambia ningún total, tempo, carga ni propuesta semanal.
- **Lo integrado son ocasiones, no minutos.** Repartir el tiempo por porcentajes inventaría un dato; sumarlo entero a cada capacidad lo duplicaría.
- **Plan y ejecución:** cuenta solo si el ejercicio se hizo. Un ejercicio omitido o con cero minutos no cuenta. Sin instrumento se indica aparte, y un tiempo sin medir se muestra como tal.
- **Historial:** la sesión guarda su copia. Cambiar la ficha después no reescribe lo estudiado, y los registros antiguos quedan igual.
- **Sugerencias:** las etiquetas de la ficha pueden proponer capacidades; Juan confirma. Ninguna se aplica sola.
- **Identidad:** no cambia. Un registro sigue comparándose con los anteriores del mismo ejercicio.

## Dónde se integraría
| Lugar | Cambio | Archivos |
| --- | --- | --- |
| Biblioteca | «También trabaja», con sugerencias que se confirman | `catalogue.mjs`, `Library.tsx` |
| Editar ejercicio | El mismo selector, junto a Práctica | `Plan.tsx` |
| Inicio y Estudio | Una línea en la identidad del ejercicio | `ExerciseIdentity.tsx` |
| Rutinas | Añadir `also` a los campos editables y a la comparación de versiones; hoy un cambio hecho solo en la rutina se perdería | `routine-draft.mjs`, `routine-versions.mjs` |
| Planificación | «Integrado en…» por técnica, sin restar minutos previstos | `week.mjs` (lectura), `WeekPlanner.tsx` |
| Evolución | Columna de ocasiones y filtro que incluya lo integrado, señalado | `evolution.mjs`, `Evolution.tsx` |
| Entrenador | Solo como contexto observado, sin reglas | `trainer.mjs` |

Una sola función debe leer el campo en todas partes; ninguna pantalla lo guarda por su cuenta. Orden sugerido: 1) ficha, edición y Estudio; 2) rutinas y Evolución; 3) Planificación.

## Límites
- Escalas, arpegios e intervalos comparten hoy una técnica («Arban · escalas y otros»). Se distinguen como capacidades integradas, pero sus minutos propios siguen juntos. Separarlos cambiaría las metas semanales y es otra decisión.
- La valoración y la dificultad son del ejercicio entero: una sesión buena no demuestra mejora en cada capacidad.
- Volver a una versión anterior de Aire conserva el dato, pero no lo muestra.

## Decisiones de Juan
1. ¿Aprobar el campo «También trabaja» y su primer paso?
2. ¿Separar escalas, arpegios e intervalos en técnicas propias, o basta con distinguirlos como integrados?
3. ¿Puede el trabajo integrado cubrir parte de una meta semanal? Hasta decidirlo, no cubre nada (issue #21).
