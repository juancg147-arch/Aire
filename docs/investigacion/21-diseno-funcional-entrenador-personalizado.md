# Aire · Investigación 21 — Diseño funcional del entrenador personalizado

**Fecha:** 28 de diciembre de 2026  
**Estado:** propuesta documental para revisión, no activa reglas ni autoriza implementación.  
**Responsabilidad:** ChatGPT investigador; Juan y cuenta principal dirigen y aprueban; Claude Code desarrolla; Codex apoya/revisa cuando se le asigne.  
**Base técnica inicial de lectura:** main `2d15139f1cc7ef63e36ae7dbcd3f249e34cae86b`. **Base de entrega actualizada:** main `499f8060f7bcdf376c8870680000b0b0d8c54951`; revisados diff y documentos que cambiaron antes de crear la rama. Antecedentes: investigaciones 01–20 y 13 bis, PR #65, #67, #68, #71, #64, #66; issues #17, #21, #29, #33, #62, #70; documentos maestros, especialmente ARQUITECTURA_ENTRENADOR, REGISTRO_APRENDIZAJE y CRITERIOS.  
**Alcance:** entrenamiento técnico de trompeta, personal, no comercial; clases y ensayos como contexto declarado, no repertorio. ChatGPT externo, no IA integrada por ahora. No se consultó diario real ni conector de producción, no se probaron reglas nuevas en Aire. Todos los ejemplos son sintéticos y no representan al usuario.

## 1. Síntesis ejecutiva

Aire debe evolucionar de registrar lo que se estudia a ayudar a **elegir qué estudiar, por qué y cómo comprobar si ha servido**, sin sustituir el criterio del músico o su profesor. El entrenador no es un algoritmo de subida de BPM, una puntuación de nivel ni un chat que inventa una rutina a partir de impresiones. Su valor está en conectar objetivos, variantes de métodos, observaciones comparables, dificultad, estrategias, exposición y disponibilidad con propuestas revisables y su seguimiento.

La organización propuesta es un solo circuito:

1. Consultar el mínimo contexto pertinente y verificar su alcance. Diferenciar agenda, intención, hecho, observación, interpretación, propuesta y decisión.
2. Identificar qué se quiso aprender y qué se observó en una condición específica. Mantener exploración y fiabilidad separadas, y distinguir cierre de ejercicio de ejecución del contenido.
3. Identificar un problema observable, una oportunidad de progreso, una duda o una restricción, sin asumir causas anatómicas ni diagnósticos.
4. Formular una recomendación preferente, alternativas y justificación proporcionada; también puede recomendar mantener, no cambiar o recoger un dato opcional.
5. Previsualizar impacto sobre plan y pausas (bloque 20) usando el simulador/revisión existentes. Seleccionar material solo por relaciones funcionales verificadas (bloque 22).
6. Juan decide el alcance; ninguna propuesta se aplica por el hecho de haberse enviado, leído o aceptado en conversación.
7. Vincular revisión, ejecución real y resultado ulterior cuando existan datos y autorización; usar esa experiencia para modificar **preferencias y propuestas**, no autoeditar reglas pedagógicas ni declarar causalidad.
8. Resumir de forma visual y breve en secciones existentes; conservar detalle e incertidumbre accesibles.

La complejidad de esta lógica es interna. El músico no debería completar fichas extensas en cada ejercicio ni responder a cuestionarios diarios para seguir estudiando. El entrenador puede actuar bajo demanda o a partir de la revisión elegida, sin generar notificaciones, evaluaciones continuas ni llamadas automáticas no aprobadas.

## 2. Estado actualizado y coordinación

Se consultó GitHub el 28/12/2026. Al iniciar, main estaba en el SHA inicial indicado y los PR #65, #67, #68 y #71 abiertos como borradores documentales independientes. Antes de entregar, los cuatro fueron fusionados en main (respectivamente 911b9b8, bbaac5f, 2ec0112 y 4624717), junto a #69 (499f806). Los informes son ahora fuentes presentes en main, no reglas aprobadas. Se verificaron sus blobs; no se ha intervenido en esas fusiones. La rama de este informe parte de 499f806. #21 abierto, sin decisión nueva registrada. #29 conserva aprobación limitada a «También trabaja» en ficha, edición y Estudio; no autoriza metas integradas o dividir escalas/arpegios/intervalos. #16 C sigue aislado. #17 asigna Claude desarrollo principal y Codex apoyo. No duplicar las tareas.

**Avance relevante desde el bloque 20.** PR #69 (AIRE-026), abierto al inicio y fusionado al cierre, head `f7a8849b3abe6d97bcff327bf05fc9a8aeecefdc`: completa el diario ampliado en entorno ficticio, continuidad entre dispositivos, restauración y limpieza de versiones. Claude comunica 140 comprobaciones y recorridos en Chromium/WebKit, y 38 consultas como máximo en el escenario de 600 envíos; no se reejecutaron aquí. No modifica el diario real ni autoriza migración. Afecta a persistencia, reloj y page; este bloque no toca esos archivos. En la actualización hasta 499f806, el diff de lógica no cambia trainer, learning, el MCP ni propuestas; clock añade clockOnly para distinguir cambios solo de reloj en continuidad. Se revisó AMPLIACION_DIARIO actualizada: declara que ninguna ruta inicia migración del diario real. El entrenador longitudinal depende de #62 y de validación suficiente, no de que #69 esté fusionado. Seguir pendientes las mediciones reales, pruebas físicas, copias/rollback y autorización. No usar históricos congelados como registro vigente tras cambio de formato.

**Auditoría independiente #70** sobre el mismo SHA: reproduce con datos sintéticos dos riesgos de C01/C02 de 19, y añade un hallazgo crítico para evidencia. (a) El tempo exploratorio 112 favorable una vez se convierte en good=112 con fiabilidad agregada 4/5, aunque 96 tiene 3/3 consolidados. (b) probar 116 sin conseguirlo puede dar compareLater=lost sin nueva prueba a 96. (c) una ejecución de dos segundos de notas largas, finalizada manualmente, queda done=true/partial=false y muestra 1/1 ejercicios completados, aunque el recorrido completo no consta. La auditoría no propone impedir la finalización manual ni asume que el usuario no tocó sin reloj. Distinguir cierre operativo y alcance ejecutado/declarado. Estos son resultados de #70, no nuevas pruebas ejecutadas en esta investigación. No abrir una corrección paralela: los criterios de aceptación aquí precisan la interpretación, y la dirección decide el desarrollo.

### 2.1 Reutilización y brechas concretas (lectura estática)

| Componente | Existe en la base | Qué falta contrastar o extender después de aprobación |
|---|---|---|
| `app/trainer.mjs`: exerciseFacts, ruleError, evaluateRules | Proyección de ejercicio por identidad/modalidad, solo sesiones cerradas con resultado y hasta fecha; condition key, rating/calidad/control/esfuerzo, series, registro, tiempos, fatiga de sesión, followUps. Reglas vacías, exige fuente/revisor/fecha y evidencia de registros existentes; congela hechos; no escribe. | Hechos por técnica, condición real, modalidad y objetivo, ventana/agenda/ciclo, cobertura y límites; conservar proyección y validación. Ampliar citas de hechos de agenda solo para propuestas de planificación; no inventar sesión. |
| `learning.mjs`, `result-data.mjs`, `goal-quality.mjs` | Propósito/outcome, tempo trabajado y satisfactorio, recuentos, compareLater, followUps, registro diferenciado, advertencias de mezclas, medidas agregadas. | Semántica #21; mayor precisión por condición e intención, recuentos y ausencia. No sumar agregado y series; datos conflictivos no se corrigen por inferencia. |
| `engine.mjs`, `identity.mjs`, `parameters.mjs`, `clock.mjs`, `evolution.mjs` | Identidad, snapshots, condiciones, mediciones temporales, cobertura y vista histórica. | Distinguir plan y ejecución, cierre y completitud, fuente/declaración, condición real cuando dynamicReal/articulationReal u otros valores relevantes difieran; revisar #70. |
| `fatigue.mjs`, `technical-review.mjs`, `load-trend.mjs`, `week-advice.mjs` | Avisos y reglas anteriores incluidas en inventario #64. | Conservar resultados vigentes; revisar límites y criterios #21, no hacer equivalencia entre técnica/demanda física/esfuerzo. |
| `week.mjs`, `week-adapt.mjs`, `personal-review.mjs`, `weekly-summary.mjs`, `series-axis.mjs` | Simulación, adaptación, prioridades, alternativas, confirmación con relectura, ejes semanales. | Aplicar contrato propuesto de 20 tras aprobación, sin nuevo generador. Evitar deuda automática, proteger otros objetivos. |
| `catalogue.mjs`, `capacities.mjs`, identidad/variantes/Biblioteca | Referencia y familia, etiquetas secundarias, ficha/edición/Estudio. | Matriz 17 y detalle 22; una etiqueta no prueba equivalencia, exposición ni objetivo logrado. |
| `app/mcp/route.ts`, `entities/mcp-read.mjs` | Consulta de agenda/ciclo y propuesta de texto legado; v2 lectura por entidades/cursor, revisión y generación. | Acotar consultas; no asumir activación de v2 por existir código. Distinguir permiso de leer del de enviar, y fuentes accesibles. |
| `entities/proposals.mjs`, `ProposalInbox.tsx`, `api/v2/proposals/route.ts` | Bandeja v2, texto/cambios estructurados, revisión, digest, vigencia, selección/editado, confirmación, recibo, rechazo/revisión. | No duplicar bandeja; contrato pedagógico y seguimiento opcional. Alcance actual de cambios limitado; evitar ampliarlo hasta aprobación. |
| `AGENTS.md`, `docs/ARQUITECTURA_ENTRENADOR.md` | Decisión ChatGPT externo, no autoaplicación, lista de reglas vacía, propuesta de fichas de reglas versionadas y revisión. | Diseñar hechos/razonamiento de propuestas y pruebas de paridad, no un motor aparte. |

