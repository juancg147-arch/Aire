# Aire 30 — Especificación de implementación incremental del entrenador

28/12/2026 · #33 · Base de análisis main `4be1f86cf5565cb9cc309fd42945a88109465aa4`. Cierre documental 25–30, no aprobación de desarrollo. Reutiliza #82 (24, K24-01–14, W0–W7, B/V), #85 (AI-01–15 y P1–P10), #81 (arquitectura) y #91 (33 decisiones confirmadas). Este informe es el índice de ejecución para dirección principal, Claude y Codex; no una arquitectura alternativa. Cada intervención futura tendrá su issue, SHA de base, rama, alcance, revisor y evidencia según AGENTS. No se crean tickets de código ni se asignan tareas unilateralmente.

## 1. Estado de salida y límites

En main al corte: #72 (VC/aviso), #77 (RF), #80 (Inicio), #83 (prueba ficticia), #81, #82 y #85 integrados. #76 cobertura y #84 procedencia integrados en main 7a16d7a, con hallazgos corregidos y pruebas focales independientes favorables. #79 abierto, última corrección de carrera pendiente de revisión independiente. #21/#29 siguen abiertos para concreción, dirección confirmada por #91; no volver a preguntar los cuestionarios. ROADMAP distingue main de versión publicada; no se consulta despliegue. #62 y #27 requieren garantías de datos y prueba física. El trabajo de biblioteca sigue con Codex; diseño 25–30 consulta su contrato, no modifica catálogo ni evalúa todas las fichas. Ninguna regla activa ni dato personal se modifica.

P0 = requisito previo para integridad o significado, P1 = primera entrega útil, P2 = extensión posterior. Prioridad no es permiso.


**Coordinación al cierre:** Codex abrió #88 (inventario de cobertura: 132 identidades, 56 coincidencias exactas de guía, 68 orientativas y 8 sin guía, recuento comunicado, no certificación editorial) y #89 (consulta `libraryProfiles(diary)`, once perfiles piloto y relaciones dirigidas, sin conexión al entrenador). Ambos abiertos sobre la misma base; esperar su revisión/integración antes de consumir el contrato; no duplicar consulta, perfiles ni inventario. La conexión a trainer espera preparación de #98 y alcance técnico autorizado según #91 (#84 ya integrado); #21 tiene dirección aprobada. #88 recuento y #89 prueba focal reproducidos; falta revisión de atribuciones/alcance por Claude. #90 actualiza arquitectura documental; añadir referencia a #91 cuando se integre según comentario de revisión, no editar su rama aquí.

