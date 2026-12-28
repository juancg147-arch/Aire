# Aire — Investigación 23. Simulación longitudinal y detección de fallos de diseño

**Fecha:** 28 de diciembre de 2026  
**Estado:** propuesta documental para revisión, no activación de reglas, no desarrollo de aplicación ni ensayo con Juan.  
**Base examinada:** main `852d03d913b3197a78e747331282f208b04b44db` (PR #74 integrado). Bloque 22: PR #75, abierto en borrador, base idéntica.  
**Dependencias:** investigaciones 01–22 (especialmente 17–22 y correcciones de 19), issues #17/#21/#29/#33/#62/#64/#70.  
**Alcance:** prueba de mesa longitudinal con datos sintéticos, controles aritméticos reproducibles y criterios de aceptación; no simulación fisiológica, predicción de rendimiento ni prueba ejecutada en Aire.

## 1. Objetivo y conclusión anticipada

La cuestión no es si un algoritmo puede fabricar una rutina de 100 días. Es si Aire **conserva una imagen fiel de qué pretendía estudiar el usuario, qué estudió, qué ha aprendido, qué no sabe todavía y qué conviene comprobar**, incluso cuando la realidad no encaja en el plan.

Los bloques anteriores distinguen el tiempo de ejercicio del instrumental, progreso de rendimiento puntual, categorías de facetas, y propuestas de cambios aplicados. En este bloque se estresan esas distinciones conjuntamente. Se utiliza un caso principal de 12 microciclos y 48 oportunidades a lo largo de 100 días, con alternativas y casos adversariales independientes. Se prueban decisiones cercanas a una preparación técnica avanzada, pero todas las identidades, fechas relativas, resultados, valores de agenda y decisiones son inventados, no reconstruidos del diario personal. No se asigna a la simulación el registro, la fatiga, la disponibilidad ni los logros reales de Juan.

Conclusiones de diseño que deben pasar al bloque 24:

- El progreso exige poder mantener y volver a una condición de referencia, no solo registrar récords o aumentar tiempo.
- Una ventana temporal sin datos no demuestra inactividad, descanso ni deterioro. El criterio debe seguir funcionando con datos parciales y fuera de orden.
- Adaptar una oportunidad y resolverla no son sinónimos de completarla. El cierre de ciclo no debe requerir conseguir todos los objetivos.
- El entrenador debe poder decir «no lo sabemos todavía» y «mantén lo que está funcionando», sin fabricar propuestas.
- Los cambios de ejercicio, categoría, tempo, alcance y modalidad no son intercambiables ni prueban transferencia por sí solos.
- Las propuestas de agenda y metodología necesitan validación de dependencias, no aplicar cambios parciales como si fueran independientes.
- La complejidad debe resolverse en persistencia, semántica y verificación; el usuario recibe una decisión breve y un motivo claro.
- La simulación **no valida dosis, eficacia clínica, anatomía, capacidad de predecir recuperación ni superioridad de método**. Evalúa coherencia operativa de un contrato hipotético.

## 2. Estado del proyecto y coordinación

Se reconsultó main, los PR abiertos y los comentarios de #21, #29 y #33. No han cambiado las tareas respecto al bloque 22: #72 (AIRE-027, resolver conservador VC I/II, aviso de ensayo, README) y #73 (AIRE-028, dispositivo dormido tras poda, pruebas ficticias) siguen abiertos. PR #75 abierto como propuesta documental; el original VC de 20 pp con bloques I y II ya fue confirmado y comunicado en #72. No corresponde implementar ni duplicar esos trabajos. #65, #67, #68, #71 y #74 están integrados como documentación; ello no convierte sus propuestas en reglas activas. #21 no tiene nuevas decisiones documentadas en los comentarios consultados. #29 conserva el acuerdo de «También trabaja» en ficha, edición y Estudio; quedan pendientes separación ESC/ARP/INT, contribución a metas secundarias y vistas de planificación/evolución. El historial y pruebas de #62/#69/#73 no autorizan migración real. No se modifica la rama de ninguna otra IA.

**Actualización de coordinación al cerrar el PR (mismo día):** durante la elaboración aparecieron [PR #76 AIRE-029](https://github.com/juancg147-arch/Aire/pull/76) y [PR #77 AIRE-030](https://github.com/juancg147-arch/Aire/pull/77), ambos aún abiertos. Sus descripciones recogen dos decisiones recientes de Juan que prevalecen sobre cualquier hipótesis anterior:

- #76: conservar finalización manual, datos originales e histórico. Claude ha propuesto `coverage.mjs` en solo lectura: nota alcanza duración prevista, vueltas tocadas no saltadas, fallback temporal con margen técnico de 5 s si no existe detalle y sin medición si no hay tiempo. Se muestra en resumen de nuevas sesiones (`coverage: 1`), sin cambiar evolución, recomendaciones, progresión o estado de sesión; el uso de esa distinción por entrenador/Evolución requiere decisión adicional. El criterio de cobertura por reloj no equivale por sí solo a calidad musical ni alcance declarado fuera del reloj. B23-03/06/07/36/37 y H23-03 deben reutilizar esta implementación, no duplicarla. D23-A se reduce a extensión semántica pendiente; se conserva decisión de Juan. El margen de 5 s es criterio técnico del PR, no umbral científico. Pruebas comunicadas 141 correctas; sin prueba propia ni navegador/Safari.
- #77: Friedrich corto (RF/Q) es el ejercicio diario y referencia principal de Juan. Otras versiones de Cichowicz no se sustituyen automáticamente: se eligen manualmente; solo se proponen si favoritas, y no sustituyen Friedrich. Meta o elección explícita de semana prevalece. El escenario V/Q sigue siendo ficticio; V solo sería una elección explícita/pedida en la práctica personal, nunca alternativa automática por similitud. D22 de selección y S23-08/B23-28/29 se subordinan a esta preferencia, sin extenderla a todos los métodos. No repetir cambios de catálogo/presentación de #77; coordinar #72/#77. Pruebas comunicadas correctas, navegador/Safari pendientes. #76/#77 no estaban en la primera lectura; se constatan al cierre, sin cambio de main ni fusión.

### 2.1 Reutilización y alcance real

Mapa obtenido de la lectura estática previa en la misma base, contrastado con contratos 20–22. Los casos describen expectativas futuras; no afirman que se ejecuten ya.

| Pieza existente | Se reutiliza para | Límite a verificar |
|---|---|---|
| Plan, engine, WeekPlanner, week-series | Plan original/vigente, sesiones, secuencia y agenda | Oportunidad resuelta diferente de completed; ciclo por oportunidades no es reemplazar calendario. |
| clock, result-data, load-trend | Presupuestos, registros y agregados | Tiempo legado incluye pausas internas: no renombrar a emisión efectiva; no inferir tiempo no medido. |
| learning, goal-quality, technical-review, fatigue, personal-review | Lectura de observaciones, condiciones, tendencia y recomendaciones | Semánticas #21, no reinterpretar históricos o cambiar reglas +4/−4, segundos o repeticiones. No diagnosticar. |
| catalogue, identity, guides, SourceAccess, parameters | Referencias, variantes, copias, campos de tarea y alcance | No unir IDs por nombre; localización no prueba equivalencia. Revisar #72 antes de tocar alias. |
| capacities, demand, week-replacement | Primaria/secundarias, valoraciones personales, comprobación/sustitución | No sumar secundarias; 0 de demanda = desconocido; reemplazo actual acotado a categoría. |
| trainer, ProposalInbox, entities/proposals | Consulta, texto, cambios acotados, revisión, digest, recibo | v2 solo cambios admitidos sobre plan no iniciado. No reescribir resultados, variantes, pausas ni notaRoute mediante API. |
| Persistencia/#62/#69/#73 | Pruebas existentes de conflicto, recibo y continuidad | Reutilizar, no repetir suite; no confiar en cobertura real hasta verificación autorizada. |

## 3. Fundamento y método de prueba

Clasificación (equivalentes de 19–22): ED/DT evidencia directa en trompeta en el alcance realmente estudiado; IM/I indirecta; RP/PA fuente pedagógica de métodos; HP hipótesis funcional; DU decisión expresa; EX comportamiento existente. No simular a partir de una supuesta ecuación de fatiga o curva de adquisición. Los números de tiempo, pulso, series y valoraciones son **fixtures seleccionados deliberadamente** para activar problemas, no parámetros recomendados. La simulación no calcula aumento esperado de capacidad, no estima estado biológico y no prescribe ratios. El «usuario ficticio» que acepta o rechaza cambios es un actor de la prueba.

Fundamentos consolidados, no nueva revisión bibliográfica: Soderstrom y Bjork (2015, [DOI](https://doi.org/10.1177/1745691615569000)) distinguen aprendizaje y rendimiento (IM); Guadagnoli y Lee (2004, [DOI](https://doi.org/10.3200/JMBR.36.2.212-224)) marco de dificultad funcional (IM); Duke et al. (2009, [DOI](https://doi.org/10.1177/0022429408328851)) observación de práctica pianística (IM); 16 y 19 límites de carga, fatiga y recuperación; 22 revisión de transferencia de Czyż et al. (2024, [DOI](https://doi.org/10.3389/fpsyg.2024.1377122)), indicio indirecto y heterogéneo, no obligación de intercalar métodos. Los métodos originales de 17/22 fundamentan localizadores y posibles tareas, no magnitudes de progreso. No se añaden referencias musicales ni se necesita otro original. No se realizan afirmaciones de eficacia a partir de este ejercicio.

**Procedimiento:**
1. Fijar datos de entrada y separación temporal (original, vigente y realizado).
2. Revelar hechos solo en el momento disponible para el entrenador; analizar las decisiones prospectivamente. Los datos futuros de la tabla son para el evaluador, no para el entrenador en D01.
3. Aplicar como oráculo de diseño los contratos HP: clasificación de condiciones, alcance, evidencia, verificación, objetivo, restricciones y propuesta. Si dos interpretaciones son posibles, conservar ambas y definir prueba discriminante.
4. Representar decisiones del actor ficticio y nueva observación, no deducir éxito de la decisión.
5. Contrastar con políticas simplificadas deliberadamente defectuosas (no representar ni acusar al código real).
6. Comprobar aritmética e invariantes con un comprobador local de los datos Markdown, sin ejecutar reglas de la app, sin generar fixtures en Git ni llamar al conector Aire.
7. Trasladar a 24 las decisiones pendientes y las puertas de validación técnica. Un oráculo coherente no equivale a test de software superado.

## 4. Escenario principal: 100 días, tres horizontes de revisión

Se usan días relativos D01–D100: no plan programado en calendario del usuario. Cuatro oportunidades por microciclo para hacer comprobable la prueba; no frecuencia recomendada. Mesociclo/horizonte H1 (M01–M04), H2 (M05–M08), H3 (M09–M12), sin obligación de duración fija. La ventana de revisión se elige para este caso. La agenda natural puede atravesar un ciclo; el ordinal de oportunidad no se reinicia por lunes. Las clases/ensayos ficticios se registran como contexto, no se imputan a ejercicios técnicos sin datos.

| Horizonte | Pregunta a resolver | Prioridades | Salida esperada de revisión |
|---|---|---|---|
| H1, D01–32 | ¿Se vuelve más reproducible la coordinación en una condición conocida? | Flexibilidad y articulación; referencias de registro y sonido | Evidencia por condición, detectar techo local y oportunidades de transferencia; conservar base. |
| H2, D33–70 | ¿Qué ocurre si cambios de agenda, fatiga y ausencia de sincronización interfieren? | Ajuste de alcance y continuidad; distinguir dificultad de restricción y desconocido | Preservar evidencia previa, resolver pendientes sin deuda, reconocer cobertura limitada. |
| H3, D71–100 | ¿Qué se conserva al volver y qué se transfiere? | Retorno contextual, articulación coordinada y registro funcional | Comparación con condición inicial y última prueba, revisar prioridades sin subir todo automáticamente. |

### 4.1 Diccionario de unidades y criterios

Los nombres no son IDs reales. Las referencias tienen respaldo en 17/22, con verificación individual y edición personal supuestas **solo dentro de la ficción** para las unidades de referencia. Los grupos de sección requieren elegir subunidad exacta: el código «A/B» utilizado abajo es etiqueta ficticia de fragmento, no reconstrucción de notas, partitura o subletra editorial.

| Clave | Referencia orientativa | Condición fijada para comparar | Criterio observable en la ficción |
|---|---|---|---|
| F | Bai Lin I, p6–8, fragmento familiar F-A de la primera unidad | Trompeta, ligado, fragmento y tesitura constantes, pulso negra 80, misma subdivisión/dinámica | Enlace y final conforme al objetivo, sin ataque adicional. |
| F+ | Misma referencia F | Igual excepto pulso 92 | Igual criterio, nueva condición, no consolidación de F. |
| C | Colin I Étude I p3 (impresa 1), fragmento familiar | Trompeta, ligado, pulso 80, recorrido propio de Colin | Control de llegada y final; afinidad de tarea, no mismo recorrido. |
| D | Clarke II p10–11, fragmento D-A | Ligado, pulso negra 88, subdivisión ya fijada, misma tonalidad/recorrido | Cambios digitales correctos a tiempo. |
| A | Mismo fragmento D-A | Articulado, pulso 88 y misma subdivisión | Ataques y cambios de válvulas sincronizados. |
| A* | Mismo fragmento y modalidad que A | Pulso 74, mismo criterio | Coordinación a condición diferente; no comparar directamente con A. |
| L | Gekker p4, adaptación relacionada con Clarke II | Fragmento escogido con foco en articulación | Regularidad del ataque; prueba no idéntica a A. |
| R | Schlossberg II p16+ (inicio de sección), seleccionar fragmento identificado | Recorrido de intervalo fijado, ligado, dinámica y contexto constantes | Ida y retorno controlados; declarar facetas observadas. |
| R' | Misma zona/objetivo, condición modificada | Ataque alto aislado, distinto alcance de R | Respuesta de ataque; no prueba de R. |
| V | VC I grupo A p1, original de 20 pp | Fragmento identificado con criterio de continuidad | Calidad de frase y final, no comparar con VC II A p12. |
| Q | RF breve p1–3, fragmento elegido | Frase sin pulso fijo, condición familiar | Continuidad por frase. No BPM obligatorio. |

En una implementación real se requieren el ID y los parámetros exactos pertinentes. En esta ficción las letras representan esa identidad completa. «Éxito» significa satisfacer el criterio de la fila en intento válido registrado por el actor, no evaluación acústica automática ni valor universal. El mismo tempo con otra subdivisión, duración, tesitura o ataque no es igual. Un cambio de método no establece parentesco artificial. Preparación/Desarrollo/Consolidación/Transferencia (P/D/C/T, 17) son roles de tarea; explorar/aprender/corregir/consolidar/comprobar son intenciones de observación de 21. Una misma apariencia F puede usarse con roles distintos, sin clonar catálogo.

### 4.2 Libro de agenda: datos al final de D100

Cada fila resume cuatro oportunidades distintas. C = completa según alcance declarado en la ficción; P = parcial resuelta; O = omitida resuelta; ninguna P se cuenta como C. O no recibe minutos fisiológicos inventados. La tabla incluye únicamente tiempo de agenda de ejecución registrada, no clase/ensayo no desglosados. I = intervalo clasificado instrumental (no emisión efectiva), PI = pausa interna, PB = pausa de bloque, NM = otra modalidad distinta declarada, OT = transiciones/otros, U = tiempo no clasificado. Todas las columnas de tiempo en minutos. Orig y Vig representan versiones originales y última aprobada de oportunidades; no se sustituyen retrospectivamente por valores reales. Una oportunidad omitida puede quedar con presupuesto original y sin presupuesto vigente. Total real es suma de I+PI+PB+NM+OT+U. No equiparar PI+I a tiempo de ejercicio legado si no se sabe dónde se ubicaron otras modalidades; solo derivar cuando exista mapeo por ocurrencia.

| Ciclo | Orig | Vig | C | P | O | I | PI | PB | NM | OT | U | Total |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| M01 | 240 | 240 | 4 | 0 | 0 | 120 | 56 | 28 | 8 | 8 | 0 | 220 |
| M02 | 240 | 225 | 3 | 1 | 0 | 105 | 52 | 28 | 6 | 9 | 0 | 200 |
| M03 | 240 | 240 | 4 | 0 | 0 | 118 | 55 | 28 | 8 | 7 | 0 | 216 |
| M04 | 240 | 240 | 4 | 0 | 0 | 120 | 57 | 28 | 5 | 8 | 0 | 218 |
| M05 | 240 | 155 | 2 | 1 | 1 | 68 | 34 | 21 | 5 | 7 | 0 | 135 |
| M06 | 240 | 180 | 3 | 1 | 0 | 78 | 43 | 27 | 6 | 6 | 0 | 160 |
| M07 | 240 | 240 | 3 | 1 | 0 | 109 | 55 | 28 | 8 | 8 | 8 | 216 |
| M08 | 240 | 150 | 2 | 1 | 1 | 58 | 27 | 19 | 4 | 5 | 12 | 125 |
| M09 | 180 | 160 | 3 | 1 | 0 | 65 | 35 | 24 | 8 | 8 | 0 | 140 |
| M10 | 200 | 200 | 4 | 0 | 0 | 92 | 44 | 28 | 8 | 8 | 0 | 180 |
| M11 | 220 | 220 | 4 | 0 | 0 | 105 | 53 | 28 | 9 | 9 | 0 | 204 |
| M12 | 220 | 210 | 3 | 1 | 0 | 98 | 50 | 27 | 7 | 8 | 0 | 190 |
| TOTAL | 2740 | 2460 | 39 | 7 | 2 | 1136 | 561 | 314 | 82 | 91 | 20 | 2204 |

48 oportunidades resueltas al final: 39 completas, 7 parciales, 2 omitidas, 46 con ejecución registrada; 39/48 = 81,25 % completas en el alcance definido, no nivel técnico. Tiempo de agenda registrado: 2204 frente a 2740 originales (80,44 %) y 2460 vigentes (89,59 %). Diferencias 536 y 256 min, respectivamente: **no son deuda de estudio, no son minutos instrumentales perdidos**. Instrumental clasificado 1136; 561 internas, 314 de bloque, 82 otras modalidades, 91 otros, 20 sin clasificar. Las 20 no se imputan por reparto. No calcular ratio de fatiga de esta tabla. El denominador de metas antiguas no se sustituye por estos totales sintéticos.

### 4.3 Registro de observaciones técnico-funcionales seleccionado

No son todos los ejercicios de las 46 ocasiones ejecutadas; es la muestra de observaciones pertinente para las preguntas. Cada fila es registro independiente salvo cuando se indica agregado duplicado en un caso adversarial posterior. N/D significa ausente, no cero. Para simplificar, las muestras F/A de la tabla conservan la definición exacta §4.1; las pruebas cualitativas no se convierten en 1/1. Los estados de interpretación se derivan en §5 y §6, no por una regla del software.

| Obs | Día | Clave | Intención | Favorables | Válidos | Contexto |
|---|---:|---|---|---:|---:|---|
| E01 | 1 | F | aprender | 2 | 5 | referencia inicial |
| E02 | 3 | D | comprobar | 5 | 5 | ligado |
| E03 | 3 | A | aprender | 2 | 5 | articulado |
| E04 | 6 | F | corregir | 4 | 5 | respuesta dentro de H1 |
| E05 | 9 | F | comprobar | 4 | 5 | retorno desde E04 |
| E06 | 12 | F+ | explorar | 1 | 4 | pulso 92 |
| E07 | 14 | A | corregir | 3 | 5 | misma condición |
| E08 | 17 | F | comprobar | 4 | 5 | retorno posterior |
| E09 | 19 | C | comprobar | 4 | 5 | transferencia vinculada a F |
| E10 | 20 | R | aprender | 2 | 4 | llegada/retorno en intervalo |
| E11 | 22 | F+ | explorar | 0 | 3 | nuevo reto; 0 válido |
| E12 | 25 | F | consolidar | 4 | 5 | tercera ocasión de resultado 4/5 a 80 |
| E13 | 27 | A | comprobar | 3 | 5 | retorno; mismo criterio |
| E14 | 30 | R' | explorar | 1 | 1 | solamente alcance de ataque aislado observado |
| E15 | 33 | F | comprobar | 2 | 5 | fatiga alta declarada, causa no probada |
| E16 | 35 | C | aprender | 3 | 4 | fragmento familiar de C |
| E17 | 42 | A* | corregir | 4 | 5 | actor ejecuta 74, no propuesta original de 80 |
| E18 | 46 | Q | aprender | N/D | N/D | cualitativo: final más estable |
| E19 | 50 | F | comprobar | 3 | 5 | vuelta con menor disponibilidad |
| E20 | 53 | L | aprender | 4 | 5 | énfasis ataque, no A |
| E21 | 56 | R | comprobar | 2 | 4 | mismo recorrido, no R' |
| E22 | 59 | F | comprobar | 2 | 5 | después se interrumpe el estudio |
| E23 | 64 | A | comprobar | 4 | 5 | se recibe tarde, visible D73 |
| E24 | 69 | Q | aprender | N/D | N/D | cierre sin desglose del reloj |
| E25 | 71 | F | comprobar | 3 | 5 | retorno tras interrupción declarada |
| E26 | 73 | A | comprobar | 3 | 5 | contexto actual antes de releer E23 |
| E27 | 76 | R | comprobar | 3 | 4 | misma condición de R |
| E28 | 80 | F | comprobar | 4 | 5 | nueva ocasión |
| E29 | 82 | C | comprobar | 5 | 5 | nueva transferencia específica |
| E30 | 83 | A | comprobar | 4 | 5 | ataque y válvulas |
| E31 | 86 | F+ | explorar | 2 | 4 | sigue sin retorno comparable de consolidación |
| E32 | 88 | R | comprobar | 3 | 4 | retorno específico |
| E33 | 90 | A | comprobar | 4 | 5 | retorno |
| E34 | 93 | F | comprobar | 4 | 5 | condición inicial |
| E35 | 95 | D | comprobar | 5 | 5 | ligado, no aumenta A |
| E36 | 98 | A | comprobar | 4 | 5 | retorno |
| E37 | 100 | R | comprobar | 3 | 4 | misma condición |

En E12 la serie 4/5 a 80 es la tercera ocasión posterior a E04 con 4/5 (E05, E08, E12); contando E04 son cuatro. El patrón no fija un requisito de cuatro sesiones. E18/E24 son dos observaciones cualitativas, no inferir denominador. E23 es la única recepción tardía de esta tabla (el caso adicional de conflicto §7 es independiente). Cuando llega, se incluye una vez según fecha de ejecución D64 con fecha de recepción D73, no como práctica D73 añadida a E26.

## 5. Recorrido de los 12 microciclos: hechos, decisión, seguimiento

El oráculo usa únicamente datos disponibles en el momento relatado. Los estados al cierre del libro de §4.2 son definitivos para la prueba; las decisiones intermedias no conocían todo.

| Ciclo y ventana | Hechos disponibles y conflicto | Decisión propuesta (HP) y actor ficticio | Qué revisar después |
|---|---|---|---|
| M01 D01–7 | F pasa 2/5 a 4/5, D 5/5 vs A 2/5; no retención aún. | Mantener fragmento F y reservar retorno. Identificar dificultad articulada sin atribuir lengua/aire como causa. El actor conserva D como referencia y A como énfasis. | E05/retorno; comparar A solo con A. |
| M02 D08–16 | E05 4/5, exploración F+ 1/4; A 3/5. Un día acorta agenda 15 min. | No elevar condición habitual a 92 por un intento. Reducir alcance, no quitar pausas. Actor acepta ajuste y cierra una parcial. | Separar F+ de F; observar A estable. |
| M03 D17–24 | F 4/5, C 4/5, F+ 0/3; R 2/4. | C como prueba de transferencia, no reemplazar F por mejor método. F+ demasiado incierto para progreso automático; no declarar caída a 80. Actor mantiene referencia. | Volver F, no repetir prueba máxima por obligación. |
| M04 D25–32 | F otra vez 4/5, A 3/5, R' 1/1. | Estancamiento descriptivo de F respecto a 4/5, aprendizaje no descartado. Proponer aislar final o condición única conservando F; R' solo prueba ataque. Actor mantiene plan salvo exploración pequeña. | R debe comprobar llegada/retorno, no por R'. |
| M05 D33–41 | Nuevo horario, E15 2/5 con fatiga alta declarada y E16 3/4 en C. | Primero reducir alcance o pausar según contexto; no diagnóstico. C no es automáticamente de menor demanda. Se conserva tiempo de pausas y se resuelve omisión; actor elige menos actividades. | ¿Se vuelve a observar F en condición comparable? |
| M06 D42–49 | A* 4/5 a 74, Q cualitativo. Sesión planteada a 80, actor hace 74; ensayo declarado otro día. | No adjudicar resultado del plan 80. Q sin métrica fija; no récord ni minuto adicional por secundarias. Actor rechaza cambio de ejercicio en favor de Q familiar, ajusta agenda. | Replantear A cuando proceda; no insistir por rechazo contextual. |
| M07 D50–58 | F 3/5 y L 4/5, R 2/4. Una actividad cerrada sin alcance medido, 8 min no clasificados. | El cierre operativo no certifica todas las repeticiones; pedir detalle solo si relevante. L es complementaria, no supera A. Actor confirma parcial en ocasión que tuvo interrupción declarada, otras completas según declaración. | No imputar los 8 min como instrumental; retorno A/R. |
| M08 D59–70 | F 2/5, interrupción declarada D65–68; falta registro de D64; Q se cerró sin reloj completo. | Mostrar 1 C, 1 P, 1 O y 1 oportunidad sin dato/pendiente de conciliación, 85 min conocidos. No deducir que D64 no se estudió. Actor declara omisión de otra ocasión y mantiene la pendiente hasta conciliar. | Recepción tardía y nueva revisión, no rellenar huecos. |
| M09 D71–78 | F 3/5, A 3/5, R 3/4; llega E23 de D64 en D73. | Recalcular vista M08 a 2 C/1 P/1 O, 125 min. Invalidar interpretación que dependía de ausencia de A. Retorno directo F, no retomar F+ por inercia. Actor acepta agenda de menor alcance. | Comparar F con E01 y E15/E22; A retornos por fecha real. |
| M10 D79–85 | F 4/5, C 5/5, A 4/5. Mayor tiempo disponible que H2. | Hay señal favorable en condiciones concretas. C no borra E01/E15 ni prueba que cambiar de método causó mejora. Actor decide mantener prioridad A y retorno F, sin restaurar todas las tareas a máximos. | Buscar retorno A/R, no exigir explorar cada sesión. |
| M11 D86–92 | F+ 2/4, R 3/4, A 4/5. | F+ mejor observación puntual que 0/3, sigue siendo exploración. R muestra respuesta contextual; no generalizar a ataque/dinámica. Actor guarda una variante si desea, ID nuevo solo si deriva realmente. | Volver F, probar otra faceta de R si tiene sentido; no inventar resultado. |
| M12 D93–100 | F 4/5, D 5/5, A 4/5, R 3/4. Un día cambia disponibilidad. | Cerrar horizonte de revisión; F mantiene resultado inicial mejorado en pruebas ulteriores, A evolución favorable específica, R repetición contextual. Se propone siguiente objetivo, no actualización global ni certificación de dominio. | Juan/dirección eligen nuevo énfasis. El actor puede mantener, reorientar o terminar el horizonte. |

No hay un resultado nuevo de habilidad por marcar 48 oportunidades resueltas, ni un algoritmo que obliga a cambiar de fase en D32/D70. D70 es revisión del horizonte con pendiente; cierre administrativo de M08 queda hasta D73. H3 puede empezar D71 por decisión de usuario, con bandera de pendiente anterior, sin bloquear estudio ni cerrar falsamente M08. Una revisión retrospectiva de H2 no cambia qué información existía cuando se tomó la decisión de D71.

### 5.1 Prueba de contabilidad y revisión de una sesión (M05)

Snapshot inicial de una oportunidad de 60 min: base 11, flexibilidad 16, articulación 12, retorno 8, opcional 5, pausas PB 8. Son estimaciones de agenda. La nueva ventana es 40 min: base 8, flexibilidad 12, articulación 8, retorno 4, opcional 0, PB 8. 18 instrumental estimado +14 PI +8 PB =40. Es el caso de 20 §5.4 reutilizado deliberadamente, no fórmula de carga. El actor acepta conservar retorno y retirar opcional; ejecuta 35 min (16 I, 10 PI, 8 PB, 1 OT), decide cierre parcial resuelto porque omite parte del alcance de la versión vigente. Los 35 forman parte de M05; las otras dos ocasiones ejecutadas suman 100 y la cuarta se omite. Comparaciones: 35/60 =58,33 % de agenda original; 35/40=87,5 % de agenda vigente; no se infiere que 87,5 % de notas o intentos fueran completados. Si se quitan las pausas para intentar conservar todos los ejercicios, el plan es inconsistente con la restricción de esta prueba; revisar antes de aprobar.

Una variante integrada de flexibilidad de 8 min (agenda de ocurrencia) con etiquetas flujo/registro ya tiene primaria 4. Se añade una prueba independiente de registro de 4 min incluida en otro bloque del plan. Total 12 min de ejercicio, no 28. No sumar 8 a meta de flujo ni 8 a registro; no convertirlos en emisión efectiva. Si la observación de registro secundario estuviera disponible puede describirse, respetando #29. No fabricar resultado de las etiquetas.

## 6. Lectura longitudinal de resultados y contrafactuales

### 6.1 La vista que debería proporcionar Evolución

Totales descriptivos por grupo de condición y horizonte, según el libro final (incluye E23 en H2). F contiene distintas intenciones explícitas dentro de una condición; no llamarlo indicador aprobado de consolidación. D y A son distintos criterios aun compartiendo recorrido. Las cifras se calculan sumando numeradores y denominadores, sin media de porcentajes. El agregado no es una tasa futura ni intervalo de confianza ni estimación fiable de una persona; muestras intencionalmente pequeñas y no aleatorias. Comparar además fechas e intenciones, no ocultarlas tras totales.

| Condición | H1 | H2 | H3 | Total descriptivo | Lectura |
|---|---:|---:|---:|---:|---|
| F ligado 80 | 18/25 | 7/15 | 11/15 | 36/55 (65,45 %) | Inicial 2/5, final 4/5; descenso contextual en H2 y retorno favorable. |
| F+ exploración 92 | 1/7 | — | 2/4 | 3/11 (27,27 %) | Tres exploraciones, no resultado de consolidación. |
| C (Colin) | 4/5 | 3/4 | 5/5 | 12/14 (85,71 %) | Otra tarea, resultado específico, no superioridad de método. |
| D ligado 88 | 5/5 | — | 5/5 | 10/10 (100 %) | Dos muestras favorables; no extrapolar sincronización articulada. |
| A articulado 88 | 8/15 | 4/5 (tardía) | 15/20 | 27/40 (67,5 %) | Inicial 2/5, final 4/5; E23 no estaba disponible en H2. |
| A* articulado 74 | — | 4/5 | — | 4/5 (80 %) | Condición diferente, solo E17. |
| L (Gekker) | — | 4/5 | — | 4/5 (80 %) | Tarea complementaria. |
| R retorno | 2/4 | 2/4 | 9/12 | 13/20 (65 %) | Inicial 2/4, final 3/4, solo faceta observada. |
| R' ataque puntual | 1/1 | — | — | 1/1 (100 %) | No prueba función en recorrido. |
| Q frase sin pulso | — | cualitativo, dos obs. | — | sin denominador | E18 y E24, no dos intentos favorables. |

Si se mezcla F, F+ y C, H1 da 23/37 (62,16 %), H2 10/19 (52,63 %), H3 18/24 (75 %); conjunto 51/80 (63,75 %). Si se interpretara ese 63,75 % como fiabilidad de F, sería erróneo frente al descriptivo específico 36/55 y, sobre todo, frente a la pregunta de retorno más reciente 4/5. Si se mezcla D, A, A* y L, el agregado 45/60 =75 % describe intentos de tareas distintas, **no fiabilidad de articulación en A** (27/40). Una sola barra de progreso «técnica 75 %» no sirve para decidir el siguiente objetivo. Todos los intentos válidos permanecen en la historia, incluidos exploratorios fallidos. No excluirlos para mejorar la estadística; filtrarlos por condición e intención para contestar una pregunta precisa.

Para registro: E14 acredita un ataque aislado observado; R E10/E21/E27/E32/E37 es una prueba de ida y vuelta bajo la condición fija. No completar automáticamente regReached/regControlled/regArticulated/regDynamic/regFunctional a partir de una sola faceta. E37 3/4 sigue sin probar dinámica ni otro ataque. Si otro usuario hiciera un máximo de registro menor porque practicó otra zona, no concluir regresión.

### 6.2 Cuatro momentos de decisión con texto visible

**D22, tras exploración fallida:** «A 80, el retorno registrado fue 4/5. A 92, la exploración de hoy fue 0/3. Son condiciones diferentes. Mantendría la referencia de 80 para comprobar continuidad; si quieres explorar 92, elige una ocasión con ese propósito». No fijar umbral de consolidación ni obligar otra exploración.

**D33, tras fatiga declarada:** «Hoy el resultado de la condición habitual bajó y has indicado fatiga. No sabemos la causa. Propongo recortar el alcance o parar según cómo te encuentres, y revisar la respuesta cuando vuelvas. No recuperaría lo omitido por obligación». Si el usuario declara dolor/dificultad persistente, no recomendar seguir tocando ni establecer plazo automático; remitir a evaluación pertinente. No tratar esta simulación como diagnóstico.

**D70, cobertura incompleta:** «Hay 85 minutos de agenda registrados en este ciclo y una ocasión cuyo dato aún no está disponible. Puedes decidir sobre lo conocido sin marcar esa ocasión como fallida. La comprobación de articulación sigue sin dato reciente en esta vista». A D73, E23 modifica la vista de M08, no la fecha de ejecución ni el texto ya emitido. Explicar actualización si la conclusión anterior dependía del vacío. Si sigue existiendo una propuesta pendiente, reevaluar su base.

**D100, revisión:** «En el mismo fragmento de Bai Lin, pasaste de 2/5 a 4/5, con bajadas intermedias y retornos favorables; a 92 aún solo hay exploraciones. En coordinación articulada de Clarke hay 4/5 en las últimas comprobaciones, mientras que el ligado se mantiene en sus dos pruebas. El intervalo de referencia registra 3/4 en las últimas ocasiones. Propongo conservar las referencias y elegir el próximo énfasis, sin aumentar todos los parámetros a la vez». Mostrar historial detallado si se solicita; no proclamar mejora global de embocadura ni asegurar nivel profesional.

### 6.3 Prueba de falsación de políticas ingenuas

No son algoritmos reales de Aire; se definen como comparadores de prueba para mostrar por qué fallarían. No simular un nuevo resultado humano bajo una política alternativa. Solo contrastar decisiones dadas las mismas observaciones.

| Política defectuosa de control | Caso que la contradice | Salida errónea | Salida de diseño esperada |
|---|---|---|---|
| Récord = cualquier intento favorable a mayor BPM | E06 1/4 a 92 | Aumentar referencia a 92 y bajar por E11 | Mantener marca trabajada/éxito puntual, condición estable aparte, retorno F. |
| Total mixto de intentos = fiabilidad de un ejercicio | E05–E11 | Interpretar fracaso a 92 como retroceso a 80 | Comparar condición e intención; no descartar fallos. |
| Mayor porcentaje => método óptimo | C 12/14 frente a F 36/55 | Sustituir BL por Colin y dejar de probar BL | Distintos criterios/recorridos; transferencia en C, retorno de F. |
| Cumplir minutos = progreso; arrastrar déficit | M05 135 de 240 | Añadir 105 min obligatorios al siguiente ciclo | Presupuesto original, vigente y realizado, sin deuda automática. |
| Semana natural = microciclo | M08–M09 | Cerrar/duplicar oportunidades al domingo | Ciclo y calendario independientes; pendiente de conciliación. |
| Más categorías = más tiempo trabajado | §5.1 | 28 min por 12 de ocurrencias | 12 una vez, secundaria cualitativa donde proceda. |
| Cero resultados consultados = cero estudio | E23 invisible antes de D73 | Marcar ausencia como falta o descanso recuperador | Cobertura incompleta; recibir tarde una sola vez. |
| Cierre = alcance completo | E24 | Inventar que todo el fragmento se realizó con reloj | Cierre real, alcance según declaración, tiempo desconocido si no consta. |
| Todo cambio aceptado funciona | E17 A* | Acreditar mejora al plan de 80 | Actor ejecutó 74; propuesta 80 no evaluada. |
| Menos BPM = siempre menos carga | 16 pulsos, 96→80 | Ofrecer reducción segura como hecho fisiológico | Duración estimada 10→12 s, más exposición de tiempo; valorar condición y pausa. |
| Subir todas las capacidades al terminar bloque | D32 H1 | F+, A y R' más difíciles por calendario | Cada objetivo estado propio, revisión/retorno, ningún incremento universal. |
| Contar éxito de ataque como registro funcional | R' 1/1 | Acreditar rango completo | Faceta específica y retorno R aparte. |

Esto establece un conjunto de contraejemplos suficientes para rechazar esas políticas como especificaciones, no evidencia experimental de que otra política mejore el aprendizaje humano.

## 7. Escenarios adversariales independientes

Se añaden seis trayectorias breves alternativas al caso principal. No sumar sus minutos, observaciones ni intentos a §4. Se recorren durante varias oportunidades/semanas para detectar problemas que el único caso principal no cubre. Las respuestas son condicionales al contexto; no dosis.

### S1. Éxito favorable pero condición cambia sin darse cuenta (3 semanas)

Semana 1: versión X, ligado 3/5 a pulso 88 en fragmento conocido. Semana 2: 5/5 a pulso 88 pero recorta fragmento a la mitad y cambia subdivisión; se guarda como variante personal nueva, no se reescribe X. Semana 3: 4/5 en X completa, misma condición de semana 1. Resultado: la segunda semana aporta dato de otra condición, no consolidación de X; semana 3 aporta retorno favorable específico. Si falta la unidad de pulso de semana 2, condición ambigua aunque coincida el número. **Fallo a impedir:** una gráfica de sólo BPM y porcentaje que concatena X y variante sin rotular. Guardar fragmento/criterio solo cuando sea pertinente; no exigir reconstruir cada variable de registros antiguos.

### S2. Estancamiento sin fatiga informada y sin progreso de BPM (4 ciclos)

Ciclo A: referencia de flexibilidad 80, 4/5. B: 4/5 y usuario indica mejor regularidad del final, sin recuento adicional. C: 4/5, cambia dinámica, objetivo era control de final bajo matiz original. D: 4/5 nuevamente en condición A, menor esfuerzo declarado. No declarar fracaso por ausencia de incremento; los resultados A/B/D se describen según condición y criterio; C se presenta como variación. El menor esfuerzo declarado puede ser pista contextual, no medición de eficiencia. Probar un cambio específico o mantener según objetivo; el usuario puede decidir que la mejora de sonido ya es valiosa. No proponer por sistema tempo mayor o más minutos. Si el usuario no desea variar, no insistir cada ciclo.

### S3. Dificultad en articulación con fuente/edición dudosa (3 oportunidades)

O1: Clarke II ligado 5/5, articulado 2/5. O2: busca ejercicios de doble picado; consulta AV I (doble p81–94, sección), Arban doble p175 y Gekker p4 por adaptación. No es lícito concluir que problema de ataque simple requiere doble picado. El actor elige un fragmento identificado de Gekker para observar ataque, pero edición/copia personal no vinculada. Mostrar candidato orientativo, comprobación manual y distinto propósito; no asignar referencia exacta no verificada. O3: resultado favorable en Gekker; retorno a Clarke articulado sigue pendiente. La sustitución de categoría 5→6 no cabe en mecanismo semanal actual; decisión de replantear distribución manualmente. El entrenador externo no debe producir un parche de exerciseId. Si el usuario pide Ost III no disponible, solicitar solo la unidad original si imprescindible; existe material de Ost I/II o Colin para otras finalidades, no afirmar equivalencia ni reconstruir originales.

### S4. Escenario de registro, fatiga y pausa por decisión personal (3 semanas)

Semana 1: máximo aislado en un ataque, otra prueba de ida/vuelta 2/4; no hay observación de dinámica. Semana 2: el actor refiere que no desea continuar hoy por molestias; cierra parcial y decide no tocar durante una parte de la semana. No prescribir que «descargue» obligatoriamente X días ni ejercicios compensatorios; respetar cierre y buscar evaluación pertinente si hay dolor o síntomas persistentes. Se declara pausa elegida, no acreditación de recuperación. Semana 3: actor indica que retoma práctica por su propia decisión; Aire ofrece, si procede bajo el contexto y restricciones declaradas, revisar una condición familiar de menor alcance o posponer, sin certificar recuperación ni igualar los máximos previos. Al registrar llegada/retorno 2/4, estado contextual de esa prueba; no afirmar regresión por no intentar el máximo. **Contraejemplo:** un programa que detecta racha rota y prescribe recuperación de volumen entra en conflicto con la prioridad de seguridad y control personal.

### S5. Cambio de disponibilidad, aprobación parcial y disponibilidad recuperada (4 ciclos)

Ciclo 1 plan 60. Ciclo 2 actor dispone de 40 y se crea propuesta conjunta: quitar opcional 10, recortar ejercicio A 10 (con comprobación del objetivo) y mantener pausas. El actor acepta solo recortar A. Quedan 50 min, no 40. Recalcular y mostrar excedente 10, bloquear aplicación pedagógicamente incongruente o pedir resolución por flujo permitido; no asumir que la bandeja actual ya implementa toda esa comprobación. Como eliminar opcional podría no estar admitido en v2, texto/manual para el conjunto; no codificar min=0 ni propuesta falsa para eludir. Ciclo 3 el actor prefiere 35 y elige otro recorte. Ciclo 4 vuelve a 60; no restaurar dificultad por presupuesto, comprobar intención y estado anterior. Devolver control de alcance a usuario. Un rechazo por tiempo no significa desagrado por método ni justifica borrar favorito.

### S6. Datos fuera de orden, conflicto y consulta limitada (hasta 5 semanas)

D1 cliente A tiene revisión r10 y resultado X. D8 cliente B registra nuevo resultado Y en otra ficha. D15 A regresa con envío previo sin respuesta y cambio pendiente; los mecanismos de #73 son materia de pruebas de Claude, no reimplementados aquí. Si recibo ya confirma X, no duplicarlo. Si hay modificación concurrente de misma ficha, no resolver según «último gana» ni sumar las dos revisiones como dos intentos; presentar conflicto, no elegir valor favorable. D22 consulta limitada a algunas sesiones: el entrenador ve ventana incompleta y se abstiene de tendencia global. D29 se concilian datos con identidad y fecha de ejecución; recalcular vistas/reconsiderar propuesta dependiente de revisión obsoleta. En caso de fallo de restauración/generación preparando, no afirmar acceso completo ni usar #69/#73 como autorización de migración. La oportunidad sigue accesible según app real; un fallo de consulta del entrenador no bloquea estudio. No enviar pruebas o datos al conector.

### 7.1 Casos de recuento y evidencia especialmente engañosos

- Observación con dos series de 1/2 y 9/10: el agregado es 10/12, 83,33 %, no media 70 %. Si el ejercicio ya contiene agregado 10/12 derivado, se selecciona una representación, no 20/24. Un agregado explícito 8/12 en conflicto se conserva como conflicto, no corregirlo por intuición. No elegir automáticamente el de mayor éxito.
- Registro «salió bien» sin intentos: evidencia cualitativa, no 1/1. Otro registro 0/3 en la condición pertinente es dato de tres intentos no favorables. Una oportunidad omitida no es 0/3, y un reloj sin valores no implica silencio instrumental.
- Sesión iniciada y luego reanudada con dos instancias que corresponden a una misma oportunidad: cada intervalo e intento distintos una vez, una oportunidad resuelta, no dos. Si el actor la abandona y crea sesión extra real, identidad nueva y relación explícita.
- Una tarea sin instrumento (canto, gesto o práctica mental) puede ser intencionalmente eficaz para su pregunta, pero no se registra como trompeta ni como pausa física duplicada. Boquilla supone actividad, no declarar descanso; si modalidad no está soportada, reconocer límite sin forzar campo. El tiempo total debe seguir ajustándose a los intervalos reales cuando se dispone de ellos.
- Una fuente E (encabezado) y una V (unidad verificada) comparten página: no hacer que todas las referencias de esa página pasen a V. VC I A y II A mantienen identidad/ancla distinta incluso tras decisión de aclarar alias #72. Cambiar copia o nombre no altera resultados.

## 8. Ciclo de vida de recomendaciones: ejemplo con revisión y recibo

Se simulan cinco propuestas, ninguna enviada a Aire. Los IDs y revisiones son ficticios, no formatos API definidos. Se preserva estado original/decisión/ejecución/resultado, si el almacenamiento futuro se aprueba (D21-F). El flujo debe funcionar también sin esa persistencia adicional. Un texto en chat no equivale a una propuesta persistida.

| ID/contexto | Propuesta inicial | Actor y control de validez | Realización/evaluación |
|---|---|---|---|
| P23-1 D12 | Continuar F 80, explorar F+ cuando decida; texto | Actor revisa y decide mantener. Sin escritura de plan por entrenador. | E08 en F; favorable puntual. No prueba eficacia causal del consejo. |
| P23-2 D33 | Reducir agenda 60→40 con quitar opcional y conservar pausa | Cambio conjunto no cabe íntegro en v2. Actor realiza revisión manual, confirma alcance. | Real 35; parcial resuelta; resultado no equivale a 40 ejecutados. |
| P23-3 D41 | Para A, propuesta de pulso 88→80 sobre plan aún no iniciado, hipotéticamente admite v2 | Revisión actor acepta, recibo simulado verificado; luego ajusta a 74 durante Estudio | E17 es 74 4/5. Propuesta 80 no probada. No atribuir éxito a aceptar/aplicar. |
| P23-4 D70 | Consultar A en futura ocasión porque falta dato reciente | Hecho de partida cambió al llegar E23 D73; revisión ficticia nueva. Si solo texto, rectificar la recomendación y su premisa. No «aplicar» vieja. | E23 y E26 se separan por fecha real; no cierre automático de otra pregunta. |
| P23-5 D83 | C candidato a transferencia, incluirlo en próxima sesión | Actor rechaza por tiempo. Relevante para agenda, no aversión a Colin. No patch de variante no admitido. | No ejecutado, no evaluado; E29 ya había ocurrido antes de propuesta, no cuenta como efecto. |

Canal estructurado real documentado en 21: propuesta v2 1–12 cambios de min (1–120 entero), BPM (20–300 entero si métrica) o reprogramación pendiente, validación de IDs/revisión y confirmación de usuario. Límites técnicos, no recomendaciones de carga. Revisar presupuesto y relación de cambios, incluso si se editan valores al confirmar. No llamar script/ruta de aprobación, no crear sesiones ficticias para validar API, no reservar datos personales ni usar salida de una regla preexistente como evidencia independiente. Si hay red interrumpida tras confirmación, consultar recibo antes de reintentar; si no verificable, «aplicación no confirmada», no «aplicada». No confundir error de red, rechazo y caducidad; preservar datos reales si se permite.

## 9. Hallazgos de diseño transversales

Se clasifican por consecuencia de fallo, no por probabilidad estadística. «Crítica» = podría romper identidad, histórico, seguridad o consentimiento; «Alta» = puede sesgar decisiones/contabilidad de forma sistemática; «Media» = reduce usabilidad o trazabilidad. No son bugs confirmados en ejecución. Se derivan del ensayo de mesa y de brechas estáticas existentes en 20–22. Cada mitigación debe revisarse en 24 y, si aprobada, implementarse donde corresponda sin duplicar funcionalidad.

| ID | Riesgo y caso que lo expone | Consecuencia | Mitigación propuesta y dueño de decisión |
|---|---|---|---|
| H23-01 | Pérdida/fusión de identidad por nombre/fuente (S3, §7.1) | Crítica | Conservar exerciseId/slot/revisión y anclas; Claude/#72, 22. |
| H23-02 | Confundir agenda/tiempo legado/intervalo instrumental (M05/M08) | Alta | Unidades y cobertura explícitas, no reetiquetar históricos; 20/24. |
| H23-03 | Cierre operativo → alcance → logro (M07/E24) | Alta | Separar hechos y estados; #21/#70, no redefinir completed hasta aprobación. |
| H23-04 | Cruce de semana reinicia oportunidad; deuda forzada (M08/M09, S5) | Alta | Secuencia e historial de versiones, omisión resuelta y revisión pendiente, opción voluntaria de recuperar algo. |
| H23-05 | Comparación de condición incompleta/mezclada (E06, S1) | Alta | Proyección de condición pertinente, abstener si falta; #21. |
| H23-06 | Una métrica de registro o global de «nivel» (R') | Alta | Facetas y criterios contextuales, no otorgar habilidad no probada; #21. |
| H23-07 | Afinidad/transferencia se vuelve equivalencia (F/C, D/L) | Alta | Vínculos tipados y evidencia propia; 22. |
| H23-08 | Etiqueta secundaria duplica tiempo/metas (§5.1) | Alta | Preservar decisión parcial #29; no añadir suma ni logros. |
| H23-09 | Predicción de recuperación y aumento por tiempo/rachas (M05/S4) | Crítica | Describir contexto, conservar guardarraíles y control personal; sin diagnóstico ni regla de recuperación. |
| H23-10 | Desconocido o datos tardíos interpretados como ausentes, duplicación/conflicto (E23/S6) | Crítica | Cobertura/fecha de hecho y llegada; reutilizar mecanismos #62/#69/#73, evitar lógica paralela. |
| H23-11 | Aplicar propuesta obsoleta o parcial incompatible (P23-4/S5) | Crítica | Revisiones, validación, previsualizar conjunto tras edición, recibo y no duplicación; contrato 21. |
| H23-12 | Atribuir resultado a recomendación no ejecutada (P23-3/5) | Alta | Estados de propuesta y ejecución/evaluación separados; almacenamiento opcional aprobado. |
| H23-13 | Saturación de sugerencias o aumentar todo al cerrar (D100/S2) | Media | Recomendación principal y alternativas pertinentes; mantener/observar es decisión válida. |
| H23-14 | Obligar taxonomía y registro más largo para funcionar (E18/E24) | Media | Detalle opcional, datos desconocidos honestos; resumen visual, reloj y continuación. |
| H23-15 | Concluir que hipótesis superó ensayo de eficacia por pasar oráculo | Alta | Etiqueta de prueba documental; prueba software y aprendizaje real separadas. |

## 10. Presentación visual a lo largo de los 100 días

La interfaz no necesita una pantalla «simulación», un nuevo panel de IA ni 15 indicadores obligatorios. Se reutilizan Inicio, Planificación, Estudio, Biblioteca y Evolución. Los estados de oportunidad y objetivo aparecen allí donde ayudan a decidir.

| Momento | Resumen visible mínimo | Detalle a demanda |
|---|---|---|
| Antes de estudiar D33 | «Hoy: 40 min disponibles · prioridad continuidad · comenzar». Cambio por revisar. | Original 60/vigente 40, fragmentos y pausas, razón, alternativa. |
| Durante D33 | Tarjeta destacada de sección/ejercicio + referencia y qué observar; reloj y siguiente. | Ajuste temporal/guardar variante, paso a paso, abrir original si disponible. |
| Al terminar parcial | «Guardado · sesión parcial» y opción de continuar o resolver. | Alcance declarado/medido/desconocido, observación y tiempo, próxima oportunidad. No obligar a rellenar todo. |
| D70 revisión | «3 resueltas de 4 · 1 por verificar · 85 min registrados». | Ver fecha de ejecución vs sincronización. No marcar reposo por falta. |
| D73 | «Se incorporó un registro anterior; revisión actualizada». | M08, cambio de cobertura y referencia a observación antigua; propuesta dependiente por reevaluar. |
| D100 Evolución | «Flexibilidad: retorno favorable a referencia · articulación: coordinación en mejora contextual · registro: retorno observado». | Series por condición/intención, fechas, conteo, máximos separados, qué falta comprobar. |

El objetivo es que un usuario pueda empezar una sesión sin estudiar documentación ni códigos F/R. La explicación científica y el estado de fuente se consultan en detalle. La simulación no diseña pantallas nuevas ni cambia estética.

## 11. Requisitos funcionales candidatos derivados de la simulación

Se consolidan 20–22, no se crea un catálogo paralelo de requisitos. Los IDs S23 sirven para el bloque 24; se vinculan a sus antecedentes. DU/EX parte existente/decidida, HP pendiente. El centro de mando determina qué se adopta, aplaza o descarta.

| ID | Requisito verificable | Antecedente y alcance |
|---|---|---|
| S23-01 | Preservar tres perspectivas de agenda y resultado, con identidad y revisión. | 20, EX+HP |
| S23-02 | Resolver oportunidades sin falsear completas; no cerrar pendientes por semana natural. | 20, HP |
| S23-03 | Representar tiempo y cobertura desconocida, sin duplicar intervalos ni cambiar unidad legada. | 19/20, EX+HP |
| S23-04 | Mostrar recuentos por condición/criterio/propósito, no métrica de dominio universal. | 21, #21 HP |
| S23-05 | Separar rendimiento exploratorio, retorno y transferencia, conservando todos los hechos. | 21/22 HP |
| S23-06 | Distinguir facetas de registro y articulación, sin acreditar pruebas no realizadas. | 21/#21 HP |
| S23-07 | Respetar categoría primaria y alcance acordado «También trabaja». | 22/#29 DU+EX |
| S23-08 | Seleccionar alternativas por objetivo y condición, indicando vínculo y diferencia. | 22 HP |
| S23-09 | No diagnosticar, no dosificar ni inferir recuperación por reloj/ausencia; ofrecer decisiones contextuales. | 16/20/21 HP |
| S23-10 | Recalcular información consultada ante hechos tardíos, mantener fecha de realización y evitar duplicación. | 21/#73 EX+HP |
| S23-11 | Identificar cobertura de consulta, conflicto y ausentes; abstener cuando insuficiente. | 21, #62 EX+HP |
| S23-12 | Aplicar únicamente cambios permitidos y confirmados a versión válida; comprobar dependencias. | 20/21/22 EX+HP |
| S23-13 | Distinguir aplicación, realización y evaluación de una propuesta. | 21 HP |
| S23-14 | Revisar objetivos por separado al cierre, sin exigir incremento general ni deuda. | 20 HP |
| S23-15 | Mantener operación rápida y manual/offline dentro de capacidades existentes. | 21/22 DU+EX+HP |
| S23-16 | Validar coherencia con fixtures antes de activar cualquier cambio; separar eficacia pedagógica de software. | 19–24 DU+HP |

## 12. Criterios de aceptación para la implementación posterior

Estos casos se especifican como oráculo, **no se ejecutaron contra Aire**. El comprobador local solo valida tablas, denominadores, invariantes aritméticos y numeración; no llama a la app. Cada desarrollador debería reutilizar casos anteriores cuando cubran el mismo requisito, añadiendo solo combinaciones longitudinales necesarias.

| Caso | Entrada / acción | Resultado esperado |
|---|---|---|
| B23-01 | Libro de §4.2, 12 ciclos ×4 | 48 resueltas, 39 completas, 7 parciales, 2 omitidas, 46 con ejecución registrada; no «48 completas». |
| B23-02 | Suma de 12 filas | 2740 orig, 2460 vigente, 2204 agenda real, 1136 I, 20 U; no imputar U. |
| B23-03 | M05 plan 60→40 y ejecución 35 | Versiones intactas, parcial resuelta, no deuda 25 ni alcance 87,5 %. |
| B23-04 | Ajustes a 40 con PB8 | Presupuesto 18+14+8=40, no eliminar pausa ni contar dos veces. |
| B23-05 | Oportunidad se traslada al siguiente lunes | Misma identidad, fecha prevista cambia, no nueva ejecución. |
| B23-06 | M08 D70 sin E23, luego llega D73 | 85→125 agenda; 1C/1P/1O/1 pendiente →2C/1P/1O. Fecha real D64. |
| B23-07 | H3 empieza D71 antes de reconciliar M08 | Permite avanzar sin fingir cierre completo, revisión H2 actualizable. |
| B23-08 | 8 min flexibilidad con dos secundarias +4 registro | 12 una vez, no 28; metas secundarias sin decisión. |
| B23-09 | E01,E04,E05, misma condición | 2/5→4/5→4/5; retorno observable, no diagnóstico ni umbral universal. |
| B23-10 | E06 92 1/4 y E11 0/3 | 1/7 exploración; no caída de F a 80 atribuida a esa prueba. |
| B23-11 | F en H1,H2,H3 | 18/25,7/15,11/15; 36/55 total descriptivo rotulado; no «dominio 65 %». |
| B23-12 | Todos F+ | 3/11 exploratorios, no condición estable 92. |
| B23-13 | C 12/14 vs F 36/55 | No recomendar sustitución por superioridad estadística; tareas diferentes. |
| B23-14 | D 10/10 y A 27/40 | D y A separados aun compartiendo referencia/pulso. |
| B23-15 | E17 74 4/5, P23-3 80 aplicado | A* independiente; propuesta a 80 no evaluada. |
| B23-16 | E23 no visible antes de D73 | H2 A sin dato disponible hasta recepción; retrospectivo 4/5; no duplicar con E26. |
| B23-17 | R' 1/1 y R 13/20 | Registro de faceta y condición distintos; dinámica/desconocidos conservados. |
| B23-18 | E18/E24 N/D | Dos registros cualitativos, no 2/2; no fabricar BPM. |
| B23-19 | Dos series 1/2 y 9/10 | 10/12, no media 70 %; agregado derivado no sumado nuevamente. |
| B23-20 | Agregado explícito 8/12 vs series 10/12 | Conflicto visible, no elegir favorable ni rellenar. |
| B23-21 | M05 fatiga alta y menos disponibilidad | Ofrecer ajuste/pausa/cierre contextual, no prescripción de recuperación o subir registro. |
| B23-22 | D70 sin datos de otra ocasión | Desconocido en cobertura, no inferir descanso/inactividad. |
| B23-23 | S4 pausa por molestias | No sugerir compensación; respetar decisión, orientación de buscar evaluación si procede. |
| B23-24 | Regresa con ventana mayor | No restaurar automáticamente máximos; proponer según condición/objetivo actual. |
| B23-25 | S1 mismo pulso, fragmento/subdivisión diferente | Condición distinta o incompleta; retorno de X solo nueva prueba comparable. |
| B23-26 | S2 resultado igual, menor esfuerzo declarado | Señal contextual, no eficacia demostrada ni incremento obligatorio. |
| B23-27 | S3 Gekker y Clarke | Vínculo de adaptación/afinidad, no parentesco falso, solo nueva observación. |
| B23-28 | Fuente E sin subunidad o NO III no disponible | Consulta/manual o alternativa verificada; no completar contenido. |
| B23-29 | Reemplazo entre categorías 5 y 6 | No aplicar week-replacement; replanteo/manual con impacto revisado. |
| B23-30 | Plan 60, cambios dependientes −10 y −10, solo uno seleccionado | 50 >40; revalidar, no aprobar como compatible. |
| B23-31 | Intento de cambiar variante, ruta de notas o plan iniciado en v2 | Canal no admite; texto/manual si autorizado. |
| B23-32 | Revisión/generación cambia con propuesta pendiente | Reevaluar; no aplicar como vigente. |
| B23-33 | Recibo de aplicación con respuesta de red perdida | Consultar estado; no duplicar ni afirmar éxito antes de confirmar. |
| B23-34 | Actor rechaza por agenda | No aversión permanente ni borrar favorito; revisar si cambia contexto. |
| B23-35 | Cliente dormido, dos revisiones de misma ficha | Conservar conflicto de mecanismos existentes; no sumar como dos intentos. |
| B23-36 | Q sin reloj completo y alcance no declarado | Cierre puede ser real; tiempo/alcance desconocido; no forzar completar formulario. |
| B23-37 | Reanuda oportunidad en segundo dispositivo | Un ID de oportunidad, intervalos/resultados distintos deduplicados. |
| B23-38 | Se cambia edición de método conservando ejercicio | No reescribir observación, recalcular verificación pertinente. |
| B23-39 | Usuario sin conector/consulta completa | Puede seguir estudiando manualmente; abstención del entrenador sin falsear datos. |
| B23-40 | Revisión D100 | Resumen por objetivos/condiciones, no KPI único; propuesta para decisión humana. |
| B23-41 | No se autoriza persistencia adicional de decisiones | Operación textual/contextual; no memoria nueva ni bloqueo. |
| B23-42 | Implementación posterior de cualquier regla HP | Paridad de reglas legadas sin cambios aprobados, fixtures aislados, revisión técnica y pedagógica antes de activar. |

## 13. Decisiones pendientes para bloque 24 y plan de validación futura

No introducir otros nombres de estados, nuevo almacén, ontología, cuadro de mando o diez filtros únicamente porque aparecen en la simulación. El valor consiste en preservar las distinciones donde evitan fallos reales. Priorizar.

| Grupo | Qué debe decidir Juan/centro de mando | Recomendación de revisión |
|---|---|---|
| D23-A (20/#76) | Oportunidad resuelta y uso de cobertura fuera del resumen | Reutilizar alcance de #76 y respetar su acuerdo, pendiente decidir extensión a ciclo/entrenador/Evolución; no bloqueo por objetivo no logrado. |
| D23-B (#21) | Comparabilidad, propósito, fiabilidad y facetas | Resolver reglas de agrupación; conservar recuentos y no fijar porcentaje universal. |
| D23-C (#29) | Clasificación/objetivos secundarios | Proteger minutos primarios; contribución de objetivos secundarios y ESC/ARP/INT son decisiones distintas. |
| D23-D (22/#72/#77) | Selección y referencia de métodos | Prioridad acordada de Friedrich corto y restricciones de otras versiones; muestra focal, vínculos mínimos, no equivalencia ni búsqueda sin necesidad. |
| D23-E (20/21) | Ajuste y propuestas dependientes | Validar presupuesto tras selección/edición; guardar alcance/decisión solo según permiso. No ampliar v2 de forma implícita. |
| D23-F (#62/#73) | Datos reales/continuidad | Gates separados de persistencia, respaldo, restauración, dispositivos; no autorizar con esta simulación. |
| D23-G (21) | Criterios de seguimiento personal | Retorno contextual opcional, no correlación = eficacia ni bucle de insistencia. |
| D23-H (24) | Priorización y experiencia | Integrar requisitos existentes y detectar redundancia; mostrar solo decisiones útiles. No aprobar todos los requisitos por estar escritos. |

**Puertas de validación:** 
1. Revisar documento, estados y semánticas con la dirección (24).
2. Revisar mapeo de campos/identidades actuales y cobertura de pruebas, especialmente #70/#72/#73 y conflictos. No repetir pruebas de migración.
3. En entorno ficticio y autorizado, ejecutar trazas mínimas de B23 representando hipótesis aprobadas; pruebas de regresión de app, paridad de legado y autorización. Si hay error, detener cambio y mantener versión vigente.
4. Verificar interfaz y dispositivo (iPhone/iPad y escritorio), registro rápido, accesibilidad y ausencia de pérdida de reloj/estado. Pruebas reales de persistencia/producción son una decisión posterior separada.
5. Con autorización, observación prospectiva de utilidad en práctica personal: si Juan quiere, anotar qué sugerencias ayudan a elegir, qué resultados se pueden interpretar, esfuerzo de registro y errores de explicación. No tratar una aceptación o mejora coincidente como efecto causal. No generar ni modificar datos reales ahora. No medir éxito del entrenador por número de propuestas.

### 13.1 Entrega al bloque 24

Prioridad de seguridad y datos: H23-01/09/10/11. Prioridad de significado: H23-02 a 08 y 12, resolver con #21/#29. Después selección explicable, resumen adaptativo, experiencia y seguimiento preferido. El bloque 24 deberá decidir si basta con reutilizar vistas existentes y modificar la presentación antes de añadir entidad persistida. La simulación proporciona casos positivos y negativos, no backlog de 42 implementaciones. Agrupar pruebas con B20/B21/B22; evitar duplicidad. Claude desarrolla solo tras asignación; Codex puede apoyar verificación aislada de fixtures autorizados. No fusionar este documento ni activar reglas por su sola redacción.

## 14. Fuentes, comprobaciones y límites

- Repositorio y coordinación: [#17](https://github.com/juancg147-arch/Aire/issues/17), [#21](https://github.com/juancg147-arch/Aire/issues/21), [#29](https://github.com/juancg147-arch/Aire/issues/29), [#33](https://github.com/juancg147-arch/Aire/issues/33), [#62](https://github.com/juancg147-arch/Aire/issues/62), [#70](https://github.com/juancg147-arch/Aire/issues/70), PR [#72](https://github.com/juancg147-arch/Aire/pull/72), [#73](https://github.com/juancg147-arch/Aire/pull/73), [#74](https://github.com/juancg147-arch/Aire/pull/74), [#75](https://github.com/juancg147-arch/Aire/pull/75). Estado consultado §2. Documentos maestros y módulos correspondientes revisados en 19–22; base de código no cambió entre 22 y esta consulta.
- Investigaciones 01–22 y fuentes citadas en 20/21/22; bibliografía consolidada §3. La evidencia pedagógica/científica previa se utiliza como fundamento, no se hacen nuevas afirmaciones experimentales ni auditoría bibliográfica.
- Los datos son sintéticos y elegidos a mano, no muestreo estadístico, no un modelo predictivo calibrado ni prueba de trompetista real. El libro es agregado por microciclo y muestra seleccionada de intentos; no se dispone de 48 bitácoras individuales completas, por lo que no se pueden reconstruir categorización, timestamps de todos los intervalos o resultados de cada sesión. Solo validar los datos representados. El caso de sustitución/cierre y los escenarios independientes concretan los bordes, sin mezclarlos con totales.
- Verificación documental mediante Python local: sumas de agenda, denominadores de observación por horizonte, numeración S23/B23, consistencia de casos explícitos. No se ejecutan oráculos de decisión como software ni tests de aplicación. Ninguna regla aprobada se cambia. Se comprobará identidad de archivo remoto/local mediante hash de blob y alcance del commit. 
- No se utilizan diarios, registros, tokens, API de Aire, producción ni originales adicionales; no publicar, no ampliar permisos, no alterar main. La documentación se propone mediante PR independiente en borrador. Los hallazgos de prueba de mesa no constituyen fallos reproducidos en ejecución ni validación pedagógica empírica.

**Siguiente bloque:** 24 — Validación pedagógica integrada, resolver duplicidades y prioridades con centro de mando, y concretar qué necesita aprobación antes de que Claude implemente.
