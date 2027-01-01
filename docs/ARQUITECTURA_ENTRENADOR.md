# Arquitectura para el futuro entrenador

AIRE-024. Inventario técnico y propuesta. **No activa ninguna regla ni fija umbrales, progresiones o periodización:** eso depende de la investigación ([#33](https://github.com/juancg147-arch/Aire/issues/33)) y de Juan ([#21](https://github.com/juancg147-arch/Aire/issues/21)).

## En resumen
No hace falta empezar de cero. Aire ya registra, compara, simula y pide confirmación. Lo que falta es reunir en un solo sitio las reglas que hoy están repartidas en el código, y eso solo conviene hacerlo cuando se decida cuáles quedan.

## Qué se reutiliza

| Pieza | Dónde | Estado |
| --- | --- | --- |
| Hechos de un ejercicio: tempos, calidad, control, esfuerzo, fiabilidad, registro, tiempos y fatiga, con la referencia del registro | `trainer.mjs` `exerciseFacts` | Lista. Sin reglas ni pantalla |
| Lectura individual de un ejercicio por intención y condición: exposición, logros, consolidación, comprobaciones, retención y comparación de dos intentos | `progress.mjs` `exerciseProgress`, `compareConditions` | Lista (AIRE-038). Interpreta los hechos sin guardarlos. Sin reglas ni pantalla |
| Hechos de un periodo y de una semana, por técnica: citan las observaciones del ejercicio, sin copiarlas. Incluyen el contenido observado, el origen de los tiempos, lo previsto y lo que no consta. Las capacidades secundarias son contexto, sin minutos. Quien consulta debe tener cargado el periodo completo | `trainer.mjs` `periodFacts`, `weekFacts` | Lista. Sin reglas ni pantalla |
| Candidatos de ejercicio para un objetivo que indica quien pregunta: mantener, ampliar, variantes vinculadas, mismo método y complementos, cada uno con motivo, registros citados y límites | `knowledge/exercise-candidates.mjs` `exerciseCandidates`, `stillCurrent` | Preparatoria (#206). No puntúa ni elige. Sin reglas ni pantalla |
| Evaluador que exige fuente, revisor, fecha y parámetros, y que cada propuesta cite registros | `trainer.mjs` `evaluateRules` | Lista. Lista de reglas vacía |
| Lectura única del historial y de los tiempos | `evolution.mjs`, `clock.mjs` | En uso |
| Objetivos de aprendizaje, retención y comprobaciones | `learning.mjs` | En uso |
| Capacidades que también trabaja un ejercicio | `capacities.mjs` | En uso, solo como contexto |
| Reparto de una semana según días, tiempo y descansos | `week.mjs` `proposeWeek` | En uso |
| Simular un cambio sin guardar, revisarlo y confirmarlo | `personal-review.mjs`, `week-adapt.mjs`, `weekly-summary.mjs` | En uso |
| Varias semanas con fases | `week-series.mjs`, `series-axis.mjs` | En uso |
| Buzón de propuestas externas revisables, separado del diario | `entities/proposals.mjs` | Preparado, sin activar |

## Reglas que ya existen en el código
Son anteriores a la investigación. Las de tempo, segundos y repeticiones respetan desde AIRE-065 lo que Juan anota ([TRANSICION_REGLAS.md](TRANSICION_REGLAS.md)); aquí solo se localizan para poder decidir.

| Regla actual | Dónde |
| --- | --- |
| «Favorable»: valoración 4–5, sonido y control 4–5 si constan, esfuerzo de 5 o menos, todos los intentos limpios y ninguno descartado | `engine.mjs` `strongTake` |
| Aviso: esfuerzo de 7 o más, valoración de 2 o menos | `goal-quality.mjs` `loadCaution`, `technical-review.mjs` |
| +4 BPM tras dos días favorables al mismo tempo; −4 BPM con valoración de 1–2 el último día | `engine.mjs` `tempoAdvice` |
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
| Hechos de una técnica y de una semana, con el mismo formato que los de ejercicio | Reglas de carga y distribución | Especificado en #98; espera autorización |
| Pasar las reglas actuales a fichas, sin cambiar su resultado | Poder ajustarlas o retirarlas en un sitio | Al autorizar la transición (#21) |
| Guardar la respuesta de Juan a cada propuesta | Saber si una regla ayuda y no repetir lo descartado | Con la primera regla. Añade datos al diario: necesita aprobación |
| Motivo y registros de una propuesta, dentro de las pantallas actuales | Explicar sin una sección nueva | Con la primera regla |

Orden recomendado: hechos, fichas con el comportamiento actual, comparación de resultados antes y después con diarios ficticios y, por último, reglas nuevas.

## Límite que conviene conocer
El diario es un único documento de 1,5 MB como máximo. Con los datos ficticios caben unas 180 sesiones de 6 ejercicios: menos de un año con cinco por semana. Aire avisa al 70 % y al 85 %, y no borra nada, pero lleno deja de guardar en la cuenta. Un entrenador necesita historial largo, así que esto va antes.

El almacenamiento por piezas (`app/entities/`) lo resuelve y ya está desarrollado, sin activar. Usarlo implica migrar datos reales y lo decide Juan: [#62](https://github.com/juancg147-arch/Aire/issues/62).

## Decisiones
Juan ha confirmado 33 decisiones de dirección (P1.1 a P4.10): ver [decisiones pedagógicas](https://github.com/juancg147-arch/Aire/pull/91), que quedarán en `docs/DECISIONES_PEDAGOGICAS.md` cuando se integre ese PR. **Fijan el rumbo; no autorizan código, campos nuevos, reglas ni migraciones.** Cada alcance se aprueba aparte.

## Tras las investigaciones 18–24 (28/12/2026)
El detalle funcional está en los informes [20](investigacion/20-diseno-funcional-periodizacion.md), [21](investigacion/21-diseno-funcional-entrenador-personalizado.md) y [22](investigacion/22-integracion-funcional-metodos.md). Dos síntesis posteriores los ordenan:
- El informe [24](investigacion/24-validacion-pedagogica-integrada.md) agrupa las decisiones pendientes en diez preguntas (Q24-01 a Q24-10, §13) y propone el itinerario (§12).
- La [auditoría integral 01–24](investigacion/auditoria-integral-01-24.md) añade correcciones y prioridades (§4 y §8).

Si un informe anterior dice otra cosa, conviene leer antes estas dos. Aquí solo se ordena el trabajo técnico. **Que estén en `main` no aprueba sus propuestas.**

### Decidido por Juan
| Decisión | Dónde | Estado | Efecto para el entrenador |
| --- | --- | --- | --- |
| Distinguir contenido completo, parcial y sin medición (D21-E, en parte) | AIRE-029, `coverage.mjs` | Integrado, [#76](https://github.com/juancg147-arch/Aire/pull/76) | Hecho observable por ejercicio. Ningún cálculo lo usa; extenderlo es Q24-06 |
| Friedrich corto es la referencia principal | AIRE-030, `main-reference.mjs` | Integrado, [#77](https://github.com/juancg147-arch/Aire/pull/77) | Ninguna propuesta lo sustituye sola por otra versión |

### Pasos sin reglas nuevas, en orden
1. Añadir a `exerciseFacts` el contenido registrado, conservando `complete` como está. `coverage.mjs` ya está integrado (#76); el tiempo total no demuestra el contenido (AI-04). Falta autorizar su uso fuera del resumen de sesión (#98).
2. Añadir la procedencia de cada dato, sin completar huecos: hecho e integrado en AIRE-035, [#84](https://github.com/juancg147-arch/Aire/pull/84). Varios tempos no son un tempo ausente (AI-06) y el tiempo de ejecución del reloj no son segundos de sonido (AI-03).
3. Hechos por técnica y semana con el mismo formato, a partir de `evolution.mjs` y `week-comparison.mjs`. Especificación en [#98](https://github.com/juancg147-arch/Aire/issues/98), pendiente de autorizar. `week-basis.mjs` no sirve como fuente: solo detecta cambios al preparar una semana y no mira tempo satisfactorio, registro, desglose del reloj ni contenido.
4. Pasar las reglas actuales a fichas con pruebas de que el resultado no cambia.

Los pasos 1 a 3 solo leen. El 4 no debe empezar antes de autorizar la transición de los incrementos (#21).

### Qué falta para cada bloque
| Tema | Dirección confirmada | Qué falta por autorizar |
| --- | --- | --- |
| Intenciones, exploración, satisfactorio, fiabilidad y retorno (#21, Q24-01) | P1.1, P1.2, P1.4 a P1.6 | Significado exacto en el código y compatibilidad con lo registrado. Incluye los dos hallazgos de tempo de #70 (AI-01 y AI-05) |
| Incrementos fijos actuales (#21, Q24-02) | P1.3 | Transición a pasos configurables, regla por regla. Hasta entonces no cambian |
| Ciclos, oportunidades y recortes (Q24-04, 05 y 08) | P2.1 a P2.8 | Alcance funcional y datos que haría falta guardar |
| Capacidades secundarias en los objetivos (#29, Q24-03) | P3.1 a P3.3 | Qué cuenta como evidencia pertinente. Nunca suma minutos |
| Guardar la respuesta a cada propuesta (Q24-09) | P4.3 | Campos nuevos en el diario |
| Diario ampliado con datos reales (#62, Q24-09) | Ninguna: es una decisión aparte | Copia, restauración y migración |
