# Aire 26 — Progresión técnica: leer y comparar antes de recomendar

28/12/2026 · Diseño funcional #33 · Base main `4be1f86cf5565cb9cc309fd42945a88109465aa4` · Dirección #21 confirmada en #91; alcance técnico pendiente, no cambio de código. Responsable: investigación; revisión: dirección, Claude/Codex. Deriva de 02,05,07,13–18,19–24 y #85, no nueva investigación.

**Precedencia (revisión 28/12):** [PR #91](https://github.com/juancg147-arch/Aire/pull/91), P1.1–P4.10, consolida las 33 decisiones confirmadas por Juan; #21/#29 tienen resuelta la dirección, aunque siguen abiertos para concreción técnica. El documento #91 aún es un PR, no una regla activa ni autorización de código, esquema, migración, tratamiento de datos reales o publicación. Las propuestas anteriores se subordinan a estas decisiones; no se repiten cuestionarios.

**Estado técnico actualizado antes del relevo (corte anterior main `7a16d7aa8601bf62121ad742b46b1fcbf2039caf`; nueva base #99 `3366077e97ec5d05ef9e91bc2625f6cd2bf40123`):** #76 (30887e0) y #84 (cba06b7), correcciones verificadas en pruebas focales independientes, integrados en main durante esta revisión. La base de diseño sigue siendo 4be1f86; el diff hasta 7a16d7a añadía sólo los cambios de cobertura/procedencia y sus pruebas, sin cambios a estos documentos. No implica publicación ni uso fuera de sus alcances. #76 separa completo/parcial por nota o vuelta, «Solo tiempo» con origen y «Sin medición»; 0 declarado es dato, descartados/omitidos aparte. #84 separa procedencia de tempos trabajados, satisfactorio y tempo único no-comparable; ceros medidos y modalidades según timeSources, sin cambiar criterio legado. Revalidar diff compartido clock.mjs y pruebas pertinentes sobre la base integrada al empezar #98. #79 en d8addb2 corrige por registro atómico la carrera residual de preparaciones (11 grupos y 48 comprobaciones relacionadas comunicadas por Claude); revisión independiente de Codex favorable en la punta d8addb2 (11 grupos check-aire-031 en Node 24/SQLite ficticio, incluidos reintentos, recibos, formato anterior y registro atómico; reproducción adversarial de la carrera antigua), y workflow «Comprobar» completado con éxito en esa misma punta. PR integrado en main (base de #99 3366077); sin Cloudflare/D1 real ni migración. #98 especificó T30-03 sobre main 7a16d7a, con #76/#84 integradas; Juan autorizó el alcance completo (cobertura descriptiva y contexto secundario sin crédito). Claude implementó #99 sobre 3366077, abierto y pendiente de revisión independiente por Codex; sin cambios a complete, métricas o reglas según PR. No duplicar hechos ni conectar perfiles #89 en ese alcance. Véase 30 §2. Claude revisó ambos PR documentalmente (sin contrastar PDF originales): #88, recuento 132/56/68/8 y 19 colecciones, dos ajustes de atribución Bai Lin V y dependencias #76/#84 resueltos según Codex en dbfca1f; #89, once perfiles y relaciones revisados, siete correcciones y matices atendidos según Codex en bed387d, con pruebas focales favorables comunicadas. Ambos siguen abiertos; la revisión de Claude corresponde a las puntas anteriores, verificar las correcciones e integrar antes de consumir el contrato; no duplicar inventario, perfiles ni consulta. Conexión de perfiles al entrenador tras integración de dependencias y autorización técnica correspondiente de #21; #98 ya autorizado en su alcance propio, implementado por Claude en #99 abierto (sin conexión de perfiles).

## 1. La unidad de progreso no es el ejercicio en abstracto

La pregunta «¿estoy mejorando?» sólo tiene solución al definir qué cambió y dónde. La app actual ya guarda tempos, series, objetivos, valoración, esfuerzo, registro y parámetros. Usar REGISTRO_APRENDIZAJE, engine, learning, goal-quality, technical-review, evolution, trainer.exerciseFacts. La lectura nueva debe poder coexistir con la antigua. No modificar goodBpm, strongTake, complete, frecuencia ni historial sólo al integrar este documento (#91 P1.1–P1.7 aprobadas; transición de fichas y constantes requiere autorización independiente D21-D según #81). La auditoría AI-01/02/03/04/05/06 requiere un contrato de observación más preciso.

## 2. Contrato de observación sin formulario nuevo

Una observación se refiere al ID de ejercicio/variante, ocurrencia y serie o resultado, foto de parámetros reales, propósito opcional y criterio específico. Guardar sólo cuando exista autoridad y capacidad actual; las siguientes son dimensiones semánticas, no columnas obligatorias. Dato planificado diferente de trabajado. Cada valor tiene fuente (reloj, serie, declaración, estimación, legado, ausente, discrepante). Cero explícito no es nulo. Si varios valores son conocidos, conservar lista y cada origen; agregado no representable no significa ausencia.

| Eje | Medida / distinción | Lectura útil | Error a evitar |
|---|---|---|---|
| Tempo | BPM + unidad de pulso + notas por pulso y patrón | pulso 96 vs 100 al mismo fragmento/unidad | 96 semicorcheas vs 100 corcheas no equivale; densidad no mide ataques |
| Registro | nota escrita/real, recorrido y faceta | altura utilizada en tarea concreta | techo universal, todos los intermedios |
| Dinámica | fija/regulador, perfil realizado si consta, criterio audible | más control en mismo tiempo y perfil | objetivo escrito no equivale a volumen medido |
| Duración | segundos por nota/serie, previsto/intervalo/estimado | estabilidad sostenida a condición similar | reloj no mide sonido ni calidad |
| Repeticiones | realizadas, intentos válidos y favorables según criterio | denominador conocido por serie | convertir «bien» en 1/1; doble sumar agregado |
| Descanso | interno/bloque, real/declarado/ausente | contexto de respuesta, sin causalidad | pausas ocultas o práctica mental=descanso |
| Complejidad/dificultad | variante, patrón, articulación, dificultad declarada | cambio de contexto y problema específico | inferir dificultad de orden de libro |
| Esfuerzo/fatiga | sensación declarada, momento de sesión | mismo resultado con menor esfuerzo declarado | esfuerzo=calidad, fatiga=lesión o diagnóstico |
| Calidad/control | juicio explícito o criterio observable; procedencia | ataque, estabilidad, transición, final | rating compuesto o IA adivina sonido |

AI-03/04: alcance de contenido por nota/vuelta, duración por reloj, declaración de ejecución y desconocido son diferentes. Cierre manual no afirma todos los intentos. Una toma descartada que duró 8s acredita exposición registrada, no logro; descanso de 300s no acredita cinco minutos de ejercicio hecho. #76 corrige los casos en 30887e0: sólo tiempo no significa contenido; no extender su alcance fuera de resumen. AI-06: #84 corrige los casos reproducidos en cba06b7 (96 y112 con procedencia por serie, goodBpm explícito declarado, cero clasificado medido). Separar procedencia de trabajados, satisfactorio y agregado; no reconstruir fuentes ausentes. Ambos integrados durante la revisión; #98 autorizado y #99 implementa reutilización descriptiva, pendiente de revisión/integración; no habilita interpretación por intención.

## 3. Decisiones #21 confirmadas y contrato de cálculo propuesto

Propósitos existentes: explore (probar posibilidad), learn (adquirir), correct (cambiar estrategia), consolidate (reforzar condición conocida) y check (retorno o transferencia con pregunta). Ausente = no indicado. P1.1 permite definir finalidad desde planificación; conservar lo planificado separado de la intención efectivamente indicada, no inferirla retroactivamente ni obligar a rellenar. No son niveles ni condicionan finalizar. Cinco facetas de registro: alcanzado, controlado, articulado, dinámico, funcional dentro de patrón técnico; independientes y contextuales. Mostrar sólo las necesarias.

Para cada pregunta Q = (objetivo, identidad/variante o relación verificada, condición pertinente, criterio, ventana elegida), formar cohortes. No agrupar por nombre. Tres tipos de comparación: misma condición; distinta condición con intención de transferencia; indeterminada si falta dimensión decisiva. Definir qué es decisivo por pregunta: para pulso, unidad y subdivisión; para duración/estabilidad, nota/recorrido, duración y dinámica; para eficiencia declarada, misma tarea y criterio + esfuerzo conocido; para retorno, vínculo y contexto. Campos ausentes que no afecten no bloquean. Dos ausencias en campo decisivo no demuestran igualdad.

**Dirección confirmada:** P1.2/P1.4/P1.5/P1.6: dimensiones independientes, cinco facetas opcionales, exploración separada y volver a comprobar dentro del estudio habitual. Los contratos siguientes concretan esa dirección; cálculo, claves, grupo/criterio y consumidores se autorizan técnicamente antes de implementar.
- Mostrar todos los tempos trabajados, logro explícito puntual (incluidos exploratorios), y resultado comparable por intención. Si existe un goodBpm explícito, preservarlo como declaración contextual; no convertirlo en referencia consolidada sin observación.
- Si existen recuentos válidos e independientes para igual condición/criterio, sumar favorables / sumar intentos válidos. No hacer promedio de porcentajes. Cualitativo aparte. Si agregado y series representan el mismo hecho, no sumarlos; si discrepan, mostrar contradicción y no elegir por conveniencia.
- Mostrar consolidación y comprobación por separado. Aprender/corregir/explorar son evidencias válidas para sus finalidades; no borrarlas del historial ni incluirlas automáticamente en consolidación. Agregado legado mixto se rotula como tal.
- Retorno: vínculo a pregunta anterior y observación explícita de condición/criterio, nueva ocasión o misma ocasión tras corrección. Sin prueba pertinente = no reevaluado. Incluso con misma condición y criterio favorables, un retorno de finalidad exclusivamente explore es exposición/logro exploratorio, no comprobación de retención ni cierre de la pregunta de retorno; separar propósito efectivo de plan. Un check intencional pertinente aporta evidencia de retorno situada, no garantiza retención duradera. Otra variante sólo cuenta como transferencia si se definió pregunta; no cierra retorno de la original. Fecha sugerida opcional, jamás vencimiento que provoque pérdida.
- No crear score global, porcentaje de dominio ni «probabilidad de recuperación». Los recuentos son descripciones situadas.

## 4. Cómo se propone progresar

El paso siguiente parte de una pregunta, no una fórmula. Mantener también es decisión. Priorizar un eje por cambio cuando se quiera interpretar su impacto; si varios cambian, registrar mezcla y abstenerse de atribuir causalidad. P1.3 aprueba propuestas individualizadas y pasos configurables por ejercicio; P2.2 aprueba revisión/progresión semanal individual por capacidad y ejercicio según resultados, no un incremento semanal obligatorio. Propuesta funcional: elegir eje, condición de partida y valor/configuración del paso para ese ejercicio (p. ej. un incremento elegido de 2 BPM, o mantener y comprobar; ejemplo, no constante recomendada), mostrar antes/después, impacto de otros parámetros y opción de mantener. No automáticamente incrementar. P1.7 autoriza detectar dificultad en estancamiento y ofrecer estrategias/alternativas. Se puede experimentar con una variante y volver a comparar. No prescribir dosis según referencias indirectas de fuerza o aprendizaje motor.

| Evidencia observable | Siguiente opción explicable | Qué revisaría |
|---|---|---|
| Regularidad favorable a condición familiar y control declarado | mantener o elegir un eje de desarrollo (p. ej. pulso, duración, amplitud) | misma condición anterior sigue disponible como retorno |
| Máximo nuevo sólo exploratorio | conservar logro, volver a condición familiar si interesa | no ascender automáticamente referencia |
| Mismo resultado con esfuerzo declarado menor | conservar tarea; preguntar si control/fluidez se mantienen | no medir eficiencia mecánica ni subir demanda obligatoriamente |
| Control empeora en la parte final de tarea conocida | alternativa: menos alcance, pausa o mover tarea; comprobar otro día | orden, pausa, contexto, no inferir causa |
| Ataques irregulares en pasaje conocido | aislar ritmo/digitación/ataque o cambiar variante de manera explícita | criterio audible y retorno al material |
| Sin observaciones pertinentes | mostrar historia literal, pedir una aclaración sólo si cambia decisión | nunca adivinar progreso |
| Fatiga alta declarada, molestias o empeoramiento | dejar opción de pausa/cierre/revisión; no aumentar por éxito | respetar guardarraíles actuales; ante dolor no insistir y buscar valoración pertinente |

### Ejemplos de dimensiones acopladas

A 96 BPM 16 pulsos duran 10s; a 80 duran 12s. Menos BPM no garantiza menos esfuerzo/exposición. 96 pulsos/min con cuatro notas por pulso son 384 notas/min nominales; con dos son 192. En ligado número de ataques puede ser distinto. Una nota larga de 12s repetida 4 veces son 48s nominales; 16s×3 también 48s, pero cada exposición y número de entradas cambian; descanso y calidad pueden ser diferentes. Si se reduce duración y se amplía registro, no evaluar progreso por tiempo sólo. Si dinámica más suave y diferente ataque, nuevo contexto. La extensión de rango se observa de forma contextual; no pedir máximo para demostrarlo.

## 5. Semántica de las siete reglas históricas: transición configurable, no cambios activos

| Legado #81 | Recomendación pendiente | Salida durante transición |
|---|---|---|
| strongTake | conservar criterio identificado y añadir descripciones de sus fuentes; revisión granular de qué significa favorable | etiqueta legado, ausencia no favorable inventado |
| loadCaution | mantener avisos existentes hasta aprobación; no diagnosticar ni desactivar por visualización nueva | aviso y contexto originales |
| tempoAdvice ±4 BPM | no inferir incremento universal; elegir mantener, probar valor elegido o revisar | salida actual sin cambio, nueva propuesta sólo aprobada |
| technicalReview +1s/+2s/±1 | duración/pausas/repetición dimensiones independientes; simulación del impacto | sin cambio de criterio ni constante |
| recommendLoad | no añadir minutos por cobertura; contextualizar exposición y resultados | conservar salida legado mientras no se autorice |
| fatigue | respetar límite configurado y su guardarraíl; no convertirlo en recuperación fisiológica | sin relajación automática |
| exerciseAdvice por puntos | favor directo RF vigente; selección contextual con metadatos/objetivo, preferencia explícita manda | conservar algoritmo salvo alcance previamente aprobado, no competir con Codex |

El PR futuro de código requiere decisión de D21-D incluso si mueve fichas con paridad. Primero lectura (pasos 1–3 de #81), revisar todos consumidores; no mezclar refactor y cambio pedagógico. Cada cambio aprobado debe tener antes/después, versión, motivo, fixture de frontera, condición de reversión. No activar evaluator por escribir una configuración.

**Ejemplo de transición para autorización futura:** mantener el algoritmo y su salida como legado durante una refactorización de paridad autorizada; en fase separada, configurar por ejercicio y eje paso elegido, unidad, guardarraíles y condición de retorno. Para tempo 96 conocido, una propuesta de 98 sólo si Juan elige ese paso y se justifica, frente a la salida legada +4 cuando corresponda; si no hay comparabilidad, ofrecer mantener/observar. Para nota 12 s y descanso 8 s, una propuesta de variar sólo duración o pausa recalcula exposición y presupuesto; no reemplazar +1s/+2s/±1 conjuntamente. Cambiar explícitamente criterio/versiones por regla, con test de antes/después, ausencia y reversión. No transformar ejemplo en default ni desactivar avisos.

## 6. Proyección por capacidad

Las referencias de cada ejercicio son longitudinales, pero mejoras en Clarke no se convierten en dominio global de toda digitación. En técnica mostrar distribución, condiciones practicadas, observaciones comparables y preguntas pendientes; separar primaria y «también trabaja». P3.3 aprueba contribución de secundaria si hay evidencia pertinente. Aplicar el contrato del bloque 25: criterio del objetivo, condición y resultado pertinente con fuente, mismo ID y sin doble tiempo. Mostrar observación secundaria pertinente; para convertirla en crédito o cumplimiento automático debe autorizarse el cálculo de la meta y sus unidades. P3.2 aprueba capacidad específica de escalas, arpegios e intervalos conservando histórico y agrupación visual; implementación/mapeo pendientes. Comparar un ejercicio de flujo con otro requiere pregunta y relación de catálogo certificada; no mezclar valores. Preferencia por Molina, RF habitual y alternativas según #85; Colin no se presume hábito.

## 7. Requisitos/aceptación

| ID | Requisito propuesto | Fixture esperado |
|---|---|---|
| P26-01 | Identidad, condición y fuente | 96/112 series conocidas, agregado no-comparable; goodBpm explícito separado (AI-06/#84) |
| P26-02 | Clasificar propósito/facetas opcionales | 96 consolidar 3/3, 112 explorar 1/2, 116 explorar 0/2; variante independiente: 116 explore 1/2 favorable explícito, registrar logro exploratorio, conservar referencia 96 y no mezclar 4/5 como consolidación; trabajado todo, no reclamar dominio ni pérdida |
| P26-03 | Agrupar recuentos sin duplicar | 1/2+9/10=10/12, 83,33%; cualitativo aparte, 8/12 conflictivo no suma |
| P26-04 | Retorno/transferencia | 96 ligado 2/3 en otra ocasión con check pertinente; 96 articulado 2/2 aparte; variante previa: volver a 96 ligado en otra ocasión sólo explore y 2/2 favorables (aunque hubiera check previsto): no reevaluado para retención, pregunta sigue abierta; no cierre por propósito, variante ni fecha |
| P26-05 | Dimensiones acopladas | 16 pulsos 96→80 prolonga nominal 10→12s; 12×4 frente a 16×3 distintos |
| P26-06 | Alcance distinto de valoración | cierre manual 300s pausa, descarte de 8s, tiempo manual 0: hechos conocidos, contenido no inferido (#76) |
| P26-07 | Calidad vs situación | mismo resultado y menor esfuerzo declarado; no incremento obligatorio, no diagnóstico |
| P26-08 | Paridad y trazabilidad | fixtures legado antes/después incl. ausente, 0, límites; no cambiar motor por este documento |
| P26-09 | Capacidad contextual | 8 min primarios +4 =12; evidencia específica de secundaria vinculada contribuye a criterio, etiqueta sola no; regla de crédito pendiente |

## 8. Resolución solicitada a Juan/dirección

#91 P1.1–P1.7 resuelven dirección de #21, P2.2 progresión por ejercicio/capacidad, P3.1–P3.3 dirección de #29 y P4.9 análisis descriptivos automatizables con aprobación de cambios. No pedir de nuevo intención, facetas, exploración, revisión ni contribución secundaria. Pendiente: compatibilidad de claves, comparabilidad operativa y consumidores, criterio y unidad de crédito, mapeo de capacidades, especificación autorizada de pasos configurables y transición de cada regla legada D21-D (paridad primero si se autoriza). Mientras no se implemente, conservar métricas y reglas actuales, hechos literales; no presentar semántica nueva como ya activa. Aprobado además duración flexible, registro opcional, historial preservado, seguridad y aprobación humana. No se modifica la aplicación ni se ejecutan pruebas; ejemplos aritméticos verificables y alcance de #85. Revisión en PR documental independiente. 
