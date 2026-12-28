# Aire 30 — Especificación de implementación incremental del entrenador

28/12/2026 · #33 · Base de análisis main `4be1f86cf5565cb9cc309fd42945a88109465aa4`. Cierre documental 25–30, no aprobación de desarrollo. Reutiliza #82 (24, K24-01–14, W0–W7, B/V), #85 (AI-01–15 y P1–P10), #81 (arquitectura). Este informe es el índice de ejecución para dirección principal, Claude y Codex; no una arquitectura alternativa. Cada intervención futura tendrá su issue, SHA de base, rama, alcance, revisor y evidencia según AGENTS. No se crean tickets de código ni se asignan tareas unilateralmente.

## 1. Estado de salida y límites

En main al corte: #72 (VC/aviso), #77 (RF), #80 (Inicio), #83 (prueba ficticia), #81, #82 y #85 integrados. #76 cobertura, #84 procedencia y #79 limpieza obsoleta están abiertos, con casos reproducidos que impiden recomendarlos aún. #21 abierto sin resolución; #29 parcialmente aprobado. ROADMAP distingue main de versión publicada; no se consulta despliegue. #62 y #27 requieren garantías de datos y prueba física. El trabajo de biblioteca sigue con Codex; diseño 25–30 consulta su contrato, no modifica catálogo ni evalúa todas las fichas. Ninguna regla activa ni dato personal se modifica.

P0 = requisito previo para integridad o significado, P1 = primera entrega útil, P2 = extensión posterior. Prioridad no es permiso.


**Coordinación al cierre:** Codex abrió #88 (inventario de cobertura: 132 identidades, 56 coincidencias exactas de guía, 68 orientativas y 8 sin guía, recuento comunicado, no certificación editorial) y #89 (consulta `libraryProfiles(diary)`, once perfiles piloto y relaciones dirigidas, sin conexión al entrenador). Ambos abiertos sobre la misma base; esperar su revisión/integración antes de consumir el contrato; no duplicar consulta, perfiles ni inventario. La conexión a trainer permanece bloqueada por #84/#21 en #89.

## 2. Matriz de entregas y dependencia

| Tarea propuesta | Prioridad / dependencia | Zona principal y reutilización | Salida verificable y responsable sugerido |
|---|---|---|---|
| T30-01 Consolidar alcance/procedencia | P0; ramas #76/#84 ya abiertas | coverage, trainer.exerciseFacts, clock; no nueva implementación paralela | resolver observaciones de sus revisiones, 300s pausa, descarte, 0, 96/112, goodBpm, fuente por dato; #76 sólo resumen. Claude dueño; Codex revisa independientemente |
| T30-02 Continuidad | P0; #79/#62/#27 | entities, sincronización, fixtures existentes; no migración real | parte tardía rechazada tras invalidación persistente; preparación vacía, referencias compartidas, activa/reanudable protegida; restauración ficticia, no datos reales; Claude/Codex y Juan dispositivos, autorización aparte |
| T30-03 Hechos compartidos | P0; #81 pasos 1–3 y T01 según dato | trainer, week-basis, evolution, clock; sólo lectura | condición real y procedencia por observación, modalidades y ausencia; cobertura/revisión de consulta, conservar complete y métricas legadas; Claude, Codex pruebas |
| T30-04 Semántica por condición | P1; #21 A–C + T03 | learning, engine.key, trainer, Evolution consumidores; proyección aprobada | 96/112/116 y retornos; recuentos por intención/criterio, no pérdida no probado, facetas opcionales, no reescribir histórico; Claude implementa tras decisión |
| T30-05 Biblioteca piloto | P1; #88/#89 de Codex en curso, #29/Q07 | catálogo/identity/guías/Library, fuente y relaciones | revisión de #88/#89, reutilizar libraryProfiles(diary) y perfiles piloto si se integran; contrato consulta (unidad, edición, variante, faceta, localizador, relación contextual, preferencia); RF/VC, fuente ausente y alternativa; no auditoría general. Codex dueño, Claude revisor |
| T30-06 Ajuste de sesión vertical | P1; alcance de 25 Q04/Q05/Q06 y T03 cuando aplica | week, week-adapt, personal-review, plan/Inicio, Study | 60→40→35, preservar original, pausas, edición sólo hoy, ciclo y fechas sólo si aprobado; no nuevo calendario; Claude |
| T30-07 Revisión/entrenador | P1; T03, T04 cuando pregunta técnica, T05/06 según caso; Q08 | trainer/evaluateRules (sin activación), proposals/bandeja, weekly-summary | consulta limitada, motivo/alternativa, presupuesto, selección/recibo; texto/manual para no admitido; sin nueva persistencia; Claude |
| T30-08 Vista diaria integrada | P1 transversal a 04–07 | Inicio #80, Plan, Estudio, Library, Evolution | recorrido sin campos obligatorios, regulador y reloj, vuelta a sesión, gráfico a dato; aprovechar Codex y no duplicar #80. Claude/Codex revisión y Juan comprensión |
| T30-09 Reglas legadas | P2, D21-D explícita; T04 y revisión de consumidores | engine, technical-review, goal-quality, fatigue, load-trend, week-advice | fichas con paridad si aprobado; después por regla, versión/test/decisión; nada se activa por este informe |
| T30-10 Ciclos y feedback extendidos | P2; Q04/06/09 específicas, T02 y demás según alcance | week-series, series-axis, entities sólo si autorizado | ciclo por oportunidades/retornos, respuesta personal opcional, decisiones y ejecución separadas, no automatización; aprobación explícita formato/retención |
| T30-11 Validación integral | P0 transversal de pruebas, P2 piloto real posterior | fixture 29, B23 y V24, aceptación existente | pruebas sintéticas pertinentes, dispositivo físico y restauración en entorno seguro; piloto personal voluntario y publicación sólo autorizada |

