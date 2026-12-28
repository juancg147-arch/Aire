# Aire 27 — Entrenador adaptativo: circuito de decisiones

28/12/2026 · Diseño funcional #33 · main `4be1f86cf5565cb9cc309fd42945a88109465aa4`. Deriva de bloques 21, 22, 24–26 y auditoría #85. No se envían propuestas a Aire, no se escribe diario ni se activa ninguna regla. Claude implementa y Codex mantiene biblioteca; dirección y Juan deciden.

**Precedencia (revisión 28/12):** [PR #91](https://github.com/juancg147-arch/Aire/pull/91), P1.1–P4.10, consolida las 33 decisiones confirmadas por Juan; #21/#29 tienen resuelta la dirección, aunque siguen abiertos para concreción técnica. El documento #91 aún es un PR, no una regla activa ni autorización de código, esquema, migración, tratamiento de datos reales o publicación. Las propuestas anteriores se subordinan a estas decisiones; no se repiten cuestionarios.

**Estado técnico actualizado antes del relevo (main `7a16d7aa8601bf62121ad742b46b1fcbf2039caf`):** #76 (30887e0) y #84 (cba06b7), correcciones verificadas en pruebas focales independientes, integrados en main durante esta revisión. La base de diseño sigue siendo 4be1f86; el diff de main añade sólo los cambios de cobertura/procedencia y sus pruebas, sin cambios a estos documentos. No implica publicación ni uso fuera de sus alcances. #76 separa completo/parcial por nota o vuelta, «Solo tiempo» con origen y «Sin medición»; 0 declarado es dato, descartados/omitidos aparte. #84 separa procedencia de tempos trabajados, satisfactorio y tempo único no-comparable; ceros medidos y modalidades según timeSources, sin cambiar criterio legado. Revalidar diff compartido clock.mjs y pruebas pertinentes sobre la base integrada al empezar #98. #79 en d8addb2 corrige por registro atómico la carrera residual de preparaciones (11 grupos y 48 comprobaciones relacionadas comunicadas por Claude); falta revisión independiente de esa punta, sin Cloudflare real ni migración. #98 es issue de preparación T30-03: plan breve ahora; dependencia de integración #76/#84 satisfecha; código de hechos compartidos sólo tras autorización concreta y revalidación de base, sin alterar complete, métricas o reglas. No es un PR ni duplica biblioteca #89.

## 1. Qué hace el entrenador

Un entrenador útil no pregunta siempre «¿cómo acelerar?». Pregunta por la decisión siguiente: mantener una referencia, esclarecer un problema, organizar el tiempo, recuperar una comprobación, elegir una alternativa o no recomendar. Puede leer una semana, un ejercicio o un horizonte más largo a petición de Juan; no necesita todo el diario en cada ocasión. Se usa el entrenador externo existente y la bandeja, no chat interno ni otro motor.

## 2. Flujo de evaluación, delimitado por pregunta

| Etapa | Entrada / operación | Salida verificable |
|---|---|---|
| 1. Definir demanda | Pregunta del usuario o revisión elegida, plan vigente, alcance temporal, objetivo | «Adaptar hoy», «revisar articulación», «comparar microciclos»; no recolectar datos que no hagan falta |
| 2. Comprobar lectura | Revisión/generación y cobertura; páginas completas para la pregunta; modalidad y procedencia por valor | Alcance leído, faltantes, conflicto; sin acceso o cambio concurrente, releer ámbito autorizado o limitar |
| 3. Proyectar hechos | exerciseFacts, learning, clock/evolution y catálogo, según #81; #76/#84 corregidos, revisados focalmente e integrados; #98 preparación | Hechos actuales con origen, y condición real; no memoria inventada |
| 4. Interpretar | Contrato 26 según dirección #91, tras autorización/implementación de alcance; distinguir agenda, exposición, intento, retorno, criterio, contexto | Una explicación contextual con límites; si sólo hay plan, no concluir rendimiento |
| 5. Elegir acción | Opciones válidas del 25, matriz catálogo Codex, preferencia RF, presupuesto | Propuestas relevantes ordenadas por contexto, sin tope artificial; alternativa mantener/no actuar, no imponer |
| 6. Simular | Revisar cambios dependientes, presupuesto y alcance, estado futuro no iniciado | Antes/después, qué queda, qué no se modifica, incertidumbre |
| 7. Decidir | Juan revisa, edita, selecciona, descarta; recibo real si se aplica | Guardar sólo con autorización, no asumir que aceptación por chat aplica |
| 8. Revisar después | Observación efectivamente realizada y retorno opcional | No confundir propuesta, ejecución, resultado y eficacia |

Si una pregunta no requiere interpretación de #21, como «tengo 40 minutos hoy», utilizar información de agenda y plan; no bloquear con un formulario ni inventar fatiga. Si requiere progreso y falta implementación de semántica confirmada por #91, describir hechos literalmente y ofrecer consejo textual sujeto a revisión, no un parche automático. P4.9 permite automatizar análisis y cálculos descriptivos, no cambios de plan. Los pasos 1–3 de #81 son sólo lectura; #76/#84 están revisados focalmente e integrados, #98 prepara hechos compartidos; no anticipar paso 4 de fichas.

## 3. Política de identificación de necesidades

Las siguientes son condiciones de explicación, no umbrales activos. Se usan hechos y referencias, no diagnóstico. Sin número universal de sesiones para estancamiento. Para afirmar repetición de dificultad mostrar cuántas observaciones pertinentes y durante qué periodo; una sola observación es puntual.

| Caso | Evidencia mínima | Acciones candidatas (revisables) | Cuándo abstenerse |
|---|---|---|---|
| Disponibilidad cambia | Ventana declarada, plan, pausas, ocurrencias futuras | recortar alcance, reordenar, mover, mantener base elegida | plan ya iniciado: ajuste manual en Estudio |
| Éxito a nueva condición | resultado puntual conocido y propósito, origen | conservar logro, volver a referencia, explorar voluntariamente | sin criterio no afirmar dominio |
| Dificultad repetida comparable | hechos pertinentes y comparables disponibles, mostrar recuento real y problema específico (no threshold de automatización; una observación aislada no demuestra estancamiento) | probar otra organización, estrategia, subdivisión, aislado, práctica silenciosa seguida de comprobación | no mezclar variantes/criterios; no inferir causalidad |
| Fatiga/esfuerzo declarado | momento y contexto; historial si disponible | mantener, pausa, recortar, cerrar o revisar agenda; respetar límites configurados | no diagnóstico/recuperación estimada; ante dolor evitar insistir |
| Retorno pendiente | pregunta vinculada y no reevaluada; petición/elección | recuperar en día pertinente si cabe, sin examen obligatorio | no fecha rígida ni marcar pérdida |
| Variante alternativa | finalidad, relación y localizador confirmado, condiciones compatibles | ofrecer material distinto con motivo, verificar presupuesto | no inferir equivalencia por tags o por nivel editorial |
| Falta de exposición | intervalo consultado completo, ausencia de ejecución conocida | preguntar si hubo interrupción, reprogramar solo si deseado | si hueco de sincronización, no suponer que no estudió |
| Mejora de calidad con misma exigencia | criterio audible/declarado comparable | sostener, considerar un eje a elección, retorno | no promover por rating agregado ni éxito mezclado |

## 4. Selección de una alternativa sin competir con biblioteca

Consulta conceptual al catálogo mantenido por Codex: unidad/variante/edición, localizador y grado de verificación, finalidad primaria y facetas, parámetros conocidos, relaciones tipadas y evidencia, recurso accesible, preferencia explícita. Si datos no están disponibles, reducir especificidad. El entrenador no crea alias, no corrige fichas por inferencia, no importa PDF ni reconstruye fragmentos.

Una alternativa tiene que responder a la misma pregunta o explicar que prueba otra: p. ej., dificultad en transición de flexibilidad de Molina → un fragmento confirmado de Bai Lin o Colin que comparta tránsito pero con recorrido diferente. Se presenta como estrategia, no equivalencia de BPM o carga. Si fuente de Colin aún no está asociada a copia/edición, sólo consulta general y pedir referencia si necesaria. Friedrich corto no se sustituye automáticamente por VC I/II. El resto de VC sólo propuesta según regla vigente de favoritos y finalidad; selección expresa de usuario prevalece. Un favorito incompatible no desplaza objetivo. No ranking global, no puntuación de similitud vista como evidencia.

Cómo desempatar: respetar elección/preferencia explícita aplicable; conservar referencia habitual para comparar si la finalidad es comparación; entre opciones verificadas y compatibles, ofrecer la más fácil de localizar/cambiar según el contexto y alternativa. Si diferencias relevantes de demanda o presupuesto son desconocidas, presentar opciones sin recomendar una como mejor. No inferir habitualidad de mera posesión de material ni de PR.


**Coordinación al cierre:** Codex abrió #88 (inventario de cobertura: 132 identidades, 56 coincidencias exactas de guía, 68 orientativas y 8 sin guía, recuento comunicado, no certificación editorial) y #89 (consulta `libraryProfiles(diary)`, once perfiles piloto y relaciones dirigidas, sin conexión al entrenador). Ambos abiertos sobre la misma base; esperar su revisión/integración antes de consumir el contrato; no duplicar consulta, perfiles ni inventario. La conexión a trainer espera preparación de #98 y alcance técnico autorizado según #91 (#84 ya integrado); #21 tiene dirección aprobada. El recuento #88 y prueba focal #89 fueron reproducidos; falta revisión de atribuciones/alcance por Claude. Molina y Moreno, ampliar por familias útiles sólo ante necesidad concreta, no nueva auditoría ahora (matiz de Juan).

## 5. Prioridad de pendientes y planificación

Mantener lista conceptual derivada de oportunidades pendientes y preguntas recheck existentes. No entidad persistente nueva sin permiso. Diferenciar pendiente administrativo, pregunta pedagógica, material omitido y recomendación descartada. P4.2: priorizar por relevancia, sin cupo artificial de propuestas ni saturación. Primero necesidad formulada y restricciones explícitas de hoy, indicación pertinente del profesor, evidencia y objetivo, luego comprobaciones y alternativas que quepan. Mostrar primero las acciones de mayor utilidad y agrupar relacionadas; permitir consultar las demás útiles cuando Juan quiera. No llenar agenda de pendientes ni imponer número máximo como criterio pedagógico; límites actuales del canal son técnicos. Una tarea omitida resuelta no vuelve automáticamente. Una fecha recheck pasada sólo indica que no se ha observado; no diagnóstico de pérdida. Si hay clase/ensayo, tratar como evento contextual, sin convertirlo en minutos técnicos a menos que exista registro explícito de modalidad. Si se rechaza por tiempo, no volver a insistir en la misma ventana; puede volver cuando cambia contexto si usuario lo quiere. Sin persistencia autorizada no prometer recordar rechazos más allá de contexto disponible.

## 6. Contrato de propuestas y canal

Formato semántico (no schema nuevo): título, pregunta/ventana/revisión, hechos con fuente, interpretación y límites, antes→después, motivo y alternativas, efecto sobre agenda/pausas, qué se conserva, selección y alcance, condición de validez, seguimiento opcional. En interfaz no mostrar todos campos: resumen y detalles. El motor de #81 requiere referencia de sesión/índice para reglas con base en hechos; una restricción de agenda no exige inventar registro. Si no cabe en contrato, entregar texto.

Conservar límites documentados del bloque 21: texto en bandeja/nota según versión, 3.000 caracteres; cambios estructurados v2 según contrato actual, 1–12, min entero 1–120, bpm entero 20–300 con métrica, reprogramación pendiente; límites técnicos no recetas. Revalidar en main antes de implementar. Cambiar variante, descanso, ruta de notas o sesión iniciada por esta API no se supone disponible: propuesta textual/manual. No ampliar permisos/canal por este informe. No ejecutar herramientas de usuario. Para cualquier envío real debe existir encargo y autorización; aplicación sólo vía confirmación de Aire, recibo y revisión. Si se cambia versión, selección o presupuesto, recalcular. Reintento tras red no duplica; primero estado/recibo. Sin recibo, no afirmar aplicado.

**Presentación P4.4/P4.7:** explicación breve por defecto (qué cambiar, por qué, evidencia y alternativa); fundamentos/referencias y condiciones de incertidumbre accesibles en detalle. Preguntar sólo por un dato que cambie materialmente el consejo. Una evidencia secundaria explícita puede orientar propuesta por esa capacidad según P3.3 y contrato 25; etiqueta sola no basta, sin cálculo de crédito ni minutos adicionales.

### Ejemplo de propuesta textual ficticia (no enviada)

**Mantener referencia y ajustar hoy.** Dispones de 40 min frente a 60 previstos. En flexibilidad hay una dificultad de tránsito descrita en la última tarea conocida; el retorno comparable anterior no se ha vuelto a probar. Opciones: (A) conservar base RF, reducir alcance de desarrollo y dejar retorno corto si cabe, total 40 incluidos descansos; (B) conservar únicamente base y tarea principal, reprogramar el retorno. No hay dato suficiente de fatiga ni prueba de pérdida. Selecciona A, B o tu propia versión. El cambio afecta solo a hoy; antes de aceptar, ver el reparto. Si se prueba otro material, no cambiar identidad ni tempo heredado automáticamente.

## 7. Aprendizaje personal sin motor de recompensa

Separar recomendación propuesta, decisión (aceptada, rechazada o modificada), aplicada con recibo, ejecución real y comprobación posterior de utilidad. P4.3 aprueba conservar preferencias y esas decisiones; P4.8 exige evaluar utilidad con resultados comparables, sin causalidad. Modelo de almacenamiento, campos, retención, permisos y migración siguen pendientes de autorización D21-F/#62; no se reabre la decisión de dirección. Hasta entonces entrenador funciona textual con hechos actualmente disponibles. Si una propuesta se aplicó a 84 pero Juan hizo 74, atribuir observación a 74. Si se acepta pero no ejecuta, no eficacia. Si la nueva estrategia da mejor resultado inmediato, etiquetar respuesta; volver otra ocasión si Juan desea; transferencia aparte; no transformar correlación en causalidad ni reforzar regla automáticamente. Preferencia explícita puede editarse manualmente; rechazo por horario no equivale a preferencia técnica. P4.6: incorporar indicación real del profesor con contexto (tarea, finalidad, fecha/alcance cuando consten); priorizarla si pertinente a la pregunta. Si contradice un objetivo o no se sabe su alcance, explicar y preguntar sólo si modifica materialmente la propuesta. No inventar indicaciones ni elevarlas a regla universal; Juan conserva decisión.

## 8. Requisitos y criterios de aceptación

| ID | Requisito propuesto | Caso verificable |
|---|---|---|
| P27-01 | Lectura mínima y coherente | día corto sin descargar diario; cursor cambia revisión → no mezclar |
| P27-02 | Explicación diferenciada | 96/112/116 y condición distinta; no pérdida ni máximo consolidado |
| P27-03 | Necesidad contextual | dificultad repetida en articulación con criterio; propone estrategia técnica, cognitiva o sin instrumento y retorno; indicación pertinente del profesor priorizada, no diagnóstico |
| P27-04 | Pendientes sin deuda | vencido/ref desplazado; se ofrece retorno sólo si cabe, no obligación |
| P27-05 | Alternativa compatible | RF/VC, Molina/Colin, localizador duda; no equivalencia ni copiar parámetros |
| P27-06 | Propuesta auditable | 60→40 con descansos; selección recalculada; varias mejoras útiles ordenadas sin límite artificial, resumen y fundamentos desplegables |
| P27-07 | Autorización y recibo | revisión caducada, timeout; no aplicar ni repetir ciegamente |
| P27-08 | Aprendizaje separado | conservar aceptación/rechazo/modificación y preferencia conforme P4.3 tras autorización de persistencia; aceptada 84, realizada 74, resultado no vinculado a 84; rechazo por agenda no preferencia global |
| P27-09 | Abstención y fallback | dirección #21 confirmada, semántica no implementada o datos faltantes/v2 no activo; texto literal, no nuevo motor |
| P27-10 | Seguridad de canal | cambio ruta/variante/sesión en curso no se empaqueta como parche no admitido |

## 9. Relevo y límites

Aprobado: P4.1–P4.10 completos (detección y propuestas revisables, prioridad sin límite artificial, memoria de decisiones/preferencias distinta de eficacia, incertidumbre/preguntas esenciales, estrategias y retorno, profesor pertinente, explicación concisa y fuentes, revisión comparable, análisis descriptivo automático y ChatGPT externo); P1.7/P2.5/P2.8/P3.3–P3.8 de apoyo. Pendiente técnico: semántica de cálculo, crédito secundario, transición legada, contrato de propuestas/API y persistencia/feedback, ciclo operativo/datos reales. #76/#84 integrados, #98 preparación de hechos compartidos, #79/#62 gates de seguridad. Reutilizar trainer/evaluateRules, weekly-summary, personal-review, week-adapt, ProposalInbox, entities/proposals y canal existente; no incorporar motor alternativo. Implementar sólo después de aprobación por alcance y revisión de otro agente. Este documento es diseño/fixtures, no test ejecutado ni acceso a datos personales.
