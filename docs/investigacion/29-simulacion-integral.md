# Aire 29 — Simulación integral del sistema de entrenamiento

28/12/2026 · #33 · main `4be1f86cf5565cb9cc309fd42945a88109465aa4`. Simulación de mesa sintética, no diario de Juan ni ensayo de eficacia. Usa el diseño de 25–28, las pruebas B23/V24 y la auditoría #85. No ejecutar aplicación, enviar propuestas ni activar reglas. A diferencia de 23 (100 días de datos y casos adversariales), aquí se prueba el circuito completo de plan → experiencia → observación → interpretación → elección → siguiente plan; incluye cómo seguir si la dirección confirmada aún no está implementada.

**Precedencia (revisión 28/12):** [PR #91](https://github.com/juancg147-arch/Aire/pull/91), P1.1–P4.10, consolida las 33 decisiones confirmadas por Juan; #21/#29 tienen resuelta la dirección, aunque siguen abiertos para concreción técnica. El documento #91 aún es un PR, no una regla activa ni autorización de código, esquema, migración, tratamiento de datos reales o publicación. Las propuestas anteriores se subordinan a estas decisiones; no se repiten cuestionarios.

**Estado técnico actualizado antes del relevo (corte anterior main `7a16d7aa8601bf62121ad742b46b1fcbf2039caf`; nueva base #99 `3366077e97ec5d05ef9e91bc2625f6cd2bf40123`):** #76 (30887e0) y #84 (cba06b7), correcciones verificadas en pruebas focales independientes, integrados en main durante esta revisión. La base de diseño sigue siendo 4be1f86; el diff hasta 7a16d7a añadía sólo los cambios de cobertura/procedencia y sus pruebas, sin cambios a estos documentos. No implica publicación ni uso fuera de sus alcances. #76 separa completo/parcial por nota o vuelta, «Solo tiempo» con origen y «Sin medición»; 0 declarado es dato, descartados/omitidos aparte. #84 separa procedencia de tempos trabajados, satisfactorio y tempo único no-comparable; ceros medidos y modalidades según timeSources, sin cambiar criterio legado. Revalidar diff compartido clock.mjs y pruebas pertinentes sobre la base integrada al empezar #98. #79 en d8addb2 corrige por registro atómico la carrera residual de preparaciones (11 grupos y 48 comprobaciones relacionadas comunicadas por Claude); revisión independiente de Codex favorable en la punta d8addb2 (11 grupos check-aire-031 en Node 24/SQLite ficticio, incluidos reintentos, recibos, formato anterior y registro atómico; reproducción adversarial de la carrera antigua), y workflow «Comprobar» completado con éxito en esa misma punta. PR integrado en main (base de #99 3366077); sin Cloudflare/D1 real ni migración. #98 especificó T30-03 sobre main 7a16d7a, con #76/#84 integradas; Juan autorizó el alcance completo (cobertura descriptiva y contexto secundario sin crédito). Claude implementó #99 sobre 3366077, abierto y pendiente de revisión independiente por Codex; sin cambios a complete, métricas o reglas según PR. No duplicar hechos ni conectar perfiles #89 en ese alcance. Véase 30 §2. Claude revisó ambos PR documentalmente (sin contrastar PDF originales): #88, recuento 132/56/68/8 y 19 colecciones, dos ajustes de atribución Bai Lin V y dependencias #76/#84 resueltos según Codex en dbfca1f; #89, once perfiles y relaciones revisados, siete correcciones y matices atendidos según Codex en bed387d, con pruebas focales favorables comunicadas. Ambos siguen abiertos; la revisión de Claude corresponde a las puntas anteriores, verificar las correcciones e integrar antes de consumir el contrato; no duplicar inventario, perfiles ni consulta. Conexión de perfiles al entrenador tras integración de dependencias y autorización técnica correspondiente de #21; #98 ya autorizado en su alcance propio, implementado por Claude en #99 abierto (sin conexión de perfiles).

## 1. Fixture longitudinal de tres meses

Doce semanas calendario, cada una tiene cuatro oportunidades de ciclo salvo que Juan elija resolver/trasladar; el orden del ciclo puede cruzar semana, por eso estas filas son un ledger por cohorte de oportunidades, no una proyección directa de calendario. Doce revisiones semanales y tres horizontes de revisión, no fases prescritas. Cada oportunidad cuenta una vez; sin vínculo explícito, sesiones libres fuera del ledger. Se simulan 48 IDs (W01-A…W12-D), C/P/O significan completas/parciales resueltas/omitidas al cerrar el horizonte. Todos los tiempos son minutos de agenda o intervalos clasificados, no segundos sonados. Clase, ensayo y descanso como eventos, no registros técnicos inventados. Nombres de métodos como contexto hipotético de unidades verificadas, no nuevas fichas ni partituras.

| W | Contexto ficticio | O original | V vigente | C | P | Omit | I intervalo instr. | PI pausa interna | PB pausa bloque | NM no instr. | OT otros | U sin desglose | R agenda |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 01 | referencia familiar | 265 | 265 | 4 | 0 | 0 | 135 | 50 | 40 | 10 | 10 | 0 | 245 |
| 02 | clase + ensayo suave | 265 | 240 | 3 | 1 | 0 | 120 | 45 | 35 | 10 | 10 | 0 | 220 |
| 03 | mejor control, exploración | 270 | 270 | 4 | 0 | 0 | 140 | 55 | 40 | 15 | 10 | 0 | 260 |
| 04 | jornada corta, retorno pendiente | 265 | 235 | 3 | 1 | 0 | 105 | 45 | 35 | 15 | 10 | 5 | 215 |
| 05 | dificultad articulatoria | 270 | 250 | 3 | 1 | 0 | 115 | 45 | 40 | 20 | 10 | 0 | 230 |
| 06 | fatiga declarada + ensayo | 265 | 205 | 2 | 1 | 1 | 85 | 35 | 30 | 15 | 10 | 5 | 180 |
| 07 | día perdido, traslado | 265 | 220 | 2 | 1 | 1 | 90 | 40 | 30 | 15 | 5 | 0 | 180 |
| 08 | vuelta, baja disponibilidad | 260 | 190 | 3 | 1 | 0 | 80 | 35 | 30 | 15 | 10 | 5 | 175 |
| 09 | recuperación contextual, nueva ventana | 250 | 250 | 4 | 0 | 0 | 125 | 50 | 35 | 15 | 15 | 0 | 240 |
| 10 | ensayo más exigente según declaración | 265 | 230 | 3 | 1 | 0 | 100 | 40 | 35 | 20 | 10 | 0 | 205 |
| 11 | alternativa, transferencia | 265 | 255 | 4 | 0 | 0 | 130 | 50 | 40 | 15 | 10 | 0 | 245 |
| 12 | revisión final, dato tardío conciliado | 265 | 245 | 3 | 1 | 0 | 115 | 45 | 35 | 15 | 10 | 10 | 230 |

**Totales comprobados de la cohorte:** O 3170, V 2855, 38 completas, 8 parciales, 2 omitidas; R 2625 = I 1340 + PI 535 + PB 425 + NM 180 + OT 120 + U 25. 46 oportunidades con ejecución; 48 resueltas al cierre, no 48 completas.

Los minutos I no son tiempo acústico, NM no es pausa, U no se reparte. Cada fila debe sumar por modalidad a R; C+P+omit=4. Las sumas se validan al cierre del documento. Los eventos externos no generan obligación ni estimación de carga. El total R puede estar por debajo/encima del previsto sin dar «deuda» de estudio. O y V son versiones, R hechos registrados; no porcentaje de contenidos.

### 1.1 Evolución de referencias seleccionadas (subconjunto, no todas las series del ledger)

| ID | W | Tarea/condición real ficticia | Propósito/criterio | Resultado | Esfuerzo/otra evidencia |
|---|---|---|---|---|---|
| E01 | 01 | L, Molina fragmento de control, ligado 96, misma subdivisión | consolidar, transición y regreso | 3/3 | 5 |
| E02 | 01 | A, articulación patrón conocido, 100, misma subdivisión | comprobar, regularidad | 3/5 | 5 |
| E03 | 02 | L 96 | consolidar | 4/5 | 5 |
| E04 | 03 | L 96 | comprobar en otra ocasión | 4/4 | 4 |
| E05 | 03 | L 112, condición diferente en pulso | explorar | 1/2 | 6 |
| E06 | 04 | L 116 exploración | explorar | 0/2 | 7 |
| E07 | 04 | L 96 no se intentó; sólo tarea diferente | retorno pendiente | N/D | no inferir pérdida |
| E08 | 05 | A 100, misma condición de E02 | comprobar | 2/5 | 6, inicio irregular declarado |
| E09 | 05 | A ritmo/gesto sin instrumento, 100 nominal | corregir | juicio cualitativo | NM; no sumar aciertos instrumentales |
| E10 | 05 | A 100 tras E09 | corregir, criterio regularidad | 3/5 | respuesta inmediata |
| E11 | 06 | L 96 sólo 1/3 comparable | comprobar | 1/3 | esfuerzo 8 declarado, fatiga final alta |
| E12 | 06 | nota larga plan 3×16 s, sólo 2s medidos en primera y cierre manual | no indicado | sin valorar | alcance parcial no inferir completo |
| E13 | 07 | día omitido, registro incompleto | ninguno | N/D | no asumir ausencia total |
| E14 | 08 | L 96 comparable | comprobar | 2/3 | 5 |
| E15 | 09 | L 96 comparable | comprobar | 3/3 | 4 |
| E16 | 09 | A 100 otra ocasión, antes de corrección | comprobar | 4/5 | 5 |
| E17 | 10 | R, patrón registro agudo conocido, ligado | explorar | altura lograda declarada sin recuento | no declarar articulado/dinámico |
| E18 | 10 | R otra dinámica y ataque | aprender | no favorable declarado | otra condición; no pérdida de E17 |
| E19 | 11 | C, Colin unidad distinta verificada, finalidad tránsito | aprender | 3/4 | no comparar BPM directo con L |
| E20 | 11 | L 96 tras C, misma condición | comprobar, regreso | 4/5 | respuesta inmediata si misma sesión |
| E21 | 12 | L 96 nuevo día antes de corrección | comprobar | 3/3 | 4 |
| E22 | 12 | A 100, cambio de subdivisión | explorar | 4/4 | diferente contexto, no fusionar |
| E23 | 12 | L 96, tardío y ya conciliado | consolidar | 1/2 | 0 de esfuerzo explícito ficticio, no ausente |

No hay puntuación de progreso global. E01/E03/E23 son consolidación L96 (8/10); comprobaciones comparables L96 E04/E11/E14/E15/E20/E21 suman 17/21 (incluye respuesta inmediata E20, separarla de otro día: 13/16). No se convierten en umbral. E05/E06 son retos distintos: 1/4 mezcla descriptiva, no modifican 96. A100 E02/E08/E16 (9/15 comprobaciones), E10 (3/5 respuesta inmediata) no se mezcla como retención; E22 otro patrón. Un valor 0 explícito se preserva; no implica que la ejecución no cueste físicamente. El juicio cualitativo E09/E17 no se transforma en recuento.

## 2. Simulación de decisiones por semana

| W | Pantalla/acción al empezar | Hechos → interpretación según #91 (simulación, no implementada) | Propuesta y decisión ficticia de Juan / resultado siguiente |
|---|---|---|---|
| 01 | Inicio, base RF elegida, énfasis L/A; cuatro oportunidades | E01/E02: referencia, no nivel global | mantener y volver; no aumentar por completo |
| 02 | clase/ensayo en agenda, ajustar 265→240 | E03 condición conocida; clase no suma al ledger | reducir alcance de una oportunidad, resuelta parcial; no deuda 25 |
| 03 | base + prueba voluntaria en Estudio | E04 4/4, esfuerzo 4 declarado; E05 112 1/2 exploratorio | conservar logro, no pasar referencia a 112; Juan elige mantener 96 para retorno |
| 04 | 60→40 puntual de una sesión y otro ajuste de 10; abrir preview | E06 0/2 nuevo reto, E07 no retorno a 96 | no pérdida; se difiere retorno por agenda; parcial resuelta, no 30 pendientes por obligación |
| 05 | «Me he atascado» opcional en tarea A | E08 2/5 y E02 3/5 comparables; E09 sin instrumento; E10 3/5 inmediato | se elige estrategia silenciosa + volver (NM separado); no afirmar que curó causa ni elevar automáticamente BPM |
| 06 | ensayo, declara fatiga/esfuerzo alto; nota larga cierre manual | E11 nuevo resultado menos favorable contextual; E12 cierre≠alcance (AI-04) | Juan recorta y omite una oportunidad; pausa/cierre y revisión si molestias; guardarraíl actual respetado, no diagnóstico |
| 07 | día perdido y dispositivo temporalmente offline | no sabemos todo el historial; otra oportunidad movida a nuevo lunes | sin hueco inventado, mover una identidad; omisión resuelta no vuelve sola, reanudar si pertinente |
| 08 | vuelve con menos tiempo, opción 190 total | E14 2/3 retorno conocido, no inferir recuperación completa | conservar familiar, sin sesión compensatoria |
| 09 | disponibilidad mayor de nuevo, no deuda; revisión de horizonte | E15 3/3 y E16 4/5 comparables en otro día | Juan elige mantener 96 y A100 y un énfasis de registro; posibilidad de variar un eje, no obligación |
| 10 | ensayo más exigente declarado, menor disponibilidad | E17 altura alcanzada, E18 tarea de ataque/dinámica distinta | mantener contexto, reducir exposición elegida; no declarar que registro global empeoró |
| 11 | desde Biblioteca alternativa Colin contextual a Molina, fuente confirmada en fixture | E19 en material diferente; E20 respuesta inmediata L | aceptar un ensayo manual de tránsito, preservar Molina y original; no concluir Colin superior por una sesión |
| 12 | Evolución, revisar alcance y propuesta; E23 llega tarde | E21 retorno separado, E22 diferente subdivisión, E23 conciliado | si propuesta emitida antes de E23, revalidar revisión; mantener conclusiones descriptivas; siguiente horizonte decidido por Juan |

La dirección de #21/#29 está confirmada por #91; las interpretaciones de la tabla son el comportamiento deseado, no métricas ya activas. Hasta autorizar e implementar semántica, mostrar hechos literales y adaptar agenda dentro del alcance autorizado. Tras la integración #76, E12 tiene alcance sólo en resumen por nota/vuelta o solo tiempo, sin inferir calidad. #84 focalmente revisado e integrado; reutilizar la fuente por valor sólo en lectura dentro de alcance autorizado. #98 autorizado; #99 implementa lectura compartida, PR abierto pendiente de revisión/integración. #62 no autorizado: fixture aislado, no migración ni consulta de diario real por este informe; #79 no se prueba en datos reales.

## 3. Escenarios adversariales integrados (adicionales a 23)

| ID | Entrada | Salida esperada |
|---|---|---|
| S29-01 | W04 cierre con 40 plan y 35 real; pausa registrada 8 | original/vigente/realizado, sin % de contenido ni deuda; P25/P28 |
| S29-02 | E05 favorable y E06 reto fallido, no E07 comparable; variantes A/B descritas debajo | no pérdida a 96; explorar queda en historia, éxito exploratorio no consolida, retorno exclusivamente exploratorio no acredita retención; P26-02/04, P27-02/04, P28-07 |
| S29-03 | E09 sin instrumento y E10 inmediato | tiempo NM, no logros instrumentales atribuidos a E09; retorno ulterior distinto |
| S29-04 | E12 cierre, 300s sólo pausa, 8s descartado, min manual 0 (variantes independientes) | no contenido inferido; exposición medida si existe, 0 distinto de ausente |
| S29-05 | E17 nota lograda ligada, E18 ataque/dinámica no favorable | facetas independientes; sin máximo funcional universal |
| S29-06 | W07-C trasladada, dos registros parciales mismo ID y uno duplicado por reintento | una oportunidad; distintos hechos preservados, repetición de ID no suma; consulta revisión coherente |
| S29-07 | Tras propuesta de recorte se cambia selección y disponibilidad | vista recalculada; si no cabe, advertir; revisión/recibo antes de aplicar |
| S29-08 | E23 aparece tras consulta de W12; antes agenda 190, I75 (otros iguales) | después R230/I115, diferencia 40; cierre de oportunidad pendiente se concilia, sin inventar retorno antes de dato |
| S29-09 | consulta de 96 y112 con agregado no comparable, goodBpm explícito, pausa 0 | procedencia por valor, no ausente global; #84 caso focal |
| S29-10 | memoria aprobada en dirección P4.3 pero persistencia no autorizada, propuesta 84 modificada y realizada 74; rechazo por agenda | conservar decisión cuando exista canal autorizado; sin campos nuevos hasta autorización; evaluar 74, no atribuir a 84 ni al rechazo una preferencia global |
| S29-11 | ejercicio primario flexibilidad 8 min con secundaria registro, otro registro primario 4 min; A sólo etiqueta, B observa ataque controlado en altura/condición pertinente con criterio y fuente explícitos | 12 min instrumentales totales (8 flexibilidad,4 registro), misma ocurrencia/serie; A oportunidad, B evidencia que puede contribuir a objetivo de criterio P3.3; no duplicar intento/tiempo ni acreditar por etiqueta. Cálculo de crédito pendiente de autorización, objetivo temporal conserva 4 min primarios |
| S29-12 | usuario en móvil empieza/reanuda, consulta Biblioteca offline y vuelve, no valora | referencia/estado/temporizador conservados; cierre rápido; no falso guardado |

**S29-02, variantes independientes de aceptación (no añaden observaciones al ledger):** 
- A. Condición conocida 96 ligado, consolidate 3/3. Prueba a 116 en explore, resultado explícitamente satisfactorio en 1/2 intentos. El histórico recoge ambos tempos trabajados y el logro exploratorio a 116; el resultado de consolidación permanece 3/3 a 96. La combinación 4/5 es mixta y no una fiabilidad de consolidación. El comportamiento legado reproducido en revisión de #91 (good=116 y reliability=4/5) se conserva como legado hasta autorización de cambio; no usarlo como interpretación nueva.
- B. Después de A, había una pregunta de retorno a 96. En otra ocasión se ejecuta 96 ligado con el mismo criterio, exclusivamente explore (incluso si planificó check), 2/2 favorables. Conservar hecho y logro exploratorio; pregunta queda pendiente/no reevaluada para retención, no computar como consolidación ni como comprobación. Si posteriormente Juan efectúa check intencional pertinente a 96 ligado y obtiene 2/3, registrar la evidencia situada de retorno por separado; no inferir retención duradera. No hacer obligatorio ese check ni reclasificar registros sin intención.

**Variantes de aceptación sin ampliar el ledger:** en W05, si una indicación del profesor pertinente y documentada orienta el ataque, priorizarla sobre una sugerencia genérica y comprobar después; sin indicación conocida no inventarla. Si existen varias mejoras pertinentes, ordenar y agrupar, sin máximo artificial. E09/E10/E16 no prueban causalidad. En W09, ofrecer paso elegido/configurable por ejercicio y eje, o mantener; no aplicar incremento fijo nuevo ni alterar regla legada. Estas variantes son alternativas de escenario, no nuevas filas/recuentos.

## 4. Qué falla si el diseño se implementa ingenuamente

- Un generador por cuota exigiría cubrir todo en W06/07 y transformar 60 min recortados en deuda. El presupuesto 25 evita ese resultado.
- Un algoritmo por máximo elevaría 112 y bajaría referencia por fracaso en 116. 26 separa condición, propósito y recuento.
- Un agente que confunde propuesta aceptada con ejecutada afirmaría eficacia de la estrategia E09. 27 exige observación real y criterio contextual.
- Un dashboard puede mostrar 100% por cierre de E12 o «0 esfuerzo» como dato perdido. 28 y #76/#84 separan fuente y estado.
- Un problema de sincronización podría parecer ausencia de estudio o duplicar W07-C. 27 se abstiene y 30 requiere gates; nada de datos reales hasta restauración y autorización.
- Un catálogo por similitud puede sustituir RF o convertir Colin en equivalencia. Relación de Codex y selección contextual protegen identidad, no prescripción.
- Si todos los controles de 25–27 aparecen en cada pantalla, Juan pierde tiempo; una ruta sin detalle funciona y las observaciones opcionales siguen útiles.

## 5. Comprobación y límites

Validar sumas y recuentos contra tablas (script de comprobación documental local, no suite app). Los casos de 23/24 siguen siendo el oráculo anterior y no se reemplazan por esta muestra. No simular biomecánica, recuperación fisiológica, probabilidad de mejora ni meses reales de Juan. El diseño no demuestra que una intervención sea causalmente eficaz. Para validar producto usar fixtures y luego, con consentimiento, recorrido físico y uso habitual, sin pruebas añadidas de máximos. La cuenta principal concreta alcance técnico #21/#29 conforme a #91 (no repite decisiones), ciclo operativo, transición de reglas y persistencia/feedback; Claude/Codex revisan su código por separado.
