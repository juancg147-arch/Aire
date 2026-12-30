# Evaluación y progresión técnica individual

AIRE-037 · Issue [#100](https://github.com/juancg147-arch/Aire/issues/100). **Especificación. La entrega 1A está en `app/progress.mjs` ([#105](https://github.com/juancg147-arch/Aire/pull/105)) y se lee en Evolución, plegada (1B): `app/progress-text.mjs` y `app/LearningHistory.tsx`. No hay reglas activas.**

Desarrolla las [33 decisiones](DECISIONES_PEDAGOGICAS.md) (sobre todo P1.1 a P1.7, P2.2, P3.3 y P4.8), la [investigación 26](investigacion/26-progresion-tecnica.md) y la [auditoría integral](investigacion/auditoria-integral-01-24.md). Usa los hechos compartidos de [#99](https://github.com/juancg147-arch/Aire/pull/99), que debe integrarse antes.

## En resumen
Para cada ejercicio, Aire podrá decir por separado qué se ha probado, qué ha salido alguna vez, qué se está consolidando, con qué regularidad, qué se ha vuelto a comprobar y qué se ha llevado a otra situación. Siempre con recuentos y registros a la vista. Sin nota global, sin porcentaje de dominio y sin umbrales nuevos.

Tres capas que no se mezclan:

| Capa | Qué contiene | Dónde |
| --- | --- | --- |
| **Hechos** | Lo registrado y su procedencia | `trainer.mjs`, `exerciseFacts` |
| **Interpretación** | Lo que este documento define. Se recalcula y no se guarda | `progress.mjs`, solo lectura |
| **Propuesta** | Opciones con motivo y registros citados. Juan decide | `evaluateRules`, sin reglas activas |

## 1. Qué ocurre hoy
Reproducido con los casos de `scripts/aire-037-fixture.mjs`. La prueba `check-aire-037` fija estos resultados para que nadie los cambie sin decidirlo.

| Caso | Aire calcula hoy | Motivo |
| --- | --- | --- |
| 96 consolidar 3/3 y 116 explorar 1/2 | Satisfactorio 116, fiabilidad 4/5 | `tempos` y `reliability` no miran la intención |
| Lo anterior y otro día comprobar 96, 3/3 | Se mantiene | Corregido en AIRE-065: antes se comparaba 96 con el 116 explorado |
| 96 consolidado y otro día solo explorar 96 | Sigue por comprobar | Corregido en AIRE-064: antes cualquier intención respondía |
| 96 consolidado y otro día fallar 112 | Sigue por comprobar | Corregido en AIRE-064: antes se leía como pérdida |
| 96 ligado y otro día comprobar 96 con otra articulación realizada | Sigue por comprobar | Corregido en #172: antes se daba por mantenido. El orden del trabajo del mismo día sigue sin contar para el aviso |
| Comprobar 96 con 4 repeticiones previstas en vez de 3 | Sigue pendiente | Para `key` es otra tarea |
| Dos días solo explorando 96, 3/3 y valoración 4 | No propone cambio | Corregido en AIRE-065: antes, +4 BPM o una repetición más |
| Una exploración difícil, valoración 2 | No propone cambio | Corregido en AIRE-065: antes, −4 BPM o una repetición menos |

## 2. Intenciones y evidencia
Las cinco intenciones (explorar, aprender, corregir, consolidar y comprobar) dicen **para qué** se hizo un intento, no cómo salió. Son opcionales. Lo que no la tiene queda «sin indicar» y no se clasifica después.

La unidad es el **intento anotado**: una serie, o el resultado completo si no hay series.

| Concepto | Qué lo demuestra | Qué se muestra | Qué no significa |
| --- | --- | --- | --- |
| Exposición | Cualquier registro en esa condición, aunque no tenga recuento | Días y registros | Que saliera bien |
| Logro puntual | Un intento «Conseguido» o, sin resultado indicado, al menos uno limpio. Con cualquier intención | Fecha, condición y si es declarado o sale del recuento | Que sea estable |
| Aprendizaje en curso | Intentos de aprender o corregir | Sus recuentos, aparte | Consolidación |
| Consolidación | Intentos de consolidar | Limpios/intentos y días | Que ya esté consolidado |
| Regularidad | Consolidar y comprobar, repartidos por días | Una línea por día; cada intención con su suma | Un veredicto: no hay mínimo |
| Retención | Comprobar **otro día**, sin trabajo previo relacionado en esa jornada; o la respuesta expresa «al volver» | Recuento, fecha y días transcurridos | Garantía de permanencia |
| Transferencia | Un resultado en otra condición o variante vinculada, **si se planteó la pregunta** | Las dos condiciones y qué cambia | Que cierre la comprobación original |

**Referencia.** Es un logro o una consolidación con al menos un intento limpio, siempre de un día anterior al retorno. Anotar «consolidar» sin un resultado válido no crea referencia; un 0/3 tampoco, aunque se conserva como resultado.

**Estados de la retención**
- **Sin referencia:** aún no hay nada que comprobar.
- **No reevaluado:** hay referencia y no se ha vuelto a comprobar. No es una pérdida.
- **Solo explorado:** se ha vuelto, pero únicamente explorando. Sigue pendiente.
- **Observado:** se comprobó otro día, pero en esa jornada hay otro trabajo relacionado y no consta cuál fue antes. Se muestra el recuento sin llamarlo retención.
- **Comprobado:** se muestra el recuento o la respuesta, sea bueno o malo.

No existe «perdido».

**Orden dentro del día**
- Las series de un registro sí tienen orden. Comprobar después de aprender, corregir, explorar o consolidar en ese registro es una **respuesta inmediata**.
- Entre ejercicios o sesiones del mismo día, Aire no guarda ninguna hora: la posición en la lista no demuestra el orden real. Por eso se habla de «observado».
- **Trabajo relacionado:** otro registro del mismo ejercicio, de la misma técnica principal o que declare trabajarla en «También trabaja», con o sin instrumento. Unas notas largas en la misma sesión no impiden comprobar un ligado.

**Respuesta «al volver».** Vale para una condición solo si el registro tiene una. Con varias queda sin atribuir y no cierra ninguna.

**Tres situaciones que no se confunden:** «0 de 3» es un resultado; «sin recuento» es un dato que falta; «no reevaluado» es algo que no se ha vuelto a hacer.

## 3. Cinco casos de la auditoría
**A · Explorar por encima.** 96 consolidar 3/3 y 116 explorar 1/2, conseguido.
> **96** · consolidación 3/3, un día · no reevaluado
> **116** · exploración 1/2 · un logro puntual · por comprobar

**B · Volver solo explorando.** Otro día, 96 explorar 2/2 → «Solo explorado». El 3/3 se conserva y la comprobación sigue pendiente. Si Juan responde expresamente «Sigue costando», vale su respuesta.

**C · Sin volver a probar.** 96 sigue «No reevaluado», pase el tiempo que pase y aunque se falle 112.

**D · Terminado a mano.** El cierre no aporta aciertos ni contenido. Se muestra el estado de cobertura (`completo`, `parcial`, `solo-tiempo` o `sin-medicion`) y la procedencia del tiempo, sin deducir nada más.

**E · Calidad y velocidad.** 96 BPM con valoración general 4:
> 96 trabajado · valoración general 4 · sonido y control sin valorar · tempo satisfactorio no declarado

El 96 que hoy deduce Aire se conserva como «deducido por el cálculo anterior».

## 4. Dimensiones por familia
Un solo mecanismo y una tabla pequeña de configuración. Cada familia declara sus ejes **decisivos**, los que definen la tarea. El resto son contexto. No se añade ningún campo.

| Familia (técnica) | Ejes decisivos | Resultados que se leen hoy | Lo que hoy no consta |
| --- | --- | --- | --- |
| Calentamiento (0) | Todos los que consten: no hay una tarea común que permita ignorar alguno | Recuento, sonido, control | — |
| Notas largas (1) | Recorrido, duración, descanso, dinámica | Contenido realizado, marca de cada nota, sonido y control | Estabilidad medida; solo se conoce como valoración |
| Bending (2) | Tempo, registro, duración, descanso | Recuento, sonido, control, dificultad | Excursión y retorno al centro: solo en objetivo o notas |
| Flujo (3) | Tempo, registro, articulación, dinámica | Recuento, sonido, control | Continuidad como dato propio |
| Flexibilidad (4) | Tempo, subdivisión, registro, articulación | Recuento, control, registro realizado | Amplitud en semitonos, salvo por el registro escrito |
| Dedos (5) | Tempo, subdivisión, registro, articulación | Recuento, control | Coordinación como dato propio |
| Articulación (6) | Tempo, subdivisión, articulación, dinámica, registro | Recuento, sonido, control | Ataques realmente ejecutados |
| Escalas, arpegios e intervalos (7) | Tempo, subdivisión, registro, articulación | Recuento, control | Tonalidad y patrón: solo si están en la variante |
| Registro (8) y pedales (9) | Registro, articulación, dinámica, duración, descanso | Las cinco facetas, sonido y control | — |

**Reglas de lectura**
- **Material:** referencia, variante, recorrido y fragmento son decisivos en todas las familias y se comparan uno a uno. Si nadie los indicó, basta la identidad del ejercicio; si constan solo un día, se dice. El número de parte que Aire pone al dividir un bloque por tiempo no es otro fragmento.
- **Realizado antes que previsto.** Si consta la dinámica, articulación o registro realizados, prevalecen.
- **Duración:** más segundos no es progreso por sí solo; se muestra junto a sonido y control.
- **Densidad:** tempo × notas por pulso es una densidad *teórica*. No son ataques ejecutados.
- **Escalas, arpegios e intervalos** se distinguen por el ejercicio y por «También trabaja». No se mezclan aunque compartan técnica.
- **Registro:** alcanzado, controlado, articulado, dinámico y funcional son independientes. Un Mi alcanzado no afirma ninguno de los otros.
- **Resistencia:** no es una técnica en Aire ni equivale a minutos. Se lee comparando calidad, esfuerzo y descansos en la misma tarea.
- **Capacidad secundaria:** contexto. No duplica intentos ni acredita nada.
- **Sin instrumento:** historia aparte. No aporta logros instrumentales.

**A qué se atribuye cada dato.** El tempo, la intención, el recuento y el esfuerzo de una serie son de esa serie. La valoración, el sonido, el control y el esfuerzo general son del registro completo: solo se asocian a un tempo si hubo una única condición e intención. La fatiga se cita como contexto, nunca como causa.

**Recuentos.** Se suman limpios e intentos; no se promedian porcentajes. Si el total y las series se contradicen, se muestran ambos y no cuentan.

## 5. Comparar resultados
Primero, la identidad: mismo ejercicio y misma modalidad. Después, los ejes de su familia.

| Nivel | Cuándo | Para qué sirve |
| --- | --- | --- |
| **Directa** | Coinciden y constan todos los ejes decisivos, y el contexto es el mismo | Antes y después |
| **Parcial** | Ningún eje decisivo difiere, pero falta alguno o cambia el contexto (cualquier otro eje, como el descanso o las repeticiones previstas) | Antes y después, diciendo qué falta o cambia |
| **Orientativa** | Cambia algún eje decisivo, o es una variante vinculada | Describir qué se movió. No dice si es mejor |
| **Insuficiente** | Otro ejercicio sin vínculo, otra modalidad, sin resultado o con recuentos contradictorios | No se compara |

- La respuesta nombra siempre los ejes que cambian, los que constan solo en un lado y los que no constan en ninguno.
- La intención no cambia el nivel: decide en qué recuento entra el intento.
- Si cambian varios ejes, no se atribuye el resultado a ninguno.

**Qué permite concluir.** El nivel no basta: depende de la pregunta.

| Pregunta | Se puede contrastar si | Si no |
| --- | --- | --- |
| **Precisión:** ¿sale igual de limpio? | Es directa o parcial y ningún eje decisivo consta solo en un lado. Es lo único que responde a una comprobación | Queda pendiente |
| **Esfuerzo o regularidad bajo carga:** ¿cuesta menos? | Además, coinciden lo previsto (descanso, sostén y repeticiones), los intentos realizados y la ejecución y el descanso medidos, y ambos esfuerzos constan | Se muestran ambos datos y qué cambió o qué no consta, sin decir que mejora |

Descanso previsto, ejecución y descanso medidos e intentos realizados se muestran por separado. Lo medido nunca cambia el nivel ni la precisión. Sí puede retirar el respaldo al esfuerzo: solo se sostiene si coincide exactamente, porque no hay un margen aprobado para considerarlo igual. Si el previsto no consta en ninguno, se indica. Que coincida el previsto tampoco demuestra la misma carga: si lo medido difiere o no consta, se muestran los valores junto al esfuerzo (`effort`), sin concluir nada de él.

| Ejemplo | Nivel | Se diría |
| --- | --- | --- |
| 96 3/3 con esfuerzo 7, y después 3/3 con 5 | Directa | «Mismo resultado, menor esfuerzo declarado»; si la carga medida no coincide o no consta, se dice |
| 3/3 con esfuerzo 7 y 10 s de descanso, y después 5 y 30 s | Parcial | «Misma precisión. El menor esfuerzo coincide con más descanso» |
| 3 repeticiones previstas y después 4 | Parcial | «Cambian las repeticiones previstas» |
| Primer enlace y segundo enlace | Orientativa | «Otro fragmento»; no se suman |
| 96 hasta Sol5 y 104 hasta Mi5 | Orientativa | «Más rápido y con menos registro» |
| 16 pulsos a 96 y a 80 | Orientativa | «Más lento; cada frase pasa de 10 a 12 s» |
| Notas de 12 s ×4 y de 16 s ×3 | Orientativa | «Más duración y menos entradas; 48 s en ambos» |
| Clarke y Molina | Insuficiente | No se comparan |

**Diferencia con hoy:** `key` separa por descanso y repeticiones previstas en todos los ejercicios. Aquí solo separan donde definen la tarea: notas largas, bending, registro y pedales. `key` no se modifica.

## 6. Intención en la planificación (P1.1)
Hoy solo se puede indicar en cada serie. Un ejercicio sin series no tiene dónde.

**Propuesta, pendiente de autorizar:** un campo opcional `purpose` en el ejercicio previsto, con los mismos cinco valores.
- Planificación: un selector opcional junto a «Objetivo del ejercicio». Vacío por defecto.
- Estudio: aparece ya elegida y se cambia con un toque. Lo previsto queda en el plan original y lo realizado en la sesión.
- La intención de una serie prevalece sobre la del ejercicio.

Comprobado con datos ficticios: la versión publicada acepta y conserva ese campo, el almacenamiento por piezas lo mantiene, y `key` no cambia. Es un dato nuevo en el diario, así que lo decide Juan. **La primera entrega no lo necesita.**

## 7. Hacia las propuestas
De la lectura saldrán **opciones**. Mantener es siempre una de ellas.

| Lo que consta | Opciones |
| --- | --- |
| Solo exploración | Seguir explorando o elegir una condición para consolidar |
| Consolidación sin comprobar | Comprobar dentro del estudio habitual, o mantener |
| Comprobado y objetivo cumplido según Juan | Mantener, variar **un** eje o probar una transferencia |
| Comprobado con dificultad | Concretarla; estrategia técnica, cognitiva o sin instrumento; simplificar un eje; variante |
| La misma dificultad varias veces | Recordar lo que ayudó, o una alternativa de la biblioteca |
| Esfuerzo o fatiga altos | Reducir demanda física, más descanso, o cambiar de día. Es distinto de reducir dificultad técnica |
| Datos insuficientes | Decir qué falta, sin proponer cambio |

- El tamaño del paso lo elige Juan para cada ejercicio. Sin él: «paso sin definir», nunca una cifra inventada. Guardarlo exige otro cambio de datos: las fichas de biblioteca rechazan hoy campos nuevos.
- «Objetivo cumplido» es la respuesta de Juan (`aimMet`), no un porcentaje.
- Las indicaciones pertinentes del profesor tienen preferencia y se citan como suyas.
- Aceptar una propuesta no es un resultado. Su utilidad se mira después, sin afirmar causalidad.

**Periodización.** Cada ejercicio aportará a su semana un estado breve: en exploración, en aprendizaje, en consolidación, por comprobar o comprobado hace *n* días. Así pueden convivir el desarrollo de uno y el mantenimiento de otros. No crea cuotas, ni deuda, ni un objetivo por capacidad.

## 8. En la aplicación
Sin pantallas ni pasos nuevos. Cuando se autorice mostrarlo, iría en el detalle del ejercicio que ya existe en Evolución:

> **96 BPM · Ligado** — Consolidación 3/3 · Por comprobar
> **116 BPM · Ligado** — Exploración 1/2 · Un logro
> *Ver cómo se ha calculado*

Al desplegar: días, registros que se abren al tocarlos, ejes sin indicar y el cálculo anterior con su nombre. Corregir un resultado desde el Historial actualiza la lectura; no se guarda ninguna conclusión.

## 9. Arquitectura
```
exerciseProgress(facts, {question?: {from, to, facts?, linked?}}) → {
  version: 1, exerciseId, practice, off, family,
  conditions: [{axes, unstated, exposure: {days, refs},
    explore, learn, correct, consolidate, check, immediate, unordered, unspecified: {ok, attempts, days, refs} | null,
    uncounted, achievements: [{ref, order, source}], occasions: [{date, purpose, ok, attempts, effort, refs}],
    retention: {state, reference, answers, refs},
    wholeResult: [{ref, rating, quality, control, effort, provenance, content}]}],
  unattributed, conflicts, transfer, legacy: {tempos, reliability, checks}
}
compareConditions(family, a, b, {linked?}) → {level, reason, differs, oneSided, unstated, context, material, supports: ['precision', 'effort'], effort: [a, b],
  exposure: {attempts: [a, b], restPlanned: [a, b], playMeasured: [a, b], restMeasured: [a, b], same: true | false | null}}
```
`linked` lo declara quien pregunta: Aire no deduce que dos ejercicios sean variantes. `reason` explica un «insuficiente» y `material` dice qué componente cambia (referencia, variante, recorrido o fragmento). `refs` identifica cada intento con `sessionId`, `index` y `order`; sin series, `order` es `null`. Cada dato general se cita una vez, con su procedencia: un esfuerzo que sale del máximo de las series no es otra declaración.

| Se reutiliza | Para |
| --- | --- |
| `exerciseFacts`, `periodFacts` | Única fuente. El módulo nuevo no lee el diario |
| `sequence`, `measurements`, `registerKinds`, `offInstrument` | Series, contradicciones, facetas y modalidad |
| `tempos`, `reliability`, `followUps` | Solo como «cálculo anterior» |
| `libraryProfiles` | Más adelante, facetas del material como contexto. Son hipótesis, no resultados |
| `ruleError`, `evaluateRules` | Futuras propuestas |

A cada observación se le añaden, solo en lectura: ejes separados, `returned`, `recheck` y contradicciones de recuento. `condition` no cambia. La pregunta de transferencia llega como parámetro; no se guarda ni se deduce.

## 10. Transición
**El historial no se reescribe, no se reclasifica y no se rellena.** Las dos lecturas salen de los mismos registros: retirar la nueva deja Aire como estaba.

| Cálculo actual | Quién lo usa | Qué se decidirá, regla por regla |
| --- | --- | --- |
| `tempos` | Historial de aprendizaje, hechos | Si un logro explorado puede ser «satisfactorio» |
| `reliability` | Hechos | Separarla por intención |
| `compareLater`, `followUps`, `openCheck` | «Por comprobar», Estudio | **Decidido el 29/12/2026 (AIRE-064):** solo responde comprobar o contestar «al volver» |
| `tempoAdvice` (±4 BPM) | Revisión semanal, series de semanas, sugerencias del plan | **Decidido el 29/12/2026 (AIRE-065):** explorar no cuenta y manda lo anotado; ver [TRANSICION_REGLAS.md](TRANSICION_REGLAS.md). Falta el paso por ejercicio |
| `technicalReview` (+1 s, +2 s, ±1 repetición) | Revisión semanal, series de semanas | Ídem |
| `strongTake`, `reliable`, `loadCaution` | Calidad, carga y semana | Si basta la valoración general cuando hay varias condiciones |

Ninguno cambió con esta especificación. Cada cambio futuro llevará comparación antes y después, versión, motivo y vuelta atrás.

## 11. Entregas

| N.º | Entrega | Necesita de Juan |
| --- | --- | --- |
| **1** | **Evaluación individual:** cálculo de solo lectura (1A) y un bloque plegado en Evolución (1B) | Aprobar el alcance de 1A y 1B |
| 2 | Interpretación multidimensional: qué ejes se movieron, notas largas nota a nota, facetas de registro | — |
| 3 | Comparación a lo largo del tiempo: ventanas, mantenimiento y respuesta tras un descanso | — |
| 4 | Perfiles de biblioteca como contexto | Coordinar con Codex |
| 5 | Estados por ejercicio en la semana | Alcance |
| 6 | Propuestas: fichas con resultado idéntico y, después, reglas nuevas una a una | Autorización expresa (D21-D) |
| 7 | Presentación completa en Evolución | Aprobar el aspecto |

Se recomienda aprobar 1A y 1B juntas: 1A sola no se ve, y 1B permite a Juan comprobar pronto si la lectura le resulta útil.

### Primera entrega
**Condiciones para empezar:** #99 y #103 integrados y alcance aprobado por Juan. Rama nueva desde `main`. Dos PR, revisados por Codex: 1A y, después, 1B.

**Archivos**

| PR | Archivo | Cambio |
| --- | --- | --- |
| 1A | `app/progress.mjs` (nuevo) | `exerciseProgress`, `compareConditions` y la tabla de familias de §4. Funciones puras; no recibe el diario |
| 1A | `app/trainer.mjs` | `observe` añade `axes`, `returned`, `recheck` y `conflict`; `exerciseFacts` añade `technique` y `related`: por jornada, las referencias al trabajo relacionado. Va fuera de cada observación para que siga siendo idéntica en el ejercicio, el periodo y la semana (#99). Solo campos nuevos |
| 1A | `app/result-data.mjs` | `measurements` devuelve además `conflict`: el total contradice las series. Hoy solo consta dentro de un texto de aviso |
| 1A | `scripts/aire-037-fixture.mjs`, `scripts/check-aire-037.mjs` | Contrastar `expected` y añadir los casos pendientes de §12 |
| 1A | `docs/ARQUITECTURA_ENTRENADOR.md` | Una fila en la lista de capacidades |
| 1B | `app/LearningHistory.tsx` | Un bloque plegado, «Por intención y condición». Solo se calcula al abrirlo |
| 1B | `app/progress-text.mjs` (nuevo) | Las palabras de cada estado y recuento, con sus referencias. No calcula ni valora. Avisa si dos esfuerzos no son comparables y nombra el contexto que cambia |
| 1B | `app/trainer.mjs` | Exporta `samePractice`; no cambia nada más |
| 1B | Recorridos | Abrir el bloque y un registro citado, en iPhone y iPad |

**Funciones que se reutilizan**

| Función | Para | No se vuelve a escribir |
| --- | --- | --- |
| `exerciseFacts` | Registros, modalidad, referencias y orden | Lectura del diario |
| `exerciseParameters` | Duración, descanso, repeticiones y recorrido, con los valores por defecto de Aire y lo cambiado en la sesión | Reglas de series con reloj y de notas largas |
| `sequence`, `measurements`, `metricValue` | Series, recuentos y valores ausentes | Conversión de datos |
| `tempos`, `reliability`, `followUps` | Bloque `legacy`, sin tocarlo | Cálculo anterior |
| `drill` de Evolución (1B) | Abrir los registros citados | Navegación |

**Contratos que se conservan**
- **Diario:** ni campos nuevos ni escrituras. Nada de lo calculado se guarda ni se exporta.
- **Hechos de #99:** ningún campo existente cambia de nombre, valor o significado. `condition` sigue siendo `key`.
- **`measurements`:** `values`, `warnings`, `info`, `peak`, `mixed` y `blocked`, idénticos.
- **Cálculos actuales:** `key`, `tempos`, `reliability`, `followUps`, `compareLater`, `tempoAdvice`, `technicalReview` y `strongTake`, sin cambios. Los 34 `legacy` son la prueba. Después, AIRE-064 cambió `followUps` y `compareLater` por decisión de Juan.
- **Reglas:** `defaultRules` sigue vacío y `evaluateRules` no recibe la lectura nueva.
- **Ajeno:** `app/knowledge/`, la biblioteca, Estudio, la planificación y las notas de la semana.

**Decisiones técnicas tomadas**
1. **Series vacías:** sin intención, tempo, recuento, resultado ni esfuerzo, no cuentan como exposición.
2. **Notas largas:** una condición por recorrido, con la duración, el descanso y la dinámica de cada nota. El contenido sale de `coverage`. La lectura nota a nota queda para la entrega 2.
3. **Textos de registro, articulación y dinámica:** se comparan como están escritos, igual que hoy. Dos escrituras distintas cuentan como diferencia.
4. **Técnica desconocida** (una futura): `family` es `null` y se dice «familia desconocida». Se comparan todos los ejes porque no se sabe cuáles definen la tarea, no porque sea un calentamiento.

**1B, qué se vería.** Dentro del historial de aprendizaje del ejercicio, cerrado al entrar y con el ejemplo de §8. Usa toda la historia del ejercicio y lo dice, aunque el filtro de Evolución sea más corto: una referencia anterior al filtro sigue siéndolo. Sin registros con recuento, resultado o intención, no aparece.

**Vuelta atrás:** revertir cada PR. Retirar 1B no afecta a 1A, y nada guardado depende de ninguno.

### 2A · Qué cambia entre dos condiciones
AIRE-057 · Lote 2A–5 autorizado por Juan el 29/12 ([#110](https://github.com/juancg147-arch/Aire/issues/110)).
```
conditionChange(progress, attempts, from, to) → {level, reason, changes: [{axis, role: 'task' | 'context', from: [], to: [], oneSided, direction: 'more' | 'less' | null}]}
```
- `from` y `to` son posiciones en `conditions`. El nivel es el de `compareConditions`.
- Hay sentido (`direction`) solo entre números: tempo, duración, descanso y repeticiones. En las notas largas, solo si ninguna nota va al revés. Los textos son «distintos», no más ni menos.
- El contexto puede tener varios valores dentro de una condición: se muestran todos y no se da un sentido.
- Nunca se resume en dificultad, carga o mejora. Con varias diferencias se dice que el resultado no se puede atribuir a una sola.
- En Evolución, dentro del bloque de 1B: «Comparar dos condiciones», plegado. Elegir la pareja no se guarda.

### 2B · Notas largas, nota a nota
AIRE-058. `noteFacts(d, b, now)` (`trainer.mjs`) da cada nota de cada registro con sus intentos; `noteProgress(condition, records)` (`progress.mjs`) los reúne por condición y lugar en el recorrido.

| Estado de una nota en un registro | Cuándo |
|---|---|
| `hecha` | Algún intento no descartado llegó a la duración prevista. Mismo criterio que `coverage.mjs`. |
| `corta` | Hay tiempo de un intento no descartado, pero ninguno llegó. |
| `sin-tiempo` | Solo una marca, como «Revisar», sin tiempo. |
| `descartada` / `omitida` | Todos los intentos se descartaron, o la nota se saltó. |
| `no-consta` | Nada anotado. No es una nota fallada. |

- Un descanso de 0 s es un dato; uno sin anotar es `null`. Lo previsto se muestra aparte y nunca se da por hecho.
- El tiempo total del registro no se reparte entre notas. Los tiempos suman solo lo anotado nota a nota, con los intentos repetidos y descartados, e indican en cuántas notas consta.
- La misma nota dos veces en el recorrido son dos notas.

### 2C · Registro, por separado
AIRE-059. `registerProgress(facts, records)` lee las cinco facetas de `registerKinds`. Anotar una no dice nada de las otras, y una sin anotar no es un fallo.

| Información | De dónde sale |
|---|---|
| Llegar | La nota anotada en cada faceta. La última y la más aguda se muestran por separado. |
| Repetir | En cuántos días se anotó esa nota en esa faceta. |
| Permanecer | La vez más larga que consta en notas largas a esa altura, sin intentos descartados. No dice cómo sonó. Su registro se abre desde la misma línea, aunque sea de otro día. |
| Regresar | **No se registra.** «Al volver» habla de retomar un pasaje, no de bajar del agudo. Añadirlo sería un dato nuevo y lo decide Juan. |

El registro previsto, escrito como texto («Do4–Sol5»), no se interpreta ni cuenta como nota alcanzada.

### 3 · A lo largo del tiempo
AIRE-060. `periodProgress(facts, {from, to})` lee un periodo elegido por Juan con las mismas cuentas de 1A. Las 4 y 12 semanas son atajos para mirar, no plazos. El periodo no se guarda.

| Pregunta | Respuesta |
|---|---|
| Qué se comprobó | Las vueltas otro día dentro del periodo, medidas desde su último resultado favorable, aunque sea anterior. Si ese día hubo otro trabajo relacionado y no consta el orden, no cuenta como comprobación: va aparte o, si la condición tiene además una vuelta válida, señalada en la misma línea. |
| Qué se mantuvo | «Se mantuvo» solo si Juan anotó «Conseguido» o «Se conserva». Con recuentos se dan los recuentos. |
| Qué no se volvió a tocar | Condiciones anteriores sin registro en el periodo, con su última fecha. Es un hueco, no una pérdida. |
| Qué pasó tras una pausa | Los días seguidos sin registro más largos con la vuelta dentro del periodo; antes y después, solo en la misma condición. |

- Un registro es una sola vuelta: si trae recuento y respuesta «al volver», se leen juntos.
- No hay un umbral de días para llamar pausa a un hueco, ni se dice por qué ocurrió: puede haber estudio sin anotar.
- Un periodo pasado se lee sin lo que vino después.

### 4 · Biblioteca como contexto
AIRE-061. En «Dificultades y estrategias», si la misma dificultad consta en dos días o más, un desplegable enseña lo que documenta Biblioteca de ese material: `materialContext(libraryProfiles(d), id)` (`app/material-context.mjs`).

- Muestra qué trabaja y qué exige según la hipótesis de Aire, los materiales vinculados con su razón y su aviso, lo que falta por cotejar y si la página está confirmada en la copia de Juan.
- No interpreta el texto de la dificultad, no la explica con el material y no propone sustituirlo. Un vínculo no es una equivalencia.
- «Repetida» es la misma, escrita igual, en días distintos y dentro del periodo elegido. No es un umbral pedagógico ni activa nada.
- Una variante propia dice de dónde viene y no hereda lo documentado. Sin perfil, se dice que Biblioteca aún no lo describe.
- El entrenador (`trainer.mjs`) sigue sin leer los perfiles.

### 5 · Estado de cada ejercicio en la semana
AIRE-062. `weekStates(d, {start, end}, now)` (`app/week-states.mjs`) da el estado de cada condición trabajada en una semana. Se lee a fecha del final de esa semana: una semana pasada no sabe lo que vino después. En la revisión semanal, plegado: `app/WeekStates.tsx`.

| Estado | Cuándo, en este orden |
|---|---|
| Comprobado hace *n* días | Consta una vuelta otro día. El resultado se muestra: «Sigue costando» también es una comprobación. |
| Por comprobar | Al consolidar quedó un resultado que sirve de referencia, y no consta una vuelta otro día. Un recuento contradictorio no sirve. |
| En exploración, en aprendizaje, en consolidación | La última intención anotada. Corregir forma parte del aprendizaje; un logro explorando sigue siendo exploración. |
| Comprobación sin resultado anterior | Se anotó «comprobar» sin nada previo con lo que medirlo. |
| Sin intención indicada | No consta para qué se hizo. |

- Es por condición, sin una fase única del ejercicio.
- Solo aparecen ejercicios con registro esa semana. Lo que no se tocó no se convierte en deuda, y nada entra en el reparto ni en las propuestas.

## 12. Aceptación de la primera entrega
Cada caso de `aire-037-fixture.mjs` lleva su resultado actual (`legacy`) y el exigido (`expected`). Los 32 se han validado con un prototipo desechable, que no está en el repositorio. Otros dos casos de notas largas fijan solo el cálculo actual (+1 s y +2 s).

| Escenario | Casos | Origen |
| --- | --- | --- |
| Exploración conseguida y fallida | `exploracion-lograda`, `exploracion-fallida` | A · P26-02 · S29-02 |
| Comprobar después de explorar | `comprobado-tras-explorar` | A · AI-01 |
| Retorno exploratorio y respuesta expresa | `retorno-explorando`, `respuesta-al-volver` | B · P26-04 |
| Ausencia de reevaluación | `sin-reevaluar` | C |
| Consolidación y regularidad | `regularidad`, `doce-semanas` | P26-03 · doc. 29 |
| Respuesta inmediata o de otro día | `respuesta-inmediata`, `comprobar-antes-de-corregir`, `doce-semanas-inmediata` | S29-03 |
| Terminado a mano; datos desconocidos; cero | `cierre-manual`, `cero-y-ausente`, `dato-en-un-solo-lado`, `recuento-contradictorio` | D · P26-03 · P26-06 |
| Solo valoración general | `solo-valoracion` | E |
| Una dimensión sube y otra baja | `mas-rapido-menos-registro`, `menos-esfuerzo` | P26-05 · P26-07 |
| Otra condición o contexto | `otra-articulacion`, `otras-repeticiones` | P26-04 |
| Fatiga | `fatiga` | Doc. 23, E15 |
| Registro anterior | `registro-antiguo` | #91 §6 |
| Otro fragmento; bloque dividido por tiempo | `otro-fragmento`, `bloque-dividido` | Revisión de #103 |
| Menos esfuerzo con más descanso | `menos-esfuerzo-mas-pausa` | Revisión de #103 |
| Otro trabajo de la misma técnica, el mismo día o antes | `intervencion-misma-sesion`, `intervencion-otro-dia`, `otra-tecnica-misma-sesion` | Doc. 29, E19/E20 |
| Respuesta general con dos tempos | `volver-con-dos-tempos` | Revisión de #103 |
| Práctica sin instrumento | `sin-instrumento` | S29-03 |
| Reglas que leen la exploración | `subida-explorando`, `bajada-explorando` | AI-02 |

Con el módulo se añaden en `check-aire-038`, porque necesitan varios ejercicios o los hechos de #99: variante vinculada, cambio de ejercicio, transferencia con y sin pregunta, facetas de registro, solo tiempo con 300 s de descanso, capacidad secundaria y contenido parcial.

**También se exige:**
1. Los cálculos actuales dan lo mismo antes y después, y el diario no cambia.
2. Cada recuento cita registros existentes, sin repetir ninguno.
3. La prueba falla si se mezcla la exploración, si se promedian porcentajes o si explorar cierra una comprobación.
4. Ningún texto dice «perdido», «dominado» ni da una puntuación.
5. Con los campos nuevos, los hechos de #99 dan lo mismo en todo lo anterior: se compara cada observación sin ellos.
6. Cada decisión técnica de §11 tiene su caso.
7. Las diez técnicas y una desconocida dan una lectura, sin errores ni ejes inventados.
8. **1B:** cerrado al entrar; cada recuento abre sus registros; corregir uno desde el Historial actualiza la lectura; nada se desborda en iPhone ni iPad; el resto de Evolución no cambia.

## 13. Riesgos y puntos para revisar
- **Pocas intenciones anotadas.** Casi todo el historial quedará «sin indicar». Es correcto, pero la lectura será útil sobre todo desde que se empiecen a usar. La propuesta de §6 lo facilita.
- **Ejes decisivos por familia.** Son una propuesta técnica basada en las investigaciones 13 a 17 y 26. Conviene que Codex la contraste.
- **Texto libre.** «Do4–Sol5» y «Do4 a Sol5» parecen distintos. Se comparan literalmente y se muestra la diferencia; no se interpretan.
- **«Observado» será frecuente.** Si en una sesión hay dos ejercicios de la misma técnica, Aire no puede saber cuál fue primero. Guardar el orden real sería un dato nuevo y necesitaría la autorización de Juan.
- **Trabajo relacionado.** Usar la técnica y «También trabaja» es un criterio amplio y prudente: puede marcar como «observada» una comprobación que sí fue la primera.
- **Notas largas.** La primera entrega muestra contenido y valoración, no un recuento por nota.
