# Arquitectura para el futuro entrenador

AIRE-024. Inventario técnico y propuesta. **No activa ninguna regla ni fija umbrales, progresiones o periodización:** eso depende de la investigación ([#33](https://github.com/juancg147-arch/Aire/issues/33)) y de Juan ([#21](https://github.com/juancg147-arch/Aire/issues/21)).

## En resumen
No hace falta empezar de cero. Aire ya registra, compara, simula y pide confirmación. Lo que falta es reunir en un solo sitio las reglas que hoy están repartidas en el código, y eso solo conviene hacerlo cuando se decida cuáles quedan.

## Qué se reutiliza

| Pieza | Dónde | Estado |
| --- | --- | --- |
| Hechos de un ejercicio: tempos, calidad, control, esfuerzo, fiabilidad, registro, tiempos y fatiga, con la referencia del registro | `trainer.mjs` `exerciseFacts` | Lista. Sin reglas ni pantalla |
| Hechos de un periodo y de una semana, por técnica: citan las observaciones del ejercicio, sin copiarlas. Incluyen el contenido observado, el origen de los tiempos, lo previsto y lo que no consta. Las capacidades secundarias son contexto, sin minutos. Quien consulta debe tener cargado el periodo completo | `trainer.mjs` `periodFacts`, `weekFacts` | Lista. Sin reglas ni pantalla |
| Evaluador que exige fuente, revisor, fecha y parámetros, y que cada propuesta cite registros | `trainer.mjs` `evaluateRules` | Lista. Lista de reglas vacía |
| Lectura única del historial y de los tiempos | `evolution.mjs`, `clock.mjs` | En uso |
| Objetivos de aprendizaje, retención y comprobaciones | `learning.mjs` | En uso |
| Capacidades que también trabaja un ejercicio | `capacities.mjs` | En uso, solo como contexto |
| Reparto de una semana según días, tiempo y descansos | `week.mjs` `proposeWeek` | En uso |
| Simular un cambio sin guardar, revisarlo y confirmarlo | `personal-review.mjs`, `week-adapt.mjs`, `weekly-summary.mjs` | En uso |
| Varias semanas con fases | `week-series.mjs`, `series-axis.mjs` | En uso |
| Buzón de propuestas externas revisables, separado del diario | `entities/proposals.mjs` | Preparado, sin activar |

## Reglas que ya existen en el código
Son anteriores a la investigación. Siguen funcionando igual; aquí solo se localizan para poder decidir.

| Regla actual | Dónde |
| --- | --- |
| «Favorable»: valoración 4–5, sonido y control 4–5 si constan, esfuerzo de 5 o menos, todos los intentos limpios y ninguno descartado | `engine.mjs` `strongTake` |
| Aviso: esfuerzo de 7 o más, valoración de 2 o menos | `goal-quality.mjs` `loadCaution`, `technical-review.mjs` |
| +4 BPM tras dos días favorables al mismo tempo; −4 BPM con valoración de 1–2 | `engine.mjs` `tempoAdvice` |
| Notas largas: +1 s tras dos días favorables; +2 s de descanso si hay dificultad. Otros: ±1 repetición | `technical-review.mjs` |
| Más minutos de una técnica: dos semanas con el objetivo cubierto, dos días favorables en cada una y sin avisos | `load-trend.mjs` `recommendLoad` |
| La fatiga alcanzada esta semana o la anterior impide aumentar. El límite lo elige Juan | `fatigue.mjs` |
| Orden de los ejercicios sugeridos por puntos: favoritos, propios, último resultado | `week-advice.mjs` `exerciseAdvice` |

**Problema técnico:** el esfuerzo de 7 está escrito en más de un archivo y cada regla explica su motivo a su manera. Cambiar un criterio hoy obliga a tocar varios módulos.

## Propuesta
Un solo recorrido, con el mismo patrón que ya usa la semana:

1. **Hechos.** Se leen del diario. Un dato ausente sigue ausente.
2. **Reglas.** Cada una en su ficha, con fuente y parámetros. Apagadas hasta que Juan las apruebe.
3. **Propuesta.** Qué cambia, por qué y en qué registros se basa.
4. **Simulación.** Se calcula la semana con el cambio y se comprueba que cabe.
5. **Confirmación.** Juan acepta, edita o descarta. Nada se aplica solo.

La ficha de una regla ya está definida y se comprueba en `ruleError`:

```js
{id, version, enabled:false,
 source:{reference, reviewedBy, reviewedOn},
 params:{/* valores, nunca dentro del código */},
 evaluate(facts, params) /* → {proposal, reason, evidence:[{sessionId, index}]} o null */}
```

### Lo que falta por construir
| Pieza | Para qué | Cuándo |
| --- | --- | --- |
| Hechos de una técnica y de una semana, con el mismo formato que los de ejercicio | Reglas de carga y distribución | Al conocer qué datos piden los informes 17 y 18 |
| Pasar las reglas actuales a fichas, sin cambiar su resultado | Poder ajustarlas o retirarlas en un sitio | Tras la decisión de #21 |
| Guardar la respuesta de Juan a cada propuesta | Saber si una regla ayuda y no repetir lo descartado | Con la primera regla. Añade datos al diario: necesita aprobación |
| Motivo y registros de una propuesta, dentro de las pantallas actuales | Explicar sin una sección nueva | Con la primera regla |

Orden recomendado: hechos, fichas con el comportamiento actual, comparación de resultados antes y después con diarios ficticios y, por último, reglas nuevas.

## Límite que conviene conocer
El diario es un único documento de 1,5 MB como máximo. Con los datos ficticios caben unas 180 sesiones de 6 ejercicios: menos de un año con cinco por semana. Aire avisa al 70 % y al 85 %, y no borra nada, pero lleno deja de guardar en la cuenta. Un entrenador necesita historial largo, así que esto va antes.

El almacenamiento por piezas (`app/entities/`) lo resuelve y ya está desarrollado, sin activar. Usarlo implica migrar datos reales y lo decide Juan: [#62](https://github.com/juancg147-arch/Aire/issues/62).

## Decisiones pendientes
De Juan, con los informes delante:
1. Qué reglas actuales se mantienen, cambian o se retiran (#21).
2. Si un intento de exploración cuenta al valorar un ejercicio (#21).
3. Si el trabajo integrado puede cubrir parte de un objetivo semanal ([#29](https://github.com/juancg147-arch/Aire/issues/29)).
4. Si se guarda la respuesta a cada propuesta.
5. Cómo ampliar la capacidad del diario (#62).

## Tras las investigaciones 18–22 (28/12/2026)
El detalle funcional está en los informes [20](investigacion/20-diseno-funcional-periodizacion.md) y [21](investigacion/21-diseno-funcional-entrenador-personalizado.md) (el 22 sigue en PR). Aquí solo se ordena el trabajo técnico. Sus propuestas no están aprobadas.

### Decidido por Juan y preparado en PR, sin fusionar
| Decisión | Dónde | Efecto para el entrenador |
| --- | --- | --- |
| Distinguir contenido completo, parcial y sin medición (D21-E, en parte) | AIRE-029, `coverage.mjs` | Hecho observable por ejercicio. Todavía no lo usa ningún cálculo |
| Friedrich corto es la referencia principal | AIRE-030, `main-reference.mjs` | Ninguna propuesta lo sustituye sola por otra versión |

### Pasos sin reglas nuevas, en orden
1. Añadir a `exerciseFacts` el contenido registrado (tras AIRE-029), conservando `complete` como está.
2. Añadir la procedencia de cada dato (medido, declarado o ausente), sin completar huecos.
3. Hechos por técnica y semana con el mismo formato, a partir de `week-basis.mjs` y `evolution.mjs`.
4. Pasar las reglas actuales a fichas con pruebas de que el resultado no cambia.

Los pasos 1 a 3 solo leen. El 4 no debe empezar antes de decidir D21-D.

### Bloqueado por decisiones
| Decisión | Qué bloquea |
| --- | --- |
| D21-A a C (#21): intenciones, exploración, satisfactorio, fiabilidad y retorno | Interpretar tempos y decir si algo se mantiene. Incluye los dos hallazgos de tempo de #70 |
| D21-D (#21): incrementos fijos actuales | Fichas y cualquier progresión |
| D21-F: guardar la respuesta a cada propuesta | Aprender de lo aceptado o rechazado; añade datos al diario |
| D20-A a G: ciclos, oportunidades y recortes | Periodización |
| D21-G (#62): diario ampliado con datos reales | Historial largo |