**Precedencia (revisión 28/12):** [PR #91](https://github.com/juancg147-arch/Aire/pull/91), P1.1–P4.10, consolida las 33 decisiones confirmadas por Juan; #21/#29 tienen resuelta la dirección, aunque siguen abiertos para concreción técnica. El documento #91 aún es un PR, no una regla activa ni autorización de código, esquema, migración, tratamiento de datos reales o publicación. Las propuestas anteriores se subordinan a estas decisiones; no se repiten cuestionarios.

**Estado técnico actualizado antes del relevo (main `7a16d7aa8601bf62121ad742b46b1fcbf2039caf`):** #76 (30887e0) y #84 (cba06b7), correcciones verificadas en pruebas focales independientes, integrados en main durante esta revisión. La base de diseño sigue siendo 4be1f86; el diff de main añade sólo los cambios de cobertura/procedencia y sus pruebas, sin cambios a estos documentos. No implica publicación ni uso fuera de sus alcances. #76 separa completo/parcial por nota o vuelta, «Solo tiempo» con origen y «Sin medición»; 0 declarado es dato, descartados/omitidos aparte. #84 separa procedencia de tempos trabajados, satisfactorio y tempo único no-comparable; ceros medidos y modalidades según timeSources, sin cambiar criterio legado. Revalidar diff compartido clock.mjs y pruebas pertinentes sobre la base integrada al empezar #98. #79 en d8addb2 corrige por registro atómico la carrera residual de preparaciones (11 grupos y 48 comprobaciones relacionadas comunicadas por Claude); falta revisión independiente de esa punta, sin Cloudflare real ni migración. #98 es issue de preparación T30-03: plan breve ahora; dependencia de integración #76/#84 satisfecha; código de hechos compartidos sólo tras autorización concreta y revalidación de base, sin alterar complete, métricas o reglas. No es un PR ni duplica biblioteca #89.

## 2. Matriz de entregas y dependencia

| Tarea propuesta | Prioridad / dependencia | Zona principal y reutilización | Salida verificable y responsable sugerido |
|---|---|---|---|
| T30-01 Consolidar alcance/procedencia | P0; #76/#84 integradas, comprobar base en #98 | coverage, trainer.exerciseFacts, clock; no nueva implementación paralela | correcciones 30887e0/cba06b7 verificadas focalmente (pausa, descarte, 0, múltiples tempos, goodBpm); revalidar clock.mjs compartido sobre main integrado al iniciar #98. #76 sólo resumen. Claude dueño; Codex revisión independiente comunicada, no nueva suite aquí |
| T30-02 Continuidad | P0; #79 d8addb2, revisión pendiente; #62/#27 | entities, sincronización, fixtures existentes; no migración real | parte tardía rechazada tras invalidación persistente; preparación vacía, referencias compartidas, activa/reanudable protegida; registro inicial atómico en preparaciones de mantenimiento, reintentos y recibo; verificar nueva punta #79; restauración ficticia, no datos reales; Claude/Codex y Juan dispositivos, autorización aparte |
| T30-03 Hechos compartidos | P0; issue #98, #81 pasos 1–3; dependencia T01 integrada; revalidar base y autorización concreta antes de código | trainer, week-basis, evolution, clock; sólo lectura | preparar plan 1–3 pasos, consumidores y zonas de escritura; después lectura de cobertura con versión/origen, timeSources/exerciseFacts/week-basis/evolution, hechos técnica/semana referenciados, modalidad/ausencia; conservar complete y métricas legadas; Claude, Codex pruebas 029/035 + fixture acotado |
| T30-04 Semántica por condición | P1; P1.1–P1.7 confirmadas, especificación de compatibilidad y cálculo + T03 | learning, engine.key, trainer, Evolution consumidores; proyección aprobada | 96/112/116 y retornos; recuentos por intención/criterio, no pérdida no probado, facetas opcionales, no reescribir histórico; Claude implementa tras autorización técnica concreta |
| T30-05 Biblioteca piloto | P1; #88/#89 de Codex en curso, P3.1–P3.8 confirmadas, mapeo/alcance técnico pendiente | catálogo/identity/guías/Library, fuente y relaciones | revisión de #88/#89, reutilizar libraryProfiles(diary) y perfiles piloto si se integran; contrato consulta (unidad, edición, variante, faceta, localizador, relación contextual, preferencia); RF/VC, fuente ausente y alternativa; no auditoría general. Codex dueño, Claude revisor |
| T30-06 Ajuste de sesión vertical | P1; P2.1–P2.8 confirmadas; autorización de alcance operativo de 25 y T03 cuando aplica | week, week-adapt, personal-review, plan/Inicio, Study | 60→40→35, preservar original, pausas, edición sólo hoy, ciclo y fechas sólo si aprobado; no nuevo calendario; Claude |
| T30-07 Revisión/entrenador | P1; P4.1–P4.10 confirmadas; T03, T04 cuando pregunta técnica, T05/06 según caso; contrato de canal y alcance autorizado | trainer/evaluateRules (sin activación), proposals/bandeja, weekly-summary | consulta limitada, prioridad sin cap artificial, profesor pertinente, motivo breve/detalle, presupuesto, selección/recibo; texto/manual para no admitido; sin nueva persistencia hasta autorización; Claude |
| T30-08 Vista diaria integrada | P1 transversal a 04–07 | Inicio #80, Plan, Estudio, Library, Evolution | recorrido sin campos obligatorios, regulador y reloj, vuelta a sesión, gráfico a dato; aprovechar Codex y no duplicar #80. Claude/Codex revisión y Juan comprensión |
| T30-09 Reglas legadas | P2, D21-D explícita; T04 y revisión de consumidores | engine, technical-review, goal-quality, fatigue, load-trend, week-advice | fichas con paridad si aprobado; después por regla, versión/test/decisión; nada se activa por este informe |
| T30-10 Ciclos y feedback extendidos | P2; Q04/06/09 específicas, T02 y demás según alcance | week-series, series-axis, entities sólo si autorizado | ciclo por oportunidades/retornos, guardar preferencias y decisiones aceptadas/rechazadas/modificadas (dirección P4.3), separado de ejecución y eficacia, no automatizar cambios; autorización explícita de modelo, formato/retención y permisos |
| T30-11 Validación integral | P0 transversal de pruebas, P2 piloto real posterior | fixture 29, B23 y V24, aceptación existente | pruebas sintéticas pertinentes, dispositivo físico y restauración en entorno seguro; piloto personal voluntario y publicación sólo autorizada |

No comenzar T30-09 por haber terminado T30-03; D21-D bloquea incluso fichas con paridad según #81. No comenzar T30-10 sólo por haber integrado 25; P4.3 ya confirma finalidad de memoria, no autoriza esquema o tratamiento nuevo. Si se difiere ciclo por oportunidades, T30-06 puede mejorar adaptación del plan presente sin estructura nueva. No esperar a que toda la biblioteca esté auditada para probar una unit verificada. Si Codex modifica catálogo o tipos, acordar dependencia antes de tocar selectores; no otro modelo de ejercicio. Trabajo de continuidad puede avanzar en paralelo sin compartir zonas, previa autorización existente.

## 3. Primer corte de implementación útil, no proyecto de seis módulos

Secuencia recomendada: T01 ya integrado; revisar diff compartido y base nueva en #98; revisar nueva punta #79 por separado; preparar T03 sin código hasta autorización concreta. Dirección #21 resuelta; concretar y autorizar compatibilidad/semántica mínima T04 y ajuste operativo T06, no volver a preguntar dirección. Una vez que el catálogo tenga una referencia confirmada y una alternativa, elegir un fixture basado en material familiar; T05 no exige importar material nuevo. Entrega vertical habilitada sólo con decisiones correspondientes:
1. Desde Inicio, abrir plan con RF y una tarea de flexibilidad/articulación, editar disponibilidad 60→40 conservando pausas, solo hoy.
2. En Estudio ejecutar 35, cerrar manualmente y conservar observaciones 96/112/116 (o datos incompletos). Mostrar referencia, reloj y próxima acción, no campos obligatorios.
3. En Evolución, comparar con condición conocida, distinguir explorar, no reevaluado y retorno. No extender cobertura más allá de lo aprobado.
4. Si el usuario solicita, entrenador externo lee hechos permitidos, ofrece mantener o cambiar algo concreto y antes/después; selección confirmada en bandeja si canal lo admite, texto/manual si no.
5. Consultar Biblioteca, regresar sin pérdida de sesión/estado, alternativa contextual si procede. Reutilizar implementación y flujo actual, no reescritura.

Si T02 pendiente se prueba ficticio exclusivamente. Si T04 aún no autorizado/implementado, ejecutar únicamente pasos autorizados y leer hechos literales; no liberar nueva interpretación como activa. P3.3 permite evidencia secundaria pertinente para objetivo de criterio; si regla de crédito aún no autorizada, «también trabaja» indica oportunidad y evidencia explícita pertinente se muestra como hecho contextual, no cálculo de cumplimiento. Aunque #76/#84 ya integrados, no prometer hechos compartidos ni cobertura fuera del resumen antes de #98 y autorización correspondiente.

## 4. Trazabilidad de requisitos 25–29 (agrupación primaria, no nuevos tickets por ID)

| Tarea | IDs primarios nuevos | Contratos anteriores / auditoría |
|---|---|---|
| T30-01 | P26-01, P26-06 | K02/K09, AI-03/04/06, P2/P3 y V06 |
| T30-02 | S29-06, S29-08 | K09/K14, #62/#79/#83, V12/V14 |
| T30-03 | P27-01, S29-09 | K09, AI-05/06, #81 |
| T30-04 | P26-02, P26-03, P26-04, P26-05, P26-07, P26-09, S29-02, S29-03, S29-05, S29-11 | K02–04/K07, AI-01/02/03/05/12, V01–04/V07 |
| T30-05 | P25-03, P27-05, P28-06 | K01/K08, AI-07/10, V08–10 |
| T30-06 | P25-02, P25-04, P25-05, P25-06, P25-09, P28-02, S29-01 | K04–07, AI-11/12, V04–07 |
| T30-07 | P27-02, P27-03, P27-04, P27-06, P27-07, P27-09, P27-10, P28-09, S29-07 | K10/K11, V11/V13/V18 |
| T30-08 | P28-01, P28-03, P28-04, P28-05, P28-07, P28-08, S29-04, S29-12 | K13, AI-13, V06/V17 |
| T30-09 | P26-08 | K12, AI-02, V16 |
| T30-10 | P25-01, P25-07, P25-08, P27-08, S29-10 | K05/K06/K11, Q04/Q09 |
| T30-11 | P28-10 | K14, AI-15, V17 |

Las dependencias cruzadas se prueban en los recorridos; una ubicación primaria por ID. Los requisitos 25–29 son nuevas especificaciones y casos de refinamiento de contratos, no reemplazan los 85 requisitos ni 172 casos originales o 18 V24. Validar mapa por script documental. No crear un script de app por cada fila: combinar fixtures y aserciones según capa.

**Trazabilidad de las 33 decisiones #91 (ubicación primaria; referencias transversales):**

| Decisiones confirmadas | Aterrizaje en documentación | Autorización técnica que se conserva |
|---|---|---|
| P1.1, P1.2, P1.3, P1.4, P1.5, P1.6, P1.7 | 26 §§3–5; 27 necesidades; 28 intención opcional | G01/G02, pasos configurables y transición de reglas |
| P2.1, P2.2, P2.3, P2.4, P2.5, P2.6, P2.7, P2.8 | 25 §§2–7, 26 revisión por capacidad, 29 escenario | G04 ciclo operativo y ajuste; G02 sólo si reglas |
| P3.1, P3.2, P3.3, P3.4, P3.5, P3.6, P3.7, P3.8 | 25 §6, 26 §6, 27 selección, 28 pantallas; S29-11 | G03/G05 mapeo, evidencia, crédito, unidades, vínculo y alcance; Codex #88/#89 |
| P4.1, P4.2, P4.3, P4.4, P4.5, P4.6, P4.7, P4.8, P4.9, P4.10 | 27 §§2–7, 28 detalle, 29 variantes adversariales | G05/G06 canal, reglas, persistencia, permisos; aprobación humana de cambios |

33/33 identificadas, no nuevas decisiones. Matiz Juan: ampliar Molina/Moreno progresivamente por familias útiles, no otra auditoría. #98 limita el primer trabajo a hechos compartidos, no cálculo de crédito ni nueva regla. El caso S29-11 es aceptación funcional de la dirección, no modificación de métricas.

## 5. Contratos técnicos mínimos y no regresión (orientación, no código)

- Identidad/plan: usar IDs y snapshots existentes, no clonar metadatos de ficha para otra identidad; variante nueva sólo por acción explícita. Fuente/copia/verificación provienen de catálogo Codex; no copiar partituras protegidas al repositorio.
- Hechos/proyección: pure/readonly donde proceda; por observación y pregunta, unidades reales, fuente, condición, modalidad, criterio y ausencia. Sin dato → desconocido, no 0; 0 medido → conocido. Si varias series → lista, agregado no comparable. En discrepancia mantener ambos y no combinar. Mantener API/consumidores antiguos hasta decisión aprobada.
- Plan/ajuste: original/vigente/realizado, ocurrencia referenciada, escenas iniciadas no editables por API futura no admitida. Validar pausas y presupuesto, seleccionar/editar vista previa. Una capacidad primaria de minutos, secundaria no crédito automático: P3.3 permite contribución con evidencia pertinente vinculada a objetivo, criterio, condición y resultado de fuente conocida; ni tiempo ni intentos duplicados. Unidad de meta y regla de crédito requieren autorización/versionado. P3.2 capacidades específicas escalas/arpegios/intervalos, agrupación visual e histórico preservado; mapeo sin migración implícita.
- Propuesta: revisión y generación correctas, autorización y recibo; no permisos nuevos ni mutación de resultados. Si tarea excede contrato actual, texto/manual. P4.3 aprueba conservar preferencias y decisiones aceptadas/rechazadas/modificadas separadas de eficacia; nuevos datos persistentes sólo con autorización D21-F y condiciones de retención/privacidad. P4.6 prioriza profesor pertinente y P4.2 prioriza sin cap artificial. No enviar datos a otros servicios.
- Persistencia: ninguna migración real, backup restaurable probado ficticiamente, conservar ID/revisión/generación y clientes anteriores. Reversión de código no garantiza reversión de datos; #62 límite y #79 limpieza específicos. Evitar aumentar consumo/llamadas sin aprobación.
- Interfaz: ruta normal existente sin paso obligatorio nuevo. Usar control/timer común, datos compartidos, vista pequeña y detalle desplegable. No convertir la lista de dimensiones en formulario.

**Evidencia secundaria (P3.1–P3.3, contrato funcional):** la etiqueta «también trabaja» identifica una oportunidad, no un logro. Una observación pertinente identifica ocurrencia/serie, capacidad y objetivo concreto, criterio, condición real relevante y resultado observado con su fuente (p. ej. juicio explícito de Juan o recuento válido). Si un ejercicio primario de flexibilidad trabaja registro durante 8 min y Juan documenta que el ataque en una altura/condición concreta cumplió el criterio de su objetivo de registro, esa observación puede contribuir a ese objetivo; si sólo hay etiqueta, cierre, tiempo o valoración global, no acreditar. Otra tarea primaria de registro de 4 min da 12 min instrumentales registrados totales, 8 en flexibilidad y 4 en registro; la evidencia secundaria se vincula al mismo ID, no se duplica tiempo, intento ni ejecución. Un objetivo temporal no recibe minutos secundarios; una meta de criterio puede recibir evidencia pertinente en su unidad propia, sin sumar porcentajes heterogéneos ni presumir cumplimiento. Regla exacta de crédito, agregación, unidad y compatibilidad de histórico requieren especificación y autorización técnica; mientras tanto, lectura descriptiva contextual/pertinente, sin modificar métricas activas.

## 6. Pruebas que debe registrar cada PR técnico futuro

1. Releer AGENTS/CLAUDE/CRITERIOS y base/PR activos, declarar decisión autorizada y exclusiones. Identificar archivos y dependencia de Codex/Claude. Tests sintéticos, no datos personales.
2. Pruebas puras de cálculo/semántica: comparables y no comparables, mezcla, fuentes/0, recuento, presupuesto y modalidad. Reutilizar check-aire-029/035 para correcciones en sus ramas, no duplicarlos; check-aire-031 sólo T02. Probar paridad de legado antes de mover reglas.
3. Integración de plan↔estudio↔resultado↔biblioteca↔lectura; selección concurrente, cursor y recibo, restauración ficticia. Recorrer caso 29 con agregados, sin inferir resultado por completar. Mantener casos B23/V24 ya existentes, preparar los necesarios para PR.
4. Compilación, typecheck y suite relevante conforme README, npm run comprobar cuando proceda; documentar comandos/resultados, deuda de lint sin empeorar. No certificar suite por resultados del otro PR.
5. E2E pertinente en Chromium/WebKit, después iPhone/iPad real autorizado y revisión de comprensión. WebKit automatizado no prueba Safari físico. No publicar por pasar CI.
6. Revisión independiente del otro agente: buscar efectos secundarios sobre reglas, tiempos/modos, historial, sesión activa y catálogo; indicar limitaciones. Dirección coordina merge sólo tras autorización. Reversión por PR y, si hubiera migración aprobada separadamente, protocolo de recuperación específico. Ninguna ejecución de infraestructura por este documento.

## 7. Gates de implementación: dirección confirmada, autorización concreta pendiente

| Gate / owner Juan + dirección | Decisión aprobada y detalle técnico que falta | Desbloquea |
|---|---|---|
| G01 #21 A–C / Q24-01 | Dirección **resuelta** P1.1–P1.7: propósitos desde planificación opcionales, facetas, dimensiones separadas, explorar ≠ consolidar, retorno habitual, pasos configurables y estrategias. Pendiente contrato de claves/lectura/criterio/recuento/compatibilidad y autorización de implementación, no nueva votación | T04 y propuestas basadas en resultados |
| G02 #21 D / Q24-02 | P1.3 dirección configurable aprobada, no ratifica/retira constantes legadas; autorizar fichas con paridad si procede y después cada regla/versión por separado | T09, no activar automáticamente |
| G03 #29 / Q24-03 | Dirección **resuelta** P3.1–P3.3: principal/secundarias sin doble tiempo, escalas/arpegios/intervalos específicas con agrupación visual e histórico, contribución secundaria con evidencia pertinente. Pendiente mapeo/compatibilidad, unidad y algoritmo de crédito, vista y alcance de implementación; no reabrir decisión | T05/T08 parcial según contrato autorizado |
| G04 Q24-04/05/06 | P2 y P3.4 aprobadas; ciclo operativo/roles representados/recorte concreto, unidades de metas y alcance fuera de resumen necesitan autorización separada | T06/T10, preservando estados |
| G05 Q24-07/08 | P3.5–8/P4.1–2/4–7/9–10 aprobadas; muestra y vínculos, contrato de alternativas/canal, alcance y validación de propuesta pendientes | T05/T07; no API nueva implícita |
| G06 Q24-09 | P4.3/P4.8 memoria y comprobación aprobadas como finalidad; esquema, feedback persistente y uso/migración real autorizaciones independientes, copia/restauración, dispositivos, costes y permisos | T02/T10/T11 real, no sólo fixture |
| G07 Q24-10 | ruta diaria y mínima información, prueba de comprensión | T08 y validación de usuario |

No pedir de nuevo los cuatro cuestionarios ni condicionar hechos a resolver decisiones ya confirmadas. T01 integrado, #98 prepara plan de T03 y revalidación de base; G01/G03 concretan implementación mínima, no decisión de dirección. T02/#79 independiente, revisar próxima punta; G02 sólo al revisar reglas, G04/G05 para entrega vertical, G06 separado para persistencia/datos reales, G07 con pantalla pertinente. Las preguntas Q24 y 38 grupos previos son antecedentes, las 33 confirmaciones prevalecen donde resuelven dirección. #21/#29 permanecen abiertos para compatibilidad/implementación, no por una dirección sin responder. #33 coordinación; no transmitir aprobación de documentos como autorización de código.

## 8. Criterio final de producto

La medida de éxito es que Juan encuentre automáticamente qué hacer hoy, pueda comenzar sin investigar, cambie una sesión sin perder historia, interprete un resultado de manera contextual y reciba una propuesta útil que puede descartar. La valoración y retorno son opcionales; no es necesario tener datos perfectos para estudiar bien. La validación software no certifica mejora técnica; la utilidad real se juzgará con voluntariedad, observaciones pertinentes y criterio del profesor/usuario. No se añade repertorio, IA interna, carga fisiológica, score, análisis acústico ni otras funcionalidades. No hay costes ni despliegue.

Entrega y responsabilidad: un Markdown independiente por bloque #33, PR de revisión no fusionado por el autor, cuenta principal dirige; Claude/Codex implementan sólo tareas autorizadas. Cualquier decisión posterior registrada prevalece. Si la base cambia, actualizar referencia y revisar conflicto antes de implementación. No se ejecutó código funcional ni se accedió a datos reales.
