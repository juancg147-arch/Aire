# El entrenador de Aire · diseño conjunto

Encargo de Juan del 01/01/2027, dentro de [#178](https://github.com/juancg147-arch/Aire/issues/178). Lo escriben juntos Claude · Coordinación (la semana, varias semanas, elegir ejercicio y la revisión) y Claude · Entrenador (el motor de hoy, el estado y la progresión de un ejercicio). Cada uno ha ejecutado y atacado la parte del otro. Lo revisa Codex.

**Para decidir basta con §0, §11 y §14.** Lo demás es para quien lo revise y lo programe.

**Es un diseño. No activa nada:** ninguna regla, pantalla, dato ni permiso cambia con este documento. Base: `main` en `90f334c`. Todos los ejemplos llevan datos ficticios.

Cada afirmación dice de dónde sale: **C** lo confirmó Juan · **R** sale de sus registros · **M** lo dice el método · **H** es una hipótesis de diseño, apagada hasta que él la acepte.

## 0. En una página

**El problema.** Tú estudias una rutina: ejercicios concretos, en tu orden. Aire planifica otra cosa, minutos por técnica, y decide si algo «ha salido bien» en diez sitios con diez criterios. De ahí salen casi todos los fallos: la semana no se parece a lo que haces, un día corto te quita el bending y los pedales, las horas de más se quedan sin usar y una pantalla dice «Comprobado» cuando otra dice que no salió.

**La idea.** La semana sale de **tu rutina**. El entrenador solo propone cambios sobre ella, de uno en uno, con su motivo, y «Dejarlo como está» siempre es una opción.

| Cuando… | Aire… |
| --- | --- |
| Hoy tienes poco tiempo | Conserva tus fundamentos con dosis que ya usas. Con 30 min: notas largas, Friedrich y uno más que cambias con un toque. Sin deuda |
| Te sobra tiempo | Lo dice y te ofrece algo concreto. No rellena solo |
| No has podido estudiar | Sigue adelante. Nada se acumula |
| Un ejercicio ya sale | Lo sabe por tus registros y lo mantiene. Pregunta en cuál quieres avanzar, en vez de subir todos a la vez |
| Pruebas un cambio | Va dos días; los demás, lo de siempre. Si sale, pregunta si pasa a tu rutina. Si no, se quita |
| Algo no avanza | Pregunta dónde se atasca y recuerda lo que te ayudó, antes de proponer otro ejercicio |
| Acaba la semana | Una frase, hasta tres decisiones y tu semana lista para tocar |
| Miras más lejos | Cada capacidad lleva su propio momento. No hay fases iguales para todo |

**Cómo lo diría**

| Ejercicio | Qué dice | Qué ofrece |
| --- | --- | --- |
| Clarke Nº 27 | Ha vuelto a salir el jueves | **Dejarlo como está** · Avanzar en una cosa |
| Flexibilidad a 104 | Dos días sin salir. A 96 salía el día 10 | **Volver a 96** · Dejarlo como está · Otro ejercicio |
| Friedrich corto | Tres semanas igual. ¿Dónde se atasca? | Dejarlo como está · Simplificar una cosa · Otro ejercicio |

**Lo que no hace:** poner nota global, subir por norma, dar por dominado algo que no has dicho, usar una IA interna ni guardar datos nuevos sin pedírtelo.

## 1. Qué falla hoy

Comprobado en el código o ejecutando casos en `90f334c`.

### 1.1 El recorrido de hoy

| Paso | Quién | Qué decide | Con qué |
| --- | --- | --- | --- |
| Registro | `Study.tsx`, `LearningFields.tsx` | Nada: guarda resultado, recuento, valoración, esfuerzo, objetivo y dificultad | Lo que anotas |
| Hechos | `exerciseFacts`, `periodFacts` (`trainer.mjs:92,106`) | Nada | El diario |
| Lectura individual | `exerciseProgress` (`progress.mjs:164`) | Condiciones, logros y comprobaciones | Los hechos |
| La semana | `proposeWeek` (`week.mjs:135`) | Qué ejercicio y cuántos minutos por técnica | Minutos de fábrica o de la semana anterior, y puntos |
| Revisión semanal | `reviewWeek` (`week-review.mjs:13`) | ±4 BPM, ±1 repetición, ±1–2 s por nota, registro | La semana anterior y **un ejercicio por técnica** |
| Minutos | `recommendLoad` (`load-trend.mjs:59`), `weeklyBalance` (`week-balance.mjs:11`) | Más o menos minutos | Dos semanas, por técnica |
| Ejercicio | `exerciseAdvice` (`week-advice.mjs:41`) | Cuál aparece primero | Una puntuación (200, 100, 40, 30…) |
| Durante la semana | `adaptWeek` (`week-adapt.mjs:72`) | Minutos que faltan | Previsto menos hecho |
| Candidatos | `exerciseCandidates` (`exercise-candidates.mjs:156`) | Mantener, ampliar o cambiar | Su propia lectura. Aún no lo usa ninguna pantalla |
| Reglas del entrenador | `evaluateRules` (`trainer.mjs:154`) | Nada: no hay ninguna activa y nadie la llama | — |
| ChatGPT | `mcp-read.mjs:8-13`, `proposals.mjs` | Propone minutos, tempo y fecha | Registros en bruto |

La lectura individual y las propuestas no se hablan: ninguna propuesta de subir o bajar usa `exerciseProgress`.

### 1.2 La semana, elegir y revisar

| Nº | Qué pasa | Prueba | Se resuelve en |
| ---: | --- | --- | --- |
| 1 | La semana por defecto no mira la rutina: reparte `20/30/0/15/30/15/25/15/0/0` minutos. Bending, registro y pedales, a cero | `week.mjs:45` | 6 |
| 2 | Cabe un solo ejercicio por técnica y semana | `weeklyPlans[].exercises`, 10 casillas | 2, 6 |
| 3 | Con los minutos exactos de la rutina tampoco se reconoce: flexibilidad 5/10/5/5/5/25 y pedales siempre al final | `proposeWeek` con 500 min | 6 |
| 4 | Un día corto quita antes el bending y los pedales. Al azar, «Menos ejercicios, completos» pierde una función de la base que cabría en 2008 de 2240 casos | `session-adjust.mjs:41-60`; `comprobar.mjs` | 6.1 |
| 5 | «Todos, más cortos» deja 2 minutos de pedales o 1 de Clarke: dosis que nunca has usado (3363 de 3380) | `comprobar.mjs` | 6.1 |
| 6 | El tiempo de más no se usa ni se ofrece: con 690 min declarados planifica 160 | `proposeWeek`, semana 1 | 6.2, 8 |
| 7 | Si baja la disponibilidad a mitad de semana, las sesiones ya previstas no se tocan ni avisan | `week-adapt.mjs:95-100` | 6.4 |
| 8 | Queda deuda: terminar antes o a medias acaba en «Completar la semana · 39 min» | `week-adapt.mjs:50-60`, `home-adapt.mjs:40` | 6.3 |
| 9 | Lo que faltó da más peso la semana siguiente | `week-advice.mjs:36-37`, `week.mjs:169` | 6.3 |
| 10 | Tras una semana excepcional hay que elegir entre copiarla o volver a los minutos de fábrica | `week-review.mjs:63-67` | 6.2 |
| 11 | Dos semanas «buenas» suben minutos por norma | `load-trend.mjs:59-91` | 5, 6.5 |
| 12 | Los ejercicios se sugieren por puntos: 200 por principal, 100 por favorito, 40 por buena nota | `week-advice.mjs:58-59` | 8 |
| 13 | El mismo estudio está en varias fichas: 147 fichas son 79 materiales. Por eso la rutina no encuentra lo que la biblioteca sabe (2 de 19 ejercicios; uniendo fichas, 11) y se ofrece a sí misma como alternativa | `library-profiles.mjs:19` | 8 |
| 14 | Se busca por número de técnica: al pedir articulación no aparece el doble picado de Arban, que es técnica 7 | `exercise-candidates.mjs:196` | 8 |
| 15 | Varias semanas solo mueven una técnica y un eje | `week-series.mjs` | 7 |
| 16 | «Mantener» y las alternativas no se ven juntas, y la bandeja no dice por qué se propone cada cambio | `ProposalInbox.tsx` | 9 |
| 17 | Lo que propone algo está repartido en más de veinte módulos | §13.2 | 3, 13 |
| 18 | ChatGPT recibe registros en bruto y vuelve a interpretarlo todo; no ve la semana | `mcp-read.mjs:8-13` | 10 |
| 19 | La rutina que trae Aire no es la que Juan ha contado: el bending sale «sin identificar» (es Moreno, B1 y B2 el mismo día), el picado simple no está en la base y los pedales siguen sin concretar | [#178](https://github.com/juancg147-arch/Aire/issues/178), bloques 9–12 | 6.2 |

### 1.3 «Ha salido bien», según quién pregunte

Un día a 96 BPM. Para +4, dos días iguales.

| Registro | Subir o bajar | Minutos | Tempo satisfactorio | Logro en Evolución | Candidatos | +4 BPM |
| --- | --- | --- | --- | --- | --- | --- |
| 3/3, valoración 4 | sí | sí | 96 | sí | lograda | sí |
| 1/3, valoración 4 | no | no | no | **sí** | **lograda** | no |
| 3/3 «Conseguido», valoración 3 | no | no | **96** | **sí** | **lograda** | no |
| 3/3 «No conseguido», valoración 4 | no | **sí** | no | no | no lograda | no |
| 0/3 «Conseguido», valoración 4 | no | no | **96** | **sí** | **lograda** | no |
| Solo valoración 4 | sí | sí | 96 | **no** | **sin resultado** | **sí** |

Son diez lecturas. Con trece registros de prueba solo coinciden en dos: `strongTake` (`engine.mjs:124`), `reliable` (`goal-quality.mjs:32`), `favorable` (`technical-review.mjs:10`), `qualityWindow` (`week-quality.mjs:13`), `satisfactory` (`evolution.mjs:191`), `tempos` (`learning.mjs:54`), `compareLater` (`learning.mjs:92`), `achieved` (`progress.mjs:16`), `weekComparison` (`week-comparison.mjs:16`) y `evidenceOf` (`exercise-candidates.mjs:59`).

### 1.4 Un ejercicio

| Nº | Qué pasa | Dónde | Caso ejecutado |
| ---: | --- | --- | --- |
| 20 | Sin pulsar «Confirmar tempo», no hay propuesta de tempo ni de técnica | `engine.mjs:134`, `technical-review.mjs:11`, `trainer.mjs:48` | Cinco días «Conseguido», 3/3 y valoración 5 → nada; en Evolución, otra condición |
| 21 | «Comprobado» quiere decir que se volvió, no que saliera | `progress.mjs:116`, `week-states.mjs:15` | Comprobar 1/3 «No conseguido» → «Comprobado hace 4 días»; los candidatos, a la vez, «mixta». Lo decidimos así en [PROGRESION_TECNICA.md](../PROGRESION_TECNICA.md) y el detalle lo aclara; la palabra sola confunde |
| 22 | Con dos ejercicios de la técnica el mismo día, comprobar no vale | `progress.mjs:100` | B1 comprobado tres días con 3/3 → «Por comprobar», porque también hubo B2 |
| 23 | Un día flojo de otro ejercicio retira la propuesta de este | `week-quality.mjs:27` | Clarke dos días 5/5 y Gekker un día 2 → nada en Clarke |
| 24 | Una vez por semana no cuenta nunca | `week-review.mjs:24` | Seis semanas seguidas 3/3 → «Faltan dos días comparables» |
| 25 | Un solo día flojo ya propone bajar tempo o repeticiones | `engine.mjs:137`, `technical-review.mjs:60` | Un día 2 tras uno bueno → 96→92 BPM o de 3 a 2 |
| 26 | Baja a un valor que nadie ha tocado | `engine.mjs:140` | No sale a 104 y a 96 salía → propone 100 |
| 27 | Nadie ve un atasco | `engine.mjs:140` | Doce días en seis semanas «A medias» con la misma dificultad → «Consolida el mismo pulso» |
| 28 | «Sigue costando» no frena nada | `engine.mjs:131` | 3/3 y «Sigue costando» al volver → 96→100 BPM |
| 29 | Lo tocado distinto de lo previsto sube lo previsto | `engine.mjs:17` | Previsto ligado, tocado picado dos días → 96→100 BPM |
| 30 | Otra pausa u otras repeticiones separan el ejercicio | `engine.mjs:17` | Pausas de 20, 25 y 30 s → «Faltan dos días comparables» |
| 31 | Dos objetivos distintos cuentan como dos días iguales | `engine.mjs:131` | «Limpieza» y «Sonido arriba» → +4 BPM |
| 32 | Una exploración fallida vuelve como propuesta | `revisit-conditions.mjs:43` | 116 BPM «No conseguido» → «Probar 116 BPM» |
| 33 | La nota larga crece y el descanso no | `technical-review.mjs:43` | 16/16 → 17/16, contra tu referencia de descansar al menos lo que dura la nota |
| 34 | «Repetir registro» no mira hacia dónde | `technical-review.mjs:48` | Do4–Sol5 tocado hasta Mi5 dos días → «Repetir registro · Do4–Mi5» |
| 35 | Subidas a la vez en varias técnicas | `week-review.mjs:34` | Cuatro técnicas bien → cuatro +4 BPM |
| 36 | Un ejercicio comprobado que se deja no se recuerda | `weekly-revisit.mjs:13` | Comprobado hace dos meses → ni repaso ni aviso |
| 37 | Una clase del profesor no cambia nada | `practice.tsx:69` | «No subas el pulso» abierta → sigue el +4 BPM |
| 38 | La misma valoración significa dos cosas | `Study.tsx:42`, `page.tsx:1084` | El 3 es «Completo con fallos» al valorar y «aceptable» en la ayuda |

En 220 historiales al azar, 107 llegan a una propuesta. Cambia en 84 por un día flojo de **otro** ejercicio y en 75 por prever otra pausa el último día.

### 1.5 Lo que anotas y ninguna regla usa

- «Conseguido» en el objetivo: solo cuenta en contra, nunca a favor (`result-data.mjs:70`).
- La dificultad y lo que ayudó: se enseñan, pero con la misma dificultad dos días sigue saliendo +4 BPM.
- Hasta dónde llegó el registro, en sus cinco formas.
- Las correcciones y tareas de clase, y los objetivos cerrados.

**Lo que hoy no existe:** «dominado» como dato, el paso de cada ejercicio, a qué ejercicio se refiere una indicación del profesor, la hora o el orden dentro del día y qué propuestas has rechazado ya.

## 2. Las decisiones de arquitectura

### 2.1 La central: la unidad del plan es el hueco, no el minuto

Un hueco es un sitio de tu sesión con una función: «aquí trabajo flexibilidad, con Molina, 15 minutos».

| Alternativa | A favor | En contra | |
| --- | --- | --- | --- |
| A · Minutos por técnica con mejores pesos | Cambio pequeño | No sabe de orden, de ejercicios ni de repeticiones. Los pesos no tienen fuente. Ya la hemos probado con tus minutos: no se reconoce la rutina | No |
| B · **Huecos de una base ordenada** | Es como tú lo cuentas. Se explica en una frase y se comprueba entera | Hay que decidir qué pasa con lo que hoy va por minutos (abajo) | **Sí** |
| C · Optimizador general | Encuentra repartos mejores sobre el papel | No se puede explicar, y «mejor» exigiría una nota global, que has descartado (P1.2) | No |
| D · Que ChatGPT monte el plan | Muy flexible | Aire tiene que funcionar sin él (F6.3), y no habría forma de comprobarlo | No; sí puede proponer |

**Qué se perdería al dejar los minutos por técnica, y qué se hace:**

| Hoy va por minutos | Con huecos |
| --- | --- |
| Objetivos personales por técnica (`personal-goal.mjs`) | El ejercicio que marcas como foco es donde Aire propone avanzar (`want`). Si además pides minutos, la revisión lo lee como petición: «Pides 60 de flexibilidad y tu base da 45. ¿Añado algo?». Nunca en silencio |
| Series de varias semanas (`week-series.mjs`) | Se siguen leyendo. Lo nuevo va por función (§7) |
| Semanas ya guardadas | Se leen como «un ejercicio por técnica, sin orden». No sirven de base |
| Lo estudiado fuera del plan | Cuenta como presencia de esa función. No es un hueco |
| Minutos por técnica en Evolución | Se siguen calculando, ahora a partir de lo hecho |

**El mismo ejercicio en varios huecos** (tres Clarke en una sesión) tiene un solo estado. Un cambio de cómo tocarlo vale para todos sus huecos, y se dice. Si se sustituye el ejercicio, el hueco sigue, pero lo conseguido no pasa al nuevo.

### 2.2 Leer lo que ha pasado

| Decisión | Propuesta | Alternativas y por qué no |
| --- | --- | --- |
| **Leer un resultado** | Una función con datos separados y su origen | *Un único «favorable» para todos:* un 3/3 taparía un objetivo no conseguido. *Cada regla lee el diario:* es lo de hoy |
| **Guardar o calcular** | Calcular, sin guardar | *Guardar el estado:* cambia los datos y queda viejo al corregir un registro |
| **Qué es la misma tarea** | Los ejes que ya define cada técnica (`task-axes.mjs`), sin distinguir mayúsculas ni guiones | *`key()`, lo de hoy:* separa por la pausa y no por la articulación tocada. *Un margen de BPM:* es un umbral inventado |
| **Lo que el plan deja en blanco** | No separa la tarea: sin BPM previsto, salir a 92 y a 96 es salir dos días | *Exigir que coincida:* no habría nunca dos días iguales. *Pedir que se rellene:* más campos |
| **Tempo sin confirmar** | Cuenta para la condición prevista ese día, marcado. Nunca se recomienda mover el tempo desde ahí | *Ignorarlo:* pierde días enteros. *Darlo por bueno:* inventa un dato |
| **Un tramo** | Es el mismo ejercicio, solo una parte. No dice que salga entero ni pide cambiar el plan | *Otra tarea:* en los días cortos tus notas largas nunca saldrían «otro día». *Lo mismo que entero:* daría por hecho lo que no se ha tocado |
| **Comprobar** | Dos datos: si se ha vuelto otro día y cómo salió. Otro trabajo ese día se dice y no lo anula | *Exigir que fuera lo primero:* con B1 y B2 juntos no se comprobaría nada. *Usar el orden de la lista:* no es la hora |
| **Explorar** | No cuenta como trabajo, pero da el valor del siguiente paso | *Contarlo:* sube por haber probado. *Ignorarlo:* pierde el único paso que ya has tocado |
| **Esfuerzo** | Cuenta para la condición en que pasó. En las demás solo frena | *Del ejercicio entero:* un 8 a 104 bajaba lo que iba tranquilo a 96 |

### 2.3 Proponer

| Decisión | Propuesta | Alternativas y por qué no |
| --- | --- | --- |
| **Elegir la propuesta** | Una tabla: gana la primera situación que se cumple | *Una puntuación:* pesos sin fuente y sin explicación. *Una regla por técnica:* hoy se contradicen. *Que decida ChatGPT:* sin conexión no hay entrenador y cada vez puede responder otra cosa |
| **Dónde vive** | La tabla entera es **una** regla con versión en `evaluateRules`, que ya exige fuente, revisor y fecha | *Una regla por fila:* volverían a contradecirse. *Un módulo suelto:* se salta la puerta ya aprobada en [ARQUITECTURA_ENTRENADOR.md](../ARQUITECTURA_ENTRENADOR.md) |
| **Cuando algo ya sale** | Mantener. Avanzar solo donde tengas tu foco, y una pregunta: «Estos ya salen. ¿En cuál quieres avanzar?» | *Subir todo lo que sale:* es lo de hoy; cuatro subidas a la vez. *Callar:* la mejora útil no se vería (P4.2) |
| **Tamaño del paso** | Por orden: lo que ya exploraste, el paso que fijes, el del método, sin definir. Tu último paso se enseña como dato | *+4, +1 y +1 s:* «no deben considerarse una receta general», y pediste pasos por ejercicio ([#21](https://github.com/juancg147-arch/Aire/issues/21#issuecomment-8161997771)). *Un porcentaje:* otro número inventado |
| **Un mal día** | No propone nada. Si se repite, volver a lo que salió o cambiar una cosa | *Bajar al primer día:* es lo de hoy; reacciona a un ensayo o a una mala noche |
| **Atasco** | Dos días sin salir, la misma dificultad dos días o dos revisiones iguales abren una conversación. Mejorar lo descarta | *Un plazo:* pediste que no lo hubiera sin validarlo ([bloque 9](https://github.com/juancg147-arch/Aire/issues/178#issuecomment-8253563420)). *Contar días sin mirar si mejora:* llamaría atascado a quien pasa de 1 a 7 de 10 |
| **Cerrar un cambio** | Lo que sale dos días pasa a la rutina si tú lo dices, sea a más o a menos. Si solo es distinto, no se recomienda nada | *Volver siempre a lo de antes para comprobarlo:* si a 104 no salía, son otra vez seis días fallando. *Pasarlo solo:* decide la máquina |
| **Cuándo se cuenta** | Cuando la situación empieza, con su fecha | *Cada domingo:* la misma tarjeta todas las semanas. *Guardar lo que has rechazado:* es un dato nuevo; fase 5 |
| **Saber qué aceptaste** | Una marca en el ejercicio previsto: en qué revisión lo aceptaste. Sin marca, el cambio es de ese día | *Deducirlo por diferencia con la rutina:* un cambio a mano «solo hoy» parecería aceptado; y si cambias la rutina el miércoles, también el lunes y el martes. *Los campos semanales de hoy* (`exercises`, `tempi`, `settings`): una decisión por técnica, y sin sitio para lo que pide el profesor ni para lo que te ayudó |
| **Dominio** | Lo declaras tú. Aire lo sugiere solo si conseguiste el objetivo y otro día volvió a salir | *Deducirlo:* quieres marcarlo tú y recibir propuestas ([bloque 10](https://github.com/juancg147-arch/Aire/issues/178#issuecomment-8253629256)). *Los objetivos cerrados:* no tienen fecha ni condición |
| **Profesor** | Su indicación se ve una vez, arriba. Tú dices a qué afecta y solo eso se frena | *Frenarlo todo mientras siga abierta:* con una clase por semana nunca se avanzaría. *Buscar palabras en el texto:* falla en silencio |
| **Preguntas** | Solo si la respuesta cambia lo que se ofrece. Una por ejercicio, como mucho | *Pedir todo lo que falta:* más campos. *No preguntar:* recomienda sin saber |
| **Reglas antiguas** | Salen todas a la vez, cuando entra la revisión nueva, con su antes y después delante (§5.7) | *De una en una:* durante semanas habría dos entrenadores en la misma pantalla. *Ahora:* no habría nada que las sustituyera |

Las alternativas de un día, varias semanas, elegir ejercicio y la revisión están en §6–§9.

## 3. Mapa y contratos

```mermaid
flowchart TD
  D[(Diario)] --> E["Estado de cada ejercicio · §4"]
  D --> B["Tu base: sesiones y huecos · §6"]
  T["Tiempo de cada día"] --> W["Tu semana · §6"]
  L["Biblioteca, por material · §8"] --> E
  E --> P["Progresión: opciones y «dejarlo como está» · §5"]
  P --> V["Varias semanas: función × semana · §7"]
  B --> W
  W -->|"sobra tiempo"| S["Elegir ejercicio · §8"]
  P -->|"hace falta otro"| S
  L --> S
  V --> R["Revisión: hasta tres decisiones · §9"]
  S --> R
  R -->|"Juan decide"| W
  R -->|"lo que ya sale"| B
  W -->|"Juan confirma"| A["Sesiones con fecha"]
  A --> H["Estudio"] --> D
```

**Tres reglas para todas las piezas**
1. **Se calcula, no se guarda.** Estado, base, semana, matriz y propuestas salen del diario cada vez. Se guarda lo que Juan confirma, donde ya se guarda hoy.
2. **Una sola lectura de los resultados.** Solo el estado dice si algo ha salido. Nadie más lo vuelve a decidir.
3. **Lo que no consta se dice.** Falta un dato: vacío y su motivo. Nunca cero, nunca «mal».

| Contrato | Qué lleva | Lo produce |
| --- | --- | --- |
| `estado` | Resultados por condición, comprobaciones, avisos, exposición, lo que falta y el cambio en marcha | §4 |
| `progresion` | Situación y desde cuándo, opciones (siempre «mantener»), recomendada, límites, pregunta | §5 |
| `hueco` | `{key, fn, role:'base'\|'complemento', exerciseId, item, minutes:{usual, used[], floor}, group, position, want}` | §6 |
| `base` | `{source:'rutina'\|'ciclo', sessions:[{id, title, pause, cap, slots:[hueco]}], questions[]}` | §6 |
| `dia` | `{date, available, inside, session, how, slots, total, free, out[], less[], lost[], edited, notice}` | §6 |
| `decision` | `{id, fn, target, mode:'en-lugar'\|'añadir', action, change, minutes, by, dates[], because:[{code, refs}]}` | §5, §8 |
| `peticion` → `seleccion` | Qué falta y qué se conserva → `{ask, shown[≤3], more, excluded, undescribed}` | §6, §5 → §8 |
| `revision` | `{summary, decisions:[{keep, options[], recommended, limits[]}], more, week, questions[]}` | §9 |

Los dos primeros, enteros. Todo cita sus registros (`refs`):

```
estado(diario, {planned, siblings, routine}, {now, window, live}) → {
 exercise:{id, technique, practice, known}, plan, open:[eje], focus,
 routine:{exerciseId, kind:'ejercicio'|'condicion'|'enfoque', axes, way:'mas'|'menos'|null, last}|null,
 conditions:[{axes, planned:'este'|'otro'|null, part, days:[día], last, streak, explored:[día], effort, checks, check}],
   día = {date, value:'si'|'a-medias'|'no'|'mixto'|null, origin:'juan'|'al-volver'|'recuento'|'notas'|'valoracion',
          ok, of, effort, at:{eje:[valores]}, asPlanned, unconfirmed, disagree, refs}
 objective:{text, met, date, dates, changed, refs}|null,   mastery:{declared, basis},
 signals:[{code:'esfuerzo-alto'|'aviso-fatiga'|'misma-dificultad', scope:'ejercicio'|'sesion', when, text, days, date, refs}],
 helped, steps:[{axis, from, to, date}], register, conflicts, gaps,
 exposure:{each:[{date, play, rest, total, planned, ended:'completo'|'antes'|'interrumpido'|'en-curso', ref}]} }

progresion(estado, {want:'desarrollar'|'mantener'|null, next, asked:'no-sale'|null, teacher}) → {
 situation:{code, why, since, days, refs},   barrier:{text, source, refs, tried}|null,
 options:[{code, kind, change:{axis, from, to, way, along, source, date}|null, axes, steps, before, effort, text, next, needs, because}],
 recommended:código|null, limits:[código], question:{code, changes}|null }

contexto(diario, {now, window}) → {fatigue, incomplete, external, teacher}        // lo que no es de un ejercicio
dominio(diario, {now}) → [{exerciseId, source, date, last:{date, days}}]          // para recordar lo que dejó de tocar
```

- **`planned`** es lo que dice hoy el plan. Cada día recuerda lo que tocaba entonces (`asPlanned`): si ya lo has cambiado, no se propone deshacerlo.
- **`routine`** es lo que dice tu rutina en ese hueco, solo si esta semana lleva otra cosa que aceptaste: un cambio en marcha (§5.2).
- **`window` lo pone la planificación:** el último periodo en que ese ejercicio tocaba. En una rotación no es la semana pasada.
- **`siblings`:** los otros huecos del mismo ejercicio, para no confundir el Nº 27 con el 28.
- **`live`:** el resultado en curso. Sirve para «no me sale» y para terminar antes.
- **`want`:** solo si lo has dicho. El valor por defecto de `priority` sale de la técnica (`engine.mjs:12`) y no cuenta.
- **`recommended: null`** es «elige tú»: hay opciones, pero falta algo que solo sabes tú.
- **`before`** es lo que ya probaste en ese eje y no salió. **`effort`**, lo que costó la última vez. Van con la opción para que no parezca nueva.
- **Lo aplicable hoy por el contrato v2** es solo el tempo, los minutos y la fecha. El resto se edita a mano.
- Los estados son por ejercicio. Si dos fichas son el mismo material, se enseñan juntas y no se suman.

**Un día se lee en tres versiones** que ya se guardan al empezar: lo previsto (`prescription`), lo que acordaste (`items`) y lo que hiciste (`results`). Nunca se mezclan.

**Dónde se guarda lo confirmado**

| Qué | Dónde está hoy |
| --- | --- |
| Tu base | «Mis rutinas» (`templates`) y el enlace `routineId` de cada sesión. Si está vacía, las sesiones del ciclo actual |
| Tiempo de cada día | `weeklyPlans[].budgets` |
| Tu semana | Sesiones con fecha, en la agenda |
| Dónde quieres avanzar | `goals[].focusExercise` |
| Dosis, pasos y orden que ya usas | El historial |
| Compatibilidad | `weeklyPlans[].targets` se rellena con los minutos que salen de los huecos, para que lo anterior siga leyendo |

**Antes de la fase 5 faltan dos datos, los dos opcionales.** Se piden juntos, una vez, en el paso de «Tu base» (lote 4B):

| Dato | Dónde | Por qué no basta con calcularlo |
| --- | --- | --- |
| Qué rutinas forman tu base, y en qué orden | En la rutina guardada | Deducirlo del uso acierta siempre si solo usas la rueda, y solo el 53 % de las semanas en cuanto metes una suelta |
| En qué revisión aceptaste un cambio | En el ejercicio previsto | Un cambio tuyo de un día y uno aceptado se verían iguales (§2.3) |

**Comprobado con las funciones de la aplicación** (`guardado.mjs`): 1500 semanas al azar se escriben, el diario sigue siendo válido, se leen igual y el planificador de hoy no añade nada encima.

**Saber qué has cambiado a mano tampoco pide un campo nuevo.** Un día está «editado» cuando no coincide con lo que Aire pondría con ese tiempo y ese contenido. Si cambias un ejercicio por otro, eso es una decisión tuya y se respeta como tal. Si lo que cambió fue tu rutina, lo dice y pregunta: no lo pisa.

**Caducidad.** Cada decisión caduca sola. Si cambia algo de lo que depende (su hueco, sus días o el ejercicio en que se apoya), se vuelve a calcular: si sale lo mismo, sigue valiendo; si no, se enseña la nueva y qué ha cambiado. Lo ya aceptado se queda en sus días. Una propuesta de fuera no se puede recalcular: conserva la huella que ya exige la bandeja (`slotId` y `revision`).

**Qué personaliza sin preguntarte nada** (R):

| Aire mira… | Para… |
| --- | --- |
| La dosis más corta que has previsto o acordado con ese ejercicio | No proponer menos en un día corto |
| Tu tanda más larga y dónde descansas | No juntar lo que tú separas |
| Tus sesiones cortas | Ofrecerlas cuando caben |
| El último paso que diste en ese ejercicio | No inventar uno |
| Lo que no salió o costó demasiado | No volver a recomendarlo como si fuera nuevo |
| Tu semana más larga reciente | Avisar si te sales de lo tuyo |
| Lo que ya usas y lo que te ha funcionado | Elegir antes lo conocido |

## 4. Estado y evidencia

*Prototipo: `scripts/entrenador/estado.mjs`.*

### 4.1 El resultado de un día

Vale lo más directo que conste, en este orden. El origen siempre se ve.

| Origen | Sí | A medias | No |
| --- | --- | --- | --- |
| Tú, en la serie | «Conseguido» | «A medias» | «No conseguido» |
| Tú, al volver | «Se conserva» | «Sigue costando» | — |
| Recuento | Todos limpios | Alguno | Ninguno |
| Notas largas | Todas «Bien» | Alguna por revisar | — |
| Valoración, con el texto que lees al ponerla | 4–5 | 3 | 1–2 |

- «Sigue costando» pesa más que un «Conseguido» del mismo día: ha salido, pero dices que aún no está.
- Un día vale **por cómo acabó**. Dos registros del mismo día que acaban distinto quedan «mixtos»: no consta cuál fue después.
- «Conseguido» con 9 de 10 vale: lo dices tú. Solo se avisa de lo contrario, «Conseguido» con 0 de 3.
- 9 de 10 sin tu palabra es «a medias», y es una de las preguntas que sí merece la pena hacer.

### 4.2 La condición

- Los ejes de cada técnica no cambian. Las repeticiones son cantidad y no separan la tarea. La pausa solo la separa donde ya la define: notas largas, bending, registro y pedales.
- Mayúsculas, espacios y tipo de guion no crean otra condición. Hoy sí: «Ligado» y «ligado».
- **Un tramo no es otra tarea.** Si un día corto haces 13 de tus 37 notas largas, o un pasaje del estudio, consta que lo hiciste y cómo salió. No cuenta como que salga entero, y nadie te propone recortar el plan.
- «Más» quiere decir más rápido, más largo o más amplio. No que sea más difícil ni que canse más.

### 4.3 Explorar, repetir y comprobar

| Estado | Cuándo | Qué no dice |
| --- | --- | --- |
| Explorado | Solo hay intentos de exploración | Que se pueda dar por hecho |
| Una vez | Ha salido un día | Que se mantenga |
| Estable | Ha vuelto a salir otro día. Se ve cuántos | Que esté dominado |
| Comprobado | Además, ese otro día lo anotaste como comprobación o respondiste «Se conserva» | Que fuera lo primero del día, si hubo más trabajo |

### 4.4 Objetivo, dominio y atasco

- **Objetivo conseguido:** lo respondes tú, y vale para ese texto. Si lo cambias, la respuesta anterior ya no cuenta.
- **Dominado:** lo declaras tú. No borra lo que pase después: si dos días no sale, la situación es «se repite».
- **Atasco:** Aire no lo afirma. Dice «la misma dificultad, cuatro días» o «dos revisiones iguales», recuerda lo ya probado y pregunta. Si el último día es mejor que todos los anteriores de la racha, no es un atasco.
- **Dejar de tocarlo:** `dominio` da lo conseguido y los días que lleva sin aparecer, sin plazo. Recuperarlo lo propone la selección (§8).

El «dos» de «estable» y «se repite» no sale de ningún estudio (H). Es lo mínimo para poder decir «otro día» u «otra vez».

### 4.5 Esfuerzo, fatiga y tiempo

- Esfuerzo de 7 o más, el límite que ya usa Aire (`result-data.mjs:72`). Es la excepción a «un mal día no propone nada»: es físico y basta con el último.
- **Cuenta donde pasó.** Un 8 a 104 pide bajar en 104; a 96, que iba tranquilo, solo impide recomendar más.
- **Se recuerda.** Si 104 salió con esfuerzo 8 y lo dejaste, se sigue ofreciendo con esa fecha, pero no se recomienda volver.
- El de un día anterior, o el de explorar, solo frena. El aviso de fatiga es de la sesión, usa tu límite y tampoco pide bajar por sí solo.
- Acabar antes es un dato, no una deuda. Ocho de veinte minutos con el ejercicio terminado es «antes»; en una sesión guardada a medias, «interrumpido».

### 4.6 Lo que falta se dice

Sin registros, sin resultado, tempo sin confirmar, condición prevista sin tocar, sin orden ese día, recuento contradictorio, sin objetivo u objetivo sin responder. Ninguno se convierte en un «no».

## 5. Progresión de un ejercicio

*Prototipo: `scripts/entrenador/progresion.mjs`.*

### 5.1 Diez situaciones

Gana la primera que se cumple. «Mantener» se ofrece en todas y cada opción cambia, como mucho, una cosa.

| Situación | Cuándo | Qué más se ofrece | Qué se recomienda |
| --- | --- | --- | --- |
| **Sin evidencia** | No hay registros, no dicen cómo salió, no se ha tocado o el plan acaba de cambiar | — | Mantener |
| **Exigente** | Esfuerzo alto el último día | Más descanso, menos repeticiones o menos minutos; otro día | Bajar una de las tres |
| **Se repite** | No sale dos días, la misma dificultad dos días, o dos revisiones iguales | Repetir lo que ayudó; volver a lo que salía; simplificar una cosa; otro ejercicio | Lo propio, por ese orden. Sin saber qué falla, primero pregunta. Otro ejercicio, solo si ya se ha cambiado algo sin que salga |
| **En curso** | El último día no salió del todo, o va mejorando | Volver a lo que salía, si existe | Mantener |
| **Dominado** | Lo has dicho tú | Siguiente contenido, lo explorado, explorar | Mantener; la semana en que lo declaras, eliges tú |
| **Conseguido** | Objetivo «Conseguido» | Lo mismo, y comprobarlo otro día o darlo por dominado | El siguiente, si consta en el método; si no, eliges tú |
| **Estable** | Ha vuelto a salir otro día | Lo que ya exploraste, el siguiente si consta, explorar un eje | Lo explorado, si amplía. Si quieres avanzar ahí, el siguiente o explorar. Si no, mantener |
| **Una vez** | Ha salido un día | Comprobar; lo que ya exploraste | Mantener |
| **Explorado** | Solo lo has probado | Consolidarlo | Consolidarlo, si salió |
| **Otra condición** | Has tocado algo distinto de lo que tocaba | Poner en el plan lo que tocas. Si era un tramo, nada | Ponerlo, si ha salido dos días |

**Nunca se recomienda ir a más** si lo último no salió, con esfuerzo alto, con el aviso de fatiga, con datos que se contradicen, tras una semana irregular o si una indicación del profesor le afecta. Se sigue ofreciendo: decides tú. Aflojar sí se recomienda.

### 5.2 Un cambio en marcha

Es lo que aceptaste y todavía no es tu rutina: esta semana el hueco lleva otra cosa. **Se cierra antes de abrir otro en ese ejercicio.** Seguir y volver a tu rutina se pueden elegir siempre.

| Qué ha pasado | Aire recomienda | Por qué |
| --- | --- | --- |
| Salió una vez, o aún no se ha tocado | Seguir | Falta volver a verlo |
| Salió dos días, y era más o menos de algo: tempo, registro, segundos | **Pasarlo a tu rutina** | Lo que sale pasa a ser lo de siempre |
| Salió dos días, y solo era distinto: articulación, otro estudio, otro objetivo | Eliges tú | No es ni más ni menos. Pasarlo quitaría lo de antes de todos los días |
| No salió dos días o exigió demasiado, y lo de siempre salía | **Volver a tu rutina** | Se quita lo que no ha funcionado |
| No salió, y lo de siempre tampoco | Lo que ayudó, simplificar una cosa u otro ejercicio | El problema no es el cambio |

**Bajar para que salga no es un final.** Si bajas de 104 a 96 y sale, 96 pasa a ser lo de siempre. 104 no se olvida: cuando quieras avanzar, Aire dice «a 104 no salió el 8 de diciembre» y se vuelve a probar dos días, no los seis.

### 5.3 Qué eje y qué valor

- **Eje, lo que has dicho (C):** en flexibilidad, registro y calidad primero, velocidad al final; en bending vas ampliando registro.
- **Eje, propuesto (H):** en pedales, mantener si funcionan. Los usas «especialmente para relajar»; no has dicho que no quieras avanzar.
- **En lo demás** no hay orden y eliges tú.
- **Valor:** de lo registrado, de tu paso o del método. Si no hay, «sin definir».
- **Notas largas:** la nota y su descanso crecen juntos. Es un solo cambio.
- **No da vueltas.** Volver a lo que ya tenías, si solo es distinto, no es avanzar: se ofrece, pero no se recomienda. Tampoco lo que costó 7 o más.

Fuentes: [flexibilidad](https://github.com/juancg147-arch/Aire/issues/178#issuecomment-8254678028), [bending](https://github.com/juancg147-arch/Aire/issues/178#issuecomment-8254380467), [pedales](https://github.com/juancg147-arch/Aire/issues/178#issuecomment-8255128599), [notas largas](https://github.com/juancg147-arch/Aire/issues/178#issuecomment-8254248827).

### 5.4 Cuándo lo cuenta

Cada situación lleva el día en que empezó (`since`): el segundo día en que salió, el segundo en que no, el día en que conseguiste el objetivo. La revisión la cuenta **cuando empieza**, no cada domingo. Si todo sigue igual, esa fecha no se mueve, y el ejercicio queda a un toque.

Pregunta, como mucho, una cosa por ejercicio, y solo si la respuesta cambia lo que ofrece: cómo salió, si has conseguido el objetivo o dónde se atasca.

### 5.5 «No me sale»

Lo pides tú mientras estudias, así que no espera a que se repita. Ofrece lo mismo que «Se repite», más dejarlo para otro día, y pregunta dónde se atasca. Sigue el protocolo de [18 §9.2](../investigacion/18-periodizacion-y-entrenador.md): localizar, comparar con lo que salía y cambiar una cosa, sin insistir más fuerte.

### 5.6 Hoy y con el diseño

| Caso ficticio | Hoy | Con el diseño |
| --- | --- | --- |
| Dos días 3/3, valoración 5 | 96→100 BPM y 4 repeticiones | Estable. Mantener, o explorar registro |
| Lo mismo sin confirmar el tempo | Nada | Lo mismo que arriba |
| Una vez por semana, seis semanas | Nada | Estable |
| Un día flojo tras uno bueno | 96→92 BPM y 2 repeticiones | En curso. Mantener |
| Dos «No» a 104, y a 96 salía | 104→100 BPM y 2 repeticiones | Se repite. Volver a 96 |
| La semana siguiente va a 96, y sale | Nada | Ya sale. ¿96 pasa a tu rutina? |
| 3/3, pero responde «Sigue costando» | 96→100 BPM y 4 repeticiones | En curso. Mantener |
| Tres semanas: 1, 4 y 7 de 10 | Nada | En curso, mejora. Mantener |
| Tres semanas: 4, 7 y 7 de 10 | Nada | Se repite. ¿Dónde se atasca? |
| La misma dificultad dos días, y algo que ayudó | Nada | Recuerda lo que ayudó |
| Doce días «A medias», misma dificultad | Nada | Se repite. Simplificar una cosa |
| Lo mismo, y a 88 tampoco salió | Nada | Se repite. Buscar otro ejercicio |
| Objetivo «Conseguido», valoración 3 | Nada | Conseguido. Eliges tú |
| 3/3 con el objetivo sin responder | 96→100 BPM y 4 repeticiones | Estable, y pregunta si lo has conseguido |
| Explorar 104 con éxito tras dos días a 96 | 96→100 BPM y 4 repeticiones | Ofrece 104, sin recomendarlo: en flexibilidad el tempo va al final |
| Previsto ligado, tocado picado | 96→100 BPM y 4 repeticiones | Otra condición. ¿Lo pongo en el plan? |
| Esfuerzo 8 el primer día y 5 después | 2 repeticiones | Estable, sin ampliar todavía |
| Notas de 16 s con 16 de descanso, dos días bien | 17 s con 16 de descanso | Estable. Mantener, o explorar |
| Dos días cortos, solo un tramo de las notas largas | 1 s más por nota | Consta el tramo. Nada que cambiar |

`node scripts/entrenador/casos.mjs --tabla` escribe los 87.

### 5.7 Qué pasa con cada regla de hoy

Se retiran cuando entra la revisión nueva (lote 4D), y Juan la activa con esta tabla delante.

| | Regla de hoy | Pasa a ser | Motivo |
| ---: | --- | --- | --- |
| 1 | Un día flojo de otro ejercicio frena este | Cada ejercicio con lo suyo; la fatiga de la sesión sigue frenando todo | Contagio entre ejercicios |
| 2 | −4 BPM y −1 repetición tras un día flojo | Nada el primer día. Si se repite, volver a lo que salía | Un día no es una tendencia |
| 3 | +4 BPM tras dos días | Lo explorado, tu paso o sin definir, en el eje que prefieras | Contradice tu prioridad en flexibilidad |
| 4 | +1 s por nota | Nota y descanso juntos, con el valor que pongas | Deja el descanso corto |
| 5 | +1 repetición | Deja de ser una forma de progresar: es cantidad y la decide la planificación | Hacer más no es hacerlo mejor |
| 6 | −1 repetición y +2 s de descanso por esfuerzo | «Bajar exigencia», con tres formas y sin cifra | No asumir cuál descansa más |
| 7 | «Repetir registro» | «Poner lo que tocas», para cualquier eje | No sabía si subía o bajaba |
| 8 | «Probar 116 BPM» tras no conseguirlo | Desaparece. Explorar sigue estando a mano, y recuerda que no salió | Una exploración fallida no es un paso |

**Con lo que Juan aprobó el 29/12** ([TRANSICION_REGLAS.md](../TRANSICION_REGLAS.md)): explorar no cuenta, «A medias» no sube, se elige una sola subida y una comprobación habla de su tempo. Las cuatro se conservan. La quinta cambia: aprobó que solo bajara el último día flojo, y aquí tampoco baja si es el primero.

## 6. Un día y una semana

### 6.1 Un día con menos tiempo
**Confirmado (C):** se conservan los fundamentos y se puede dejar fuera lo posterior (bloque 9); en 20–30 min, primero sonido y, si cabe, flexibilidad u otro complemento ([#33](https://github.com/juancg147-arch/Aire/issues/33)); el tiempo que dices ya incluye los descansos (bloque 11).

Los huecos entran por rondas y quedan siempre en tu orden:

| Ronda | Qué entra |
| ---: | --- |
| 1 | Cada función de la base una vez, con tu dosis más corta. Sonido primero |
| 2 | La base recupera su dosis habitual, y después sus repeticiones |
| 3 | Lo posterior: Arban, doble y triple… |

Lo que no cabe se salta entero. Nunca se corta una serie ni se baja de una dosis que ya uses. **La excepción son los tramos:** en Moreno y en Friedrich ya eliges cuánto haces según el tiempo ([C](https://github.com/juancg147-arch/Aire/issues/178#issuecomment-8254380467)). En tus notas largas es una propuesta ([H](https://github.com/juancg147-arch/Aire/issues/178#issuecomment-8254248827)): si el recorrido entero no cabe, va un tramo, sin acortar ni la nota ni su descanso. Sin esto, un recorrido de 20 minutos no entraría nunca en un día corto.

Lo que hayas decidido trabajar esta semana ocupa el sitio de su función. Si no cabe, o dejaría fuera algo de tu base que sí cabía, ese día va lo de siempre. Lo que iba añadido espera a un día con sitio.

| Opción | Qué es | Cuándo |
| --- | --- | --- |
| **Lo fundamental, entero** | Las tres rondas, en ese orden | Recomendada |
| **Un poco de todo** | Lo posterior aparece antes de recuperar dosis | Si es distinta |
| **Tu sesión corta** | Una sesión tuya que es versión corta de la de hoy | Si cabe entera |
| **Lo esencial** | Sonido y alguna función más, que cambias con un toque | Solo si la base no cabe ni con tus dosis cortas |
| **Dejarlo como está** | Tu sesión, sin tocar | Siempre |

Con el contenido que confirmaste y minutos inventados (sesión de 95):

| Hoy tengo | Queda |
| ---: | --- |
| 30 | Notas largas 10 · Moreno B1 5 · Friedrich 10. Cambiable por Clarke o picado simple |
| 45 | Notas largas 10 · B1 5 · Friedrich 10 · Molina 10 · Clarke 5 |
| 60 | Notas largas 15 · B1 5 · Friedrich 10 · Molina 10 · Clarke 5 · picado simple 5 |
| 75 | Toda la base con su dosis: entra B2, y Molina y Clarke enteros |
| 90 | Lo anterior y Arban 10 |
| 95 o más | Tu sesión entera. Lo que sobra se ofrece (§6.2) |

Con la rutina que trae Aire y 55 minutos, «Un poco de todo» da exactamente su sesión «Antes del ensayo». Nadie le ha enseñado esa sesión: sale de las mismas reglas.

**Alternativas:** quitar por prioridad (hoy: pierde bending y pedales) · acortar todo por igual (dosis que nunca usas) · una rutina corta fija (buena, pero solo sirve para una duración; por eso se ofrece como opción).

### 6.2 La semana
1. **Tiempo de cada día** (C: F1.1, F1.2). Parte del de la semana pasada. Si das un total, se reparte como tu última semana y lo corriges. Si las dos últimas no se parecen, pregunta: «¿Como la semana pasada, como la anterior u otra?».
2. **Base.** Las sesiones de tu rutina. La primera vez, Aire enseña «Tu base» (función, ejercicio, minutos) con lo que ya sabe y marca lo que falta por decidir. Tú la corriges y se guarda como rutina tuya.
3. **Papel de cada hueco.** Base: notas largas, bending, Cichowicz/Friedrich, pedales, flexibilidad, Clarke y picado simple (C: F2.1 y #178). Complemento: lo demás. Si has puesto tú una prioridad, manda la tuya.
4. **Cada día lleva la sesión que llevó ese día la semana pasada** (C: F1.2). Un día nuevo toma la que falta. Si una sesión iba a faltar dos semanas seguidas, la rueda sigue por donde iba (H).
5. **Una semana excepcional no deja rastro** (C: F5.3). Los recortes por tiempo no se copian nunca.
6. **Lo decidido** ocupa un hueco, con el mismo papel que tenía, o se añade los días en que tu sesión cabe entera y sobra sitio.
7. **Semana corta:** si ningún día cabe tu sesión entera y la semana anterior sí cabía, lo nuevo espera, sin deuda. Puedes meterlo igual. Si se repite, ya no es una excepción: pregunta si es tu nuevo ritmo.

#### Qué significa aceptar

Una sola tabla une la progresión (§5) con la semana. Los momentos se explican en §7. Los días son una hipótesis (H) y se cambian con un toque.

| Aceptas… | Momento | Días | Dónde |
| --- | --- | --- | --- |
| Lo que ya probaste, o explorar un eje | Avanzar | 2, no seguidos ni con otra novedad si se puede | Todos los huecos de ese ejercicio en el día |
| El siguiente, o un complemento | Renovar | 2 | Su hueco, o añadido donde sobra sitio |
| Volver a lo que salía, simplificar una cosa o bajar exigencia | Resolver | Todos | Todos los huecos de ese ejercicio |
| Lo que dice el profesor | Resolver | Todos | Todos los huecos de ese ejercicio |
| Otro ejercicio, porque este no sale | Renovar | Todos | Todos sus huecos: dejarlo cuatro días más no quita el obstáculo |
| Comprobar | Afianzar | 1 | El primero del día |
| Recuperar algo logrado | Recuperar | 1 | Su hueco, o añadido |
| Pasarlo a tu rutina, o poner lo que tocas | — | — | Cambia tu rutina |
| Seguir, repetir lo que ayudó, otro día, corregir el registro, dominado | — | — | No toca la semana. Lo que ayudó queda en «Recordatorio personal» |

Dos días es lo mínimo para conseguirlo y volver a verlo. El resto de días sigue lo conocido. Es reparto, no dosis: los minutos son los del hueco, los que ya usas o los de la ficha, y se dice cuál.

**El tiempo que sobra se ofrece, no se rellena** (C: bloque 9 y #33). Combina las dos cosas que pediste: avanzar en los métodos que ya trabajas y ejercicios complementarios. No se alarga lo que ya sale. A igualdad, antes articulación, registro y digitación, donde prefieres variar.

### 6.3 Lo que no se hizo
- Un día perdido, a medias o terminado antes es un hecho. **No crea minutos pendientes, no da más peso y no aparece como tarea.**
- Si lo que quedó fuera era algo que habías decidido, se dice una vez: «Gekker se quedó sin hacer. ¿Lo pongo el sábado?».
- Una segunda sesión el mismo día no repite la base por defecto (H).

### 6.4 Cambia el tiempo a mitad de semana
Dos opciones, y se ve qué cambia en cada una (C: F1.4):

| Opción | Qué hace |
| --- | --- |
| **Solo ese día** (recomendada) | Recalcula los días que tocas con lo que ya tenían decidido. Si algo se cae, se enseña y eliges si pasa a otro día |
| **Lo que queda de semana** | Vuelve a repartir lo decidido entre los días que faltan |

En las dos: lo hecho no cambia, un día que hayas rehecho a mano no se pisa (si no cabe, avisa) y deshacer devuelve el plan de antes.

**Alternativa descartada:** recalcular siempre toda la semana. Mueve días que no has tocado.

### 6.5 Carga y margen
- **Aviso, no límite.** Se compara con lo tuyo: «Son 85 minutos más que tu semana más larga de este mes». Sin porcentajes ni umbrales de fuera: no hay evidencia para un número en trompeta (Investigación 24).
- **Nada sube solo.** Más disponibilidad no es más carga: es sitio para elegir.
- **Semana más ligera:** siempre disponible, con las mismas reglas: tu base con tus dosis cortas y sin novedades. Solo se recomienda si saltan los avisos que tú hayas puesto (`fatigue.mjs`) o lo dices.
- **Margen:** opcional. Por defecto, ninguno. Aire cuenta cuánto se alargan tus sesiones y tú decides si reservar.
- **Ensayos y clases:** una sola pregunta por evento, «¿va dentro de tus horas de estudio?». Se guarda el tiempo que te queda ese día, así que no hace falta ningún dato nuevo.

## 7. Varias semanas

**Cada función lleva su propio momento, y en ella solo cambia una cosa a la vez.** Son tres dimensiones que se leen juntas y nunca se suman: qué función, en qué momento está y qué eje cambia.

| Momento | Qué pasa | Sale de aceptar |
| --- | --- | --- |
| **Sostener** | Como siempre | «Dejarlo como está» |
| **Resolver** | La misma tarea, de otra forma: algo no sale o lo pide el profesor | Ajustar o simplificar |
| **Afianzar** | Volver a conseguir lo mismo otro día | Comprobar |
| **Avanzar** | Cambia **un** eje: tempo, registro, articulación, duración, tonalidad, dinámica… | Ampliar o variar |
| **Renovar** | Misma función, otro contenido | El siguiente, una alternativa o algo nuevo |
| **Recuperar** | Vuelve algo ya logrado | Recuperar |

Nadie elige el momento ni se guarda: se lee de lo que has aceptado y de lo que ya te había salido. Encaja con las cuatro funciones que aprobaste (P3.4): *consolidar* es sostener y afianzar; *desarrollar* es resolver, avanzar y renovar; *preparar* es el sitio que ocupa en la sesión; *transferir* es renovar con un ejercicio relacionado y comprobarlo aparte.

**Se mira en una tabla de función por semana.** Estas son las cuatro semanas ficticias de #178:

| Función | 1 | 2 | 3 · corta | 4 |
| --- | --- | --- | --- | --- |
| Sonido, bending, flujo, flexibilidad | sostener | sostener | sostener | sostener |
| Clarke | sostener | **avanzar:** otra tonalidad | sostener | **afianzar:** fragmento conocido |
| Picado simple | sostener | **renovar:** Gekker a 82 | sostener, 4 de 5 días | **resolver:** el mismo, con claridad (profesor) |
| Registro | — | **renovar:** función nueva | espera | no lo elige; queda en «después» |
| Escalas, intervalos, doble y triple | rotan | rotan | fuera | vuelven |

### 7.1 De la semana a tu rutina

Un cambio aceptado es una prueba. Tu rutina no cambia hasta que tú lo dices.

1. **Aceptas.** Va los días de la tabla de §6.2; los demás, lo de siempre.
2. **Lo pruebas.** Si sale una vez, sigue. Si no contestas, sigue igual que la semana anterior.
3. **Se cierra** (§5.2): pasa a tu rutina, vuelves a lo de antes o sigue otra semana.

La revisión lo dice en una línea: «En marcha: Clarke a 96 · Registro se quedó esperando». Mientras hay un cambio en marcha en un ejercicio, no se abre otro. En una semana corta, lo que ocupa su hueco sigue. Lo que no llegó a aparecer vuelve como pregunta, «Se quedó esperando. ¿Lo retomas?», nunca puesto solo.

### 7.2 Coordinación entre funciones
- Un cambio recomendado por función y semana. Dentro de un ejercicio, un eje como mucho (§5).
- Lo estable es la presencia de cada función, no la dosis ni el ejercicio (C: #33).
- **Exigencia del conjunto** (C: P2.7 y bloque 11). Hay tres lecturas separadas: la *prevista*, estimada por el método y marcada como tal; *tu valoración*, que manda; y *lo que sentiste*. No se suman ni dan una nota. Sirven para dos cosas: no juntar dos novedades el mismo día y avisar cuando dos cambios suben a la vez la exposición física: registro, dinámica, duración, repeticiones, menos pausa o más minutos. El tempo no está en esa lista: ir más lento puede alargar la frase. Si falta un dato decisivo, dice «sin estimar».
- **Capacidades secundarias** (C: P3.1, P3.3). Clarke II picado también trabaja articulación. Se enseña como «también aparece», sin sumar minutos, y solo cuenta para un objetivo si hay un resultado que lo diga.

**El horizonte son tres listas por función, sin fechas:** *ahora* (esta semana) · *después* (lo que vendría: lo siguiente del método o del estado) · *para volver* (lo que lograste y hace tiempo que no tocas, con su última fecha). Hoy se pueden calcular. Ordenar «después» a mano necesitaría guardar un dato: fase 5.

**Un periodo termina** cuando lo logras y lo compruebas, cuando hablamos de que no avanza, o cuando quieres. Nunca por calendario. Los ciclos con fecha siguen siendo opcionales: un nombre, unas semanas y una pregunta por función.

**Cambiar de método principal** (C: bloque 9) no tiene plazo. Aire junta los hechos («6 semanas con Molina; las tres últimas, la misma dificultad») y pregunta. Las opciones son seguir, cambiar la forma de estudiarlo, otro ejercicio del método u otro método.

| Alternativa | Por qué no |
| --- | --- |
| A · Fases iguales para todo (acumular, intensificar, descargar) | Tus capacidades no van a la vez. La evidencia es de entrenar fuerza, no de trompeta (Investigación 24, K05–K06 y §7.1). Y elegiste ciclos flexibles, sin descarga por calendario (P2.3, P2.6) |
| B · Solo semana a semana | Pierde el rumbo y lo que dejaste para volver (F1.3) |
| C · **Un momento por función** | **Elegida** |
| D · Repasos a intervalos fijos, como las tarjetas de memoria | Las cifras son de memorizar, no de tocar. Elegiste recuperar con motivo, sin calendario |

## 8. Elegir ejercicio

**Primero, saber qué es lo mismo.** Las fichas del mismo estudio se unen por su unidad de guía, que ya existe. Comparten para qué sirve y dónde está. No se funden historiales.

| | Por ficha (hoy) | Por material |
| --- | ---: | ---: |
| Con objetivo documentado | 39 de 147 | 68 de 147 |
| Ejercicios de la rutina de Aire que la biblioteca conoce | 2 de 19 | 11 de 19 |

**Después, buscar por función, no por número de técnica.** El doble picado de Arban cuenta como articulación. Si no se sabe la función de un ejercicio, se pregunta una vez.

**Cuatro peticiones, cada una con su orden de lectura.** No es una nota: es qué se enseña antes.

| Petición | Orden |
| --- | --- |
| **Sobra tiempo** | Lo que ya usas · lo que conoces · favoritos · descritos en la biblioteca · sin describir |
| **El siguiente** | Variante tuya · el siguiente del libro · relacionado · lo que ya usas · mismo método · otro método |
| **Una alternativa** (algo lo impide) | Variante tuya · relacionado · lo que ya usas · mismo método · otro método. Conserva la función y quita el obstáculo |
| **Recuperar** | Lo que lograste o dijiste dominar y lleva más tiempo sin tocarse |

**Cómo se reduce sin puntuar**
1. Fuera lo que no cabe o ya está previsto. Se cuenta cuántos son.
2. Como mucho **tres, de tipos distintos**. El resto, en «Ver más».
3. Lo que empata se enseña como igual: «2 más sin diferencias conocidas». Aire no elige por ti.
4. Lo que no está descrito va aparte. **Nunca «no apto»:** en articulación son 6 de 11 materiales; en registro, 3 de 4.
5. Pregunta «¿para qué?» solo si la respuesta cambia lo que se enseña.

*Ejemplo.* Sobran 10 minutos y quieres articulación. Pregunta: «¿igualdad de la lengua, continuidad o precisión de dedos?». Con «igualdad», quedan Gekker · Fluidez con Clarke II y Gekker · El minuto de articulación. Aparte, seis sin describir.

**El siguiente del libro** solo se puede decir hoy en 23 de 79 materiales, y a partir de un texto. Además, el siguiente *de las fichas* no es el siguiente *del libro*: tras Bai Lin IV nº 17, el catálogo tiene el nº 23, y el libro, el 18. El inventario por ejercicio que has encargado ([#211](https://github.com/juancg147-arch/Aire/issues/211)) lo resuelve. Para usarlo hacen falta cuatro datos por ejercicio: sección, número, para qué (con los códigos del informe 17, §2.1) y con cuál se compara.

Que un libro lleve números no dice que el siguiente sea más difícil. Solo se usa así donde el autor lo afirma (M): Bai Lin sí; los ejercicios base de Moreno, no.

| Alternativa | Por qué no |
| --- | --- |
| A · Puntos (hoy) | Nadie sabe de dónde sale cada número, y lo favorito tapa lo que hace falta |
| B · Enseñar todos los candidatos (#207) | 28 opciones para flexibilidad |
| C · **Tres, de tipos distintos y con motivo** | **Elegida** |
| D · Que elija ChatGPT | Puede ayudar, pero Aire tiene que poder solo |

## 9. Revisión semanal

Ocupa el sitio de «Próxima semana» en Plan (V3, `WeekPlanner.tsx:201-241`). No añade pestañas.

1. **Cómo ha ido.** Una frase y, como mucho, tres hechos: «Cinco días de seis. Clarke II a 96 volvió a salir el jueves».
2. **Decisiones, de una en una.** Qué propongo, un motivo con su fecha y tres botones: **Hacerlo · Dejarlo como está · Otras opciones**. Tocar el motivo abre los registros.
3. **Tu semana.** Los días, con lo que cambia marcado. Se toca y se mueve. **Confirmar**.
4. **Ver el análisis.** La tabla de §7 y los métodos, para quien quiera más.

**Qué sale primero** (H; se ajusta contigo en la demo): lo que te dijo el profesor · una dificultad que se repite · lo que has marcado como foco · algo conseguido · una comprobación pendiente · tiempo libre · algo que lleva mucho sin tocarse. **Tres a la vista; el resto, a un toque** (C: P4.2, sin saturar ni esconder mejoras útiles).

- **Nada viene aceptado.** Si no contestas, todo sigue como estaba, incluido lo que tenías a medias.
- **Si no hay nada que decidir**, lo dice: «Todo sigue igual. Esta es tu semana».
- **Pregunta solo si tu respuesta cambia la propuesta.** Es una condición que se puede probar.
- **Aceptar una parte** no obliga al resto. Cada decisión recalcula la semana al momento. Si dos no caben juntas, se dice cuál se queda fuera.
- **Editar** vale tanto como aceptar. Aire no vuelve a proponer lo que has cambiado tú.
- **Palabras que desaparecen:** déficit, minutos pendientes, objetivo no cumplido, recuperar tiempo.

| Alternativa | Por qué no |
| --- | --- |
| A · Un panel con todo | Es lo que hoy te sobra: demasiados datos |
| B · Un cuestionario largo | Registrar y revisar tiene que ser rápido |
| C · **Hasta tres decisiones y la semana** | **Elegida** |

## 10. Quién decide qué

| Lo calcula Aire | Necesita contexto, tuyo o de ChatGPT | Lo decides tú |
| --- | --- | --- |
| Qué es tu base, qué cabe hoy y qué se queda fuera | Si la semana fue excepcional | Qué entra o sale de tu base |
| Qué consta de cada ejercicio, de qué condición y qué falta | Por qué no salió y dónde se atasca | Si un objetivo está conseguido y qué está dominado |
| Su situación, y opciones con valores que ya has tocado | Cansancio y sensaciones | Dónde quieres avanzar, dónde mantener y el tamaño del paso |
| Qué te ayudó otras veces y qué se ha probado ya | Qué te apetece trabajar | Cambiar de método principal |
| Candidatos y sus motivos; el siguiente impreso, si consta | El siguiente del método, si no está documentado | Pasar de tu rango habitual |
| Qué decisión ha caducado y qué pregunta cambiaría algo | A qué afecta lo que dijo el profesor, y si sigue en pie | Qué hacer si el profesor dice otra cosa |
| | Si el ensayo va dentro de tus horas | Todo lo que se guarda |

**ChatGPT es opcional y externo.** Sirve para lo que una regla no puede: hablar largo de un estancamiento, pensar un cambio de método, leer tus notas libres. Sus propuestas entran por la bandeja de siempre (contrato v2, sin cambios): minutos, tempo y fecha. La revisión solo avisa de que hay una.

Hoy recibe registros sueltos, sin la situación ni el significado de los códigos, y vuelve a interpretarlo todo. Más adelante, con tu permiso, convendría que leyera lo mismo que ves tú (`estado`, `base`, `revision`) y que pudiera elegir entre opciones ya comprobadas. Cambia la API: fase 6.

**Las hipótesis (H) de este documento** se escriben como fichas de regla apagadas, con fuente, revisor y parámetros, en el formato que ya existe (`trainer.mjs`, `ruleError`). La progresión entera (§5) es una sola ficha. Así se encienden de una en una y se sabe cuál actúa.

## 11. Cuatro semanas

`node scripts/entrenador/cuatro-semanas.mjs`. Base con el contenido confirmado y minutos inventados; tiempos y sucesos de [#178](https://github.com/juancg147-arch/Aire/issues/178).

| | Disponible | Plan | Libre | Qué pasa |
| --- | ---: | ---: | ---: | --- |
| 1 | 690 | 550 | 140 | Semana normal. Miércoles y viernes, de 90 min, llevan Arban más corto |
| 2 | 840 | 610 | 230 | Más tiempo. Acepta tres cosas: otra tonalidad en Clarke (L, J), Gekker a 82 (M, S) y registro (L, X). Solo el lunes, el día más largo, coinciden dos. Lo demás queda libre, a propósito |
| 3 | 375 (60 de ensayo) | 310 | 5 | Semana corta. Lo nuevo espera. La base está todos los días, salvo el picado simple el jueves de 45 min |
| 4 | 690 | 550 | 140 | Vuelve su rutina entera, no la semana 3. El profesor pide claridad antes que velocidad: Gekker ocupa el hueco del picado simple los seis días |

- **El jueves de la semana 3 no se hizo y el sábado pasa de 60 a 120:** cambia solo el sábado, que recupera su sesión entera. Del jueves no queda nada pendiente.
- **El martes de la semana 2 baja a 60:** cambia solo el martes. Se cae Gekker, se dice y se ofrece otro día.
- **Con el motor actual y los mismos minutos por técnica:** bending 10/10/5/5/5/25, sonido 25/5/10/15/10/25. Nadie reconocería su rutina.

## 12. Cómo se comprueba

Todo se repite con un comando y no toca ningún dato real. Los cuatro primeros terminan con error si algo falla.

| `node scripts/entrenador/…` | Qué comprueba | Resultado |
| --- | --- | --- |
| `casos.mjs` | 87 casos de un ejercicio. En 39 ejecuta además lo que propone hoy la aplicación | Todos como se esperaba |
| `propiedades.mjs` | 27 propiedades sobre historiales al azar de siete técnicas, casi uno de cada tres con un cambio en marcha | 1800 historiales, sin fallos |
| `comprobar.mjs` | Un día y una semana con rutinas, tiempos y decisiones al azar | 20 000 días, 5 000 semanas y 2 000 rotaciones, sin fallos |
| `guardado.mjs` | La semana cabe en lo que Aire ya guarda, se lee igual y se nota lo cambiado a mano | 1500 semanas, sin fallos |
| `seleccion.mjs` | Seis peticiones sobre la biblioteca de Aire | §8 |
| `cuatro-semanas.mjs` | Las cuatro semanas de §11 | §11 |

Para saber si las pruebas sirven, estropeamos el prototipo a propósito: 29 maneras en la progresión y 13 en la semana. Las detectan todas.

**Un ejercicio**

- «Mantener» está siempre, y primero. Lo recomendado está entre lo ofrecido. Ninguna opción se repite ni cambia dos cosas.
- Ningún valor que no hayas tocado. Todo cita registros que existen.
- No recomienda ir a más si lo último no salió, si hay un límite o si costó demasiado. «Volver» nunca es ir a más. «Quiero mantener» se respeta.
- Atascado y sin saber por qué, pregunta antes de recomendar. No deshace un cambio que ya has hecho en el plan.
- Con un cambio en marcha no se abre otro, y siempre se puede quitar.
- Recalcular no cambia nada. Tampoco el orden de la lista, otro ejercicio de la técnica, el tempo si el plan no lo dice ni, donde no define la tarea, la pausa o las repeticiones. Si todo sigue igual, «desde cuándo» no se mueve.
- Explorar no cuenta como un día de trabajo. Lo que falta nunca es un «no».

| Un día | Una semana |
| --- | --- |
| «Dejarlo como está» existe siempre | Da igual en qué orden se acepta |
| Cabe, en tu orden | Recalcular sin cambios no cambia nada |
| No inventa dosis ni corta series | Cambiar un día no toca los demás |
| La base está siempre que cabe, también con algo decidido | Deshacer devuelve el plan |
| Más tiempo no quita una función de la base | Lo editado a mano no se pisa, y avisa |
| Lo añadido espera si tu sesión no cabe entera | Lo aceptado no se mueve por otro día |
| Nada se repite el mismo día | Lo que se cae se dice |
| Dos tandas intactas conservan su descanso | Rehacer lo que queda no toca lo hecho ni lo editado |
| Un día sin tiempo no lleva nada | Ninguna sesión falta dos semanas seguidas si cabe evitarlo |
| | El momento sale solo de lo aceptado, y nada ocupa más días de los que le tocan |

### 12.1 Lo que se rompió al juntar las dos partes

Cada parte pasaba sus pruebas por separado. Juntas, no. Cada fallo es ahora un caso o una propiedad.

| Qué se rompía | Cómo queda |
| --- | --- |
| Un cambio que salía dos días nunca llegaba a la rutina, y uno que fallaba no se podía quitar | Se cierra de tres maneras (§5.2) |
| Con un cambio en marcha se proponía otro encima | Uno a la vez |
| Subir tempo, cambiar de articulación o ampliar registro en el mismo ejercicio desaparecía al guardar la semana: 5 de 5 decisiones | La semana se lee por lo que cambia en cada hueco, no solo por el ejercicio |
| Cambiar el segundo Clarke cambiaba el primero | La decisión nombra su ejercicio |
| Una nota larga de 20 minutos no entraba nunca en un día corto, y al recortarla parecía otro plan | Tramos (§4.2, §6.1) |
| Un esfuerzo de 8 a 104 pedía bajar lo que iba bien a 96 | Cuenta donde pasó |
| «Estable» se volvía a preguntar todos los domingos | `since` (§5.4) |
| Bajar de 104 a 96 y volver a 104 cada dos semanas, sin fin | Lo que sale pasa a la rutina; 104 se prueba dos días |
| Volvía a recomendar lo que costó 8 y lo que ya no salió | `effort` y `before` |
| Negra, tresillos, negra…: seis vueltas en doce semanas entre dos cosas que ya salían | Volver a lo que ya tenías no es avanzar (§5.3) |
| Un cambio a mano «solo hoy» seguía en marcha la semana siguiente | Una marca dice qué aceptaste (§2.3) |
| «Otro ejercicio porque este no sale» iba dos días; los otros cuatro seguías con lo que no salía | Va en todos sus huecos |
| 1 día de 20 000 dejaba fuera una función de la base que cabía | Se prueban todas las combinaciones |

Puede haber más: por eso hace falta la revisión independiente.

### 12.2 Límites conocidos

Cuando la base no cabe, unos minutos más pueden cambiar qué función acompaña al sonido. Por eso ahí se pregunta en vez de decidir.

Leer 12 ejercicios con 6.240 registros tarda alrededor de un segundo en Node, y un iPhone es más lento. Al llevarlo a la aplicación hay que preparar el diario una vez y no doce (lote 1B).

### 12.3 Casos que la revisión tiene que superar antes de activarse

| Caso | Se exige |
| --- | --- |
| Sin registros | La rutina, tal cual. Ninguna recomendación |
| Flexibilidad más rápida, pero peor | No es progreso |
| Clarke II ligado sale bien | No acredita el tempo picado |
| El profesor pide claridad y el estado permitiría subir | Manda el profesor. Se ven las dos cosas |
| Propuesta hecha el lunes, hueco cambiado el miércoles | Caduca esa, no las demás |
| Método sin localizar («libro aún sin identificar») | Se puede estudiar y registrar. Para «el siguiente», dice que no consta |
| Semana 3 repetida dos veces | La base no cambia sola. Se pregunta si es tu nuevo ritmo |

## 13. Fases

### 13.1 Lotes

Cada lote es un PR pequeño, con pruebas y revisado por Codex («Conforme en SHA»). Hasta la fase 4 nada se ve ni actúa. Los únicos datos nuevos antes de la fase 5 son los dos de §3, en 4B.

| Lote | Qué entrega | Zona | Necesita | Se acepta cuando |
| --- | --- | --- | --- | --- |
| **0** | Este documento y su prototipo | `docs/entrenador/`, `scripts/entrenador/` | — | Codex lo revisa y Juan aprueba el enfoque |
| **1A** | Mismo material y función de cada ejercicio | `app/knowledge/` (archivo nuevo) | 0. Acordar con Biblioteca (#208–#211) | 147 fichas → 79 materiales; la rutina pasa de 2 a 11; ninguna identidad ni historial cambia |
| **1B** | Estado de un ejercicio (§4) | archivo nuevo | 0 | Los casos y propiedades de §12 con el código de la aplicación; las propuestas de hoy salen idénticas; un diario grande se abre igual de rápido |
| **1C** | Tu base y las opciones de un día | archivos nuevos | 1A | Las propiedades de §12 con planes reales: tandas, series y huecos |
| **2A** | Progresión (§5), como una ficha de regla apagada | archivo nuevo | 1B | Los casos y propiedades de §12; `evaluateRules` la acepta y sigue sin llamarse |
| **2B** | La semana y el cambio de tiempo | archivo nuevo | 1C | §12 con agenda real: hechos, editados, ensayos |
| **2C** | Elegir ejercicio | `app/knowledge/` (archivo nuevo) | 1A, #207 | Los seis ejemplos del prototipo; nunca se ofrece a sí mismo |
| **2D** | Función por semana y revisión | archivo nuevo | 2A, 2B, 2C | Los casos de §12.3; la pregunta solo sale si cambia algo |
| **3** | Demo: hoy frente a la propuesta, cuatro semanas | `scripts/` y una página privada | 2D, [#177](https://github.com/juancg147-arch/Aire/issues/177) | Juan la prueba y corrige |
| **4A** | **Hoy tengo X minutos** | Estudio | 1C, V3 integrada | Juan lo activa |
| **4B** | Tu base y tu semana. Fuera deuda y minutos de fábrica | Plan, Inicio | 2B, 4A, [#203](https://github.com/juancg147-arch/Aire/pull/203) | Juan aprueba los dos datos y lo activa. Un diario anterior se abre igual; copia, sincronización y deshacer |
| **4C** | Tiempo libre y elegir ejercicio | Plan, Métodos | 2C, 4B | Juan lo activa |
| **4D** | Revisión semanal con estado y progresión. Evolución, los estados de la semana y los candidatos pasan a leer lo mismo | Plan, Evolución | 2D, 4B | Juan la activa con la tabla de §5.7 delante y otra con los textos que cambian |
| **4E** | Varias semanas | Plan, Evolución | 4D | Juan lo activa |
| **4F** | «No me sale» | Estudio | 4D | Juan lo prueba con la trompeta y lo activa |
| **5** | Datos nuevos y opcionales: dominado, tu paso en un ejercicio, a cuál afecta lo que dijo el profesor, para qué hice cada ejercicio, lista «después» a mano, memoria de propuestas (P4.3) | Diario | 4D, [#62](https://github.com/juancg147-arch/Aire/issues/62) | Juan aprueba cada dato |
| **6** | ChatGPT lee la interpretación de Aire y elige entre opciones | `app/mcp/` | 4D | Juan aprueba el acceso. Solo lectura, y el mismo resultado que en pantalla |

1A, 1B y 1C pueden ir en paralelo; 2A, 2B y 2C también. **Volver atrás:** revertir el PR del lote. Un diario con los dos datos de 4B tiene que seguir abriendo en la versión anterior, que no los mira: se prueba allí.

### 13.2 Qué se retira, y cuándo

Cada paso de la fase 4 quita lo que sustituye. Nunca dos lógicas a la vez en la misma pantalla.

| Hoy | Lo sustituye | Paso |
| --- | --- | --- |
| `alternatives` (`session-adjust.mjs`). La vista previa se queda | Opciones de un día | 4A |
| `proposeWeek` y los minutos de fábrica (`week.mjs`) | Semana desde la base | 4B |
| `adaptWeek`, `transferOptions`, `homeSuggestion` | Cambio de tiempo, sin deuda | 4B |
| `carryReview` | La base | 4B |
| `goalProposal` (`personal-goal.mjs`) | Qué quieres con cada función, y peticiones | 4B |
| `routineContext`, `proposeRoutine` (`routine-draft.mjs`) | Tu base | 4B |
| `personal-rhythm.mjs`, `week-rhythm.mjs` | Semana desde la base | 4B |
| `exerciseAdvice` (`week-advice.mjs`) | Elegir ejercicio | 4C |
| `replacementMenu`. La sustitución y su deshacer se quedan | Elegir ejercicio | 4C |
| `weekly-revisit.mjs`, `revisit-conditions.mjs` | Recuperar (§8) y lo ya explorado (§5) | 4C, 4D |
| `reviewWeek` (tempo y técnica), `tempoAdvice`, `technical-review.mjs` | Progresión | 4D |
| `suggestions`, en Plan y al anotar el resultado; `progressNotes`, en Plan (`engine.mjs`) | Progresión y estado | 4D |
| `recommendLoad`, `week-balance.mjs` | Aviso frente a lo tuyo | 4D |
| `weekly-summary.mjs`, `personal-review.mjs`, `week-focus.mjs`, `week-progression.mjs` | Revisión semanal | 4D |
| `week-series.mjs`, `series-axis.mjs`. Las series guardadas se siguen leyendo | Función por semana | 4E |

**Se quedan, y el estado se apoya en ellos:** `exerciseFacts`, `exerciseProgress` y `task-axes.mjs`. **Dejan de decidir por su cuenta si algo salió** (4D): `evolution.mjs`, `learning.mjs`, `week-states.mjs`, `week-comparison.mjs`, `goal-quality.mjs` y `exercise-candidates.mjs`.

## 14. Lo que decide Juan

**Ahora**

| | Pregunta | Recomendación |
| ---: | --- | --- |
| 1 | ¿La semana sale de tu rutina, en vez de minutos por técnica? | Sí. Es lo que ordena todo lo demás |
| 2 | Cuando algo ya sale, ¿Aire lo mantiene y te pregunta en cuál quieres avanzar, en vez de proponer subir todos? | Sí. Hoy propone subir en varias técnicas a la vez |
| 3 | ¿Empezamos a programar las piezas que no se ven (fases 1 y 2)? | Sí. No cambian nada en la aplicación |
| 4 | Cuando haya algo que activar, ¿qué va primero? | «Hoy tengo X minutos»: se nota cada día y no depende de lo demás |

**En la demo (fase 3), con ejemplos delante**

| | Pregunta | Recomendación |
| ---: | --- | --- |
| 5 | Si algo no sale dos días, se repite la dificultad o dos revisiones quedan igual, ¿Aire saca la conversación? | Sí: pregunta, no concluye |
| 6 | Si vuelves al B1 y ese día haces también el B2, ¿vale como comprobación? | Sí, diciéndolo: pediste comprobar «dentro del estudio habitual» |
| 7 | En un día corto, ¿un tramo de tus notas largas? | Sí, sin acortar la nota ni su descanso |

**Más adelante, en su momento.** Lo que falta de tu base se completa en la pantalla «Tu base», no en un cuestionario: qué rutinas la forman, qué ejercicio de Plog usas para pedales, qué Clarke es el habitual, con qué haces el picado simple. Los dos datos de 4B, los de la fase 5 y el acceso de ChatGPT (fase 6) se preguntan al llegar.

**Lo damos por bueno salvo que digas otra cosa:** el tempo sin confirmar cuenta como previsto y se marca; en pedales, mantener si funcionan; el 3 de la ayuda pasa a decir lo mismo que al valorar.

## 15. Lo que este diseño no resuelve

- **Nadie sabe cuánto, cuántos días ni cuándo cambiar** en trompeta con números. El diseño no lo disimula: usa lo que ya haces y pregunta.
- **Si no cuentas cómo fue, no lo sabe.** El registro puede ser mínimo, pero sin él solo hay presencia.
- **La biblioteca manda en la selección.** Donde las fichas están vacías, el entrenador no puede explicar por qué un ejercicio y no otro.
- **La transferencia entre capacidades** (si mejorar Clarke ayuda a Arban) no se afirma nunca.
- **No sabe el orden dentro del día:** Aire no guarda la hora.
- **No recuerda lo que has rechazado.** No insiste cada domingo, pero si la situación vuelve a empezar, lo ofrecerá otra vez. Fase 5.
- **Compara textos.** Dos dificultades solo son «la misma» si están escritas igual, y «Do4–Sol5» no es «Do4 a Sol5».
- **Con el plan sin BPM** enseña a qué tempo salió cada día, pero no recomienda volver a uno.
- **El prototipo no es la aplicación.** El guardado está probado con planes reales de Aire y datos inventados. Las pruebas al azar son ruido, no un mes de estudio. Falta el diario de Juan, que solo puede probar él, y el iPhone y el iPad.

## Trazabilidad

**El encargo de Dirección** ([#178](https://github.com/juancg147-arch/Aire/issues/178#issuecomment-8277767498))

| Entrega | Dónde |
| --- | --- |
| 1 · Mapa del recorrido | §1.1, §3, §13.2 |
| 2 · Qué decide el motor, qué necesita contexto y qué decides tú | §10 |
| 3 · Recomendación breve, motivo, «mantener» y aceptar por partes | §9, §5.1 |
| 4 · Separar progreso, calidad, exposición, incertidumbre, exploración, profesor y lo que falta | §4, §7 |
| 5 · Cuatro semanas ficticias | §11 |
| 6 · Lotes, dependencias y aceptación | §13 |

**Requisitos** de [la especificación funcional](../ESPECIFICACION_FUNCIONAL.md)

| Requisitos | Dónde |
| --- | --- |
| F1.1, F1.2, F1.4, F5.3, F5.5 | §6.2, §6.4 |
| F1.3 | §7 |
| F1.5, F2.1, F2.2 | §6.1 (tus tandas, tu orden) |
| F2.3, F2.4, F2.5 | §5, §6.3 |
| F3.1, F3.2, F3.5 | §7, §8 |
| F3.3, F3.4 | §8. La precisión depende de #211 |
| F4.1–F4.5 | §4. No se pide ningún dato nuevo |
| F5.1, F5.2 | §5, §7 |
| F5.4 | §6.5 |
| F6.1, F6.2, F6.5 | §9 |
| F6.3, F6.4 | §10, §5 |
| F7.1, F7.2 | V3; §9 no añade pestañas |
| F7.4, F7.5 | §7. Cómo se enseña en Evolución queda para el paso 4D |

**Decisiones** de [los bloques 1–4](../DECISIONES_PEDAGOGICAS.md)

| Decisiones | Dónde |
| --- | --- |
| P1.1 intenciones opcionales | §4.3. Ponerla ya al planificar necesita un dato nuevo: fase 5 |
| P1.2, P1.4, P1.5 dimensiones, registro y exploración por separado | §4 |
| P1.3, P1.7, P4.5, P4.8 pasos propios, estancamiento, estrategias y su comprobación | §5 |
| P1.6 volver a comprobar dentro del estudio | §4.3, §6.2, §7 (afianzar) |
| P2.1, P2.5, P3.5 base y referencias habituales | §6.2 |
| P2.2, P2.3, P3.4 progresión por capacidad y ciclos flexibles | §7 |
| P2.4, P2.8 menos tiempo sin deuda, revisión semanal | §6, §9 |
| P2.6, P2.7 semana más ligera y exigencia del conjunto | §6.5, §7 |
| P3.1–P3.3 capacidades secundarias y específicas | §7, §8 |
| P3.6, P3.8 sustituciones y variantes | §8 |
| P3.7 indicaciones del método | Métodos, donde ya están |
| P4.1, P4.2, P4.4, P4.7 propuestas, prioridad, dudas y motivos breves | §9 |
| P4.3 memoria de lo aceptado y lo rechazado | §5.4 lo suaviza; guardarla, fase 5 |
| P4.6 profesor | §5, §9 |
| P4.9, P4.10 qué se calcula y ChatGPT externo | §10 |

**Investigaciones**

| Fuente | Qué aprovecha | Qué deja fuera, y por qué |
| --- | --- | --- |
| 16 y corte 3 de #178 | Qué ejes pueden subir la exposición | Cualquier índice de carga: no está validado para trompeta |
| 17 | Para qué sirve cada material (§8) | — |
| 18 | El protocolo de «no me sale» (§5.5) y qué cuenta como lo mismo (§4) | Una nota de dominio |
| 20 y 25 | Tres versiones de un día, objetivos a la vez, nada de deuda | Las «oportunidades» como calendario aparte: la rueda de sesiones ya hace que ninguna se pierda |
| 21 y 27 | Preguntar lo mínimo, motivo, «mantener» y caducidad | Una lista guardada de pendientes: se calcula |
| 24 | Los límites de la evidencia | Fases y descargas de calendario |
| 26 | Comparar condiciones y elegir el eje (§5) | Los incrementos fijos heredados |
| 23 y 29, cortes 7 y 8 de #178 | Casos y las cuatro semanas (§11, §12) | — |
| 30, #206 y #207 | Lectura de la biblioteca y «nunca no apto» | Buscar por número de técnica y listas de 28 |
