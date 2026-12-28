# Aire 26 — Progresión técnica: leer y comparar antes de recomendar

28/12/2026 · Diseño funcional #33 · Base main `4be1f86cf5565cb9cc309fd42945a88109465aa4` · No aprobación de #21, no cambio de código. Responsable: investigación; revisión: dirección, Claude/Codex. Deriva de 02,05,07,13–18,19–24 y #85, no nueva investigación.

## 1. La unidad de progreso no es el ejercicio en abstracto

La pregunta «¿estoy mejorando?» sólo tiene solución al definir qué cambió y dónde. La app actual ya guarda tempos, series, objetivos, valoración, esfuerzo, registro y parámetros. Usar REGISTRO_APRENDIZAJE, engine, learning, goal-quality, technical-review, evolution, trainer.exerciseFacts. La lectura nueva debe poder coexistir con la antigua. No modificar goodBpm, strongTake, complete, frecuencia ni historial sólo al integrar este documento (#21 pendiente; refactor de fichas bloqueado por D21-D según #81). La auditoría AI-01/02/03/04/05/06 requiere un contrato de observación más preciso.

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

AI-03/04: alcance de contenido por nota/vuelta, duración por reloj, declaración de ejecución y desconocido son diferentes. Cierre manual no afirma todos los intentos. Una toma descartada que duró 8s acredita exposición registrada, no logro; descanso de 300s no acredita cinco minutos de ejercicio hecho. #76 debe resolver sus casos antes de reutilizar alcance. AI-06: #84 tiene casos reproducidos (96 y112 con procedencia ausente; goodBpm explícito sin bpm; 0 de pausa medido etiquetado ausente). Separar procedencia de trabajados, satisfactorio y agregado; no reconstruir fuentes ausentes. Este documento no modifica ninguno de esos PR.

## 3. Decisiones propuestas para #21: listas y contratos de cálculo

Propósitos existentes: explore (probar posibilidad), learn (adquirir), correct (cambiar estrategia), consolidate (reforzar condición conocida) y check (retorno o transferencia con pregunta). Ausente = no indicado. No son niveles ni condicionan finalizar. Cinco facetas de registro: alcanzado, controlado, articulado, dinámico, funcional dentro de patrón técnico; independientes y contextuales. Mostrar sólo las necesarias.

Para cada pregunta Q = (objetivo, identidad/variante o relación verificada, condición pertinente, criterio, ventana elegida), formar cohortes. No agrupar por nombre. Tres tipos de comparación: misma condición; distinta condición con intención de transferencia; indeterminada si falta dimensión decisiva. Definir qué es decisivo por pregunta: para pulso, unidad y subdivisión; para duración/estabilidad, nota/recorrido, duración y dinámica; para eficiencia declarada, misma tarea y criterio + esfuerzo conocido; para retorno, vínculo y contexto. Campos ausentes que no afecten no bloquean. Dos ausencias en campo decisivo no demuestran igualdad.

**Cálculo propuesto, sólo descriptivo tras autorización:**
- Mostrar todos los tempos trabajados, logro explícito puntual (incluidos exploratorios), y resultado comparable por intención. Si existe un goodBpm explícito, preservarlo como declaración contextual; no convertirlo en referencia consolidada sin observación.
- Si existen recuentos válidos e independientes para igual condición/criterio, sumar favorables / sumar intentos válidos. No hacer promedio de porcentajes. Cualitativo aparte. Si agregado y series representan el mismo hecho, no sumarlos; si discrepan, mostrar contradicción y no elegir por conveniencia.
- Mostrar consolidación y comprobación por separado. Aprender/corregir/explorar son evidencias válidas para sus finalidades; no borrarlas del historial ni incluirlas automáticamente en consolidación. Agregado legado mixto se rotula como tal.
- Retorno: vínculo a pregunta anterior y observación explícita de condición/criterio, nueva ocasión o misma ocasión tras corrección. Sin prueba pertinente = no reevaluado. Otra variante sólo cuenta como transferencia si se definió pregunta; no cierra retorno de la original. Fecha sugerida opcional, jamás vencimiento que provoque pérdida.
- No crear score global, porcentaje de dominio ni «probabilidad de recuperación». Los recuentos son descripciones situadas.

## 4. Cómo se propone progresar

El paso siguiente parte de una pregunta, no una fórmula. Mantener también es decisión. Priorizar un eje por cambio cuando se quiera interpretar su impacto; si varios cambian, registrar mezcla y abstenerse de atribuir causalidad. Propuesta preferente: elección explícita de valor/configuración por Juan o «mantener/comprobar», sin incrementar automáticamente. Se puede experimentar con una variante y volver a comparar. No prescribir dosis según referencias indirectas de fuerza o aprendizaje motor.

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

## 5. Semántica de las siete reglas históricas: plan de transición, no cambios activos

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

## 6. Proyección por capacidad

Las referencias de cada ejercicio son longitudinales, pero mejoras en Clarke no se convierten en dominio global de toda digitación. En técnica mostrar distribución, condiciones practicadas, observaciones comparables y preguntas pendientes; separar primaria y «también trabaja». Si Juan registra criterio explícito de faceta secundaria, puede mostrarse como observación contextual si se autoriza; no acreditación por etiqueta ni suma de minutos. Comparar un ejercicio de flujo con otro requiere pregunta y relación de catálogo certificada; no mezclar valores. Preferencia por Molina, RF habitual y alternativas según #85; Colin no se presume hábito.

## 7. Requisitos/aceptación

| ID | Requisito propuesto | Fixture esperado |
|---|---|---|
| P26-01 | Identidad, condición y fuente | 96/112 series conocidas aunque agregado ausente; goodBpm explícito separado (AI-06/#84) |
| P26-02 | Clasificar propósito/facetas opcionales | 96 consolidar 3/3, 112 explorar 1/2, 116 explorar 0/2; trabajado todo, no reclamar dominio ni pérdida |
| P26-03 | Agrupar recuentos sin duplicar | 1/2+9/10=10/12, 83,33%; cualitativo aparte, 8/12 conflictivo no suma |
| P26-04 | Retorno/transferencia | 96 ligado 2/3 en otra ocasión; 96 articulado 2/2 aparte, no cierre por variante ni fecha |
| P26-05 | Dimensiones acopladas | 16 pulsos 96→80 prolonga nominal 10→12s; 12×4 frente a 16×3 distintos |
| P26-06 | Alcance distinto de valoración | cierre manual 300s pausa, descarte de 8s, tiempo manual 0: hechos conocidos, contenido no inferido (#76) |
| P26-07 | Calidad vs situación | mismo resultado y menor esfuerzo declarado; no incremento obligatorio, no diagnóstico |
| P26-08 | Paridad y trazabilidad | fixtures legado antes/después incl. ausente, 0, límites; no cambiar motor por este documento |
| P26-09 | Capacidad contextual | 8 min primarios +4 =12, sin logro secundario automático |

## 8. Resolución solicitada a Juan/dirección

#21 Q24-01: aceptar/modificar/aplazar propósitos y facetas; exploración en histórico/exposición y separados recuentos; retorno comparable no reevaluado si no probado. #21 Q24-02: decidir por separado si se autoriza fichas con paridad y después qué reglas y parámetros explícitos se revisan. #29: decidir observación secundaria y categorías por separado. Si se aplaza, conservar comportamiento y proyección literal, sin nuevas recomendaciones. Aprobado: duración flexible, registro opcional, historial preservado, seguridad y aprobación humana. No se modifica la aplicación ni se ejecutan pruebas; ejemplos aritméticos verificables y alcance de #85. Revisión en PR documental independiente. 