No comenzar T30-09 por haber terminado T30-03; D21-D bloquea incluso fichas con paridad según #81. No comenzar T30-10 sólo por haber integrado 25. Si se difiere ciclo por oportunidades, T30-06 puede mejorar adaptación del plan presente sin estructura nueva. No esperar a que toda la biblioteca esté auditada para probar una unit verificada. Si Codex modifica catálogo o tipos, acordar dependencia antes de tocar selectores; no otro modelo de ejercicio. Trabajo de continuidad puede avanzar en paralelo sin compartir zonas, previa autorización existente.

## 3. Primer corte de implementación útil, no proyecto de seis módulos

Secuencia recomendada para la dirección: resuelve correcciones T01/T02 y decisión #21; prepara hechos descriptivos según #81; aprueba explícitamente la semántica mínima T04 y ajuste T06. Una vez que el catálogo tenga una referencia confirmada y una alternativa, elegir un fixture basado en material familiar; T05 no exige importar material nuevo. Entrega vertical habilitada sólo con decisiones correspondientes:
1. Desde Inicio, abrir plan con RF y una tarea de flexibilidad/articulación, editar disponibilidad 60→40 conservando pausas, solo hoy.
2. En Estudio ejecutar 35, cerrar manualmente y conservar observaciones 96/112/116 (o datos incompletos). Mostrar referencia, reloj y próxima acción, no campos obligatorios.
3. En Evolución, comparar con condición conocida, distinguir explorar, no reevaluado y retorno. No extender cobertura más allá de lo aprobado.
4. Si el usuario solicita, entrenador externo lee hechos permitidos, ofrece mantener o cambiar algo concreto y antes/después; selección confirmada en bandeja si canal lo admite, texto/manual si no.
5. Consultar Biblioteca, regresar sin pérdida de sesión/estado, alternativa contextual si procede. Reutilizar implementación y flujo actual, no reescritura.

Si T02 pendiente se prueba ficticio exclusivamente. Si #21 diferido, ejecutar pasos 1–2 y leer hechos literales; no liberar interpretación ni recomendación basada en progreso. Si #29 diferido, «también trabaja» sólo contexto. Si #76/#84 no integrados, no prometer lectura ampliada.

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

## 5. Contratos técnicos mínimos y no regresión (orientación, no código)

- Identidad/plan: usar IDs y snapshots existentes, no clonar metadatos de ficha para otra identidad; variante nueva sólo por acción explícita. Fuente/copia/verificación provienen de catálogo Codex; no copiar partituras protegidas al repositorio.
- Hechos/proyección: pure/readonly donde proceda; por observación y pregunta, unidades reales, fuente, condición, modalidad, criterio y ausencia. Sin dato → desconocido, no 0; 0 medido → conocido. Si varias series → lista, agregado no comparable. En discrepancia mantener ambos y no combinar. Mantener API/consumidores antiguos hasta decisión aprobada.
- Plan/ajuste: original/vigente/realizado, ocurrencia referenciada, escenas iniciadas no editables por API futura no admitida. Validar pausas y presupuesto, seleccionar/editar vista previa. Una categoría primaria de minutos, secundaria no crédito; unidad de meta versionada si cambia.
- Propuesta: revisión y generación correctas, autorización y recibo; no permisos nuevos ni mutación de resultados. Si tarea excede contrato actual, texto/manual. Feedback sólo con D21-F. No enviar datos a otros servicios.
- Persistencia: ninguna migración real, backup restaurable probado ficticiamente, conservar ID/revisión/generación y clientes anteriores. Reversión de código no garantiza reversión de datos; #62 límite y #79 limpieza específicos. Evitar aumentar consumo/llamadas sin aprobación.
- Interfaz: ruta normal existente sin paso obligatorio nuevo. Usar control/timer común, datos compartidos, vista pequeña y detalle desplegable. No convertir la lista de dimensiones en formulario.