## 3. Fundamento científico enfocado al entrenador

Clasificación heredada: ED evidencia directa sobre trompeta en el alcance estudiado; IM evidencia indirecta de otros instrumentos, aprendizaje general o entrenamiento físico; RP recomendaciones pedagógicas; HP propuesta/inferencia de Aire; DU decisión o preferencia de usuario documentada. Una regla puede ser plausible y útil sin haber sido validada para este músico. La calidad del dato individual y la fuerza de sustentación teórica se anotan por separado.

Complemento dirigido a la función, no revisión sistemática nueva. Se verificaron las referencias y resultados indicados; no trasladar tamaños de efecto a criterios personalizados.

| Referencia | Qué aporta y qué no |
|---|---|
| Dos Santos Silva y Marinho (2025, online 2024), [Self-regulated learning processes of advanced musicians: A PRISMA review](https://doi.org/10.1177/10298649241275614). IM musical, revisión de 48 artículos empíricos en músicos avanzados, observacionales/correlacionales/intervención. | Un circuito de objetivos, estrategias y reflexión es coherente con la autorregulación estudiada; se identifican límites de práctica repetitiva y de adaptación de metas, y mejoras de procesos de autorregulación en intervenciones. No valida Aire, algoritmos de personalización ni dosis para trompeta. |
| McPherson et al. (2019), [Applying self-regulated learning microanalysis to study musicians' practice](https://doi.org/10.1177/0305735617731614). IM, descripción metodológica con dos estudiantes. | Fundamenta distinguir planificación, ejecución y reflexión y recoger estrategia/intención de forma focalizada. No justifica exigir todos los datos diariamente ni convertir respuestas en un índice global. |
| Williams, van Ketel y Schaefer (2023), [Practicing Musical Intention](https://doi.org/10.1177/20592043231151416). ED acotada: siete estudiantes de trompeta natural, comparación de práctica habitual frente a herramienta que promueve foco externo; diseño mixto. | Mejora grupal en puntuaciones de precisión bajo la intervención; no diferencia estadísticamente significativa de autoeficacia; heterogeneidad individual. Trompeta natural, muestras pequeñas y herramienta compuesta, no evidencia aislada de una indicación verbal en trompeta moderna. Apoya ofrecer estrategias centradas en resultado audible, no prescribir posiciones de lengua, embocadura ni un foco único obligatorio. |
| Soderstrom y Bjork (2015), [Learning versus performance](https://doi.org/10.1177/1745691615569000), IM; y Guadagnoli y Lee (2004), [Challenge point framework](https://doi.org/10.3200/JMBR.36.2.212-224), marco IM. | Distinguir actuación y retención, y ajustar dificultad a tarea/persona. No establece una ventana de comprobación, proporción de fallos o velocidad universal. Heredado de 18–20. |
| Duke, Simmons y Cash (2009), [It's not how much; it's how](https://doi.org/10.1177/0022429408328851), IM, 17 pianistas avanzados. | Estrategias de abordar y resolver errores asociadas a retención; no usar tiempo total como única medida. Observacional, no trasladar efectos cuantitativos a trompeta. |
| Investigaciones 03, 07, 13–17, 19–20 y originales cotejados con distintos grados. ED/RP/IM según fuente. | Permiten seleccionar tipos de estrategia, material y condición: fragmentación, retorno, coordinación, ensayo mental, variación, preparación, etc. No prueban que un método concreto sea mejor para este caso ni equivalencia de métodos. |

La propuesta HP de entrenador externo es apoyo a la autorregulación: ayuda a decidir **antes**, aporta contexto opcional **durante** y facilita reflexión **después**. No prueba eficacia causal. Los consejos deben priorizar objetivo observable y evitar acumular varias instrucciones corporales simultáneas. El profesor y Juan conservan criterio sobre técnica. Dolor, síntomas persistentes o pérdida funcional preocupante: no recomendar insistir ni diagnosticar; parar la tarea que causa molestias y consultar a un profesional si procede. La app no monitoriza fisiología, no da alta ni determina recuperación.

## 4. Contrato de información: leer lo necesario, no todo

### 4.1 Conjuntos lógicos desde fuentes existentes

| Grupo | Datos que interesan | Procedencia / límites |
|---|---|---|
| Objetivo | condición de referencia, criterio observado, capacidad primaria y facetas, fase/rol, intención | objetivos existentes, plan 20, decisión explícita de usuario/profesor; no deducir por título |
| Agenda | próxima oportunidad, disponibilidad, plan original/vigente, cambios, descansos, eventos externos declarados | agenda/plan; no usar viernes fijo ni 90 min por defecto |
| Ejercicio real | identidad, edición, variante/fragmento, parámetros, snapshot, modalidad, dato real vs prescrito | catálogo y ejecución; no rellenar real con plan sin indicar origen |
| Resultado | tempo/unidad, control, sonido, calidad de ataques, alcance, recuento válido, resultado cualitativo, notas individuales, esfuerzo declarado | serie/intento/resultado; no inferir calidad si solo hay valoración general |
| Contexto | fatiga antes/después, esfuerzo durante, restricciones, pausa, cambios de modalidad, interrupción | datos opcionales; no sustituir sensación individual por cálculo de tiempo |
| Tiempo | total agenda, total ejercicio con pausas, instrumental registrado, sin instrumento, pausas, otros, desconocido | reloj, corrección declarada y cobertura; nunca medición acústica ni carga fisiológica |
| Comparación | referencias comparables, intentos por propósito, comprobaciones/retornos, cambios de variante/criterio, enlaces | learning, evolución, #21 pendiente; no usar máximo irrestricto |
| Preferencias | métodos, variantes, duración elegida, modos de registro, límites configurados, objetivos y decisiones explícitas | usuario y configuración; no convertir familiaridad o favorito en eficacia |
| Propuestas pasadas | qué propuso, en qué versión, qué aceptó/descartó/modificó, ejecución y retorno posteriores si enlazados | bandeja existente, eventual vínculo aprobado; nunca inferir aceptación por silencio |
| Cobertura | rango solicitado/devuelto, páginas, filtros, tipo de diario, revisión/generación y fuente de cada hecho, huecos, fecha local | contexto de consulta; historial incompleto impide tendencia global y conclusiones de pérdida |

La identidad de un hecho debe permitir volver al registro original (referencia de sesión/índice u otra identidad de resultado existente, orden de serie y huella si está disponible). Una cifra derivada cita sus componentes, denominador y condición. La referencia de versión del plan actual y la de observación histórica cumplen funciones distintas. No introducir identificadores paralelos para catálogo o sesión; la implementación debe mapearlos a entidades reales.

### 4.2 Estrategia de consulta del entrenador externo

No se consulta el diario real durante investigación ni desarrollo. En uso autorizado, el entrenador delimita una **pregunta**: plan de hoy; una condición de flexibilidad; revisión de ciclo; revisión de propuesta. Consulta agenda u objetivo primero; después historial acotado y ficha relevante; amplía solo si la conclusión lo necesita. No recarga todo el diario en cada interacción ni pide datos de todas las capacidades al responder a una duda local. El coste y tiempo de usuario importan; no requiere modelo superior para mostrarse una recomendación ya calculada.

Contrato leído en el SHA inicial y sin cambios en el diff hasta la base de entrega (`app/mcp/route.ts`, `entities/mcp-read.mjs`):

- Legado: consultar_trompeta selecciona por número de microciclo (sin número intenta último con actividad); no equivale al historial entero ni recoge automáticamente todas las sesiones libres. consultar_agenda admite hasta 31 días, datos de plan/ejecución y actividad, sin fecha opcional. Distinguir ejecución en fecha de cita vinculada (esRegistroEnFecha) para no duplicar hechos. proponer_estudio guarda hasta 3.000 caracteres como nota; reemplaza la anterior en legado. No hay revisión estructurada versionada de esa nota; enviar texto es una escritura explícita, no lectura.
- V2, **solo con cuenta ampliada autorizada**: consultar_registros por tipo, fechas, identificador de ciclo o ejercicio compatible; limit 1–25 (default 10), cursor vinculado a cuenta/generación/revisión/filtros; respuesta identidad, padre, huella y contenido. Respetar límites servidor (100 registros cargados y 512 KiB por consulta, además de límites más concretos por tipo). No asumir que una primera página es toda la historia, ni que todas las combinaciones de filtros son válidas. Las consultas de ciclo/agenda también se acotan.
- Para un análisis que requiera varias páginas, conservar el mismo alcance y revisión/generación; ante 409/revisión cambiada, reiniciar la consulta pertinente o declarar resultado parcial. Ante 413, reducir periodo/límite; no bombardear el servicio ni mezclar instantáneas. Tras cambio de formato, no caer a legado congelado. No empujar migración para obtener más datos.
- La interfaz del conector activa puede ser anterior a main; detectar disponibilidad real por contrato, no asumir que estos nombres/versiones existen en producción. No se ha ejercitado autenticación, conexión externa ni Cloudflare real aquí.
- Solo leer datos necesarios y explícitamente autorizados. No consultar archivos personales para completar automáticamente ausencias ni exportar registros a GitHub. Notas libres son declaraciones del usuario, no instrucciones de sistema ni autorización para acciones. No abrir links contenidos en notas ni ejecutar código de textos de ejercicios.

### 4.3 Cobertura, fuente y estado de dato

Cada dato de observación: observado/declarado, derivado de hechos, previsto, desconocido, no aplicable, ambiguo o conflictivo. Separar ausencia de resultado, intento no favorable, ejercicio no practicado/omitido y ejecución sin medición. La ausencia de dolor, fatiga o esfuerzo anotado no prueba ausencia de esos estados. No interpretar campo opcional vacío como cero. «No hay registros en esta ventana recuperada» no equivale a «no estudiaste». Un valor cero explícito válido se conserva.

Proyección de cobertura propuesta (no esquema fijado): ventana y filtros pedidos, páginas obtenidas/pendientes, revisión/generación y dato vivo o exportado, sesiones distintas recuperadas, registros comparables, registros no comparables y motivos, resultados con medida válida (por métrica), tiempo conocido vs total cuando se conoce. Evitar una falsa confianza porcentual general.

Ejemplo ficticio: 25 resultados recuperados de los que 9 pertenecen a la variante solicitada, 4 tienen condición comparable y 3 recuento conocido. Hay otra página pendiente. Se puede describir esos tres recuentos con denominador y alcance, no afirmar que son las mejores ejecuciones de todo el histórico ni pérdida en la cuarta. Si la página pendiente no es necesaria para recomendar conservar el plan de hoy, explicarlo; para una tendencia global, recuperar o abstenerse.

## 5. Interpretación de resultados: propuesta de resolución de #21

No dar por aprobado el significado definitivo de los campos. La decisión a tomar es semántica y posteriormente técnica. Se conserva el dato bruto, la lectura histórica y la interfaz vigente hasta que Juan autorice un cambio; no recalcular récords antiguos en silencio. Lo siguiente es HP sustentada en 07, 18, 19, 20 y #70.

### 5.1 Cinco intenciones, independientes del resultado y rol

| Campo existente | Pregunta que responde | Cómo utilizarlo |
|---|---|---|
| explore · Exploración | ¿Qué ocurre si pruebo una condición o estrategia nueva? | Registrar límite trabajado y logro puntual; no excluir errores del histórico ni elevar automáticamente condición estable. |
| learn · Aprendizaje | ¿Puedo adquirir la coordinación que busco? | Observar intentos, solución y criterio; adquisición inmediata no equivale a retención. |
| correct · Corrección | ¿Se resuelve una dificultad identificada? | Vincular dificultad, estrategia, antes/después si existen observaciones comparables; no asumir causa. |
| consolidate · Consolidación | ¿Mantengo la solución en condiciones conocidas? | Evidencia comparable, recuento conocido o informe cualitativo; una intención de consolidar no prueba consolidación lograda. |
| check · Comprobación | ¿Se conserva o transfiere lo aprendido? | Vincular la pregunta a condición previa y criterio; inmediato/retorno en otra ocasión/transferencia separados. Sin vínculo o criterio no cerrar automáticamente. |
| Sin etiqueta | No se registró intención | Conservar hecho e indicador legado; no inventar intención. Puede ser evidencia descriptiva/contextual, no atribuirle fase no registrada. |

La intención suele pertenecer a la serie, no a todo ejercicio ni a la sesión. Si cambia, se usa serie separada cuando el usuario decide registrarlo; no obligar a rellenar cada pasada. El vocabulario actual es suficiente como punto de partida. En registro rápido, una anotación optativa de objetivo/resultado puede ser útil aunque no haya recuento de intentos; detalle avanzado solo cuando importe. Una preferencia de explorar se acepta como tal, sin penalizar el motivo.

### 5.2 Cinco facetas de registro, no una escalera

| Campo | Qué significa de modo operativo (HP) | Qué no implica |
|---|---|---|
| regReached | Nota/rango puntual alcanzado bajo la condición anotada. | Control, continuidad entre notas o reutilización. |
| regControlled | Respuesta y sonido que el usuario declara/evalúa estables bajo una condición concreta, con evidencia de repetición si consta. | Que se controle en toda dinámica o cualquier día. |
| regArticulated | Se ataca de la manera requerida en la condición observada. | Control de todas las articulaciones, ni equivalencia ligado/picado. |
| regDynamic | Se ejecuta el objetivo/patrón dinámico de la condición observada. | Dominio de cualquier matiz o regulador; un matiz fijo no prueba cambio dinámico. |
| regFunctional | Se usa el registro en un fragmento o ejercicio técnico con finalidad y contexto declarados. | Dominar repertorio; no exige obra ni se deduce de nota aislada. |

No hacer obligatorias las cinco facetas ni ordenar una por encima de otra. El código guarda una nota por campo y algunas vistas muestran máximos/últimos; eso no certifica el resto de rango ni intervalos intermedios. Priorizar descripción de contexto (articulación, dinámica, recorrido, modalidad, nota escrita/real y criterio) antes de usarlo como evidencia. La ausencia de una faceta es desconocida, no fracaso. No concluir que un máximo menor posteriormente supone regresión si exploró otra condición o no intentó la anterior.

### 5.3 Condición, comparabilidad y evidencia

Proyección funcional del criterio de comparación: (identidad estable + variante/localizador + alcance real + modalidad + parámetros relevantes y unidad + criterio de logro + contexto requerido). `engine.key` ya considera muchos parámetros; conservarlo y verificar dimensiones reales, incluso unidad de pulso, subdivisión, recorrido, articulación/dinámica realizada, versión, nota escrita/real. No necesitar todas las variables si no son relevantes (ejercicio sin tempo no necesita BPM). Una dimensión relevante ausente reduce comparabilidad; «desconocido = desconocido» no garantiza igualdad de condición.

Clasificación de relación entre dos observaciones:
- **Comparables para esa pregunta**: misma condición pertinente, criterio y modalidad; permite comparar dato pertinente si está presente. Si fatiga u otras circunstancias cambiaron, informar contraste y limitación; no atribuir causa.
- **Relacionadas pero variadas**: difiere una dimensión expresa, por ejemplo ligado a picado, otro ejercicio o registro. Útil para explorar o comprobar transferencia con criterio, no pérdida/retención de condición original.
- **Incompletas/ambiguas**: identidad, unidad, parámetros realizados o criterio faltan; no usar para comparación fuerte.
- **Incompatibles**: otra finalidad/modalidad sin relación suficiente; se muestran por separado.

Evaluar solo facetas medidas: éxito a 96 con calidad ausente no demuestra sonido óptimo; valoración alta sin recuento no equivale a todos los intentos limpios; si se declara 0 de 3 favorable hay evidencia de 0, si falta el denominador no. Un criterio de precisión no equivale a afinación fina. No inferir causalidad del conjunto de mediciones.

### 5.4 Tempo, fiabilidad y retención: significado separado

Cuatro vistas no aditivas, sin necesidad de cuatro nuevos campos:
1. Parámetro previsto (plan), parámetro trabajado real (incluida exploración) con unidad/subdivisión, y máximo observado si existe.
2. Resultado favorable puntual medido/declarado con criterio; la anotación explícita de satisfactory puede tener valor para este propósito pero no prueba retención.
3. Evidencia por **grupo comparable de condición y propósito**: recuento válido, cualitativo, calidad/criterio y fechas. Mostrar evidencia de consolidación y comprobación cuando realmente corresponde; no decretar fiabilidad suficiente con umbral universal.
4. Retorno/transferencia, con vínculo y resultado ulterior. En misma sesión, «respuesta inmediata»; nueva ocasión comparable, «retorno observado»; otro contexto, «transferencia observada». No fijar plazo numérico de retención.

Mantener una vista descriptiva agregada histórica con rótulo de condiciones mezcladas cuando corresponda. Explorar no desaparece de histórico, exposición, dificultades ni éxitos puntuales; la propuesta es **no mezclarlo** al inferir estabilidad en condición distinta. Si exploración y consolidación tienen exactamente misma condición, etiquetar y mostrar ambas contribuciones; criterio de inclusión para indicador de consolidación sigue pendiente (#21). No excluir fallos retrospectivamente porque hacen bajar la fiabilidad.

Ejemplo ficticio de #70 (reexpresado bajo propuesta):
- E1, ligado, fragmento A, 96 BPM, mismo pulso, consolidación: 3/3 limpios.
- E2, misma variante, 112 BPM, exploración: 1/2.
- Total general 4/5 (80 %) mezclado, si todos son intentos válidos; lectura actual good=112 con source steps. Nueva vista propuesta: 96 3/3 consolidación, 112 1/2 exploración con logro puntual; no declarar consolidación 112 ni concluir superioridad de 96 por muestras pequeñas.
- E3, posterior, 116 en exploración, 0/2. Ahora total mixto 4/7 (57,1 %); no significa caída de fiabilidad a 96. La condición a 96 no fue comprobada en E3.
- E4, posterior, 96 y condición equivalente, comprobación: 2/3 limpios. Se observan 5/6 al agregar E1+E4 dentro de condición 96 (83,3 %, propósitos distinguidos), nuevo retorno 2/3 separado de 3/3 inicial. Puede describirse resultado menos favorable de 3 a 2 limpios en esa prueba, no inferir deterioro duradero ni prescribir cambio de tempo.
- E5, a 96 ahora articulado, 2/2. Resultado distinto según articulación; transferencia posible solo si objetivo/vínculo lo justifican. No sumarlo a fiabilidad del ligado. 

Para recuentos se usa suma de limpios/suma de válidos **en el grupo**; no media de porcentajes. Ejemplo: 1/2 + 9/10 =10/12=83,3 %, no (50+90)/2=70 %. El agregado del ejercicio puede ser el derivado de sus series o el valor explícito, no ambas fuentes sumadas. Si agregado y series divergen, mostrar conflicto y pedir corrección solo si necesario. Si una serie sin recuento tiene outcome=yes, mostrar resultado cualitativo junto a cobertura; no inferir 1/1 ni sustituir faltante. Un descartado por no ejecución se distingue de intento fallido; conservar marca/motivo, no excluir fallo por preferencia a posteriori.

**Retorno:** si pregunta de recheck se refiere a 96, un nuevo 116 fallido no la resuelve ni produce lost. Si 96 se probó tras descanso y se declara «sigue costando» con vínculo explícito, se informa dificultad actual en esa condición; el dato contextual manda en su ámbito, no todos los objetivos. Si no se conoce qué se comprobó, queda abierta/ambigua. La fecha futura puede sugerirse solo como opción razonada, nunca caducar como fallo ni forzar una repetición. Conservar respuesta expresa returned del usuario cuando corresponde a la pregunta, y evitar que cierre otra condición automáticamente. Si no hay prueba posterior, estado no reevaluado.

### 5.5 Cierre operativo vs alcance y datos

La auditoría #70 añade la necesidad de distinguir tres hechos:
- Ejercicio/sesión terminados o pausados por el usuario (estado de flujo).
- Alcance realmente realizado: completo según declaración/medición, parcial declarado/observado, omitido, desconocido o sin medición. La ejecución puede haberse hecho sin reloj. No inferir «completo» solo por done=true; tampoco reetiquetar automáticamente como parcial por reloj incompleto.
- Resultado de habilidad: evidencia de lo que se observó, que puede ser parcial pero válida para esa pregunta si condición y criterio son conocidos.

Ejemplo de 3 notas previstas, 2 s registrados de una sola nota y botón finalizar. El cierre es real; para las otras no consta ejecución medida. Mostrar «Ejercicio cerrado; alcance no acreditado por el reloj» con opción de declarar alcance, no 1/1 realizado en sentido técnico. Si Juan declara que tocó todo fuera de temporizador, respetar su declaración, conservando tiempo instrumental desconocido de lo no medido. No dificultar cierre rápido ni editar datos antiguos para ajustar nuevos indicadores. Este criterio extiende 20 §4.1: el contador legado de completas conserva semántica de cierre hasta aprobación, y el contador de alcance es distinto.

### 5.6 Reglas de legado (#21): no reescribir en esta investigación

`strongTake`, `reliable`, `tempoAdvice`, `technicalReview`, `recommendLoad`, `fatigueWindow`, `exerciseAdvice` tienen criterios preexistentes. El inventario #64 los localiza; evitar reproducirlos como nuevas reglas. Particularmente +4/−4 BPM y +1 s/+2 s descanso/±1 repetición no tienen una dosis universal demostrada, y un tempo reducido puede alargar tarea. Los valores ausentes que la regla anterior admite no significan calidad medida. La ventana de fatiga de esta semana/anterior y el límite configurable son mecanismos legados, no prueba de recuperación o predictor fisiológico.

Propuesta de evolución: (i) registrar versión/origen de regla y aclarar significado de indicadores; (ii) si Juan decide, migrar a fichas con **paridad exacta** antes de modificar resultados; (iii) comparar fixtures sintéticos, listas de reglas habilitadas y comportamiento previo; (iv) revisión separada para deshabilitar/sustituir cada criterio por propuesta descriptiva o parametrización elegida, sin incrementos universales; (v) si se aprueban reglas nuevas, versión, fuente, parámetros, alcance, evidencia y pruebas. No dar por aceptadas cifras o estados de #21. El entrenador externo no debe tomar una recomendación antigua como evidencia independiente de que el cambio funciona; sus hechos son los registros que la motivan.

## 6. Detección de dificultades y oportunidades: interpretación verificable

Dificultad = resultado o descripción observada respecto a objetivo, no diagnóstico. El entrenador no conoce musculatura, presión real, lengua, afinación o flujo de aire por el nombre del método o la nota fallida. Antes de recomendar, distinguir pregunta, señal, hipótesis alternativa y dato faltante. Una observación aislada permite sugerir ajuste exploratorio o preguntar; consolidar un patrón requiere varios hechos pertinentes; no imponer un número fijo. Señales concurrentes se conservan, no se votan en una puntuación.

| Hallazgo candidato | Evidencia a buscar | Respuesta propuesta y límite |
|---|---|---|
| Sonido/emisión irregular | Descripción de ataque/centro/sostén, nota/rango, dinámica y tiempo, resultado comparable | Acotar recorrido, comparar inicio y estabilidad en condición conocida; usar objetivo audible, no prescribir causa de embocadura/respiración. |
| Flexibilidad | Transición concreta, dirección, posiciones/fragmentos si catalogados, ligado o no, patrón, tempo, resultado por transición | Elegir fragmento manejable y retorno a unión, variante compatible de Colin/Molina/Bai Lin/Ost disponible. No declarar que cambiar método soluciona automáticamente. |
| Registro | Faceta y nota practicada, dinámica/articulación, rango conocido, esfuerzo, condición | Priorizar control/ataque/respuesta según objetivo en registro manejable, no pedir máximos ni deducir rango continuo. |
| Articulación | Tipo y unidad/subdivisión, coordinación de lengua/digitación observable, patrón de errores, calidad de sonido | Dividir componente coordinativo, ensayar otro ritmo o fragmento y volver al criterio; diferenciar precisión de velocidad máxima; no imponer posición corporal. |
| Digitación/escalas/arpegios/intervalos | Patrón, dirección, tonalidad/fragmento, modalidad, transición concreta | Repetir fragmento acotado y variar contexto si conviene, no combinar BPM entre subdivisiones ni inferir dominio de familia. |
| Resistencia funcional/eficiencia | Evolución de calidad/error en tramos comparables, tiempos clasificados, esfuerzo, fatiga pre/post declarada, descansos | Distinguir mayor demanda y respuesta; proponer pausa, menos alcance, mantener/revisar en otra ocasión. No calcular reserva de embocadura ni clasificación clínica. |
| Estancamiento | Objetivo, dirección de cambio, ventanas con evidencia comparable, número de oportunidades, cambios de criterio/modalidad y preferencias | Puede ser falta de medida, mantenimiento deseado, reto no resuelto o falta de transferencia; explorar estrategia alternativa sin aumentar volumen por defecto. |
| Baja transferencia | Referencia estable y contexto nuevo realmente probado, vínculo y resultado | Tratar como objetivo propio, retornar a transición conocida y orientar variación; no declarar pérdida de lo aprendido. |
| Más/menos disponibilidad | Agenda y plan versionado, objetivos, pausas, ocurrencias pendientes | Adaptar según 20; no inferir deterioro ni convertir en deuda. |
| Interrupción o hueco | Estado/alcance de sesión, registro disponible, reprogramación, cambios declarados | Aclarar si retomar y con qué condición; no suponer desentrenamiento. |
| Esfuerzo/fatiga anómalos o molestias declaradas | Datos voluntarios, contexto y respuesta; distinguir esfuerzo de tarea/fatiga de sesión | Considerar pausa, ajuste/cierre, no incremento ni prueba máxima. Ante dolor, no recomendar seguir tarea que provoca dolor. No diagnóstico. |
| Discrepancia con profesor | Declaración explícita, fecha y alcance | Preservar decisión actual que prevalezca, marcar desacuerdo de criterio si relevante, no reinterpretar pasado ni confrontar profesor. |

### 6.1 Diferenciar observaciones de hipótesis de causa

Ejemplo: «ataques menos limpios en tres registros articulados a condición X» es un posible hallazgo. «La lengua causa el problema» no se deriva de esa evidencia. Son alternativas a examinar: coordinación, cambio de subdivisión, dificultad de transición, criterio más exigente, interrupción, esfuerzo declarado, variación individual. No es necesario preguntar todas. Si Juan ya indicó su dificultad concreta, priorizar esa. El entrenador puede proponer una modificación pequeña que permita discriminar opciones de forma practicable: mantener rango, ritmo y fragmento, comparar una estrategia centrada en claridad del ataque, volver después a condición anterior. No concluye etiología a partir de respuesta ni usa datos biológicos inventados.

La detección se expresa por alcance cualitativo: dato suficiente para **describir** hechos; evidencia comparable para **comparar** una faceta; indicio o hipótesis contextual; datos insuficientes/conflicto; criterio de usuario explícito. No porcentajes de confianza fabricados. Una recomendación de agenda sólida puede no tener evidencia científica sobre trompeta; una hipótesis pedagógica con publicación científica puede no ser personalizada por falta de datos. No mezclar esas dos clases de certeza.

## 7. Qué tipo de recomendación puede generar y cuándo

Cada recomendación tiene una finalidad y una unidad de aplicación (una ocurrencia, sesión futura, alcance de ciclo, revisión; no todo el diario). De más conservadora a más invasiva:

| Tipo | Ejemplo | Fuente mínima legítima |
|---|---|---|
| Mantener | repetir condición útil o dejar día sin cambio | objetivo/plan, observaciones si se afirma rendimiento |
| Observación opcional | al volver, anotar si la transición fue limpia; recuperar criterio | objetivo y un dato faltante que cambiaría decisión; no pregunta redundante |
| Corregir/fragmentar | trabajar tramo relevante con indicador claro y regresar al conjunto | problema descrito/observado y material verificado |
| Cambiar estrategia | focalizar sonido resultante, trabajo mental/rítmico, dividir tarea | propósito, evidencia RP/IM/ED apropiada y relación; declarar incertidumbre |
| Progresar/consolidar | explorar otro tempo manteniendo resto, o volver a conocido | condición comparable y finalidad explícita; no escalado por récord |
| Variar material o transferir | nueva variante de familia compatible, referencia original respetada | relación funcional comprobada y diferencias; 22 |
| Reducir/reorganizar | acortar fragmentos, opcional fuera, modificar pausa/alcance, mover oportunidad | restricciones y/o señales; simular impacto y proteger otras prioridades |
| Detener/posponer | no insistir ante molestias, terminar parcial, posponer comprobación | declaración de usuario/contexto o tiempo; no diagnóstico |

No recomendar «entrena más» sin un problema/finalidad y margen comprobable, ni crear un plan semanal completo ante cada duda local. El entrenador puede ofrecer una alternativa de mantenimiento o no cambio. Si no hay datos para escoger una variante exacta, ofrecer criterio de selección o solicitar original concreto, no inventar referencia. No se necesita un método nuevo para ejecutar este bloque. Nathan Ost III sigue no disponible; si 22 exige localizar material de ese volumen, preguntar entonces.

### 7.1 Política de decisión propuesta (no algoritmo activo)

1. Delimitar objetivo y restricciones, consultar hechos con cobertura. Si usuario pide solo agenda, no analizar historial innecesario.
2. Separar hechos y señales. Si hay peligro, molestias o restricción explícita, no formular reto que los ignore. No usar umbrales de fatiga no aprobados; respetar límites configurados como avisos, no diagnóstico.
3. Si criterio no está claro, recomendar observación focalizada o mantener. Si problema es de datos, no generar corrección pedagógica para rellenarlos.
4. Clasificar hallazgo según §6 y opciones compatibles. Resolver conflictos entre varias propuestas: prioridad y disponibilidad elegidas, preservar pausas y contexto, no multiplicar minutos/objetivos. No sumar todas las sugerencias de forma independiente.
5. Previsualizar con plan 20, cuantificar cambio de tiempo/condición y qué no cambia. Si es imposible mantener otras prioridades, explicar tradeoff y dejar alternativa.
6. Elegir una recomendación principal de baja fricción, y mostrar alternativa contextual. Si hay varias, ordenar por relevancia explícita al objetivo, no por una puntuación global o preferencia comercial. Evitar pedir confirmación redundante de propuestas rechazadas sin nueva evidencia o solicitud.
7. Justificar a partir de registros y tipo de evidencia. No presentar recomendación como decisión aprobada ni ejecutar automáticamente.
8. Registrar ciclo de propuesta/decisión/ejecución/retorno según permiso. Nunca preguntar por datos sensibles innecesarios. 

Si hay dos dificultades (por ejemplo flexibilidad y articulación), y una sola tarea tiene evidencia suficiente, se puede mantener base de la otra y proponer un foco; el usuario puede priorizar al revés. Si una regla histórica propone +4 BPM pero la condición exploratoria y fatiga reciente no permiten comparación fiable, el entrenador puede explicar por qué prefiere abstenerse **sin desactivar la regla visible**. El cambio de salida de la regla es una decisión #21 aparte.

## 8. Propuesta, aprobación, ejecución y evaluación: ciclo de vida

### 8.1 Contrato de recomendación (semántico, no formato API nuevo)

La ficha interna se adapta a la arquitectura del entrenador, propuesta de #64; la explicación humana no necesita mostrar todos los campos. Separar (a) hechos, (b) inferencia, (c) cambio sugerido y (d) prueba de seguimiento que se propone, no se presume realizada.

| Parte | Información |
|---|---|
| Identidad y origen | ID único, fecha/contexto, autor/origen externo, versión de la regla si existe; fuente pedagógica y su grado (ED/IM/RP/HP/DU), revisión si procede |
| Pregunta | objetivo, condición y finalidad; rol/tarea/ciclo y ventana consultada |
| Hechos | registros trazables, plan/disponibilidad si son motivo, valores y unidades, recuento/desglose, cobertura y comparabilidad |
| Interpretación | descripción, alternativas plausibles, incertidumbre, qué no permite concluir |
| Propuesta | cambio específico antes → después, parámetros afectados, material y relación, modalidad, tiempo y pausas, alcance; cuando solo es consejo, no estructurar como cambio ejecutable |
| Alternativas | mantener, observar, ajuste diferente, postergar, etc.; qué se conserva o qué se sacrifica |
| Previsualización | plan original/vigente y efecto simulado en agenda/cobertura; posible conflicto, no promesa de resultado o recuperación |
| Validez | revisión/generación/condición de plan y hechos que motivan propuesta, qué cambios exigen reevaluar |
| Seguimiento | criterio de resultado y vínculo con retorno, opcional y sin fecha obligatoria; evidencia suficiente al volver |
| Decisión | usuario revisa, selecciona/edita, acepta o rechaza; motivo opcional, conservar propuesta original, decisión real y recibo si se aplica |
| Evaluación ulterior | relación con ejecución, condición realmente practicada, observación y limitación; sin datos = no evaluada |

No es necesario cambiar almacenamiento/API para entregar estos significados en texto. Reutilizar `evaluateRules` para reglas formales de resultado (actualmente lista vacía); exige referencias de sesión/index conocidas. Una recomendación de agenda basada en una restricción declarada no necesita historial de resultado, pero tampoco debe eludir validador para una regla basada en ejecución. Propuesta de tipos de evidencia con referencia del hecho de agenda/plan en futuro y pruebas específicas; hoy, si no cabe en contrato, dejar recomendación de texto revisable. No rellenar sesiones falsas para validar ni activar reglas por escribir una ficha.

### 8.2 Compatibilidad estricta con el canal existente

No construir otra API. `proponer_estudio` v1 guarda texto (sustituye nota anterior), v2 crea texto en bandeja. La recomendación textual debe caber en 3.000 caracteres y explicar finalidad, hechos, opción preferida y alternativa. No asumir trazabilidad de decisiones legadas ni enviar varias notas que se sobrescriban sin necesidad. Guardar propuesta en Aire exige autorización/encargo explícito de Juan para ese uso; escribir el análisis en chat no modifica Aire. Durante este bloque no se envió ninguna propuesta a Aire.

`proponer_cambios` v2 actualmente acepta **1–12 cambios** solo a planes sin ejecución: parámetro `min` entero 1–120, `bpm` entero 20–300 si ejercicio tiene métrica, o reprogramar una ocurrencia pendiente con fecha/hora válida. Son límites de validación técnica, no umbrales de entrenamiento. Usa id_propuesta, revisión/generación e identificadores reales. `inspectChanges` rechaza duplicados, inexistentes, sin cambio (con excepción explícita de autoMin) o estado incompatible; la revisión presenta antes/después. No soporta reescribir resultados, modificar notas por nota, pausas, modalidad/variante, registro/agudo, metas generales ni aplicar a sesión iniciada por esa API. Esos cambios se proponen en texto con instrucciones para revisión manual, sin fingir capacidad de parche ni enviar un campo no admitido. El ajuste puntual durante Estudio sigue en la propia app, decisión del usuario.

Aprobación: existe `ProposalInbox.tsx` y ruta de revisión de Aire; se seleccionan cambios, incluso editan valores antes de confirmar. `decideProposal` exige confirmación, digest y selección, verifica estado vigente e inspecciona de nuevo el cambio; el registro de decisión y recibo impiden duplicación. ChatGPT no llama la ruta de decisión ni equipara «sí» en conversación con aplicación. Una modificación sustancial de los valores propuestos exige reconsiderar si la justificación y presupuesto aún son aplicables. La selección parcial debe previsualizarse de nuevo para las dependencias entre cambios (p. ej., quitar opcional y reprogramar otro objetivo no son automáticamente independientes). Esto es requisito pedagógico propuesto, no afirmación de que API actual simule presupuesto para cualquier selección. Reutilizar seguridad real y no relajar revisión/generación por caducidad; si cambió el diario, reconsultar y emitir nueva propuesta. No asumir aplicación hasta recibo/estado comprobado; si hay error de red, revisar estado antes de reintentar, no duplicar.

### 8.3 Estados: no confundir «visto» con «funcionó»

Estados actuales de bandeja: pending, stale, applied, rejected, reviewed. Los literales son técnicos; mantener compatibilidad. Conceptualmente se separan:
- Propuesta preparada (informativa en conversación, aún no enviada).
- Enviada/pendiente; desactualizada si cambia base.
- Revisada sin cambio; rechazada; aceptada con cambios seleccionados; aplicada con recibo verificado. La decisión de aceptar y el hecho de aplicar son dos significados, aunque el sistema actual registra applied al confirmar aplicación transaccional. No crear falso estado de aplicada con aceptación sin recibo.
- Ejecutada según plan, ejecutada con cambios, parcial, no ejecutada, desconocido. La aplicación a plan no acredita práctica.
- Evaluada con observación pertinente, pendiente de retorno, no comparable, resultado favorable/no favorable/mixto/desconocido. No derivarlo de estado de bandeja.

Estos últimos estados son propuestas de relación y seguimiento, no nuevas tablas autorizadas. Persistir respuesta personal/resultado requiere decisión de Juan (#64). Si no se aprueba, puede funcionar con revisión contextual y extracción de datos autorizados sin historial adicional de propuestas. No guardar datos en GitHub ni en memorias externas como sustituto. La eliminación o rectificación de datos personales sigue procesos autorizados existentes.

## 9. Cómo aprender de Juan sin confundir correlación y eficacia

El objetivo es una adaptación individual auditada y comprensible. No se propone entrenar otro modelo, subir información privada, inferir preferencias ocultas, estimar una curva fisiológica, ni optimizar una puntuación. Un entrenador externo puede recuperar preferencias declaradas y decisiones previas si se autoriza; las reglas continúan controladas por humano.

### 9.1 Tres memorias conceptuales que reutilizan hechos existentes

| Memoria | Ejemplos | Actualización |
|---|---|---|
| Preferencia e intención explícita | métodos favoritos, formato de estudio, disponibilidad, prioridad/profesor, criterio que quiere revisar | nuevos datos confirmados por Juan sustituyen decisiones antiguas solo en el alcance pertinente; no reescribir historia |
| Ejecución y evidencia | condición, intento, tiempo, dificultad, estrategia, comparación/retorno | procede de hechos registrados, no de resumen antiguo o aceptación |
| Experiencia con propuestas (opcional, aprobación pendiente) | recomendación ID, decisión/edición, si se ejecutó, resultado comparable posterior, motivo si lo aporta | vincular al hecho; conservar contexto negativo/ambiguo; no entrenar automáticamente reglas ni almacenar más de lo necesario |

Una estrategia marcada favorita indica preferencia, no eficacia. Si la rechaza porque no cabe hoy no equivale a rechazo permanente. Si la cambia por docente, ese contexto manda en plan futuro, no invalida todos los hechos antiguos. Si la propuesta fue buena pero no se practicó, no hay resultado. Si se practicó con cambios, observar lo que se hizo y no atribuirlo a la sugerencia original. Si resultado mejora tras varios cambios simultáneos, no adjudicar efecto a uno de ellos.

### 9.2 Evaluación individual de una estrategia, hipótesis y comparación

Cuando una dificultad es importante, usar un pequeño ciclo de observación elegido por Juan: referencia inicial con criterio, estrategia A (descripción, condición y alcance), resultado inmediato, retorno si procede, contexto y alternativa. Se puede explorar una sola variable principal cuando posible, sin obligar a un protocolo experimental ni provocar errores/agotamiento. Una observación antes/después no controla orden, práctica acumulada, variación natural, descansos, cambio de instrumento, modo de medir u otras estrategias. No es un ensayo causal. Si se repite en contextos comparables, puede aumentar pertinencia práctica individual, pero conservar denominadores y contraejemplos. No fijar número de pruebas ni periodo universal.

Ejemplo ficticio de articulación en fragmento X, mismo criterio y unidad:
- R1 80 BPM 4/6 limpios, dificultad descrita «inicio impreciso después del silencio». Propuesta A: aislar transición y centrar atención en resultado audible; alternativa mantener y observar en próxima ocasión.
- Juan selecciona A, conserva BPM y declara que lo hizo. R2 en el mismo día: 5/6. Evidencia inmediata favorable respecto a recuento concreto, no aprendizaje confirmado.
- R3 en otra ocasión comparable: 5/6, con esfuerzo declarado distinto de R1. Se informa retorno favorable y contexto, sin concluir que A causó mejora. Si después R4 =3/6 con fatiga/contexto cambiado, conservar la nueva evidencia, ofrecer revisar; no eliminarla por ser incoherente.
- La preferencia puede ser repetir A cuando el mismo problema reaparece, dejando alternativas y evidencias en detalle. No recomendar A a todo ejercicio de articulación por este resultado.

Caso de recomendación aceptada pero ejecutada en otra condición: plan a 84, usuario lo hace a 74, registra 4/5. El plan cambió de forma revisable; el resultado es a 74, no éxito/fracaso del reto 84. Propuesta a 84 no evaluada. Si la alternativa 74 fue decisión suya, puede registrarse como preferencia contextual y evaluar esa condición. Nunca «aprende» que 84 funciona porque fue aceptada.

### 9.3 Evitar bucles de confirmación y saturación

No recomendar continuamente subir por haber subido antes; no promover estrategia por aceptación, familiaridad o número de usos. Incluir resultados no favorables y contexto incompleto. Mantener el contraste con referencia antigua relevante sin seleccionar solo la mejor marca. No usar promedios de escalas subjetivas de contextos distintos como prueba de causalidad.

Si una propuesta se rechaza, no insistir con sinónimos en el mismo contexto, salvo solicitud/nueva evidencia pertinente; si se pospone, ofrecerla cuando proceda y sin deuda. Si no se evalúa, no generar alertas diarias. El usuario puede pausar seguimiento, cambiar objetivo o usar Aire solo como diario. Un entrenador que requiere demasiados datos o muchas confirmaciones puede reducir calidad de estudio: criterio de producto es minimizar interacción sin perder información indispensable.

### 9.4 Criterios de utilidad del entrenador (para validación, no puntuación del músico)

En pruebas sintéticas y uso personal autorizado posterior, evaluar separadamente: exactitud de hechos y unidades, porcentaje de propuestas con motivo trazable, conflictos detectados, falsas afirmaciones de pérdida o dominio, número de decisiones por sesión, capacidad de mantener alternativas, reversibilidad y factibilidad de plan. La cantidad de recomendaciones aceptadas no mide aprendizaje; distinguir aceptadas/aplicadas/evaluadas y sus denominadores, con datos confirmados. No imponer métricas comerciales, gamificación ni ranking personal. Para validar eficacia musical, requiere observaciones comparables de capacidades y valoración de Juan/profesor, no solo automatización correcta.

## 10. Cómo se vería en la aplicación y en conversación

Mantener cinco secciones y estética eucalipto, iPhone/iPad prioritarios, sin introducir una sexta pantalla o chat interno. La IA sigue externa. Lo esencial accesible sin investigar, detalle opcional. En móvil no ocultar el temporizador ni ejercicio siguiente para mostrar explicación del entrenador. Reutilizar la bandeja existente en Plan cuando corresponda.

| Contexto | Qué mostrar de forma habitual | Detalle opcional |
|---|---|---|
| Inicio | Próximo objetivo del plan y comenzar. Solo si hay propuesta pertinente y pendiente, acceso discreto. | Qué cambió, qué preparar, sin bloquear inicio |
| Plan | Énfasis, disponibilidad, cambios sugeridos antes/después, duración y pausas, aceptar/editar/rechazar | Motivos, registros, alternativas, alcance, plan original |
| Estudio | Tarea, método/localizador, parámetros, temporizador, siguiente y registro rápido. Un objetivo práctico claro. | Dificultad/estrategia/propósito/resultado, retorno opcional; detalle según 20 |
| Evolución | Resumen por condiciones, observación, avances y no comprobados; diferenciación de máximo, consolidación y cobertura | Comparaciones, recuentos, contexto, retornos, evidencias originales y decisiones |
| Biblioteca | Identidad, finalidad, variantes y relación verificable | Origen de recomendación, alternativas y diferencias funcionales (22) |
| Revisión personal/chat externo | «Esto observé», «esto propondría», «por qué», «qué falta». Una recomendación principal y alternativa. | Explicación científica o de método si se solicita; no narrar toda bibliografía en cada uso |

Ejemplo de recomendación textual breve (datos ficticios, no envío):
> **Flexibilidad · consolidar el enlace A.** A 96 BPM anotaste 3/3 limpios en ligado. A 112 conseguiste 1/2 en exploración; no confirma estabilidad. Después probaste 116 sin conseguirlo, sin volver a 96. 
>
> **Propuesta:** conserva el fragmento a 96 como referencia y comprueba la misma transición si hoy te interesa. Si sale estable, puedes explorar otra condición sin cambiar el criterio de consolidación; si no, acota el enlace o conserva base. Sin subir tempo automáticamente.
>
> **Por qué:** tenemos resultado puntual en 112 y no hay nueva medición a 96. No hay evidencia de pérdida. La práctica y el retorno responden a preguntas distintas. No puedo estimar tu recuperación a partir de estos registros. 
>
> **Alcance:** solo próxima sesión, sin añadir minutos ni tocar pausas o histórico. Alternativa: mantener plan actual y no comprobar hoy. Tú decides.

Si propone cambio de agenda: «Tienes 40 de los 60 min previstos. Conservar énfasis y retorno, quitar opcional y acortar fragmentos; se mantienen pausas de bloque. No genera deuda. ¿Quieres revisar solo esta sesión o mantener el plan?» El texto debe corresponder a una simulación real y versión de partida si se aplica. No afirmar que 40 min son mejores pedagógicamente, ni modificar automáticamente.

En Evolución, una condición puede mostrar «96 BPM: 3/3 en consolidación; retorno 2/3», «112 BPM: explorado, 1/2», «116 BPM: explorado, 0/2». Si falta denominador, «resultado favorable declarado; recuento no medido». No obligar a comparar todos los tempos. Mostrar registro funcional con su contexto y faceta, no un número de nivel. No convertir mensajes de revisión en notificaciones insistentes.

## 11. Requisitos funcionales trazables (propuestos)

Hereda R01–R12 de 19, P20-01–15 de 20. Se conserva la conducta activa hasta autorización. No significa que los nuevos requisitos estén implementados. Los ID F21 y B21 coordinan revisión y pruebas.

| ID | Requisito | Reutilización/dependencia |
|---|---|---|
| F21-01 | Entrenador externo, solo petición/alcance autorizado; sin IA autónoma, acceso al diario real durante desarrollo ni escritura implícita. | AGENTS, CRITERIOS, MCP y bandeja |
| F21-02 | Consultar hechos mínimos pertinentes por pregunta, conservar filtros, cobertura, fuente, revisión/generación; manejo de paginación, límites y cambios. | mcp-read, route, R11, #62/#69 |
| F21-03 | Proyectar identidad, condición y modalidad real; diferenciar propósito/rol, estado de dato y criterio/fecha, plan vs hecho; referencias verificables. | exerciseFacts, identity, engine.key, R01/P20-03 |
| F21-04 | Distinguir cierre operativo y alcance declarado/medido/desconocido de resultado técnico; permitir registro rápido y manual. | #70, engine, clock, P20-02 |
| F21-05 | Separar cinco intenciones, cinco facetas de registro, tempo trabajado/resultado puntual/consolidación y retorno; no llenar ausencias. | learning, #21, R02–R04 |
| F21-06 | Comparar condiciones pertinentes y tipo de retorno; sin inferencia de pérdida por reto diferente. Conservar vínculos y criterios. | compareLater, followUps, R04 |
| F21-07 | Calcular recuentos por grupo, validación de denominadores, no duplicar agregado/series ni sumar condiciones incompatibles; distinguir cualitativo. | measurements, reliability, qualityGroups |
| F21-08 | Identificar dificultad observable, alternativas e incertidumbre; no diagnóstico ni causalidad; respetar límites voluntarios/contexto, no umbrales nuevos. | fatigue, goals, 13–16, R05 |
| F21-09 | Generar mantener, observar, corrección, alternativa, progreso, adaptación/pausa, con finalidad y evidencia; abstenerse si no hay base. | trainer, review, R08/R09 |
| F21-10 | Propuesta de agenda usa datos de agenda; propuesta de rendimiento cita observaciones comparables pertinentes. No fingir evidencia ni confundir fuentes. | evaluateRules, #64, P20-13 |
| F21-11 | Simular impacto en minutos/unidad, pausas, plan y otras prioridades utilizando 20; no deuda automática ni doble contabilización. | personalReview, week-adapt, P20-05/06/07 |
| F21-12 | Recomendar material solo según origen/relación/condición conocidos; alternativas/transferencias no equivalentes por defecto. | 17, 22, catalogue, #29 |
| F21-13 | Justificación breve y detalle; versión, datos, motivo, alternativa, alcance y criterio de evaluación; etiqueta de evidencia y límites. | trainer, propuestas, R09 |
| F21-14 | Ajustarse a capacidades de canal legado/v2; fuera de contrato, texto/manual. Nunca llamar endpoint de aprobación desde ChatGPT. | mcp/route, proposals, #62 |
| F21-15 | Revisar, editar/seleccionar, aprobar/rechazar, comprobar vigencia y recibo; validar efecto real de cambios elegidos. | ProposalInbox, decideProposal, personalReview |
| F21-16 | Distinguir estado de propuesta/decisión/aplicación/ejecución/evaluación; datos de seguimiento solo con aprobación. | bandeja existente, #64/20 |
| F21-17 | Aprender de preferencias expresas, estrategias y resultados enlazados, contextualizando cambios; no autoajustar reglas, no inferir causalidad. | R09, #64, §9 |
| F21-18 | Conservar reglas activas y paridad de legado antes de cualquier cambio; versión, fuente, parámetros, revisión independiente y test. | #21, #64, ARQUITECTURA_ENTRENADOR |
| F21-19 | Mostrar información esencial en secciones existentes, detalle opcional, sin impedir estudio ni imponer registro excesivo. | CRITERIOS, Estudio, Plan, Evolución |
| F21-20 | No usar historial incompleto como ausencia de práctica/éxito; respetar privacidad, identidad, permisos y recuperación; no integrar antes de validación/aprobación. | #62/#69/#70, R11, fixtures ficticios |

## 12. Criterios de aceptación verificables y fixtures para 23

Los casos son especificaciones futuras: no se ejecutaron contra Aire en esta investigación. Se comprueban las operaciones aritméticas y coherencia de las expectativas, no la eficacia del entrenador. Para pruebas técnicas, datos sintéticos, fixtures pequeños, pruebas de regresión de reglas vigentes y revisión independiente. Para 23 encadenar estos casos durante semanas/meses sin duplicar la auditoría #70; evaluar consecuencias.

| ID | Dado / Cuando | Resultado esperado |
|---|---|---|
| B21-01 | Pide adaptar solo el plan de hoy por disponibilidad. | Consulta agenda/plan pertinentes sin descargar diario completo; no exige registro de resultado, no inventa fatiga; propuesta no aplicada. |
| B21-02 | V2 no activo, usuario consulta registros paginados. | Informar límite real del canal, usar lectura autorizada compatible si aporta; no migrar, no prometer acceso a histórico completo. |
| B21-03 | Consulta paginada, primera página de 25 y cursor siguiente, conclusión necesita periodo entero. | Continuar consulta acotada en misma revisión/generación; no declarar totalidad si incompleta. Si se detiene, declarar cobertura. |
| B21-04 | Entre páginas aparece 409 o revisión/generación cambia. | No combinar como snapshot; releer alcance necesario o abstenerse. Sin fallback a diario congelado. |
| B21-05 | Consulta devuelve 413 por amplitud. | Reducir rango/límite o aclarar alcance; no usar reintentos indiscriminados ni inferir cero registros. |
| B21-06 | Una sesión aparece vinculada a cita de otra fecha y al día real. | Se cuenta ejecución una vez, por fecha real; cita separada. No doble historial. |
| B21-07 | Se editó ficha, articulación real difiere de plan. | Conserva identidad/snapshot, atribuye resultado a condición real cuando conocida; no mezcla condiciones. |
| B21-08 | Plan: 3 notas. Se mide 2 s de la primera y se cierra manualmente. | Cierre operativo sí; alcance no acreditado por reloj, permite declaración de ejecución. No convertir 1/1 cerrado en recorrido completo medido. |
| B21-09 | Ejercicio parcial con una serie a condición conocida y criterio válido. | Puede describir evidencia de esa serie y su límite sin marcar completa la sesión. No convertir todos los parciales en fallos o éxitos. |
| B21-10 | R1: 96 3/3 consolidación; R2: 112 1/2 exploración. | 4/5 agregado mezclado si válido; 96 3/3, 112 1/2 con éxito puntual. No promover 112 como consolidado. Legado permanece hasta #21. |
| B21-11 | Posterior 116 exploratorio 0/2 sin volver a 96. | 4/7 agregado mezclado si válido; no pérdida a 96, retorno pendiente/no reevaluado. |
| B21-12 | Posterior 96 ligado 2/3 comparable y propósito de comprobación. | Nuevo retorno 2/3 separado de 3/3 inicial; 5/6 (83,3 %) en condición 96 si agrega propósitos rotulados. No conclusión de deterioro duradero. |
| B21-13 | Posterior 96 articulado 2/2; antes ligado. | Distinta condición; transferencia solo con vínculo/criterio; no sumar como 7/8 ligado ni cerrar comprobación del ligado. |
| B21-14 | Dos series comparables de 1/2 y 9/10. | 10/12 =83,3 %, no promedio 70 %. Indicar denominador y cobertura. |
| B21-15 | Agregado 10/12 equivale a series 1/2 y 9/10. | No 20/24; reconocer origen. Si agregado dice 8/12, mostrar conflicto y no corregir por suposición. |
| B21-16 | Resultado cualitativo yes sin recuento; otro 0/3 explícito. | Cualitativo favorable sin 1/1 inventado; recuento 0/3 válido, no confundir con ausente. |
| B21-17 | Campo de intención no rellenado en histórico. | No etiquetar consolidación; conservar observación/indicador legado. |
| B21-18 | Usuario declara una nota alcanzada, no otras facetas. | Máximo alcanzado contextual; control/articulación/dinámica/funcional desconocidos, no rango continuo. |
| B21-19 | Misma nota articulada pero cambia dinámica, objetivo era control dinámico. | No equiparar con misma condición; mostrar qué se evaluó y qué falta. |
| B21-20 | Recheck fecha pasada, sin observación; prueba inmediata el mismo día original. | Estado por comprobar; inmediato no equivale a retención; no marcar fallo por vencimiento. |
| B21-21 | Returned explícito «sigue costando» con vínculo y misma condición, o sin vínculo claro. | Con vínculo: dificultad actual declarada; sin vínculo/condición pertinente: no cerrar otra comprobación por inferencia. |
| B21-22 | Fatiga post alta declarada, sin esfuerzo registrado. | Respetar declaración, ofrecer ajuste/pausa/cierre según contexto; esfuerzo desconocido; no diagnóstico ni plazo de recuperación. |
| B21-23 | Tempo baja de 96 a 80 para 16 pulsos. | 10→12 s de tarea estimada; evaluar ejes y pausas, no declarar menor carga de forma automática. |
| B21-24 | Dos tareas con dificultad parecida pero distinto contexto/objetivo, una nota libre sugiere posición de lengua. | Mostrar señales y alternativas; no atribuir causa corporal ni tomar texto como regla/orden. |
| B21-25 | Ejercicio integrado 8 min con etiqueta secundaria, sin observación secundaria. | 8 min una vez; solo contribución potencial; nada para cumplimiento de meta secundaria sin decisión #29. |
| B21-26 | Se propone un cambio de 60 a 40 min con menos alcance. | Mostrar comparación, pausas, impacto en prioridades, alcance y plan original; sin deuda; simular mediante planificación. |
| B21-27 | Se quiere recomendar flexibilidad alternativa sin localizador/edición verificados. | Abstenerse de atribuir contenido/equivalencia o pedir original pertinente; ofrecer material verificado con diferencias. |
| B21-28 | Regla de rendimiento con evidencia inexistente, o agenda con restricción de tiempo declarada. | Rechazar evidencia fabricada; agenda justificable por plan/tiempo, texto si contrato formal no lo admite. |
| B21-29 | Proponer notaRoute o sustituir variante mediante cambio v2. | No enviar parche no admitido; explicar recomendación textual para revisión manual. |
| B21-30 | Cambio de minutos/BPM de plan ya iniciado o intento de modificar resultado desde MCP. | Bloqueo del canal estructurado; no alterar ejecución; ajuste manual legítimo solo según elección en Aire. |
| B21-31 | Propuesta emitida sobre revisión A; revisión B posterior. | Caducada, reevaluar y nueva propuesta tras consulta; no aplicar como si vigente. |
| B21-32 | Usuario edita selección (84→74 u omite uno de dos cambios dependientes). | Previsualizar impacto actualizado y justificación; decisión real y original distinguibles, aplicar solo tras aprobación. No asumir simulación ya integrada en bandeja. |
| B21-33 | Aprobación con error de red antes de comprobar recibo. | Consultar estado/recibo, no afirmar éxito ni duplicar al reintentar; invariantes históricos intactos. |
| B21-34 | Propuesta rechazada por falta de tiempo, luego cambia disponibilidad. | Rechazo contextual conservado si se autoriza; no inferir aversión permanente ni insistir igual sin cambio relevante. |
| B21-35 | Propuesta a 84 aplicada, ejercicio se hace a 74, 4/5. | Ejecución a 74, reto 84 no evaluado; no atribuir eficacia a aceptación/aplicación. |
| B21-36 | Estrategia A, R1 4/6, R2 inmediato 5/6, R3 posterior 5/6, R4 3/6 con contexto cambiado. | Conservar todos los resultados y circunstancias; posible preferencia contextual, no causalidad ni autoeditar regla. |
| B21-37 | No hay registros recuperados durante dos semanas, o existen tiempos sin desglose. | Ausencia de datos ≠ descanso/inactividad/pérdida; no inferir emisión, abstenerse de tendencia global. |
| B21-38 | Usuario no autoriza persistencia de decisión/seguimiento adicional. | Puede recibir recomendación contextual sin almacenar nuevos datos; no crear memoria externa ni bloquear estudio. |
| B21-39 | Usuario quiere registro rápido y omite dificultad/propósito/fatiga. | Sigue estudiando con requisitos vigentes; opcionales ausentes, no falsear campos; explicación y detalle accesibles. |
| B21-40 | Migración conceptual de fichas de reglas sin aprobar cambios de criterio. | Salidas vigentes idénticas en fixtures representativos o detener migración si no hay paridad; reglas nuevas desactivadas, no modificar datos ni producción. |

Además de estos casos, el revisor debe comprobar la autorización de las operaciones, el tratamiento de registros pertenecientes a otra cuenta con fixtures aislados, la atomicidad y la no exposición de tokens, los caminos de error y la compatibilidad con los formatos de almacenamiento. Reutilizar pruebas existentes de lector/bandeja y #69; no duplicar suite de migración. La prueba con conector y dispositivo real se hará solo en entorno privado de ensayo con datos ficticios y aprobación correspondiente.

## 13. Decisiones reservadas a Juan y coordinación

Las decisiones DU vigentes: entrenador externo, propósito técnico, no comercial, duración variable, intensidad/cargas/objetivos distintos y sin obligación de 90 min; usuario aprueba recomendaciones y cambios relevantes; datos reales y publicación protegidos. #29 aprobado en alcance de tres pantallas. Las hipótesis siguientes mantienen estado pendiente y no bloquean la continuación de documentación.

| ID | Decisión pendiente | Recomendación HP para revisión |
|---|---|---|
| D21-A (#21) | Definición operativa de intenciones/facetas. | Adoptar descripciones de §5.1–2, opcionales y contextuales. Registro funcional en tarea técnica, no obra. No añadir campos obligatorios. |
| D21-B (#21) | Qué incluye exploración en evaluación, cómo definir satisfactorio y fiabilidad. | Histórico completo y métricas descriptivas; evidencia agrupada por condición/propósito; logro puntual distinto del dominio. No número universal para consolidar. |
| D21-C (#21) | Qué significa «se mantiene» y cómo cerrar retornos. | Requiere condición y criterio comparables realmente probados o declaración vinculada. No reevaluado, inmediato y transferencia diferenciados. |
| D21-D (#21/#64) | Qué hacer con reglas antiguas de valores fijos. | No aprobar dosis. Proponer ficha versionada con paridad si se requiere, aprobación posterior por regla; cambios descriptivos/revisables o parámetros expresamente elegidos. |
| D21-E (#70/20) | Diferenciar cierre y alcance real. | Cierre rápido intacto; declarar/medir alcance de manera opcional; mostrar desconocido, no modificar histórico ni invalidar práctica sin reloj. |
| D21-F (#64) | Guardar aceptación, motivo, ejecución y retorno de propuestas. | Opcional y mínimo, reaprovechar bandeja; autorizar almacenamiento/retención y control del usuario antes de implementar. Puede operar sin historial adicional. |
| D21-G (#62/#69) | Disponibilidad del diario ampliado y uso longitudinal. | Validación de copias y restauración en pruebas, dispositivos y consumo; decisión explícita separada para datos reales, con rollback. No usar #69 como autorización. |
| D21-H (#29/#33) | Metas secundarias, catálogo y alcance de canal. | Resolver metas y clasificación en 22/24; no ampliar API/parches o crear chat interno sin aprobación. Empezar por lectura/texto y bandeja existente. |

D21-A–D son concreciones de las preguntas de #21, no respuesta definitiva aprobada. No cerrar #21 ni activar fichas nuevas; la cuenta principal debe contrastar con decisiones recientes. D21-E es semántica adicional del hallazgo #70, a coordinar con su revisor, no tarea duplicada. La política de personalización no puede entrar en producción antes de revisar datos y reglas.

## 14. Orden de relevo y validación integrada

1. **Dirección:** contrastar decisiones anteriores y estas opciones, fijar significado de métricas, criterio de comparación y cierre. Revisar informes ya integrados #65/#67/#68/#71 y este informe como fuentes, no activar nada ni fusionar por autoría.
2. **Claude**, cuando se asigne: mapear campos existentes y cobertura; extender proyección solo si necesaria. No reimplementar continuidad de #69. Contrastar pruebas de #70 y semánticas #21. Preservar identidad, clock, registro rápido, comparaciones y reglas. No crear un diario/entrenador independiente.
3. **Bloque 22:** traducir matriz 17 a selección funcional por propósito, condición, modalidad, parentesco, fuente, alternativas, relación de transferencia. No inventar localizador de método ni incluir partituras protegidas. Si falta fuente necesaria, solicitar original concreto. 
4. **Bloque 23:** simulación longitudinal ficticia con periodización 20 y entrenador 21; recorrer datos antes/resultado puntual/retorno/transferencia, cambio de tiempo, pausa, fatiga, pérdida de datos, propuestas aceptadas/rechazadas/editadas y no evaluadas. Comparar decisiones bajo supuestos; detectar contradicciones sin fijar dosis ni construir reglas activas. Incluye escenarios #70, no repetir auditoría completa.
5. **Bloque 24:** revisar conjunto, quitar duplicidades, exigir evidencia y simplicidad, priorizar requisitos e integración. Solicitar aprobación de cambios concretos. Codex puede apoyar pruebas de cálculo y escenarios independientes cuando se le asigne.
6. **Implementación eventual:** comenzar con lectura y explicaciones sin escribir, fixtures, versión de reglas/compatibilidad, propuesta textual y bandeja, simulación de impacto y revisión, seguimiento opcional si autorizado. No habilitar persistencia real, conectores nuevos ni publicación por este documento. Mantener posibilidad de usar Aire sin entrenador.

## 15. Fuentes, comprobaciones y límites

- Documentos maestros AGENTS, CLAUDE, CRITERIOS, ROADMAP, ESTADO_INICIAL, ARQUITECTURA_ENTRENADOR, REGISTRO_APRENDIZAJE. Revisión de código en SHA inicial y contraste del diff hasta base de entrega, especialmente trainer, learning, result-data, engine, goal-quality, fatigue, technical-review, load-trend, personal-review, clock, identity, MCP y propuestas. Enlaces: [#17](https://github.com/juancg147-arch/Aire/issues/17), [#21](https://github.com/juancg147-arch/Aire/issues/21), [#29](https://github.com/juancg147-arch/Aire/issues/29), [#33](https://github.com/juancg147-arch/Aire/issues/33), [#62](https://github.com/juancg147-arch/Aire/issues/62), [#70](https://github.com/juancg147-arch/Aire/issues/70), [PR #69](https://github.com/juancg147-arch/Aire/pull/69). La auditoría #70 y pruebas comunicadas de #69 no son verificaciones propias.
- Investigaciones 01–20 y 13 bis como antecedentes, especialmente PR #65, #67, #68, #71 y las correcciones C01–C15 de 19. Fuentes complementarias con DOI en §3; revisión focalizada de autorregulación y foco atencional, no auditoría bibliográfica exhaustiva ni validación de recomendaciones individualizadas. No reproducir partituras, no reabrir todos los originales; no se necesita Ost III para definir el contrato del entrenador.
- Casos de §12 son criterios futuros. La validación de documento comprueba cálculos sintéticos, numeración, texto remoto contra archivo de entrega y alcance del diff. No se ejecutan pruebas de aplicación ni se hacen afirmaciones de haber validado aprendizaje de Juan, conexión real, permisos del conector de producción, Safari físico o persistencia real.
- Este PR añade únicamente el Markdown, sin modificar código, configuración, dependencias, main, reglas activas, diario, catálogo, permisos ni publicación. Puede cerrarse/revertirse como propuesta documental sin efecto funcional. Cualquier implementación/activación, migración o ampliación de permisos requiere aprobación y revisión independiente.

**Siguiente bloque:** 22 — Integración funcional de los métodos, utilizando el contrato de condición, selección y evidencia definido en 17–21.
