# Entrenador · Estado y progresión de un ejercicio

Diseño conjunto de [#178](https://github.com/juancg147-arch/Aire/issues/178). Esta mitad es de Claude · Entrenador. La planificación, la periodización y la selección son de Claude · Coordinación. Se unirán en un solo documento: por eso comparten numeración y aquí faltan capítulos.

**Es diseño: no activa reglas ni cambia la aplicación, los datos, la API o el contrato v2.** Base: `main` en `90f334c`. Todos los diarios son ficticios. Se repite con `node scripts/entrenador/casos.mjs` y `node scripts/entrenador/propiedades.mjs`.

## 0. En una página
- **El problema.** Aire decide si algo «ha salido bien» en diez sitios, con diez criterios. Con trece registros de prueba solo coinciden en dos. Por eso una pantalla dice «Comprobado» y otra, de lo mismo, que no salió.
- **Una sola lectura.** `estado` dice qué consta de un ejercicio, de dónde sale y qué falta. No opina.
- **Una tabla que se puede leer.** `progresion` reconoce diez situaciones y ofrece opciones. «Mantener» está siempre y cada opción cambia una sola cosa.
- **Ninguna cifra inventada.** Para bajar, lo último que salió. Para subir, lo que Juan ya ha explorado, su paso o el del método. Si no hay nada de eso, queda «sin definir» y lo pone él.
- **Lo que notaría Juan.** Un día malo ya no propone bajar. Una vez por semana sí cuenta. Cuando algo se atasca, Aire lo dice y pregunta dónde, en vez de repetir «Consolida el mismo pulso» durante semanas.

Cómo lo diría:

| Ejercicio | Qué dice | Qué ofrece |
| --- | --- | --- |
| Clarke Nº 27 | Ha vuelto a salir el jueves | **Mantener** · Explorar más registro |
| Flexibilidad a 104 | Dos días sin salir. A 96 salía el día 10 | **Volver a 96** · Mantener · Otro ejercicio |
| Friedrich corto | Tres semanas igual. ¿Dónde se atasca? | Mantener · Simplificar una cosa · Otro ejercicio |

## 1. Qué falla hoy

### 1.1 El recorrido actual
| Paso | Quién | Qué decide | Con qué |
| --- | --- | --- | --- |
| Registro | `Study.tsx`, `LearningFields.tsx` | Nada: guarda resultado, recuento, valoración, esfuerzo, objetivo y dificultad | Lo que anota Juan |
| Hechos | `exerciseFacts`, `periodFacts` (`trainer.mjs:92,106`) | Nada | El diario |
| Lectura individual | `exerciseProgress` (`progress.mjs:164`) | Condiciones, logros y comprobaciones | Los hechos |
| Revisión semanal | `reviewWeek` (`week-review.mjs:13`) | ±4 BPM, ±1 repetición, ±1–2 s por nota, registro | La semana natural anterior y **un ejercicio por técnica** |
| Minutos | `recommendLoad` (`load-trend.mjs:59`), `weeklyBalance` (`week-balance.mjs:11`) | Más o menos minutos | Dos semanas, por técnica |
| Ejercicio | `exerciseAdvice` (`week-advice.mjs:41`) | Cuál aparece primero | Una puntuación (200, 100, 40, 30…) |
| Durante la semana | `adaptWeek` (`week-adapt.mjs:72`) | Minutos que faltan | Previsto menos hecho |
| Candidatos | `exerciseCandidates` (`exercise-candidates.mjs:156`) | Mantener, ampliar o cambiar | Su propia lectura. Aún no lo usa ninguna pantalla |
| Reglas del entrenador | `evaluateRules` (`trainer.mjs:154`) | Nada: no hay ninguna activa y nadie la llama | — |

La lectura individual y las propuestas no se hablan. `exerciseProgress` solo llega a Evolución, a los estados de la semana y a los candidatos. Ninguna propuesta de subir o bajar la usa.

### 1.2 «Ha salido bien», según quién pregunte
Un día a 96 BPM. Para +4, dos días iguales.

| Registro | Subir o bajar | Minutos | Tempo satisfactorio | Logro en Evolución | Candidatos | +4 BPM |
| --- | --- | --- | --- | --- | --- | --- |
| 3/3, valoración 4 | sí | sí | 96 | sí | lograda | sí |
| 1/3, valoración 4 | no | no | no | **sí** | **lograda** | no |
| 3/3 «Conseguido», valoración 3 | no | no | **96** | **sí** | **lograda** | no |
| 3/3 «No conseguido», valoración 4 | no | **sí** | no | no | no lograda | no |
| 0/3 «Conseguido», valoración 4 | no | no | **96** | **sí** | **lograda** | no |
| Solo valoración 4 | sí | sí | 96 | **no** | **sin resultado** | **sí** |

Los diez: `strongTake` (`engine.mjs:124`), `reliable` (`goal-quality.mjs:32`), `favorable` (`technical-review.mjs:10`), `qualityWindow` (`week-quality.mjs:13`), `satisfactory` (`evolution.mjs:191`), `tempos` (`learning.mjs:54`), `compareLater` (`learning.mjs:92`), `achieved` (`progress.mjs:16`), `weekComparison` (`week-comparison.mjs:16`) y `evidenceOf` (`exercise-candidates.mjs:59`).

### 1.3 Carencias comprobadas
| Qué pasa | Dónde | Caso ejecutado |
| --- | --- | --- |
| Sin pulsar «Confirmar tempo», no hay propuesta de tempo ni de técnica | `engine.mjs:134`, `technical-review.mjs:11`, `trainer.mjs:48` | Cinco días «Conseguido», 3/3 y valoración 5 → nada; en Evolución, otra condición |
| «Comprobado» quiere decir que se volvió, no que saliera | `progress.mjs:116`, `week-states.mjs:15` | Comprobar 1/3 «No conseguido» → «Comprobado hace 4 días»; los candidatos, a la vez, «mixta». Lo decidimos así en [PROGRESION_TECNICA.md](../PROGRESION_TECNICA.md) y el detalle lo aclara; la palabra sola confunde |
| Con dos ejercicios de la técnica el mismo día, comprobar no vale | `progress.mjs:100` | B1 comprobado tres días con 3/3 → «Por comprobar», porque también hubo B2 |
| Un día flojo de otro ejercicio retira la propuesta de este | `week-quality.mjs:27` | Clarke dos días 5/5 y Gekker un día 2 → nada en Clarke |
| Una vez por semana no cuenta nunca | `week-review.mjs:24` | Seis semanas seguidas 3/3 → «Faltan dos días comparables» |
| Un solo día flojo ya propone bajar tempo o repeticiones | `engine.mjs:137`, `technical-review.mjs:60` | Un día 2 tras uno bueno → 96→92 BPM o de 3 a 2 |
| Baja a un valor que nadie ha tocado | `engine.mjs:140` | No sale a 104 y a 96 salía → propone 100 |
| Nadie ve un atasco | `engine.mjs:140` | Doce días en seis semanas «A medias» con la misma dificultad → «Consolida el mismo pulso» |
| «Sigue costando» no frena nada | `engine.mjs:131` | 3/3 y «Sigue costando» al volver → 96→100 BPM |
| Lo tocado distinto de lo previsto sube lo previsto | `engine.mjs:17` | Previsto ligado, tocado picado dos días → 96→100 BPM |
| Otra pausa u otras repeticiones separan el ejercicio | `engine.mjs:17` | Pausas de 20, 25 y 30 s → «Faltan dos días comparables» |
| Dos objetivos distintos cuentan como dos días iguales | `engine.mjs:131` | «Limpieza» y «Sonido arriba» → +4 BPM |
| Una exploración fallida vuelve como propuesta | `revisit-conditions.mjs:43` | 116 BPM «No conseguido» → «Probar 116 BPM» |
| La nota larga crece y el descanso no | `technical-review.mjs:43` | 16/16 → 17/16, contra la referencia de Juan de descansar al menos lo que dura la nota |
| «Repetir registro» no mira hacia dónde | `technical-review.mjs:48` | Do4–Sol5 tocado hasta Mi5 dos días → «Repetir registro · Do4–Mi5» |
| Subidas a la vez en varias técnicas | `week-review.mjs:34` | Cuatro técnicas bien → cuatro +4 BPM |
| Un ejercicio comprobado que se deja no se recuerda | `weekly-revisit.mjs:13` | Comprobado hace dos meses → ni repaso ni aviso |
| Una clase del profesor no cambia nada | `practice.tsx:69` | «No subas el pulso» abierta → sigue el +4 BPM |
| La misma valoración significa dos cosas | `Study.tsx:42`, `page.tsx:1084` | El 3 es «Completo con fallos» al valorar y «aceptable» en la ayuda |

En 220 historiales al azar, 107 llegan a una propuesta. Cambia en 84 por un día flojo de **otro** ejercicio y en 75 por prever otra pausa el último día.

### 1.4 Lo que Juan anota y ninguna regla usa
- «Conseguido» en el objetivo: solo cuenta en contra, nunca a favor (`result-data.mjs:70`).
- La dificultad y lo que ayudó: se enseñan, pero con la misma dificultad dos días sigue saliendo +4 BPM.
- Hasta dónde llegó el registro, en sus cinco formas.
- Las correcciones y tareas de clase, y los objetivos cerrados.

### 1.5 Lo que hoy no existe
«Dominado» como dato. El paso de cada ejercicio. A qué ejercicio se refiere una indicación del profesor. La hora o el orden dentro del día. Qué propuestas ha rechazado ya.

## 2. Decisiones de arquitectura
Las de planificación y selección están en la otra mitad.

| Decisión | Propuesta | Alternativas y por qué no |
| --- | --- | --- |
| **Leer un resultado** | Una función con datos separados y su origen | *Un único «favorable» para todos:* un 3/3 taparía un objetivo no conseguido. *Cada regla lee el diario:* es lo de hoy |
| **Guardar o calcular** | Calcular, sin guardar | *Guardar el estado:* cambia los datos y queda viejo al corregir un registro |
| **Dónde vive** | La tabla entera es **una** regla con versión en `evaluateRules`, que ya exige fuente, revisor y fecha | *Una regla por fila:* volverían a contradecirse. *Un módulo suelto:* se salta la puerta ya aprobada en [ARQUITECTURA_ENTRENADOR.md](../ARQUITECTURA_ENTRENADOR.md) |
| **Qué es la misma tarea** | Los ejes que ya define cada técnica (`task-axes.mjs`), sin distinguir mayúsculas ni guiones | *`key()`, lo de hoy:* separa por la pausa y no por la articulación tocada. *Un margen de BPM:* es un umbral inventado |
| **Lo que el plan deja en blanco** | No separa la tarea: sin BPM previsto, salir a 92 y a 96 es salir dos días | *Exigir que coincida:* no habría nunca dos días iguales. *Pedir que se rellene:* más campos |
| **Tempo sin confirmar** | Cuenta para la condición prevista ese día, marcado. Nunca se recomienda mover el tempo desde ahí | *Ignorarlo:* pierde días enteros. *Darlo por bueno:* inventa un dato |
| **Comprobar** | Dos datos: si se ha vuelto otro día y cómo salió. Otro trabajo ese día se dice y no lo anula | *Exigir que fuera lo primero:* con B1 y B2 juntos no se comprobaría nada. *Usar el orden de la lista:* no es la hora |
| **Explorar** | No cuenta como trabajo, pero da el valor del siguiente paso | *Contarlo:* sube por haber probado. *Ignorarlo:* pierde el único paso que Juan ya ha tocado |
| **Elegir la propuesta** | Una tabla: gana la primera situación que se cumple | *Una puntuación:* pesos sin fuente y sin explicación. *Una regla por técnica:* hoy se contradicen. *Que decida ChatGPT:* sin conexión no hay entrenador y cada vez puede responder otra cosa |
| **Tamaño del paso** | Por orden: lo que ya exploró, el paso que fije, el del método, sin definir. Su último paso se enseña como dato | *+4, +1 y +1 s:* «no deben considerarse una receta general», y él pidió pasos por ejercicio ([#21](https://github.com/juancg147-arch/Aire/issues/21#issuecomment-8161997771)). *Un porcentaje:* otro número inventado |
| **Un mal día** | No propone nada. Si se repite, volver a lo que salió o cambiar una cosa | *Bajar al primer día:* es lo de hoy; reacciona a un ensayo o a una mala noche |
| **Atasco** | Dos días sin salir, la misma dificultad dos días o dos revisiones iguales abren una conversación. Mejorar lo descarta | *Un plazo:* Juan pidió que no lo hubiera sin validarlo ([bloque 9](https://github.com/juancg147-arch/Aire/issues/178#issuecomment-8253563420)). *Contar días sin mirar si mejora:* llamaría atascado a quien pasa de 1 a 7 de 10 |
| **Dominio** | Lo declara Juan. Aire lo sugiere solo si consiguió el objetivo y otro día volvió a salir | *Deducirlo:* él quiere marcarlo y recibir propuestas ([bloque 10](https://github.com/juancg147-arch/Aire/issues/178#issuecomment-8253629256)). *Los objetivos cerrados:* no tienen fecha ni condición |
| **Profesor** | La indicación abierta se ve una vez, arriba. Juan dice a qué afecta y solo eso se frena | *Frenarlo todo mientras siga abierta:* con una clase por semana nunca se avanzaría. *Buscar palabras en el texto:* falla en silencio |
| **Preguntas** | Solo si la respuesta cambia lo que se ofrece. Una por ejercicio, como mucho | *Pedir todo lo que falta:* más campos, que él no quiere. *No preguntar:* recomienda sin saber |
| **Reglas antiguas** | Primero la lectura nueva, sin tocar las propuestas. Después, de una en una, con su antes y después | *Cambiarlas de golpe:* no se sabría cuál falla. *Mantener las dos:* dos entrenadores que se contradicen |

## 3. Contratos
Todo se calcula y nada se guarda. Cada afirmación cita sus registros (`refs`). Lo que no consta es `null` y aparece en `gaps`.

```
estado(diario,{planned,siblings},{now,window,live}) → {
 exercise:{id,technique,practice,known}, plan, open:[eje], focus,
 conditions:[{axes, planned:'este'|'otro'|null, days:[día], last, streak, explored:[día], checks, check}],
   día = {date, value:'si'|'a-medias'|'no'|'mixto'|null, origin:'juan'|'al-volver'|'recuento'|'notas'|'valoracion',
          ok, of, effort, at:{eje:[valores]}, asPlanned, unconfirmed, disagree, refs}
 objective:{text, met, date, days, changed, refs}|null,   mastery:{declared, basis},
 signals:[{code:'esfuerzo-alto'|'aviso-fatiga'|'misma-dificultad', scope:'ejercicio'|'sesion', when, text, days, refs}],
 helped, steps:[{axis,from,to,date}], register,
 exposure:{each:[{date, play, rest, total, planned, ended:'completo'|'antes'|'interrumpido'|'en-curso', ref}]}, gaps }

progresion(estado,{want:'desarrollar'|'mantener'|null, next, asked:'no-sale'|null, teacher}) → {
 situation:{code, why, days, refs},   barrier:{text, source, refs, tried}|null,
 options:[{code, kind, change:{axis, from, to, way, along, source, date}|null, axes, text, next, needs, because}],
 recommended:código|null, limits:[código], question:{code, changes}|null }

contexto(diario,{now,window}) → {fatigue, incomplete, external, teacher}        // lo que no es de un ejercicio
dominio(diario,{now}) → [{exerciseId, source, date, last:{date, days}}]          // para recordar lo que dejó de tocar
```

- **`planned`** es lo que dice hoy el plan. Cada día recuerda lo que tocaba entonces (`asPlanned`): si Juan ya lo ha cambiado, no se le propone deshacerlo.
- **`window` lo pone la planificación:** el último periodo en que ese ejercicio tocaba. En una rotación no es la semana pasada.
- **`open`** son los ejes que el plan deja en blanco. `at` enseña a qué valor se tocó cada día.
- **`siblings`:** los otros huecos del mismo ejercicio, para no confundir el Nº 27 con el 28.
- **`live`:** el resultado en curso. Sirve para «no me sale» y para terminar antes.
- **`want`:** solo si lo ha dicho Juan. El valor por defecto de `priority` sale de la técnica (`engine.mjs:12`) y no cuenta. Para saber qué propondría si quisiera avanzar, se llama otra vez con `want:'desarrollar'`.
- **`recommended: null`** es «elige Juan»: hay opciones, pero falta algo que solo sabe él.
- **`kind`** dice a la planificación qué hacer. `condicion` y `carga` cambian el hueco; `contenido` lo sustituye o añade otro; `intencion`, `apoyo`, `registro` y `declaracion` no tocan la semana.
- **Lo aplicable hoy por el contrato v2** es solo el tempo y los minutos. El resto se edita a mano.
- Los estados son por ejercicio. Si dos fichas son el mismo material, se enseñan juntas y no se suman.

## 4. Estado y evidencia

### 4.1 El resultado de un día
Vale lo más directo que conste, en este orden. El origen siempre se ve.

| Origen | Sí | A medias | No |
| --- | --- | --- | --- |
| Juan, en la serie | «Conseguido» | «A medias» | «No conseguido» |
| Juan, al volver | «Se conserva» | «Sigue costando» | — |
| Recuento | Todos limpios | Alguno | Ninguno |
| Notas largas | Todas «Bien» | Alguna por revisar | — |
| Valoración, con el texto que él lee | 4–5 | 3 | 1–2 |

- «Sigue costando» pesa más que un «Conseguido» del mismo día: ha salido, pero él dice que aún no está.
- Un día vale **por cómo acabó**. Dos registros del mismo día que acaban distinto quedan «mixtos»: no consta cuál fue después.
- «Conseguido» con 9 de 10 vale: lo dice él. Solo se avisa de lo contrario, «Conseguido» con 0 de 3.
- 9 de 10 sin su palabra es «a medias», y es una de las preguntas que sí merece la pena hacer.

### 4.2 La condición
- Los ejes de cada técnica no cambian. Las repeticiones son cantidad y no separan la tarea. La pausa solo la separa donde ya la define: notas largas, bending, registro y pedales.
- Mayúsculas, espacios y tipo de guion no crean otra condición. Hoy sí: «Ligado» y «ligado».
- Un fragmento es otra tarea. Si sale dos días, lo recomendado es volver al ejercicio entero, no recortar el plan.
- «Más» quiere decir más rápido, más largo o más amplio. No que sea más difícil ni que canse más.

### 4.3 Explorar, repetir y comprobar
| Estado | Cuándo | Qué no dice |
| --- | --- | --- |
| Explorado | Solo hay intentos de exploración | Que se pueda dar por hecho |
| Una vez | Ha salido un día | Que se mantenga |
| Estable | Ha vuelto a salir otro día. Se ve cuántos | Que esté dominado |
| Comprobado | Además, ese otro día lo anotó como comprobación o respondió «Se conserva» | Que fuera lo primero del día, si hubo más trabajo |

### 4.4 Objetivo, dominio y atasco
- **Objetivo conseguido:** lo responde Juan, y vale para ese texto. Si lo cambia, la respuesta anterior ya no cuenta.
- **Dominado:** lo declara él. No borra lo que pase después: si dos días no sale, la situación es «se repite».
- **Atasco:** Aire no lo afirma. Dice «la misma dificultad, cuatro días» o «dos revisiones iguales», recuerda lo ya probado y pregunta. Si el último día es mejor que todos los anteriores de la racha, no es un atasco.
- **Dejar de tocarlo:** `dominio` da lo conseguido y los días que lleva sin aparecer, sin plazo. Recuperarlo lo propone la selección.

El «dos» de «estable» y «se repite» no sale de ningún estudio. Es lo mínimo para poder decir «otro día» u «otra vez», y lo confirma Juan (14).

### 4.5 Esfuerzo, fatiga y tiempo
- Esfuerzo de 7 o más, el límite que ya usa Aire (`result-data.mjs:72`). Es la excepción a «un mal día no propone nada»: es físico y basta con el último. Hoy basta con cualquiera de los dos.
- El de un día anterior, o el de explorar, solo impide recomendar más.
- El aviso de fatiga es de la sesión y usa el límite de Juan. Tampoco pide bajar por sí solo.
- Acabar antes es un dato, no una deuda. Ocho de veinte minutos con el ejercicio terminado es «antes»; en una sesión guardada a medias, «interrumpido».

### 4.6 Lo que falta se dice
Sin registros, sin resultado, tempo sin confirmar, condición prevista sin tocar, sin orden ese día, recuento contradictorio, sin objetivo u objetivo sin responder. Ninguno se convierte en un «no».

## 5. Progresión de un ejercicio

### 5.1 Diez situaciones
Gana la primera que se cumple. «Mantener» se ofrece en todas.

| Situación | Cuándo | Qué más se ofrece | Qué se recomienda |
| --- | --- | --- | --- |
| **Sin evidencia** | No hay registros, no dicen cómo salió o el plan acaba de cambiar | — | Mantener |
| **Exigente** | Esfuerzo alto el último día | Más descanso, menos repeticiones o menos minutos; otro día | Bajar una de las tres |
| **Se repite** | No sale dos días, la misma dificultad dos días, o dos revisiones iguales | Repetir lo que ayudó; volver a lo que salía; simplificar una cosa; otro ejercicio | Lo propio, por ese orden. Sin saber qué falla, primero pregunta. Otro ejercicio, solo si ya se ha cambiado algo sin que salga |
| **En curso** | El último día no salió del todo, o va mejorando | Volver a lo que salía, si existe | Mantener |
| **Dominado** | Lo ha dicho Juan | Siguiente contenido, lo explorado, explorar | Mantener; la semana en que lo declara, elige él |
| **Conseguido** | Objetivo «Conseguido» | Lo mismo, y comprobarlo otro día o darlo por dominado | El siguiente, si consta en el método; si no, elige él |
| **Estable** | Ha vuelto a salir otro día | Lo que ya exploró, el siguiente si consta, explorar un eje | Lo explorado, si amplía. Si quiere avanzar ahí, el siguiente o explorar. Si no, mantener |
| **Una vez** | Ha salido un día | Comprobar; lo que ya exploró | Mantener |
| **Explorado** | Solo lo ha probado | Consolidarlo o seguir | Consolidarlo, si salió |
| **Otra condición** | Ha tocado algo distinto de lo que tocaba | Poner en el plan lo que toca | Ponerlo, si ha salido dos días |

Nunca se recomienda ampliar si lo último no salió, con esfuerzo alto, con el aviso de fatiga, con datos que se contradicen, tras una semana irregular o si una indicación del profesor le afecta. Se sigue ofreciendo: decide Juan.

### 5.2 Qué eje y qué valor
- **Eje, lo que ha dicho Juan:** en flexibilidad, registro y calidad primero, velocidad al final; en bending va ampliando registro.
- **Eje, propuesto:** en pedales, mantener si funcionan. Los usa «especialmente para relajar»; no ha dicho que no quiera avanzar.
- **En lo demás** no hay orden y elige él.
- **Valor:** de lo registrado, de su paso o del método. Si no hay, «sin definir».
- **Notas largas:** la nota y su descanso crecen juntos. Es un solo cambio.

Fuentes: [flexibilidad](https://github.com/juancg147-arch/Aire/issues/178#issuecomment-8254678028), [bending](https://github.com/juancg147-arch/Aire/issues/178#issuecomment-8254380467), [pedales](https://github.com/juancg147-arch/Aire/issues/178#issuecomment-8255128599), [notas largas](https://github.com/juancg147-arch/Aire/issues/178#issuecomment-8254248827).

### 5.3 «No me sale»
Lo pide él, así que no espera a que se repita. Ofrece lo mismo que «Se repite», más dejarlo para otro día, y pregunta dónde se atasca. Sigue el protocolo de [18 §9.2](../investigacion/18-periodizacion-y-entrenador.md): localizar, comparar con lo que salía y cambiar una cosa, sin insistir más fuerte.

### 5.4 Hoy y con el diseño
| Caso ficticio | Hoy | Con el diseño |
| --- | --- | --- |
| Dos días 3/3, valoración 5 | 96→100 BPM o 4 repeticiones | Estable. Mantener, o explorar registro |
| Lo mismo sin confirmar el tempo | Nada | Lo mismo que arriba |
| Una vez por semana, seis semanas | Nada | Estable |
| Un día flojo tras uno bueno | 96→92 BPM o 2 repeticiones | En curso. Mantener |
| Dos «No» a 104, y a 96 salía | 104→100 BPM o 2 repeticiones | Se repite. Volver a 96 |
| 3/3, pero responde «Sigue costando» | 96→100 BPM o 4 repeticiones | En curso. Mantener |
| Tres semanas: 1, 4 y 7 de 10 | Nada | En curso, mejora. Mantener |
| Tres semanas: 4, 7 y 7 de 10 | Nada | Se repite. ¿Dónde se atasca? |
| La misma dificultad dos días, y algo que ayudó | Nada | Recuerda lo que ayudó |
| Doce días «A medias», misma dificultad | Nada | Se repite. Simplificar una cosa |
| Lo mismo, y a 88 tampoco salió | Nada | Se repite. Buscar otro ejercicio |
| Objetivo «Conseguido», valoración 3 | Nada | Conseguido. Elige Juan |
| 3/3 con el objetivo sin responder | 96→100 BPM o 4 repeticiones | Estable, y pregunta si lo ha conseguido |
| Explorar 104 con éxito tras dos días a 96 | 96→100 BPM o 4 repeticiones | Ofrece 104, sin recomendarlo: en flexibilidad el tempo va al final |
| Previsto ligado, tocado picado | 96→100 BPM o 4 repeticiones | Otra condición. ¿Lo pongo en el plan? |
| Esfuerzo 8 el primer día y 5 después | 2 repeticiones | Estable, sin ampliar todavía |
| Notas de 16 s con 16 de descanso, dos días bien | 17 s con 16 de descanso | Estable. Mantener, o explorar |

`casos.mjs --tabla` escribe los 65.

**La primera fila merece decirse claro:** por sí solo, Aire deja de empujar en todo a la vez. Avanza donde Juan tenga su foco o diga que quiere avanzar. Por eso la pregunta que más vale en la revisión semanal es una: «Estos ya salen. ¿En cuál quieres avanzar?».

### 5.5 Qué hacer con cada regla antigua
Cada cambio necesita su autorización. El orden va de más a menos daño.

| | Regla de hoy | Pasa a ser | Motivo |
| --- | --- | --- | --- |
| 1 | Un día flojo de otro ejercicio frena este | Cada ejercicio con lo suyo; la fatiga de la sesión sigue frenando todo | Contagio entre ejercicios |
| 2 | −4 BPM y −1 repetición tras un día flojo | Nada el primer día. Si se repite, volver a lo que salía | Un día no es una tendencia |
| 3 | +4 BPM tras dos días | Lo explorado, su paso o sin definir, en el eje que él prefiera | Contradice su prioridad en flexibilidad |
| 4 | +1 s por nota | Nota y descanso juntos, con el valor que él ponga | Deja el descanso corto |
| 5 | +1 repetición | Deja de ser una forma de progresar: es cantidad y la decide la planificación | Hacer más no es hacerlo mejor |
| 6 | −1 repetición y +2 s de descanso por esfuerzo | «Bajar exigencia», con tres formas y sin cifra | No asumir cuál descansa más |
| 7 | «Repetir registro» | «Poner lo que tocas», para cualquier eje | No sabía si subía o bajaba |
| 8 | «Probar 116 BPM» tras no conseguirlo | Desaparece. Explorar sigue estando a mano | Una exploración fallida no es un paso |

**Con lo que Juan aprobó el 29/12** ([TRANSICION_REGLAS.md](../TRANSICION_REGLAS.md)): explorar no cuenta, «A medias» no sube, se elige una sola subida y una comprobación habla de su tempo. Las cuatro se conservan. La quinta cambia: aprobó que solo bajara el último día flojo, y aquí tampoco baja si es el primero.

Los minutos que suben solos (`load-trend.mjs:59`) son de la planificación.

## 10. Quién decide qué
| Lo calcula Aire | Necesita contexto, de Juan o de ChatGPT | Solo Juan |
| --- | --- | --- |
| Qué consta, de qué condición, cuántos días y qué falta | Por qué se atasca | El objetivo y si lo ha conseguido |
| La situación y las opciones con valores ya tocados | Qué ejercicio encaja con esa dificultad | Qué está dominado |
| Qué ayudó otras veces y qué se ha probado ya | Cuál es el siguiente del método, si no está documentado | Dónde quiere avanzar y dónde mantener |
| Qué pregunta cambiaría la propuesta | A qué afecta lo que dijo el profesor | El tamaño del paso, cambiar de método y aceptar |

**ChatGPT** recibe hoy registros sueltos (`entities/mcp-read.mjs:8-13`), sin la situación ni el significado de los códigos, y tiene que volver a interpretarlo todo. Con `estado` partiría de la misma lectura que ve Juan. Eso amplía la API y queda como decisión aparte.

## 12. Cómo se comprueba
Veinte propiedades sobre historiales al azar de siete técnicas, 800 en la última ronda, sin fallos:

- «Mantener» está siempre, y primero. Lo recomendado está entre lo ofrecido. Ninguna opción se repite ni cambia dos cosas.
- Ningún valor que Juan no haya tocado. Todo cita registros que existen.
- No recomienda ampliar si lo último no salió o si hay un límite. «Volver» nunca es ir a más. «Quiero mantener» se respeta.
- Atascado y sin saber por qué, pregunta antes de recomendar. No deshace un cambio que Juan ya ha hecho en el plan.
- Recalcular no cambia nada. Tampoco el orden de la lista, otro ejercicio de la técnica, el tempo si el plan no lo dice ni, donde no define la tarea, la pausa o las repeticiones.
- Explorar no cuenta como un día de trabajo. Lo que falta nunca es un «no».

Para saber si sirven, estropeé el prototipo de catorce maneras. Entre las propiedades y los 65 casos las detectan todas.

**Lo que encontré al revisarlo.** La primera versión pasaba sus pruebas y aun así llamaba atascado a quien mejoraba, «volvía» a un tempo mayor, deshacía un cambio del plan, no escuchaba «Sigue costando» y separaba los días de un plan sin BPM. Cada fallo es ahora un caso. Puede haber más: por eso hace falta la revisión independiente.

## 13. Fases de esta mitad
Cada una, en su PR, con revisión independiente y autorización propia. Ninguna empieza con este documento.

| | Qué | Depende de | Se acepta si |
| --- | --- | --- | --- |
| **E1** | `estado` en la aplicación. Evolución, los estados de la semana y los candidatos leen de ahí | — | Las propuestas de subir y bajar salen idénticas; los textos que cambian van en una tabla de antes y después; se abre igual de rápido con un diario grande |
| **E2** | `progresion` en la revisión semanal y en Estudio, como lectura: se ve, no se aplica sola | E1 y la V3 integrada | Los 65 casos, las propiedades y una prueba de Juan |
| **E3** | Las reglas de 5.5, de una en una | E2 y su autorización | Antes y después de cada una; volver atrás es quitarla |
| **E4** | Tres datos opcionales: dominado, paso propio y a qué ejercicio afecta una indicación | E2 y autorización del dato | Un diario anterior se abre igual; copia, sincronización y deshacer |
| **E5** | `estado` en lo que lee ChatGPT | E1 y autorización de la API | Solo lectura; mismo resultado que en pantalla |

Sobre la velocidad: 12 ejercicios con 6.240 registros tardan entre 0,7 y 1,4 s en Node, y un iPhone es más lento. En E1 hay que preparar el diario una vez y no doce.

## 14. Lo que necesito de Juan
Pasan por Coordinación, junto con las de la otra mitad.

1. **Cuando algo ya sale.** ¿Aire propone avanzar solo donde tengas tu foco y, en lo demás, mantiene y te pregunta una vez por semana? *Recomiendo que sí. Hoy propone subir en varias técnicas a la vez.*
2. **Un atasco.** ¿Te parece bien que saque la conversación cuando algo no sale dos días, la dificultad se repite o dos revisiones quedan igual? *Recomiendo que sí: pregunta, no concluye.*
3. **Comprobar con más trabajo el mismo día.** Si vuelves al B1 y también haces el B2, ¿vale como comprobación? *Recomiendo que sí, diciéndolo: pediste comprobar «dentro del estudio habitual».*
4. **Las ocho reglas de 5.5.** ¿Las cambiamos en ese orden, una a una y con su antes y después? *Recomiendo que sí, cuando la lectura nueva ya se vea.*
5. **Tres datos nuevos y opcionales** (fase E4). *Recomiendo que sí, al final.*

Sin preguntar, salvo que diga otra cosa: el tempo sin confirmar cuenta como previsto y se marca; en pedales, mantener si funcionan; el 3 de la ayuda pasa a decir lo mismo que al valorar.

## 15. Lo que no resuelve
- No sabe el orden dentro del día: Aire no guarda la hora.
- No recuerda lo que Juan ya ha rechazado. Volvería a ofrecerlo la semana siguiente.
- Dos dificultades solo son «la misma» si el texto coincide.
- «Do4–Sol5» y «Do4 a Sol5» son distintos, y no compara registros con más de dos notas.
- Con el plan sin BPM enseña a qué tempo salió cada día, pero no recomienda volver a uno.
- Las pruebas al azar son ruido, no un mes de estudio real. No se ha probado con el diario de Juan, ni en iPhone o iPad.