## 6. Pruebas que debe registrar cada PR técnico futuro

1. Releer AGENTS/CLAUDE/CRITERIOS y base/PR activos, declarar decisión autorizada y exclusiones. Identificar archivos y dependencia de Codex/Claude. Tests sintéticos, no datos personales.
2. Pruebas puras de cálculo/semántica: comparables y no comparables, mezcla, fuentes/0, recuento, presupuesto y modalidad. Reutilizar check-aire-029/035 para correcciones en sus ramas, no duplicarlos; check-aire-031 sólo T02. Probar paridad de legado antes de mover reglas.
3. Integración de plan↔estudio↔resultado↔biblioteca↔lectura; selección concurrente, cursor y recibo, restauración ficticia. Recorrer caso 29 con agregados, sin inferir resultado por completar. Mantener casos B23/V24 ya existentes, preparar los necesarios para PR.
4. Compilación, typecheck y suite relevante conforme README, npm run comprobar cuando proceda; documentar comandos/resultados, deuda de lint sin empeorar. No certificar suite por resultados del otro PR.
5. E2E pertinente en Chromium/WebKit, después iPhone/iPad real autorizado y revisión de comprensión. WebKit automatizado no prueba Safari físico. No publicar por pasar CI.
6. Revisión independiente del otro agente: buscar efectos secundarios sobre reglas, tiempos/modos, historial, sesión activa y catálogo; indicar limitaciones. Dirección coordina merge sólo tras autorización. Reversión por PR y, si hubiera migración aprobada separadamente, protocolo de recuperación específico. Ninguna ejecución de infraestructura por este documento.

## 7. Decisiones de producto pendientes (orden propuesto)

| Gate / owner Juan + dirección | Qué aceptar/modificar/aplazar | Desbloquea |
|---|---|---|
| G01 #21 A–C / Q24-01 | propósitos/facetas opcionales, exploración separada, condición/criterio y retorno no reevaluado | T04 y recomendación basada en resultados |
| G02 #21 D / Q24-02 | si autoriza fichas con paridad, y luego cada regla/versión por separado | T09, no activar automáticamente |
| G03 #29 / Q24-03 | vista complementaria, unidad/meta secundaria y separación categorías por separado | T05/T08 parcial según acuerdo, no doble tiempo |
| G04 Q24-04/05/06 | ciclo/roles/recorte, metas y alcance fuera de resumen por separado | T06/T10, preservando estados |
| G05 Q24-07/08 | muestra de biblioteca y vínculos; alternativa, alcance/canal, propuesta revisable | T05/T07; no API nueva implícita |
| G06 Q24-09 | uso/migración real y feedback persistente independientes; copia, dispositivos, costes y permisos | T02/T10/T11 real, no sólo fixture |
| G07 Q24-10 | ruta diaria y mínima información, prueba de comprensión | T08 y validación de usuario |

No hacerle a Juan siete formularios; resolver por mensaje/issue el subconjunto que da valor inmediato. Primero G01 y G03 mínimo, mientras se corrigen T01/T02; G02 sólo cuando vaya a revisarse regla, no bloqueo de hechos. G04/G05 para entrega vertical, G06 separado antes de uso real, G07 en paralelo con pantalla pertinente. Las 38 decisiones previas conservan su granularidad en 24, aceptar un grupo no presupone todos los subpuntos. #33 puede registrar cierre de diseño 25–30; no cerrar pendientes #21/#29 ni transmitir a Claude que la aprobación del PR es autorización de código.

## 8. Criterio final de producto

La medida de éxito es que Juan encuentre automáticamente qué hacer hoy, pueda comenzar sin investigar, cambie una sesión sin perder historia, interprete un resultado de manera contextual y reciba una propuesta útil que puede descartar. La valoración y retorno son opcionales; no es necesario tener datos perfectos para estudiar bien. La validación software no certifica mejora técnica; la utilidad real se juzgará con voluntariedad, observaciones pertinentes y criterio del profesor/usuario. No se añade repertorio, IA interna, carga fisiológica, score, análisis acústico ni otras funcionalidades. No hay costes ni despliegue.

Entrega y responsabilidad: un Markdown independiente por bloque #33, PR de revisión no fusionado por el autor, cuenta principal dirige; Claude/Codex implementan sólo tareas autorizadas. Cualquier decisión posterior registrada prevalece. Si la base cambia, actualizar referencia y revisar conflicto antes de implementación. No se ejecutó código funcional ni se accedió a datos reales.
