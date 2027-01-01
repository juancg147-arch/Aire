# El entrenador de Aire · diseño conjunto

Encargo de Juan del 01/01/2027, dentro de [#178](https://github.com/juancg147-arch/Aire/issues/178). Lo escriben juntos Claude · Coordinación (1–3 y 6–15) y Claude · Entrenador (1, 4 y 5). Lo revisa Codex.

**Es un diseño. No activa nada:** ninguna regla, pantalla, dato ni permiso cambia con este documento. Base: `main` en `90f334c`. Todos los ejemplos llevan datos ficticios.

Cada afirmación dice de dónde sale: **C** lo confirmó Juan · **R** sale de sus registros · **M** lo dice el método · **H** es una hipótesis de diseño, apagada hasta que él la acepte.

## 0. En una página

**El problema.** Tú estudias una rutina: ejercicios concretos, en tu orden. Aire planifica otra cosa: minutos por técnica. De ahí salen casi todos los fallos: la semana no se parece a lo que haces, un día corto te quita el bending y los pedales, y las horas de más se quedan sin usar.

**La idea.** La semana sale de **tu rutina**. El entrenador solo propone cambios sobre ella, de uno en uno, con su motivo, y «Dejarlo como está» siempre es una opción.

| Cuando… | Aire… |
| --- | --- |
| Hoy tienes poco tiempo | Conserva tus fundamentos con dosis que ya usas. Con 30 min: notas largas, Friedrich y uno más que cambias con un toque. Sin deuda |
| Te sobra tiempo | Lo dice y te ofrece algo concreto. No rellena solo |
| No has podido estudiar | Sigue adelante. Nada se acumula |
| Un ejercicio ya sale | Lo sabe por tus registros y propone comprobarlo otro día, cambiar una cosa o pasar al siguiente |
| Algo no avanza | Te lo cuenta y lo habla contigo antes de proponer otro ejercicio |
| Acaba la semana | Una frase, hasta tres decisiones y tu semana lista para tocar |
| Miras más lejos | Cada capacidad lleva su propio momento. No hay fases iguales para todo |

**Lo que no hace:** poner nota global, subir por norma, dar por dominado algo que no has dicho, usar una IA interna ni guardar datos nuevos sin pedírtelo.

## 1. Qué falla hoy

Comprobado en el código o ejecutando casos en `90f334c`.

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
| 17 | La lógica está repartida en unos 14 sitios, con varias definiciones de «bueno» | §13.2 | 3, 13 |
| 18 | ChatGPT recibe registros en bruto y vuelve a interpretarlo todo; no ve la semana | `entities/mcp-read.mjs:8-13` | 10 |
| 19 | La rutina que trae Aire no es la que Juan ha contado: el bending sale «sin identificar» (es Moreno, B1 y B2 el mismo día), el picado simple no está en la base y los pedales siguen sin concretar | [#178](https://github.com/juancg147-arch/Aire/issues/178), bloques 9–12 | 6.2 |

## 2. La decisión central

**La unidad del plan es el hueco, no el minuto.** Un hueco es un sitio de tu sesión con una función: «aquí trabajo flexibilidad, con Molina, 15 minutos».

| Alternativa | A favor | En contra | |
| --- | --- | --- | --- |
| A · Minutos por técnica con mejores pesos | Cambio pequeño | No sabe de orden, de ejercicios ni de repeticiones. Los pesos no tienen fuente. Ya la hemos probado con tus minutos: no se reconoce la rutina | No |
| B · **Huecos de una base ordenada** | Es como tú lo cuentas. Se explica en una frase y se comprueba entera | Hay que decidir qué pasa con lo que hoy va por minutos (abajo) | **Sí** |
| C · Optimizador general | Encuentra repartos mejores sobre el papel | No se puede explicar, y «mejor» exigiría una nota global, que has descartado (P1.2) | No |
| D · Que ChatGPT monte el plan | Muy flexible | Aire tiene que funcionar sin él (F6.3), y no habría forma de comprobarlo | No; sí puede proponer |

**Qué se perdería al dejar los minutos por técnica, y qué se hace:**

| Hoy va por minutos | Con huecos |
| --- | --- |
| Objetivos personales por técnica (`personal-goal.mjs`) | «Consolidar» y «progresar» dicen qué quieres con esa función (`want`). Si además pides minutos, la revisión lo lee como petición: «Pides 60 de flexibilidad y tu base da 45. ¿Añado algo?». Nunca en silencio |
| Series de varias semanas (`week-series.mjs`) | Se siguen leyendo. Lo nuevo va por función (§7) |
| Semanas ya guardadas | Se leen como «un ejercicio por técnica, sin orden». No sirven de base |
| Lo estudiado fuera del plan | Cuenta como presencia de esa función. No es un hueco |
| Minutos por técnica en Evolución | Se siguen calculando, ahora a partir de lo hecho |

**El mismo ejercicio en varios huecos** (tres Clarke en una sesión) tiene un solo estado. Un cambio de cómo tocarlo vale para todos sus huecos, y se dice. Si se sustituye el ejercicio, el hueco sigue, pero lo conseguido no pasa al nuevo.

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
  W -->|"Juan confirma"| A["Sesiones con fecha"]
  A --> H["Estudio"] --> D
```

**Tres reglas para todas las piezas**
1. **Se calcula, no se guarda.** Estado, base, semana, matriz y propuestas salen del diario cada vez. Se guarda lo que Juan confirma, donde ya se guarda hoy.
2. **Una sola lectura de los resultados.** Solo el estado dice si algo está conseguido. Nadie más lo vuelve a decidir.
3. **Lo que no consta se dice.** Falta un dato: vacío y su motivo. Nunca cero, nunca «mal».

| Contrato | Qué lleva | Lo produce |
| --- | --- | --- |
| `estado` | Resultados por condición, comprobaciones, avisos, exposición, lo que falta | §4 |
| `progresion` | Situación, opciones (siempre «mantener»), recomendada, límites, preguntas | §5 |
| `hueco` | `{key, fn, role:'base'\|'complemento', exerciseId, minutes:{usual, used[], floor}, group, position, want}` | §6 |
| `base` | `{source:'rutina'\|'ciclo', sessions:[{id, title, pause, cap, slots:[hueco]}], questions[]}` | §6 |
| `dia` | `{date, available, inside, session, how, slots, total, free, out[], less[], lost[], edited, notice}` | §6 |
| `decision` | `{id, fn, target, mode:'en-lugar'\|'añadir', action, change, minutes, by, dates[], because:[{code, refs}]}` | §5, §8 |
| `peticion` → `seleccion` | Qué falta y qué se conserva → `{ask, shown[≤3], more, excluded, undescribed}` | §6, §5 → §8 |
| `revision` | `{summary, decisions:[{keep, options[], recommended, limits[]}], more, week, questions[]}` | §9 |

**Un día se lee en tres versiones** que ya se guardan al empezar: lo previsto (`prescription`), lo que acordaste (`items`) y lo que hiciste (`results`). Nunca se mezclan.

**Dónde se guarda lo confirmado** (nada nuevo hasta la fase 5):

| Qué | Dónde está hoy |
| --- | --- |
| Tu base | «Mis rutinas» (`templates`) y el enlace `routineId` de cada sesión. Si está vacía, las sesiones del ciclo actual |
| Tiempo de cada día | `weeklyPlans[].budgets` |
| Tu semana | Sesiones con fecha, en la agenda |
| Qué quieres con una función | `goals[].focusMode` |
| Dosis, pasos y orden que ya usas | El historial |
| Compatibilidad | `weeklyPlans[].targets` se rellena con los minutos que salen de los huecos, para que lo anterior siga leyendo |

**Comprobado con las funciones de la aplicación** (`guardado.mjs`): 1500 semanas al azar, 8332 días. Se escriben, el diario sigue siendo válido, se leen igual y el planificador de hoy no añade nada encima.

**Saber qué has cambiado a mano tampoco pide un campo nuevo.** Un día está «editado» cuando no coincide con lo que Aire pondría con ese tiempo y ese contenido. Si cambias un ejercicio por otro, eso es una decisión tuya y se respeta como tal. Si lo que cambió fue tu rutina, lo dice y pregunta: no lo pisa.

**Caducidad.** Cada decisión caduca sola. Si cambia algo de lo que depende (su hueco, sus días o el ejercicio en que se apoya), se vuelve a calcular: si sale lo mismo, sigue valiendo; si no, se enseña la nueva y qué ha cambiado. Lo ya aceptado se queda en sus días. Una propuesta de fuera no se puede recalcular: conserva la huella que ya exige la bandeja (`slotId` y `revision`).

**Qué personaliza sin preguntarte nada** (R):

| Aire mira… | Para… |
| --- | --- |
| La dosis más corta que has previsto o acordado con ese ejercicio | No proponer menos en un día corto |
| Tu tanda más larga y dónde descansas | No juntar lo que tú separas |
| Tus sesiones cortas | Ofrecerlas cuando caben |
| El último paso que diste en ese ejercicio | No inventar uno |
| Tu semana más larga reciente | Avisar si te sales de lo tuyo |
| Lo que ya usas y lo que te ha funcionado | Elegir antes lo conocido |

## 4. Estado y evidencia
*Claude · Entrenador. En preparación en esta misma rama.*

## 5. Progresión de un ejercicio
*Claude · Entrenador. En preparación en esta misma rama.*

## 6. Un día y una semana

### 6.1 Un día con menos tiempo
**Confirmado (C):** se conservan los fundamentos y se puede dejar fuera lo posterior (bloque 9); en 20–30 min, primero sonido y, si cabe, flexibilidad u otro complemento ([#33](https://github.com/juancg147-arch/Aire/issues/33)); el tiempo que dices ya incluye los descansos (bloque 11).

Los huecos entran por rondas y quedan siempre en tu orden:

| Ronda | Qué entra |
| ---: | --- |
| 1 | Cada función de la base una vez, con tu dosis más corta. Sonido primero |
| 2 | La base recupera su dosis habitual, y después sus repeticiones |
| 3 | Lo posterior: Arban, doble y triple… |

Lo que no cabe se salta entero. Nunca se corta una serie ni se baja de una dosis que ya uses. Lo que hayas decidido trabajar esta semana ocupa el sitio de su función. Si no cabe, o dejaría fuera algo de tu base que sí cabía, ese día va lo de siempre. Lo que iba añadido espera a un día con sitio.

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

**En cuántos días se propone lo que aceptas** (H; se cambia con un toque). Los momentos se explican en §7:

| Qué aceptas | Días | Por qué |
| --- | --- | --- |
| Afianzar o recuperar | 1 | Es una prueba, no un bloque |
| Avanzar o renovar | 2, no seguidos ni con otra novedad si se puede | Lo mínimo para conseguirlo y volver a verlo otro día. El resto de días sigue lo conocido |
| Resolver, o lo que dice el profesor | Todos los de esa función | Es la misma tarea, de otra forma |

Es reparto, no dosis: los minutos son los del hueco, los que ya usas o los de la ficha, y se dice cuál.

**El tiempo que sobra se ofrece, no se rellena** (C: bloque 9 y #33). Primero, complementos; después, más contenido de lo que trabajas. No se alarga lo que ya sale. A igualdad, antes articulación, registro y digitación, donde prefieres variar.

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

Nadie elige el momento ni se guarda: se lee de lo que has aceptado. Encaja con las cuatro funciones que aprobaste (P3.4): *consolidar* es sostener y afianzar; *desarrollar* es resolver, avanzar y renovar; *preparar* es el sitio que ocupa en la sesión; *transferir* es renovar con un ejercicio relacionado y comprobarlo aparte.

**Se mira en una tabla de función por semana.** Estas son las cuatro semanas ficticias de #178:

| Función | 1 | 2 | 3 · corta | 4 |
| --- | --- | --- | --- | --- |
| Sonido, bending, flujo, flexibilidad | sostener | sostener | sostener | sostener |
| Clarke | sostener | **avanzar:** otra tonalidad | sostener | **afianzar:** fragmento conocido |
| Picado simple | sostener | **renovar:** Gekker a 82 | sostener, 4 de 5 días | **resolver:** el mismo, con claridad (profesor) |
| Registro | — | **renovar:** función nueva | espera | no lo elige; queda en «después» |
| Escalas, intervalos, doble y triple | rotan | rotan | fuera | vuelven |

**Coordinación entre funciones**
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

| Lo calcula Aire | Necesita que lo cuentes | Lo decides tú |
| --- | --- | --- |
| Qué es tu base y qué cabe hoy | Por qué no salió | Qué está dominado |
| El estado de cada ejercicio | Si la semana fue excepcional | Cambiar de método principal |
| Qué se queda fuera y cuándo | Cansancio y sensaciones | Qué entra o sale de tu base |
| Candidatos y sus motivos | Qué te apetece trabajar | Pasar de tu rango habitual |
| El siguiente impreso, si consta | Si lo que dijo el profesor sigue en pie | Qué hacer si el profesor dice otra cosa |
| Qué decisión ha caducado | Si el ensayo va dentro de tus horas | Todo lo que se guarda |

**ChatGPT es opcional y externo.** Sirve para lo que una regla no puede: hablar largo de un estancamiento, pensar un cambio de método, leer tus notas libres. Sus propuestas entran por la bandeja de siempre (contrato v2, sin cambios): minutos, tempo y fecha. La revisión solo avisa de que hay una.

Más adelante, con tu permiso, convendría que leyera la interpretación de Aire (`estado`, `base`, `revision`) en vez de registros sueltos, y que pudiera elegir entre opciones ya comprobadas. Cambia la API: fase 6.

**Las hipótesis (H) de este documento** se escriben como fichas de regla apagadas, con fuente, revisor y parámetros, en el formato que ya existe (`trainer.mjs`, `ruleError`). Así se encienden de una en una y se sabe cuál actúa.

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

Tres guiones, en menos de medio minuto cada uno: `comprobar.mjs` (reglas), `guardado.mjs` (encaje con los datos de hoy, §3) y `cuatro-semanas.mjs` (§11).

`node scripts/entrenador/comprobar.mjs` genera rutinas, tiempos y decisiones al azar (semilla fija) y termina con error si algo no se cumple. Resultado: **20 000 días, 5 000 semanas y 2 000 rotaciones, sin fallos.** Al romper a propósito trece reglas, una por una, las trece se detectan.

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

**Un límite conocido:** cuando la base no cabe, unos minutos más pueden cambiar qué función acompaña al sonido. Por eso ahí se pregunta en vez de decidir.

**Casos que la revisión tiene que superar antes de activarse**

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
Cada lote es un PR pequeño, con pruebas, sin datos nuevos y revisado por Codex («Conforme en SHA»). Hasta la fase 4 nada se ve ni actúa.

| Lote | Qué entrega | Zona | Necesita | Se acepta cuando |
| --- | --- | --- | --- | --- |
| **0** | Este documento y su prototipo | `docs/entrenador/`, `scripts/entrenador/` | — | Codex lo revisa y Juan aprueba el enfoque |
| **1A** | Mismo material y función de cada ejercicio | `app/knowledge/` (archivo nuevo) | 0. Acordar con Biblioteca (#208–#211) | 147 fichas → 79 materiales; la rutina pasa de 2 a 11; ninguna identidad ni historial cambia |
| **1B** | Estado de un ejercicio (§4) | archivo nuevo | 0 | §4 |
| **1C** | Tu base y las opciones de un día | archivos nuevos | 1A | Las propiedades de §12 con planes reales: tandas, series y huecos |
| **2A** | Progresión (§5) | archivo nuevo | 1B | §5 |
| **2B** | La semana y el cambio de tiempo | archivo nuevo | 1C | §12 con agenda real: hechos, editados, ensayos |
| **2C** | Elegir ejercicio | `app/knowledge/` (archivo nuevo) | 1A, #207 | Los seis ejemplos del prototipo; nunca se ofrece a sí mismo |
| **2D** | Función por semana y revisión | archivo nuevo | 2A, 2B, 2C | Los casos de §12; la pregunta solo sale si cambia algo |
| **3** | Demo: hoy frente a la propuesta, cuatro semanas | `scripts/` y una página privada | 2D, [#177](https://github.com/juancg147-arch/Aire/issues/177) | Juan la prueba y corrige |
| **4A** | **Hoy tengo X minutos** | Estudio | 1C, V3 integrada | Juan lo activa |
| **4B** | Tu base y tu semana. Fuera deuda y minutos de fábrica | Plan, Inicio | 2B, 4A, [#203](https://github.com/juancg147-arch/Aire/pull/203) | Juan lo activa |
| **4C** | Tiempo libre y elegir ejercicio | Plan, Métodos | 2C, 4B | Juan lo activa |
| **4D** | Revisión semanal con estado y progresión | Plan, Evolución | 2D, 4B | Juan lo activa |
| **4E** | Varias semanas | Plan, Evolución | 4D | Juan lo activa |
| **5** | Datos nuevos: para qué hice cada ejercicio, lista «después» a mano, memoria de propuestas (P4.3) | Diario | 4D, [#62](https://github.com/juancg147-arch/Aire/issues/62) | Juan aprueba cada dato |
| **6** | ChatGPT lee la interpretación de Aire y elige entre opciones | `app/mcp/` | 4D | Juan aprueba el acceso |

1A, 1B y 1C pueden ir en paralelo; 2A, 2B y 2C también. **Volver atrás:** revertir el PR del lote. Como no hay datos nuevos hasta la fase 5, el diario sigue sirviendo.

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
| `reviewWeek` (tempo y técnica), `tempoAdvice`, `technical-review.mjs` | Progresión | 4D |
| `recommendLoad`, `week-balance.mjs` | Aviso frente a lo tuyo | 4D |
| `weekly-summary.mjs`, `personal-review.mjs` | Revisión semanal | 4D |
| `week-series.mjs`. Las series guardadas se siguen leyendo | Función por semana | 4E |

## 14. Lo que decide Juan

**Ahora**

| | Pregunta | Recomendación |
| ---: | --- | --- |
| 1 | ¿La semana sale de tu rutina, en vez de minutos por técnica? | Sí. Es lo que ordena todo lo demás |
| 2 | ¿Empezamos a programar las piezas que no se ven (fases 1 y 2)? | Sí. No cambian nada en la aplicación |
| 3 | Cuando haya algo que activar, ¿qué va primero? | «Hoy tengo X minutos»: se nota cada día y no depende de lo demás |

**Más adelante, en su momento.** Lo que falta de tu base se completa en la pantalla «Tu base», no en un cuestionario: qué ejercicio de Plog usas para pedales, qué Clarke es el habitual, con qué haces el picado simple. Los datos nuevos (fase 5) y el acceso de ChatGPT (fase 6) se preguntan al llegar.

## 15. Lo que este diseño no resuelve
- **Nadie sabe cuánto, cuántos días ni cuándo cambiar** en trompeta con números. El diseño no lo disimula: usa lo que ya haces y pregunta.
- **Si no cuentas cómo fue, no lo sabe.** El registro puede ser mínimo, pero sin él solo hay presencia.
- **La biblioteca manda en la selección.** Donde las fichas están vacías, el entrenador no puede explicar por qué un ejercicio y no otro.
- **La transferencia entre capacidades** (si mejorar Clarke ayuda a Arban) no se afirma nunca.
- **El prototipo no es la aplicación.** El guardado está probado con planes reales de Aire y datos inventados. Falta con el diario de Juan, que solo puede probar él, y en iPhone e iPad.

## Trazabilidad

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
| P1.1 intenciones opcionales | §5. Ponerla ya al planificar necesita un dato nuevo: fase 5 |
| P1.2, P1.4, P1.5 dimensiones, registro y exploración por separado | §4 |
| P1.3, P1.7, P4.5, P4.8 pasos propios, estancamiento, estrategias y su comprobación | §5 |
| P1.6 volver a comprobar dentro del estudio | §6.2, §7 (afianzar) |
| P2.1, P2.5, P3.5 base y referencias habituales | §6.2 |
| P2.2, P2.3, P3.4 progresión por capacidad y ciclos flexibles | §7 |
| P2.4, P2.8 menos tiempo sin deuda, revisión semanal | §6, §9 |
| P2.6, P2.7 semana más ligera y exigencia del conjunto | §6.5, §7 |
| P3.1–P3.3 capacidades secundarias y específicas | §7, §8 |
| P3.6, P3.8 sustituciones y variantes | §8 |
| P3.7 indicaciones del método | Métodos, donde ya están |
| P4.1, P4.2, P4.4, P4.7 propuestas, prioridad, dudas y motivos breves | §9 |
| P4.3 memoria de lo aceptado y lo rechazado | Fase 5 |
| P4.6 profesor | §5, §9 |
| P4.9, P4.10 qué se calcula y ChatGPT externo | §10 |

**Investigaciones**

| Fuente | Qué aprovecha | Qué deja fuera, y por qué |
| --- | --- | --- |
| 16 y corte 3 de #178 | Qué ejes pueden subir la exposición | Cualquier índice de carga: no está validado para trompeta |
| 17 | Para qué sirve cada material (§8) | — |
| 20 y 25 | Tres versiones de un día, objetivos a la vez, nada de deuda | Las «oportunidades» como calendario aparte: la rueda de sesiones ya hace que ninguna se pierda |
| 21 y 27 | Preguntar lo mínimo, motivo, «mantener» y caducidad | Una lista guardada de pendientes: se calcula |
| 24 | Los límites de la evidencia | Fases y descargas de calendario |
| 26 | §5 | Los incrementos fijos heredados |
| 23 y 29, cortes 7 y 8 de #178 | Casos y las cuatro semanas (§11, §12) | — |
| 30, #206 y #207 | Lectura de la biblioteca y «nunca no apto» | Buscar por número de técnica y listas de 28 |
