# Aire · Investigación 20 — Diseño funcional de la periodización

**Fecha:** 28 de diciembre de 2026
**Estado:** propuesta documental para revisión; no activa reglas ni autoriza implementación.
**Responsabilidad:** investigación pedagógica y diseño funcional; dirección y aprobación: Juan y cuenta principal; desarrollo: Claude Code; apoyo complementario: Codex.
**Base técnica comprobada:** `main` en `2d15139f1cc7ef63e36ae7dbcd3f249e34cae86b` (PR #66 integrado).
**Antecedentes:** investigaciones 01–18, especialmente 07, 08, 11, 16, 17 y 18; síntesis 19 (PR #68, consultada como propuesta); issues #17, #21, #29 y #33; criterios y documentación maestra del repositorio. Los PR #65, #67 y #68 permanecían abiertos en borrador al revisar. No se presupone que sus propuestas estén aprobadas. Todos los ejemplos son ficticios, no extraídos de registros personales; duraciones y números ilustran la lógica, no constituyen una prescripción.

## 1. Síntesis ejecutiva

Aire debe ayudar a construir una trayectoria de aprendizaje técnico profesional y ajustarla a la vida real, no a cumplir una tabla de minutos. El sistema organiza sesiones, tandas, oportunidades de estudio, microciclos y mesociclos, pero cada nivel ha de responder a una pregunta diferente. Un calendario indica **cuándo** se estudia; un ciclo indica **para qué** y **con qué evidencias** continuar. Una sesión completada no demuestra progreso; un día parcial puede proporcionar evidencia valiosa.

Propuesta central:

1. Una sola historia de hechos y dos perspectivas temporales: calendario por fechas y secuencia de oportunidades del microciclo. El microciclo puede coincidir con una semana, pero no se define por el lunes ni se reinicia automáticamente al llegar el domingo.
2. Base técnica personal variable más énfasis selectivo y retornos de comprobación, reutilizando la rutina, sesiones y conjuntos de trabajo actuales. Ni sesión monotemática obligatoria ni cuota de cada capacidad en cada día.
3. Separar tiempo de agenda, tiempo de ejercicio (con sus pausas), tiempo instrumental registrado, otras modalidades, descansos y tiempos desconocidos. No llamar «minutos tocando» a la suma de cronómetro de ejercicio y pausas, ni llamar «carga fisiológica» a ningún agregado de reloj.
4. La progresión es multidimensional y por condición: ritmo y unidad, registro, duración, dinámica, articulación, alcance, densidad, complejidad, calidad, esfuerzo, estabilidad y transferencia. Mantener, consolidar, reducir o cambiar una condición puede ser progreso; las reglas numéricas preexistentes no se sustituyen en esta propuesta.
5. Ciclos ajustables: una ocasión omitida no se hace automáticamente el día siguiente; una interrupción puede resolverse o reprogramarse. Al cierre se muestran cumplimiento, cobertura, resultados y cuestiones pendientes por separado.
6. El entrenador externo (bloque 21) interpreta los resultados y propone; la planificación guarda versiones aceptadas y conserva la historia. Ninguna regla nueva se aplica sin aprobación.
7. La interfaz cotidiana debe ser ligera: qué voy a hacer, cuánto tiempo tengo, qué enfatizo, qué ha cambiado y por qué. La arquitectura puede ser rica sin convertir el estudio en un formulario.

## 2. Estado comprobado y ventanas de reutilización

### 2.1 Coordinación con el desarrollo

- #33 coordina investigación. #17 y #21 son referencias de decisiones y aprendizaje; #21 permanece abierto. No dar por resueltas las cinco intenciones, las facetas de registro, las condiciones de fiabilidad/retorno ni los incrementos de reglas por el hecho de que existan campos.
- #29: «También trabaja» en ficha, edición y Estudio tiene aprobación registrada; no confundirlo con aprobación de metas integradas, visualización en planificación/evolución, ni desglose de escalas, arpegios e intervalos.
- #16: el modelo C de la simulación semanal (base y énfasis) es un prototipo aislado; se comunicó la corrección de tres defectos — recorte irreversible, cobertura fantasma y herencia incoherente —. No es el plan activo ni prueba de superioridad pedagógica. No rehacer el simulador ni duplicar el trabajo de Claude; convertir esos defectos en criterios de regresión para 23.
- #64 y #66 integrados: las reglas antiguas y los trabajos de persistencia/ensayo de migración deben preservarse. #62 sigue siendo una dependencia de uso longitudinal real: ningún ensayo ficticio autoriza migrar datos reales ni demostrar completitud de historial. No tocar IndexedDB, backups, almacenamiento, despliegue o datos.
- PR #65 (matriz 17), #67 (periodización y entrenador 18) y #68 (integración 19) son documentos en draft. Esta rama es independiente y no los fusiona. La implementación posterior deberá contrastar decisiones vigentes con revisiones de esos PR.

### 2.2 Inventario funcional a partir de código y documentos

Lectura estática, no pruebas en ejecución. Se indican puntos de reutilización, no órdenes de desarrollo ni afirmaciones de que cada módulo tenga ya la semántica propuesta.

| Pieza | Qué aporta hoy | Brecha que debe resolver el diseño, previa aprobación |
|---|---|---|
| `app/Plan.tsx`, `app/engine.mjs` | Ciclos/sesiones y ejecución; `begin` congela una foto; `nextPlan` y `completed` distinguen recorrido. `completed` exige done y no partial. | Vincular oportunidades resueltas a un ciclo sin redefinir completado ni cambiar registros previos; la planificación por semanas sigue disponible. |
| `app/week.mjs` (`weekEvidence`, `proposeWeek`), `WeekPlanner.tsx` | Propuesta y contraste semanal; objetivos por categoría y evidencia de días. | Distinguir ventanas de agenda de ciclo pedagógico; explicitar unidad de tiempo; roles y cobertura por oportunidad sin doble contabilización. |
| `app/week-series.mjs` (`seriesSetup`), `app/series-axis.mjs` | Construcción de series por semanas (durationWeeks), eje por categoría y alternativas. | Conservar el modo actual; una progresión pedagógica por condiciones no tiene que ocurrir cada semana ni seguir un solo eje por categoría. |
| `app/week-adapt.mjs`, `app/personal-review.mjs`, `app/weekly-summary.mjs` | Ajustes y propuestas de planificación, incluyendo deuda como opción y revisión. | No convertir deuda opcional en obligación. Simular cambios contra versión de partida, preservar pausas, explicar diferencias y hacer reversible el cambio futuro. |
| `app/clock.mjs`, `app/load-trend.mjs`, `app/result-data.mjs` | Separación temporal y agregados; total por resultado. | Exponer unidades de forma consistente. El cronómetro de práctica no mide emisión acústica real. No aplicar factores de carga sin validación. |
| `app/learning.mjs`, `app/goal-quality.mjs`, `app/fatigue.mjs`, `app/engine.mjs` | Condición, resultados, objetivos, carga percibida/contextual, reglas históricas. | Heredar R01–R06 de 19, resolver semántica de exploración, fiabilidad y retorno (#21). No reinterpretar retroactivamente ni sustituir reglas de tempo. |
| `app/catalogue.mjs`, `app/capacities.mjs`, Biblioteca, Plan y Estudio | Identidad, familia primaria, parámetros, referencias, etiquetas complementarias. | Consultar matriz 17 como propuesta, conectar la selección de material y las variantes en 22. No inferir cobertura secundaria observada de una etiqueta. |
| `app/trainer.mjs`, `entities/proposals.mjs`, Evolución | Hechos y propuestas externas, evaluación y vista de historia. | Contrato de 21: propuesta explicable sobre versión vigente; distinguir decisión de agenda de conclusión basada en evidencia; abstenerse con historia incompleta. |

**Dos desajustes concretos.** En el plan semanal, los minutos objetivo de ejercicio incluyen pausas internas, y la ejecución agregada de categoría emplea `time.total` por resultado; el trending de carga usa también `resultTimes.total`. Son agregados de ejercicio, no medición de vibración labial. Conservar su significado y compatibilidad en informes históricos: no cambiar la unidad silenciosamente. La serie semanal usa semanas naturales y una configuración semanal por ciclo, aunque ya existen sesiones y agendas independientes. La propuesta no elimina la semana: desacopla su presentación de la resolución de oportunidades. Antes de decidir un cambio de modelo, Claude deberá comprobar claves, unidades, límites de configuración y lecturas antiguas con los tests existentes.

## 3. Fundamento científico y alcance

No se realiza una nueva revisión bibliográfica exhaustiva: se consolidan los mecanismos relevantes y su grado de sustento de 11, 16, 18 y 19. Clasificación: **ED** evidencia directa sobre trompeta o variable musical pertinente; **IM** evidencia indirecta (instrumentos distintos, aprendizaje motor general, ejercicio físico); **RP** recomendaciones pedagógicas de métodos/profesores; **HP** hipótesis/propuesta funcional de Aire; **DU** preferencia/decisión expresa documentada de Juan. Ninguna etiqueta convierte una correlación en causalidad ni evidencia de usuario en ley universal.

| Proposición | Fuente y tipo | Traducir en Aire | No permite afirmar |
|---|---|---|---|
| Actuación inmediata frente a aprendizaje duradero | Soderstrom y Bjork (2015), [Learning versus performance](https://doi.org/10.1177/1745691615569000), IM | Retorno comparable posterior, transferencia explícita; no equiparar un buen día a dominio. | Intervalo óptimo universal, rachas necesarias. |
| Distribución y consolidación | Simmons (2012), [Distributed practice](https://doi.org/10.1177/0022429411424798), IM; 29 músicos sin formación pianística, secuencia de teclado | Registrar oportunidades separadas por fechas y condiciones, preservar retorno. | Que 24 h sean necesarias/suficientes para la embocadura ni que toda práctica espaciada supere toda concentrada. |
| Reto ajustado | Guadagnoli y Lee (2004), [Challenge point framework](https://doi.org/10.3200/JMBR.36.2.212-224), IM, marco teórico | Ajustar fragmento/condición a la capacidad funcional y al resultado; ofrecer reto y tarea de referencia. | Umbral fijo de fallos o porcentaje de éxito, BPM óptimo. |
| Calidad de práctica frente a volumen | Duke, Simmons y Cash (2009), [It's not how much; it's how](https://doi.org/10.1177/0022429408328851), IM, observación en 17 pianistas avanzados | Reconocer estrategias, errores y comprobaciones; no premiar acumulación. | Que una estrategia cause los mismos efectos en trompeta. |
| Periodización de entrenamiento físico | Moesgaard et al. (2022), [Effects of periodization on strength and hypertrophy](https://doi.org/10.1007/s40279-021-01636-1), IM, 35 estudios de fuerza | Organización temporal flexible, variación y revisiones. | Dosis de fuerza/embocadura, porcentajes de máximo, semanas de descarga necesarias, tonelaje técnico. |
| Práctica mental y uso de otras estrategias | Steenstrup, estudio citado en 03 y 18, ED en el alcance de su variable; ver corrección C11 en 19 | Modalidad y resultado separados; comparar precisión de notas sin confundirla con afinación fina. | Equivalencia temporal con emisión ni sustitución universal de práctica instrumental. |
| Orientaciones de métodos | 04, 12–17: Colin, Bai Lin, Molina, Clarke, Arban, Cichowicz y demás, RP; matriz y localizadores con distintos niveles de verificación | Selección por objetivo y condición, retornar a material conocido, preservar autor/variante. | Dosis, dificultad global o transferencia demostrada de todos los ejercicios. |

Los cuatro primeros fundamentos pertinentes de periodización no dan dosificación exacta para trompeta. La investigación 16 fija además límites de interpretación de resistencia/recuperación: los indicadores pueden orientar una revisión, no diagnosticar ni predecir recuperación exacta. La organización por horizontes, la regla de recorte, el criterio de cierre y el formato de mesociclo aquí detallados son HP, no descubrimientos experimentales. El usuario y profesor deben conservar decisión sobre la práctica; ante dolor o síntomas persistentes, no recomendar continuar o «compensar» esfuerzo, y buscar evaluación pertinente.

## 4. Modelo funcional: qué representa cada unidad

No crear otra base de datos paralela. Describir objetos funcionales que deben mapearse a las entidades actuales; si hay campos imprescindibles que no existen, proponerlos y revisar compatibilidad en fase técnica posterior.

| Unidad | Propósito | Información mínima conceptual |
|---|---|---|
| Mesociclo | Horizonte configurable de trabajo y revisión | objetivos/capacidades, referencia, microciclos u oportunidades, ventana de revisión, cambios, estado por objetivo |
| Microciclo | Grupo de oportunidades orientado a una finalidad | identidad, priorización, secuencia, criterio de cierre, estado por oportunidad, revisión, relación con horizonte |
| Oportunidad | Hueco pedagógico que puede realizarse, trasladarse o resolverse sin sesión | objetivo, orden propuesto, fechas opcionales, estado, instancia(s) si realizadas, motivo de modificación si aportado |
| Sesión | Plan practicable y ejecución real acotada | fecha(s), disponibilidad, versión del plan, ocurrencias, resultados, tiempos, estado |
| Tanda | Agrupar trabajo y pausas dentro de una sesión | orden, presupuesto total, pausas, modalidad/función, tarea o lista de tareas |
| Ocurrencia de ejercicio | Condición y objetivo planificados en contexto | identidad catálogo/variante/localizador, parámetros, rol, duración estimada, alternativa |
| Serie/intento | Hecho registrado; no promesa | condición real, modalidad, criterio y resultado; tiempo/recuento si conocidos |
| Retorno | Observación de una condición anterior o transferencia | vínculo, nueva condición, nuevo resultado, tipo de comparación |
| Propuesta | Cambio revisable, sin modificar hechos | motivo, hechos/plan de partida, alternativa, impacto, alcance, estado y versión |

Una fecha puede contener varias sesiones o contexto externo; un ciclo puede atravesar semanas; un grupo/tanda no equivale a ejercicio; una oportunidad retomada puede enlazar más de una sesión sin sumar dos cumplimientos. Si una sesión libre no pertenece a un ciclo, aparece en calendario y evolución sin asignación artificial. Asociaciones posteriores requieren una decisión reversible y no duplican resultados. El orden preserva la posibilidad de avanzar a otra oportunidad cuando el usuario decide; no expira por calendario, no bloquea la libertad de estudio.

### 4.1 Tres perspectivas y versiones

- **Intención original**: plan aprobado para cada oportunidad. Sirve de comparación, no de obligación moral.
- **Plan vigente**: última revisión aceptada; fechas, parámetros, sustituciones o alcance futuros cambiables. Mover una tarea no altera el plan original. En cada adaptación: qué pasa con tiempo, énfasis, pausas y pendientes.
- **Realizado**: la sesión iniciada conserva la foto vigente; la modificación durante Estudio queda como desviación real o ajuste puntual; guardar también para futuras sesiones es una decisión distinta. El resultado nunca se sustituye por el objetivo.

Cambiar un plan después de estudiar no cambia el denominador de cumplimiento original. Puede mostrarse también cumplimiento del plan vigente, rotulado y con su denominador. Si la fecha cambia, no mover una sesión ya realizada. Fecha de ejecución, fecha prevista y orden pedagógico son distintos.

Regla de cierre propuesta: una oportunidad puede quedar pendiente, programada, iniciada/pausada, completada, parcial pendiente de decisión, parcial resuelta u omitida resuelta. «Trasladada» es un cambio de fecha/estado programado, no una oportunidad adicional; «interrumpida» no es sinónimo de abandonada. Una oportunidad adicional debe ser una identidad nueva y explicable. El cierre administrativo de un microciclo exige decidir qué ocurre con las pendientes; el logro pedagógico es una evaluación independiente. Mantener `completed` como hecho con su semántica anterior. No requerir todos los objetivos logrados para cerrar y revisar.

## 5. Construcción de sesiones y tandas

### 5.1 Roles, no listas obligatorias

El objetivo personal histórico es técnica amplia con énfasis distintos, no días que ignoren necesariamente todas las demás capacidades. La base personal se configura desde los ejercicios conocidos y sus variantes. Prioridades de la sesión independientes de las intenciones de cada serie (explorar, aprender, corregir, consolidar, comprobar, #21). Un ejercicio puede cambiar de rol sin cambiar de identidad.

| Rol | Pregunta que responde | Ejemplos de candidatos (sin añadir partituras) |
|---|---|---|
| Preparación/base | ¿Con qué condición empiezo y qué coordinación mantengo? | Nota larga propia, flujo Cichowicz, material Stamp localizado; respuesta y continuidad, sin forzar extremo |
| Desarrollo con énfasis | ¿Qué dificultad concreta quiero abordar hoy? | Flexibilidad Colin/Molina/Bai Lin/Ost I–II; o coordinación registro y respuesta; según variante verificada, no por autor entero |
| Base complementaria | ¿Qué otro aspecto conviene cubrir hoy si cabe? | Clarke/Arban en condición familiar, ataque, digitación, dinámicas |
| Consolidación/retorno | ¿Se mantiene lo que observé anteriormente? | Misma condición, o contexto variado si la intención es transferencia; no una nota máxima por defecto |
| Opcional/exploración | ¿Hay una variante que merece probarse? | Fragmento alternativo con criterio y modalidad explícitos |
| Pausa/cierre | ¿Qué hice, qué debo recordar y qué necesito decidir? | Pausas entre tandas, resumen rápido de cambios; sin acreditar recuperación solo por descanso transcurrido |

Los roles se pueden alternar, repetir u omitir. No hacen falta seis pantallas. Los ejemplos no fijan localizadores nuevos ni reproducen material de los métodos; la selección exacta se hará en 22 con matriz 17, auditorías y condiciones de acceso. Un problema de registro puede trabajarse sobre calidad de salida, dinámica y articulación en rango conocido, no necesariamente en extensión.

### 5.2 Distribución de capacidades y objetivos

Mantener categorías primarias compatibles con el catálogo vigente: sonido/respuesta/aire/dinámica, flexibilidad, registro y coordinación del cambio de tesitura, articulación, digitación/escalas/arpegios/intervalos. Resistencia, afinación y eficiencia son también facetas transversales observables; resistencia puede ser foco explícito pero no recibe los minutos de todas las tareas. Bending, notas largas y flujo son familias de ejercicios, no capacidades independientes que dupliquen volumen. Mental/sin instrumento es modalidad y puede tener intención propia. No reetiquetar datos históricos ni dividir técnicas sin decisión #29.

La sesión se diseña desde el objetivo de ejecución (por ejemplo, regularidad del ataque en una subdivisión conocida), se elige condición y material, se estima tiempo incluyendo pausas y se ubica según atención y disponibilidad. Si la prioridad es coordinación fina, no exigir terminar una tarea fatigante antes. La tabla de métodos refleja potencial (qué puede trabajar), la ejecución refleja qué se trabajó y observó. Una variante integrada de 8 minutos contabiliza 8 una vez en la categoría contable vigente; si se observó articulación además de digitación, se puede mostrar una ocasión adicional de observación de articulación, no 8 minutos más ni logro automático.

### 5.3 Contabilidad temporal

Definir un presupuesto completo que no confunda ventanas:

- Agenda total: ventana que incluye ejercicio, descansos internos, descansos de bloque, transiciones y otras modalidades clasificadas.
- Tiempo de ejercicio legado: duración de cada ocurrencia según el cronómetro/registro actual; puede incluir pausas internas. Mantener el denominador de metas antiguas.
- Tiempo instrumental registrado: intervalos clasificados como trabajo instrumental. No llamar emisión efectiva a segundos no medidos acústicamente o a estimaciones; mostrar cobertura del registro.
- Otras modalidades: boquilla/buzzing cuando se registra, práctica mental, digitación silenciosa, etc. Buzzing es esfuerzo físico; no etiquetarlo descanso. Si el registro legado no distingue modalidad, «sin desglose».
- Pausa intraejercicio e interbloque separadas cuando existen datos; otras transiciones y tiempo sin clasificar. No forzar que el total sea suma exacta si faltan componentes; enseñar diferencia como no clasificada.

Cada intervalo cuenta una vez en tiempo de agenda. Una actividad mental durante una pausa de embocadura tiene modalidad de actividad mental y puede llevar etiqueta de no emisión; no se suma como dos intervalos de agenda. Diferenciar pausa física, descanso de atención y actividad no instrumental cuando importa, sin exigir cronómetro biométrico.

### 5.4 Ejemplo de adaptación de una sesión (ficticio)

Presupuesto original de 60 minutos. Las actividades de cada fila incluyen tiempos internos detallados; los 8 minutos de pausas interbloque aparecen una sola vez. No es una dosis recomendada ni el equivalente de 60 minutos de trompeta efectiva.

| Rol/ocurrencia | Instrumental estimado | Pausas internas | Total agenda de ocurrencia |
|---|---:|---:|---:|
| Base de sonido/respuesta | 7 | 4 | 11 |
| Flexibilidad con énfasis | 10 | 6 | 16 |
| Articulación/digitación habitual | 8 | 4 | 12 |
| Retorno de una transición familiar | 5 | 3 | 8 |
| Opcional | 3 | 2 | 5 |
| Pausas entre bloques | — | — | 8 |
| Total | 33 | 19 | 60 |

Si solo quedan 40 minutos disponibles, no comprimir todo a proporción, no eliminar pausas para conservar minutos y no añadir deuda. Opción: retirar opcional, reducir el recorrido de base (5+3), enfatizar un fragmento (7+5), mantener un fragmento de articulación (4+4) y retorno corto (2+2); conservar pausas de bloque 8. Resultado: 18 instrumental +14 internas +8 interbloque =40 min. Esta comparación mantiene o aumenta la proporción de descanso prevista, sin representar un ratio óptimo. Si la respuesta o la transición al fragmento exige más reposo, acortar más o terminar.
En ese caso el usuario ve «40 de 60 · flexibilidad como énfasis · menos fragmentos · pausas de bloque conservadas». Puede escoger conservar el retorno y recortar otro objetivo, o hacer solo base si lo necesita; una alternativa aceptada no elimina la versión anterior. Si vuelve a tener 60 minutos en otra ocasión, recuperar el plan original solo como propuesta contextual, no como restauración ciega de dificultad.

Tandas: usar el temporizador y separación existente; el presupuesto es una referencia de planificación, no obligación de mantener un bloque continuo. Si la ocurrencia no tiene pausas explícitas o no cabe, proponer fragmentación/retirada de opcional/reprogramación. Permitir pausas adicionales, interrupción y finalización parcial con lo ya realizado. Las preferencias previas de estudio de Juan (90 minutos incluyendo descansos, organización por tandas) son contexto histórico, no valores universales ni configuración actual verificada.

## 6. Microciclos: orden pedagógico y conciliación con la agenda

### 6.1 Composición, secuencia y frecuencia

Propuesta: elegir un conjunto finito de oportunidades, prioridades, cobertura deseada y retornos relevantes; asignar fechas según disponibilidad; mantener opción de crear planes por semanas. La frecuencia se expresa con denominadores: ocasiones previstas, realizadas, observadas por capacidad, retornos, días disponibles y duración efectiva de la ventana. No inferir descanso solo porque no hay una sesión; un ensayo o clase declarados son eventos externos con información opcional; no inventar sus tareas ni carga.

Ejemplo ficticio de cinco ocasiones, elegidas por objetivo y no por días fijos. B = base personal; É = énfasis; R = retorno de evidencia comparable cuando proceda; — = sin trabajo específico previsto; las etiquetas no constituyen una cuota ni un parte de resultados.

| Capacidad | O1 | O2 | O3 | O4 | O5 |
|---|---|---|---|---|---|
| Sonido/aire/dinámica | B | É | B | B | R |
| Flexibilidad | É | B | R | B | É |
| Registro/respuesta | B | B | É | R | B |
| Articulación | B | É | B | É | B |
| Digitación/escalas/arpegios/intervalos | R | B | B | B | É |
| Resistencia/eficiencia | Observación cuando se mida | Observación | Observación | Observación | Revisión |

Un énfasis no prescribe mayor intensidad ni más tiempo; puede consistir en observación más fina, una variante, un retorno o menor complejidad. Dos énfasis pueden compartir material integrado si no se duplican minutos. Un retorno puede posponerse sin marcar fallo; cada ocasión tiene propósito aunque se intercambie el orden. Cuando se cambia una ocasión, evaluar si sigue aportando la finalidad; si no, explicitar qué queda pendiente, no completar casillas con otra categoría automáticamente.

### 6.2 Ejemplo íntegro de cierre no semanal

Ventana 4–14 de enero de 2027, fechas inventadas. Cinco ocasiones previstas; O3 se omite de forma explícita, O4 se desplaza a la semana siguiente, O2 parcial resuelta. La fecha es ilustrativa, no una pauta personal.

| ID | Fecha real | Presupuesto original (min) | Estado al cierre | Instrumental registrado | Sin instrumento | Pausas internas | Pausas bloque | Otros | Total real |
|---|---|---:|---|---:|---:|---:|---:|---:|---:|
| O1 | lun 4 ene | 60 | Completa | 33 | 2 | 13 | 6 | 2 | 56 |
| O2 | jue 7 ene | 45 | Parcial resuelta | 18 | 4 | 8 | 4 | 1 | 35 |
| O3 | — | 70 | Omitida resuelta | — | — | — | — | — | — |
| O4 | lun 11 ene | 50 | Completa | 26 | 0 | 10 | 6 | 2 | 44 |
| O5 | jue 14 ene | 60 | Completa | 33 | 3 | 14 | 6 | 2 | 58 |
| Total | | 285 | 3 completas, 1 parcial, 1 omitida; 5 resueltas | 110 | 9 | 45 | 22 | 7 | 193 |

Semana 4–10: 91 minutos de agenda clasificada; semana 11–17: 102. Microciclo: 193 de 285 previstos originalmente, diferencia 92. Son diferencias de **agenda**, no déficit fisiológico, ni carga faltante, ni minutos a añadir. Hay cuatro oportunidades con ejecución real, tres completadas y cinco resueltas. La duración instrumental conocida es 110, no 193. No se asigna un 0 fisiológico a O3: su estado es omitida sin ejecución registrada. Si hay observación útil en O2, puede incluirse con condición y contexto; no se vuelve completa. La app permite cerrar para revisión, abrir siguiente planificación y dejar una comprobación pendiente si tiene sentido. No se exige reponer O3 ni se garantiza que el objetivo se haya alcanzado.

### 6.3 Revisión y decisión

El resumen al cierre responde: ¿qué ocurrió?, ¿qué condiciones tienen resultado interpretable?, ¿qué quedó sin comprobar?, ¿qué cambió de disponibilidad/orden?, ¿qué interesa conservar/cambiar? Puede ofrecer mantener estructura, repetir o variar una parte, reorientar énfasis, reducir exposición, posponer una comprobación o cerrar sin nuevo plan. El siguiente ciclo se genera como propuesta a partir de historia y preferencias. Una decisión explícita de mantener no es inacción. El usuario puede elegir repetir una secuencia y sus variantes, con nueva identidad e historial propio. El calendario muestra pendientes pero nunca penaliza una interrupción ajena al objetivo.

## 7. Mesociclos: horizontes de desarrollo, no porcentajes semanales

Definir un horizonte opcional (fecha orientativa o criterio de revisión) con objetivos concretos, condiciones de referencia, recursos disponibles, restricciones y microciclos relacionados. Permitir varios objetivos con estados diferentes. No prescribir que cada ciclo dure 4 semanas ni que las fases sean lineales. No forzar probar todos los extremos al inicio.

| Estado por objetivo | Evidencia y siguiente acción posible |
|---|---|
| Referencia insuficiente | No hay observación comparable o está incompleta. Recuperar condición familiar/criterio, o seguir sin estimación. |
| Desarrollo | Variar una condición relevante y recoger resultado/estrategia. Si el reto es demasiado amplio, descomponer sin inferir pérdida. |
| Estabilización | Buscar consistencia en situación conocida; retornar. Resultado favorable aislado no garantiza estabilidad. |
| Transferencia técnica | Cambiar contexto identificable (otro recorrido, articulación, combinación), declarar qué relación se está poniendo a prueba. |
| Revisión/ajuste | Contrastar cambios de respuesta, disponibilidad, esfuerzo y resultados; decidir mantener, modificar, reducir o finalizar. |
| En pausa/reorientado | Restricciones, decisión personal o profesor. Conservar evidencia y motivo si se conoce. No volver automáticamente a fase de referencia desde cero. |

Ejemplo: durante varias oportunidades, flexibilidad está en desarrollo de transición; articulación mantiene un tempo fiable y entra en transferencia a otro patrón; registro aún carece de observación comparable en la condición articulada. No subir las tres simultáneamente por cierre de semana. Un mesociclo puede terminar por revisión fijada o cambio de prioridad; los objetivos no comprobados se conservan como tales. Se puede valorar una descarga contextual, no descarga calendarizada obligatoria. Reducir duración, alcance, demandas de registro/dinámica o continuidad según el caso; adaptar pausa de forma explícita cuando procede. No extrapolar un modelo de gimnasio a embocadura.

Resumen por objetivo: punto de partida y condición de referencia; observaciones comparables y fechas; mejoría/mantenimiento/deterioro solo cuando sustentado; modalidad y contexto; dudas; próxima propuesta. La evolución puede mostrar una vista de calendario y otra por ciclos/objetivos con los mismos registros.

## 8. Progresión multidimensional: reglas de interpretación, no algoritmo activado

No hay un nivel único de un ejercicio ni un BPM que mida todas sus capacidades. La condición identifica lo que se hizo. El resultado identifica qué salió y con qué criterio. La propuesta modifica una variable o conjunto explícito, anticipa cómo afecta al resto y compara al volver. Todas las condiciones deben conservar unidad y versión; la semántica de #21 es prerrequisito para inferencias automáticas de progreso.

| Dimensión | Ejemplo de cambio | Comprobación y riesgo |
|---|---|---|
| Tempo y subdivisión | Misma figuración a otro BPM con pulso declarado | Regularidad/precisión; distinto pulso o patrón no es comparación directa; bajar BPM puede alargar emisión |
| Registro y recorrido | Ampliar, acotar o cambiar dirección de un enlace | Faceta alcanzada/controlada/articulada/dinámica/funcional explícita; una nota aislada no demuestra rango completo |
| Duración | Sostener más en igual tesitura y dinámica | Calidad, continuidad y pausa; alargar puede incrementar tiempo de exposición |
| Repeticiones y series | Repetir un fragmento conocido más veces, si aporta objetivo | Éxito y denominador conocido, exposición de pausa y continuidad; no añadir repeticiones por defecto |
| Densidad y pausas | Mismo alcance con otra distribución de descanso | Dificultad y esfuerzo percibido; recortar pausas no debe ser ajuste automático |
| Dinámica | Mismo ejercicio con objetivo dinámico diferente | Centro, respuesta y control; más suave o fuerte no se ordena universalmente por dificultad |
| Articulación y coordinación | Ligado, simple, doble/triple u otra combinación | Criterio de ataque y precisión, condición real; no extrapolar BPM ligado a picado |
| Complejidad/alcance | Fragmento, patrón, tonalidad, dirección, intervalos o contexto nuevo | Relación entre material base y variante; nueva condición no es regresión por sí sola |
| Calidad/estabilidad | Mismo parámetro, mejor control o precisión | Resultado comparable, criterio explícito, retorno diferido si disponible |
| Eficiencia y resistencia | Misma condición con menor esfuerzo percibido o calidad estable al final | Esfuerzo/fatiga y contexto comparables; no diagnosticar ni inferir reserva fisiológica |
| Transferencia | Habilidad en otra transición, patrón o dinámica | Evidencia propia, no dominio de todas las variantes |

Ejemplos aritméticos ficticios que el entrenador deberá comprender:

- 16 pulsos a 96 BPM duran 10 s; a 80 BPM duran 12 s. Decir «bajamos intensidad» solo por bajar BPM sería injustificado; depende del criterio, pausas, respiración y recorrido. Si hay pausas, no llamar esos segundos emisión efectiva sin conocerlas.
- 8 repeticiones de 12 s de tarea +12 s pausa =192 s de agenda. Aumentar tarea a 14 s y mantener 12 s de pausa =208 s de agenda y más tiempo de tarea. No aumentar también recuento y recortar pausa sin mostrar el efecto.
- A 100 BPM un tipo de subdivisión de dos ataques por pulso son 200 eventos por minuto; cuatro por pulso son 400. Son parámetros de tarea, no medición de articulaciones perfectas ni comparación directa de técnicas.
- Plan A: 3 tandas de 20 min y 2 pausas de 15 =90 min; plan B: 4 tandas de 20 y 3 pausas de 15 =125 min. Mostrar los 35 min añadidos, no presentar ambos como alternativas equivalentes de 90.
- Un ejercicio de 20 minutos puede tener 12 de tiempo instrumental, 6 de pausas internas y 2 sin instrumento. Cumple 20 de agenda de ejercicio con desglose, no 20 de práctica instrumental.
- 10 intentos anotados: 3 fallidos, 2 excluidos por criterio explícito e independiente del resultado (p. ej. no se ejecutó), 5 favorables: denominador válido 8, 5/8; no borrar fallos, ni presentar como 5/5. Si recuento no existe, solo resultado cualitativo. No es un umbral de éxito.

**Política sugerida para proponer:** formular la condición comparable actual y resultado, la finalidad de cambiar, el eje principal, ejes afectados, alcance de aplicación, alternativas (incluido mantener), revisión y condiciones de invalidación. Precedencia: elección explícita, restricciones de disponibilidad y señales relevantes, objetivo, evidencia interpretable; si no hay base, ofrecer observación/estudiar según plan sin concluir avance. Evitar escalado automático ante una sola racha, ante un máximo exploratorio o ante una aparente subida de tiempo. No establecer número universal de aciertos, días, BPM, segundos, escalas de fatiga ni porcentajes de descanso. Cuando se aprueben reglas, requerir registro de versión/criterio y pruebas de compatibilidad; las actuales siguen intactas hasta entonces.

## 9. Adaptación, progresión y recuperación en la vida real

### 9.1 Matriz de respuesta contextual (HP)

| Situación observada | Qué consultar antes de proponer | Propuesta que Aire puede explicar | Qué evitar |
|---|---|---|---|
| Menos disponibilidad | Agenda restante, sesión iniciada, objetivos y pausas | Opcional fuera; fragmento menor con propósito; mover una oportunidad; alternativa elegida | Comprimir pausas, hacer deuda, eliminar historial |
| Más disponibilidad | Base original, respuesta reciente, otros compromisos conocidos | Restaurar un fragmento anterior o no cambiar; ofrecer foco adicional opcional | Rellenar cada minuto, aumentar carga sin causa |
| Condición favorable repetida, retorno comparable | Propósito, criterio, calidad, contexto y datos válidos | Mantener o variar un eje con condición y próxima comprobación | Declarar dominio general o forzar subida |
| Reto no favorable | Si era exploración, comparabilidad, dificultad concreta | Fragmentar, variar estrategia, volver a condición conocida, o dejar sin comprobar | «Perdiste nivel», restar BPM mecánicamente |
| Estancamiento aparente | Intervalo y cobertura real, condición, modalidad, criterio, cambios del plan | Distinguir falta de datos, dificultad, objetivo ya estable o necesidad de nueva estrategia | Aumentar volumen o dificultad por ausencia de récord |
| Fatiga/esfuerzo inusuales | Valoración y contexto voluntarios, respuesta, tiempo y condiciones, pausa realizada | Pausa extra, terminar, reducir alcance, otra modalidad si adecuada, reevaluar en otra ocasión | Diagnosticar, convertir fatiga en mérito o prescribir recuperación exacta |
| Molestia/dolor | Declaración del usuario, no inferir por puntuación | No insistir; terminar o suspender exposición que causa molestia, sugerir valoración si procede | «Entrenar hasta el fallo», probar extremos para comprobar recuperación |
| Interrupción externa | Qué estaba hecho, versión, tiempo transcurrido conocido, preferencia | Reanudar desde donde quedó o cerrar parcial y proponer nueva oportunidad | Confundir pausa con actividad, reescribir fecha de ejecución |
| Cambio de objetivos con profesor | Qué cambia y qué no, referencias válidas | Nueva revisión del plan y preservar histórico/retornos útiles | Reetiquetar resultados antiguos como pertenecientes al objetivo nuevo |
| Sesión externa declarada | Fecha, modalidad/carga solo si declaradas, relación con objetivo si conocida | Contexto de revisión; adaptar según declaración | Deducir minutos, fatiga, contenidos o equivalencias |
| Catálogo incompleto | Identidad, localizador, edición, criterio | Variante propia etiquetada, material verificado alternativo, solicitar original cuando haga falta | Inventar contenido, atribuir equivalencia a un autor o transcribir huecos |

### 9.2 Reordenación, sustitución y vuelta al trabajo

Una sustitución define qué conserva (objetivo, modalidad, condición relevante cuando se puede, función), qué cambia y qué comparaciones dejan de ser válidas. Las alternativas del catálogo se filtran por familia/objetivo, variante y condiciones compatibles; la matriz de 17 aporta relaciones candidatas, no una equivalencia probada. Un ejercicio cancelado no se marca hecho por tener otro de la misma categoría. Registrar motivo si ayuda a interpretación, sin obligar a justificar cada preferencia.

Separar: editar parámetros del ejercicio actual; editar futuras ocurrencias de una sesión; cambiar la sesión plantilla; cambiar el resto del microciclo. El usuario elige alcance, y solo el alcance aprobado cambia. Ofrecer comparación antes/después, posibilidad de volver al plan de partida si todavía es futuro; revertir no borra ejecución. Si se propone una alternativa mientras una sesión está abierta, no perder cronómetro, registros parciales ni parámetros reales.

No hay plazo universal de recuperación. Si han pasado varias sesiones sin práctica registrada, preguntar por disponibilidad/estado si es útil; no suponer sedentarismo ni pérdida de capacidad. Ofrecer recuperar una condición familiar y observar antes de proponer un reto. El retorno es información, no examen que debe realizarse aun si no se desea. Una dificultad de articulación no debe resolverse automáticamente con cambio de registro o descanso: primero atender al criterio y la evidencia del caso. Descarga es una intervención contextual, no penalización ni fase obligatoria.

## 10. Cómo se vería en Aire (diseño sobre pantallas existentes)

Prioridad del usuario: abrir y comprender sin investigar, tarjetas grandes en Estudio, listas en Plan, resumen en inicio y detalle opcional. Conservar diseño coherente y referencia a método, evitar añadir pantallas o copias de informes por cada nivel. No se propone rediseñar la app en esta rama.

| Pantalla actual | Información principal | Detalle opcional, solo si aporta valor |
|---|---|---|
| Inicio | Próxima ocasión, objetivo práctico («flexibilidad: estabilidad del enlace»), duración estimada, comenzar | Microciclo 3 de 5 resueltas, fecha próxima, adaptar tiempo; no confundir resueltas con completas |
| Plan semanal/Plan | Fechas y sesiones como lista, rol/énfasis y duración; opción de ver ciclo | Vista de secuencia aunque cruce semanas; plan original/vigente; revisión de cambios y motivos |
| Estudio | Ejercicio actual (sección/localizador, qué hacer y parámetros), temporizador, descansos y siguiente ejercicio pequeño | Ajuste puntual/permanente, propósito y anotación opcional, finalizar parcial o pasar alternativa; evitar miniformulario de ciclo |
| Biblioteca | Método y localizador; función primaria y «También trabaja» según aprobación existente | Variantes, restricciones, objetivo y condiciones disponibles; futuro filtro 22 pendiente |
| Evolución | Resumen gráfico por condición y objetivo, cobertura de datos, minutos con unidad correcta | Historial por semana o ciclo, calidad/retorno, comparación del plan original, incidencias y decisiones |
| Revisión personal | Qué cambió, qué se observó y siguiente propuesta | Alternativas, evidencia, incertidumbre, alcance/versión y aprobación/rechazo |

Ejemplo de tarjeta de decisión: «Hoy tienes 40 min. Mantener el énfasis de flexibilidad y el retorno; acortar fragmentos y quitar opcional; se conservan pausas de bloque». Acciones: aceptar solo hoy, cambiar, mantener el plan/decidir cómo resolver falta de tiempo. No autoaplicar por abrir la app. En ciclo: «3 completas · 1 parcial · 1 omitida; 5 de 5 resueltas. Flexibilidad: retorno pendiente». No crear un ranking de capacidades ni convertir pendientes de evidencia en fracaso.

En móvil, acceso a comenzar, pausar, ajustar y finalizar sin desplazamiento innecesario; en pantalla grande, mismo flujo con detalle adyacente cuando quepa. Color y texto distinguen foco, estado y ausencia de evidencia; no depender exclusivamente de color. La edición avanzada es optativa. El registro rápido mantiene los campos actualmente requeridos por el flujo; cualquier cambio sobre obligatoriedad sigue pendiente de decisión.

## 11. Contrato de relevo a 21, 22 y 23

El bloque 21 no deberá diseñar otra planificación. Debe consumir proyección de hechos: oportunidad y versión de plan, condición realmente practicada, disponibilidad y restricciones declaradas, información de tiempo con clasificación y cobertura, criterio/resultado, propósito, retorno, contexto y decisiones anteriores. Cada conclusión y propuesta indica fuente de datos, incertidumbre, efecto previsto, alcance y condición de invalidez. Para ajuste por disponibilidad la evidencia puede ser agenda/plan, no requiere inventar registro; una conclusión de rendimiento sí exige datos pertinentes. La aprobación no es automática y el rechazo no modifica plan.

Salida conceptual para una propuesta de sesión: identificador, objetivo, plan de partida, alternativa elegible, diferencia temporal con unidades, qué capacidades cubre potencialmente y qué observaciones faltan, motivo, estado de aprobación, alcance (actual/futuro), y relación con un eventual retorno. Si el plan cambió antes de aplicar, solicitar reevaluación; no sobrescribir. El entrenador no pronostica con historial incompleto ni aprende que una alternativa fue buena solo porque se aceptó; comprobar resultado ulterior. 21 deberá separar aceptada, aplicada, evaluada y resultado.

Bloque 22: identificar parámetros y relaciones de material sin confundir familia secundaria, modalidad y rol. Preservar origen y verificación; no copiar partituras ni completar material faltante. Bloque 23: simular al menos un ciclo que cruza semana, reordenación, fatiga, práctica parcial, estancamiento por datos incomparables, cambio de tiempo, recuperación, variantes de catálogo y reversión. Los casos de §13 sirven como entradas unitarias conceptuales; longitudinalizar efectos y detectar reglas contradictorias en 23. Bloque 24: validar conjunto, no añadir nuevas funcionalidades por defecto.

## 12. Requisitos funcionales trazables

Todos los identificadores P20 son requisitos propuestos para aprobación y especificación técnica, salvo conservar invariantes de no alterar datos ni comportamiento sin autorización y decisiones vigentes documentadas. No se declaran implementados. Los R remiten a 19; decisiones técnicas solo después de comprobar el modelo real con Claude.

| ID | Requisito | Hereda/reutiliza | Comprobación principal |
|---|---|---|---|
| P20-01 | Representar agenda por fecha y ciclo por secuencia sin duplicar registros. Permitir sesiones libres y varias sesiones en una fecha. | R10; Plan, week, engine | B20-01/02/03 |
| P20-02 | Mantener estado independiente de cada oportunidad y distinguir completa, parcial, omitida, pendiente y resuelta. Cerrar solo tras resolución explícita; logro técnico aparte. | R10/R11; completed, nextPlan | B20-04/05/06 |
| P20-03 | Preservar plan original, plan vigente versionado y realizado; fecha/condición real inmunes a edición de futuro. | R01/R08; begin, result-data, proposals | B20-07/08/09 |
| P20-04 | Configurar base personal, énfasis, retornos y opcionales sin imponer horas, capacidades o fases fijas; roles separados de intenciones. | R02/R10; Plan, catálogo, simulación C | B20-10/11 |
| P20-05 | Previsualizar presupuesto completo de sesión y ajustar su alcance sin comprimir pausas o imponer deuda por falta de tiempo. | R08; week-adapt, clock, review | B20-12/13/14 |
| P20-06 | Mantener significado de tiempo legado; mostrar agenda, ejercicio, instrumental registrado, pausas, otras modalidades y desconocidos sin doble suma ni inferir emisión. | R05/R06/R11; clock, weekEvidence, load-trend | B20-15/16/17 |
| P20-07 | Distribuir cobertura por objetivo observable, contar tiempo una sola vez y separar ocasiones previstas/registradas/observadas, con denominadores; capacidad secundaria no es logro. | R07/R10; capacities, catalogue, #29 | B20-18/19 |
| P20-08 | Proponer sustitución compatible por propósito/condición, describiendo diferencias y origen. Si no es verificable, marcarlo o abstenerse. | R01/R07/R12; Biblioteca, 17, 22 | B20-20/21 |
| P20-09 | Evaluar progresión por condición real y ejes explícitos, no por una dificultad/tempo global; contemplar mantener, regresar, explorar y cambiar. | R01–R05; series-axis, learning, #21 | B20-22/23/24 |
| P20-10 | Adaptar ante dificultad, cambio de tiempo, fatiga o interrupción sin diagnóstico ni pérdida de sesión; permitir reanudar, resolver parcial, omitir o reprogramar. | R05/R08; clock, fatigue, engine | B20-05/13/25/26 |
| P20-11 | Revisar microciclos y mesociclos por objetivos independientes, fechas opcionales, retornos, observaciones y decisiones; no cierre pedagógico por duración. | R04/R10/R11; weekly-summary, review | B20-06/27/28 |
| P20-12 | Mostrar resumen actual comprensible, detalle optativo y accesibilidad; no exigir formularios extra para comenzar. | R09/R10; Inicio, Plan, Estudio, Evolución | B20-29 |
| P20-13 | Generar cambios como propuestas explícitas con motivos, alternativas, unidad, alcance y versión; aceptar/rechazar sin perder historia; detectar versión caducada. | R09; trainer, proposals, review; bloque 21 | B20-07/09/30 |
| P20-14 | Conservar reglas actuales, históricos y funcionamiento sin modo nuevo; sin migración real hasta autorización, copia y verificación. | R01/R11; #62/#64/#66 | B20-08/17/30 |
| P20-15 | Conservar cobertura y procedencia de datos; cuando faltan no afirmar cero práctica, mejora, pérdida ni recuperación. | R11/R12; evolution, trainer | B20-16/24/25/28 |

## 13. Criterios de aceptación y ejemplos verificables

Casos sintéticos/contratos de comportamiento futuro. No representan pruebas ejecutadas de la app ni cambios a sus reglas. Las pruebas deben ejecutarse con fixtures ficticios, tanto lógica como flujos de interfaz y regresión de lo vigente. Prioridad: prevenir falsa información y pérdida de historia antes de automatizar.

| ID | Dado / Cuando | Resultado esperado |
|---|---|---|
| B20-01 | Microciclo §6.2, O4 se desplaza a siguiente semana. | Una oportunidad e identidad, sin duplicado; la semana 1 cuenta solo 91 min y la semana 2 102; el ciclo conserva 193. |
| B20-02 | Una sesión libre se realiza el día de una de ciclo, con otros 15 min registrados. | Ambas aparecen en calendario; esos 15 no se atribuyen al ciclo sin vínculo explícito; no se pierde sesión libre. |
| B20-03 | Dos sesiones completan segmentos de una oportunidad recuperada. | Dos ejecuciones preservadas, tiempos sumados una vez, una sola resolución de oportunidad. |
| B20-04 | Tres completas, una parcial resuelta, una omitida resuelta. | Cierre de cinco resueltas; solo tres completas; cuatro con ejecución; no cinco completadas. |
| B20-05 | Oportunidad interrumpida con resultado registrado y pendiente de reanudar. | Mantiene resultado, estado parcial/pausa; no cierre automático; decisión explícita de continuar, resolver o reprogramar. |
| B20-06 | Se cierra §6.2 con retorno no realizado. | Cierre administrativo válido, objetivo no comprobado visible; no inferir fracaso ni obligar deuda. |
| B20-07 | Aceptar reducción de 60 a 40 solo hoy. | Comparación con 60 original, vigente 40, alcance hoy; próxima plantilla conserva 60 salvo otra decisión. |
| B20-08 | Se edita variante de catálogo o nuevo plan después de una ejecución. | Snapshot, parámetros reales y resultado originales intactos; mismos registros y totales legados. |
| B20-09 | Se rechaza una propuesta; después se acepta otra y se revierte antes de iniciar. | Rechazo no altera plan; nueva versión aceptada y posterior reversión explícita; hechos anteriores inalterados. |
| B20-10 | Base con sonido y flexibilidad; énfasis articulación elegido; no hay tiempo para digitación adicional. | Plan significativo dentro de presupuesto; no alerta falsa de incumplir cuota universal ni obliga cubrir todas diariamente. |
| B20-11 | Cambio de rol de un ejercicio: base a retorno; intención de una serie es corregir. | Identidad preservada, rol e intención independientes; retorno requiere vínculo/condición adecuada para ser interpretable. |
| B20-12 | §5.4 60 →40 min. | 33+19+8=60 original; 18+14+8=40 propuesto; pausas interbloque conservadas, alcance recortado y original visible. |
| B20-13 | Resta menos tiempo que una ocurrencia más sus pausas. | Proponer retirar/fragmentar/reprogramar/terminar; no recortar pausas a cero automáticamente ni sobrepasar ventana sin aviso. |
| B20-14 | Se recupera disponibilidad después de recorte. | Plan original consultable; propuesta reversible y contextual, no arrastra recorte irreversible ni añade todos los pendientes. |
| B20-15 | 20 min de ejercicio total con 12 instrumental, 6 pausa interna y 2 sin instrumento. | 20 en agenda de ejercicio, 12 instrumental registrado; metas legadas comparan unidades legadas; no 20 tocados. |
| B20-16 | Solo existe total legado de 20 min sin desglose. | Se muestra 20 de ejercicio total y componentes desconocidos; nunca 20 instrumentales ni cero descanso. |
| B20-17 | 5 min de práctica mental durante intervalo sin instrumento. | Una sola asignación temporal a modalidad clasificada; etiqueta de no emisión, no se suman otros 5 a agenda. Los informes legados no se reinterpretan en silencio. |
| B20-18 | 8 min de ejercicio de digitación con contribución secundaria a articulación, sin observación en esta. | 8 min una vez; articulación potencial, no cumplimiento. Si se registra observación, cuenta una ocasión de evidencia sin sumar minutos otra vez. |
| B20-19 | Ejercicio eliminado en adaptación con 0 min y sin resultado. | No aparece como cobertura realizada; permanece histórico de plan, motivo y posibilidad de revisar. |
| B20-20 | Sustitución ofrece otro método con mismo objetivo funcional, pero distinto recorrido. | Se conserva el objetivo declarado, se describe diferencia de condición y no se mezclan comparaciones; ubicación original inmutable. |
| B20-21 | Variante candidata de un método no verificado, con parámetros heredados incompatibles. | No copiar atributos por defecto; advertir dato/fuente ausente, ofrecer material verificado; no inventar edición/localizador. |
| B20-22 | 16 pulsos pasan de 96 a 80 BPM. | Estimación 10→12 s; cambio visible; no etiquetar universalmente como menor exigencia ni activar regla nueva. |
| B20-23 | Consolidación a 96 favorable 3/3 y exploración a 112 favorable 1/2. | Fiabilidad 96=3/3 en esa condición; 112=1/2 exploratorio; máximo explorado/satisfactorio distinguibles según #21; no dominio de 112. |
| B20-24 | Después de B20-23 se prueba 116 sin éxito, sin repetir 96. | Nuevo reto no favorable; 96 sin nueva evidencia, no pérdida comparable; retorno pendiente o alternativo. |
| B20-25 | Fatiga alta declarada junto a resultado distinto de la referencia. | Distinguir declaración y resultado; ofrecer pausa, reducción o cierre; no diagnóstico, ni recuperación automática por cronómetro. |
| B20-26 | Se interrumpe por llamada externa y se reanuda otro día. | No contar intervalo externo como tiempo tocado; fecha real por tramo, vínculo a oportunidad; pausar/reanudar sin borrar resultados. Si no hay desglose, desconocido. |
| B20-27 | Finaliza ventana de mesociclo; articulación estable, flexibilidad desarrollo, registro sin referencia suficiente. | Evaluación por objetivo; no promover ni suspender todos simultáneamente; decisión de revisión explícita. |
| B20-28 | Aparece un hueco de dos semanas sin datos en almacenamiento. | Historia desconocida o incompleta, no cero práctica, no afirmar desentrenamiento; plantear revisión/referencia si interesa. |
| B20-29 | Pantalla móvil al iniciar y durante sesión. | Se entiende tarea, referencia, parámetros, temporizador, siguiente y estado; detalle de periodización no bloquea estudio. Texto distinguible sin depender de color. |
| B20-30 | Propuesta creada sobre v2; antes de aceptar, existe v3. | Aviso de versión desactualizada y revisión; no sobreescribir; invariantes históricos, reglas activas y modo legado sin cambio no autorizado. |

Casos adicionales para 23 (no se ejecutan aquí): colisión de cambios de disponibilidad y objetivo, división de la carga entre clase y sesión sin datos completos, retorno aplazado durante varias semanas, aceptación de propuesta seguida de resultado desfavorable, un historial incompleto con cambios de modalidad/condición y ausencia de comparabilidad, restablecer ventana de tiempo sin recuperar una variante que fue descartada por otro motivo. En 23 los datos se generarán deliberadamente como ficción y las respuestas serán deterministas respecto a supuestos.

## 14. Decisiones y límites de aprobación

La preferencia documentada del usuario es variedad técnica, objetivos profesionales, personalización y mínima fricción. Conservación de registros y no activar reglas son restricciones expresas. #29 aprueba el texto/campo descrito en su ámbito, no todas las extensiones. #21 continúa abierto. Los números de ejemplo, política de roles, cierre y cambio de plan son hipótesis HP, no nuevas decisiones aprobadas.

| ID | Pregunta a resolver (no obliga a pausar los bloques documentales) | Opción recomendada HP y alternativa |
|---|---|---|
| D20-A | ¿Cómo definir ciclo y cierre? | Secuencia de oportunidades resueltas + ventana de revisión, sin reinicio semanal; opción de mantener ciclos definidos por semanas cuando se prefiera. No confundir 5 resueltas/3 completas. |
| D20-B | ¿Qué base y énfasis mostrar y cómo reordenar? | Base configurable y retorno opcional con énfasis variable, recorte contextual conservando pausas; apoyo en C aislado. Alternativa: mantener plan A/B existente y añadir solo vista explicativa. |
| D20-C | ¿Qué unidad usan las metas? | Mantener explícita unidad de ejercicio legado, añadir vista temporal desglosada cuando hay datos. Objetivo de minutos instrumentales, si se quiere, separado y con nueva versión; nunca conversión retrospectiva. |
| D20-D | ¿Cómo contar trabajo integrado? | Categoría primaria única para minutos y observaciones complementarias; no inferencia de cumplimiento secundario. Separar ESC/ARP/INT y metas integradas solo si se aprueba #29. |
| D20-E | ¿Qué reglas de progresión, comparabilidad y fiabilidad se autorizan? | Revisar #21, no promulgar nuevos umbrales; propuesta de un eje principal, mostrar efectos cruzados, mantener posible. No retirar +4/-4 BPM u otras reglas históricas sin plan específico. |
| D20-F | ¿Qué significa mesociclo y reducción de exposición? | Revisión flexible por objetivo con estados independientes; opciones contextuales, no calendario de descarga fijo. El usuario/profesor conserva decisión. |
| D20-G | ¿Dónde actúa entrenador y con qué nivel de automatización? | Propuestas reversibles versionadas, decisiones explícitas y alcance; futuras automatizaciones requerirían aprobación específica, suficiente historia y validación. Bloque 21 define contrato. |

Pueden aprobarse por separado. D20-A/C y semánticas #21 son dependencias de automatizar el entrenador. Las propuestas de agenda estrictamente basadas en disponibilidad no necesitan esperar investigación de todas las capacidades. D20-D depende de catálogo y #29; 22 debe documentar opciones sin cambiar los datos. No aprobar ninguna de estas decisiones unilateralmente.

## 15. Hoja de relevo técnico y etapas posteriores

Propuesta de orden después de revisión documental, no encargo de implementación aún:

1. Dirección/Claude: contrastar P20 con esquema real y decisiones ya tomadas; recuperar requisitos de criterios/hoja de ruta. Aclarar cómo los campos actuales expresan estado parcial y vínculos; evaluar si hace falta una entidad de oportunidad o si basta una extensión compatible. No duplicar ciclo, semana y sesión.
2. Revisar #21 y #29 para separar semántica de datos/observaciones, conservar claves y reglas legadas. Comprobar qué unidades muestran ya las pantallas. Pruebas sobre fixtures sintéticos: B20-04–09, 15–19, 22–24, 30; regresión sin modo nuevo.
3. Diseñar prototipo aislado o vista no activa del calendario/ciclo, comparándolo con simulación C corregida y A/B. Simular estados, versiones y recorte reversible; no retocar la demo existente sin necesidad. Validar acceso móvil y escritorio.
4. Vincular propuestas del bloque 21 únicamente a contrato aprobado; validación de versiones, alcance, evidencia y abstención. Vincular catálogo del 22 cuando haya fuentes y criterios suficientes; no depender de partituras completas.
5. Simulación 23 longitudinal con fixtures y pruebas de regresión; validación integrada 24. Solo después, solicitar autorización para implementación o activación que cambie reglas, datos o aplicación.
6. Si una futura migración se considera necesaria: prerequisitos de #62 y #66, copia verificable, test sintético y restauración probada previamente, plan de compatibilidad/rollback y autorización. Este documento no ejecuta migración ni inspecciona el diario personal.

## 16. Fuentes, comprobaciones y límites de este PR

- Investigación 17 (PR #65), investigación 18 (PR #67), investigación 19 (PR #68), investigación 11, 16, 07, 08 y documentos maestros consultados; [issue #17](https://github.com/juancg147-arch/Aire/issues/17), [#21](https://github.com/juancg147-arch/Aire/issues/21), [#29](https://github.com/juancg147-arch/Aire/issues/29), [#33](https://github.com/juancg147-arch/Aire/issues/33), #16 y antecedentes #62/#64/#66.
- Verificación focalizada de referencias de aprendizaje y periodización en §3; se heredan las limitaciones y correcciones identificadas en 19. No se han auditado otra vez todos los originales ni creado nuevos ejercicios/atribuciones. Para esta especificación no se necesita pedir Nathan Ost III ni otro original; el bloque 22 deberá solicitar fuentes concretas únicamente si falta verificar material seleccionado.
- Comparación basada en lectura estática en el SHA indicado. Ejemplos ficticios y operaciones aritméticas verificables de §5, §6, §8. Los 30 criterios son especificaciones para comprobación posterior, no informes de pruebas superadas en Aire. No se han probado flujos de la app ni se afirma eficacia clínica/pedagógica del modelo.
- El PR debe contener únicamente este Markdown nuevo; sin cambios de código, configuración, dependencias, datos, reglas de producción, documentación maestra vigente ni publicación. Puede revisarse independientemente de los PR previos y cerrarse sin impacto funcional. No fusionarlo ni pasar propuestas a reglas activas por este documento.

**Siguiente bloque:** 21 — Diseño funcional del entrenador personalizado, respetando la distinción entre hechos, propuestas, decisiones y resultado ulterior.
