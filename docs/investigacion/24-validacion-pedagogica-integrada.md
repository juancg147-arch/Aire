# Aire · Investigación 24 — Validación pedagógica integrada y plan maestro de evolución

**28 de diciembre de 2026 · Propuesta maestra para revisión de Juan y del centro de mando.**  
**Base examinada:** main `852d03d913b3197a78e747331282f208b04b44db` al inicio; reconsultada al cierre: `dc7593de41c53150eb9fef260595bd3a58755720` (#75, #78 y #73 integrados; sólo dos documentos y script ficticio añadido). Los bloques 22 y 23 conservan su hash verificado en main. El nuevo trabajo #80 y #81 se coordina en §§2 y 12.  
**Responsabilidades:** Juan decide; la cuenta principal de ChatGPT dirige y coordina; esta cuenta investiga y diseña; Claude Code desarrolla; Codex complementa y revisa de manera independiente.  
**Estado:** cierre de la etapa de investigación 01–24, NO cierre de las decisiones pendientes, NO especificación aprobada para activar código, NO auditoría de producción.  
**Alcance de este PR:** un Markdown. Ningún código, catálogo activo, permiso, dato personal, regla, configuración, migración, despliegue o rama ajena modificado. No se fusiona.

## 1. Dictamen ejecutivo

Aire cuenta con una base pedagógica suficiente para diseñar una herramienta personal de entrenamiento técnico avanzado, y una aplicación que ya planifica, registra, relaciona ejercicios, compara, simula ajustes y permite revisar propuestas externas. **No se debe construir un entrenador paralelo ni reescribir Aire.** Se debe mejorar el significado de sus datos, las decisiones que estos permiten y la coherencia de las pantallas.

La investigación no ha descubierto una combinación universalmente óptima de minutos, frecuencias, métodos, BPM, descansos o fases. Sí ha establecido por qué no basta con subir un máximo, acumular minutos o completar una casilla, y cómo construir un sistema que ayude a Juan a decidir qué hacer hoy y a lo largo de meses conservando sus propias referencias.

**Dictamen:** coherencia conceptual favorable **condicionada** a las resoluciones semánticas y puertas de calidad de este informe. El diseño es viable como ampliación incremental del sistema actual, no como algoritmo activo ya probado. Quedan decisiones de Juan, validación técnica cruzada, pruebas de dispositivos/continuidad y evaluación de utilidad real. La simulación 23 es un contraejemplo lógico de políticas ingenuas, no un ensayo de rendimiento ni certificación de la mejor rutina.

### 1.1 Cinco decisiones que deben vertebrar el producto

1. **Un ejercicio tiene una identidad y muchas formas de trabajarlo.** Conservar unidad de origen, variante, finalidad y parámetros reales. No fusionar por nombre ni por afinidad. Friedrich corto es la referencia habitual expresa de Juan; respetar esa elección.
2. **El aprendizaje se evalúa en condiciones concretas.** Lo explorado, lo conseguido puntualmente, las observaciones comparables y el retorno/transferencia son distintos. Aumentar un máximo no es lo mismo que adquirir control profesional.
3. **La planificación está al servicio del músico.** Base amplia y énfasis variables; oportunidades y agenda conectadas pero no idénticas; horizonte de revisión flexible. Recortar, mantener, volver o cambiar puede ser progreso de estrategia. No deuda automática.
4. **El entrenador explica y propone; Juan decide.** Leer información mínima pertinente, reconocer ausencia o incertidumbre, seleccionar y simular cambios, no aplicar sin revisión. Diferenciar instrumento, esfuerzo, resultado y recuperación. No diagnosticar.
5. **La interfaz no debe parecerse a este informe.** Inicio responde qué toca hoy; en Estudio destacan sección/estudio, referencia, qué hacer y temporizador; en Evolución se ven resultados interpretables y retorno; detalle opcional. Conservar diseño eucalipto y uso iPhone/iPad.

### 1.2 Resultado concreto de la integración

Se agrupan **85 requisitos transversales** (R01–R12, P20-01–15, F21-01–20, R22-01–22 y S23-01–16) en **14 contratos K24**, sin perder su origen. Se indexan **172 casos descriptivos** de aceptación B19–B23 en 14 paquetes de prueba, sin convertir cada caso en un nuevo script o ticket. Se revisan C01–C15 de 19, H23-01–15 y las decisiones D de los bloques 19–23. Se priorizan paquetes de trabajo, con dependencia, propietario, zona de edición orientativa y condición de salida. Se recomiendan respuestas específicas a #21 y #29, pero quedan como propuestas.

**Tres prioridades inmediatas para coordinar, no ejecutar desde este PR:**

- Revisar y consolidar las entregas abiertas de Claude, sobre todo semántica de cobertura, identidad de métodos y continuidad segura (#72, #76, #77, #79, #80 y #81; #73 integrado durante el bloque). No duplicarlas.
- Resolver el significado de evaluación, exploración, retorno y reglas legadas en #21, y de capacidades integradas en #29. Comenzar después por una capa de lectura explicable, usando el registro existente.
- Completar la prueba integral ficticia y, por separado, las garantías de dispositivos/datos. Recién cuando proceda y Juan autorice, comprobar el sistema con práctica real; la migración/publicación son decisiones independientes.

## 2. Contexto vigente; precedencia y coordinación

Este documento complementa AGENTS.md, CLAUDE.md, CRITERIOS.md, CONTEXTO_PRODUCTO.md, ROADMAP.md y ESTADO_INICIAL.md. **No sustituye esos documentos ni las decisiones de Juan.** Si una instrucción aquí contradice un acuerdo posterior, se registra el conflicto, se adopta el acuerdo en su alcance y se revisa el requisito afectado. El código describe comportamiento, no necesariamente política pedagógica aprobada. Un PR documental integrado es fuente, no autorización; un resultado comunicado por Claude o Codex no se transforma en prueba propia.

### 2.1 Decisiones constatadas

| ID | Decisión de producto documentada (DU) | Consecuencia |
|---|---|---|
| A24-01 | Entrenamiento técnico personal, no comercial; repertorio con profesor, clase/ensayo/concierto en agenda como contexto. CRITERIOS, 07, #33. | Transferencia entre ejercicios técnicos; no módulo de repertorio, progreso de conciertos ni análisis acústico avanzado ahora. No borrar entradas históricas. |
| A24-02 | Cobertura técnica amplia con énfasis que cambian, no uno o dos objetivos excluyentes, no cuota diaria. 08/#33. | Base familiar adaptable, opcionales y retornos; C de #16 es prototipo, no pauta obligatoria. |
| A24-03 | Duración libre; 90 min habitual, 22/8 o 25/5 solo referencias editables. CRITERIOS, 07/11/#33. | Aceptar día sin tiempo límite, día corto, descanso, clase, sesiones libres, varias sesiones; no penalizar omisión. |
| A24-04 | Estética eucalipto, clara, visual y usable en iPhone/iPad; información esencial primero; ajustes avanzados opcionales. CRITERIOS y preferencias de Juan. | Nombre de sección/estudio y referencia destacan, categoría discreta. No nueva pantalla obligatoria. |
| A24-05 | Una identidad común de ejercicio; conservar origen, variantes, fotos del plan y del registro; edición temporal/permanente explícita. AGENTS/CRITERIOS. | No reconvertir histórico ni sobrescribir ficha global al ajustar una sesión. |
| A24-06 | «También trabaja» aprobado en ficha, edición y Estudio, preservado en rutinas (#29, #30). | Minutos/carga a categoría primaria, no metas secundarias cubiertas automáticamente. Separar ESC/ARP/INT y mostrar vistas de ocasiones son otras decisiones. |
| A24-07 | Conservar finalización manual, datos originales e histórico, alcance #76. | #76 propone resumen de nuevas sesiones con lectura de alcance; no usarlo para reglas/Evolución sin nueva decisión. |
| A24-08 | Friedrich corto es referencia principal diaria; otras versiones no lo sustituyen automáticamente (#77). | Preferencia explícita prima sobre último uso o valoración entre candidatos de flujo, salvo meta/elección expresa. Las otras versiones se eligen manualmente, solo se proponen si favoritas, no como sustitución de Friedrich. No extrapolar a todos los métodos. |
| A24-09 | ChatGPT externo, propuestas revisables sin IA interna ni cambios automáticos. AGENTS/CRITERIOS/#64. | Consulta de alcance autorizado, bandeja existente, confirmación y recibo. No enviar propuestas ni leer diario real desde investigación. |
| A24-10 | Privacidad, compatibilidad, pruebas y revisión independientes. Migración, infraestructura, gastos, datos reales, cambios importantes y publicación requieren consentimiento específico. | No subir originales/diario, respetar entorno ficticio y permisos, no autofusionar. |

A24-07 y 08 son decisiones **descritas en los PR de Claude** de 28/12/2026, no inferidas de hábitos antiguos ni de resultados hipotéticos; los PR están abiertos. El texto de esta sección documenta el acuerdo sin convertir la implementación abierta en hecho de main. Un hábito anterior (clase martes, ensayo viernes, sesiones largas) no se congela como restricción de agenda ni se utiliza como dato actual de entrenamiento. Las reglas anteriores a la investigación existen, no se presume que Juan haya aprobado todos sus umbrales.

### 2.2 Foto del repositorio al comenzar este bloque, actualizada al cierre

| Referencia | Estado observado, límites y coordinación |
|---|---|
| #17 y #33 | Issues de relevo e investigación abiertos. No cerrar unilateralmente #33: etapa documental terminada al entregar, aprobación pendiente. |
| #4/#5, AGENTS, CRITERIOS, ROADMAP | Dirección común; ROADMAP identifica B7.45 (3ed8e0d) como publicada y main por delante; no se consulta despliegue. Mantener separación. |
| #16 | A/B/C en simulación aislada, no conectada al generador activo. Las correcciones anteriores están documentadas. No reconstruir demo. |
| #21 | Abierto, sin comentarios de resolución al inicio. Definir cinco intenciones, cinco facetas, exploración y reglas fijas. Los hallazgos de #70 refuerzan la necesidad. |
| #29 | Abierto, acuerdo «También trabaja» limitado; separación de técnicas, metas secundarias y vistas pendientes. |
| #27 | AIRE-009 preparada en #31 (6329a41); comentario comunica siete partes y recorrido en tres tamaños. Falta lista física iPhone/iPad de PRUEBA_ACEPTACION. Reutilizar, no empezar un recorrido nuevo desde cero. |
| #64 | Arquitectura del entrenador integrada. Hechos y evaluador sin reglas activas por defecto, bandeja y funciones reutilizables. Las reglas anteriores siguen en código. |
| #62/#66/#69 | Ampliación del diario ensayada con ficticios, #69 integrado. Límite real histórico 1,5 MB, duración depende del contenido. #62 no autoriza migración real. |
| #70 | Auditoría independiente sobre 2d15139: 135 scripts con salida 0 y recorridos en navegador, deuda de lint previa, hallazgos de significado de progreso/cierre. No es auditoría de este SHA ni Safari físico, no un permiso. |
| #65/#67/#68/#71/#74 | Investigaciones 17–21 integradas. Las hipótesis siguen pendientes donde se indican; 19 corrige afirmaciones de 17/18 que permanecen como antecedentes. |
| #75/#78 | 22/23 integrados durante la investigación 24. Los blobs en main coinciden con las copias verificadas; documentos, no activación de reglas. |
| #72 (AIRE-027, head ca0421acd18198407268e32a47ab47e3a0fea11b) | Correcciones conservadoras VC I/II y alias mixtos, aviso según ensayo de agenda y README. Codex encontró fallbacks indebidos y solicitó prueba del aviso, Claude corrigió alias romanos/mixtos y extracción rehearsalOn. 140 pruebas comunicadas en revisión local; CI anterior Chromium/WebKit, no prueba propia del nuevo SHA ni Safari físico. Revisar otra vez el diff corregido antes de fusionar. Umbral del aviso de 50 min es comportamiento legado/contextual, no regla de recuperación aprobada. |
| #73 (AIRE-028, integrado al cierre) | Pruebas ficticias de dispositivo dormido tras poda, recibo, unión y conflictos. Respeta las versiones. Detectó generaciones preparing abandonadas. No tocar la suite ni implementar una segunda sincronización. |
| #76 (AIRE-029, head 14ce8eac5b34708b65e139b89e11192b3f773892) | Acuerdo A24-07. coverage.mjs solo lectura en rama: nota alcanza duración, vueltas tocadas, fallback temporal con margen técnico 5 s, sin tiempo = sin medición. Solo resumen nuevas sesiones marcada coverage:1. Historial previo intacto. 141 comprobaciones comunicadas, navegador/Safari pendientes. Revisar detección de parcial en ejercicios por tiempo y declaración sin reloj. No inferir calidad; extensión a Evolución/reglas separada. |
| #77 (AIRE-030, head 98033babc9d54d292ef488054476917b2c0fad42) | Preferencia A24-08. Biblioteca, catálogo/sugerencias de flujo. Pruebas check-aire-030 y comprobar comunicadas; no navegador/Safari. No altera diario ni histórico. No sustituir su lógica con el modelo general de 22; los conflictos con #72 deben revisarse al integrar ambos. |
| #79 (AIRE-031, head b68ab50421a5eefac4a88a108be3747a63447fb9) | Nuevo trabajo desde bloque 23: limpia solo intento de migración/restauración no activado, no vigente, con revisión de partida obsoleta; mismo origen vigente reanudable. Conserva ficha. 141 comprobaciones comunicadas, no Cloudflare real; restos menores descritos (mapa compartido y tanda en vuelo). **Borra filas**, requiere revisión independiente específica de invariantes, concurrencia, versión vigente, historial y restauración. No autorizar poda real desde aquí ni reimplementar. Independiente de #73 según descripción; verificar base y solapes al integrar. |
| #80 (AIRE-032, head fea8c08aba8f99891a59a3874adf962814bb64bb) | Abierto, Inicio prioriza «Empezar ahora»/reanudar y acción de completar sesión vacía. El bot comunica 57/57 comprobaciones relacionadas, lint 305→305 y recorridos en Chromium/WebKit; no Safari físico. Reutilizar en K13/W6 sin rediseñar Inicio. |
| #81 (AIRE-033, head 46d46f15dd7166c0bab6adea8a063e3c1abc54ce) | Abierto, sólo ARQUITECTURA_ENTRENADOR.md. Ordena la capa técnica: alcance en exerciseFacts tras #76 (complete intacto), procedencia medido/declarado/ausente, hechos por técnica/semana vía week-basis y evolution, y fichas de reglas con paridad sólo tras D21-D. Bloqueos coincidentes: #21, D21-F/G y D20-A–G. Es el plan técnico de Claude; K24 aporta semántica, aceptación y coordinación, no otra arquitectura. Su nota de 22 pendiente quedó superada por integración #75. |

Los PR citados como abiertos lo estaban en la última consulta correspondiente; no inferir que el mero PR o CI significa publicado. Reconsultar estado y main antes de asignar tarea. No adoptar reglas ni aprobación por el mero número de pruebas; diferenciar "pruebas comunicadas de PR" de prueba propia (aquí documental).

### 2.3 Corpus y verificación

En 19 se recuperaron once archivos de 01–12 (09/10 juntos) y se comprobó el hilo de investigaciones 13 y 13 bis, 14–18. El material original privado fue consultado y auditado selectivamente en 12–17, 19 y 22; no repetir auditoría general. En esta entrega se recuperó la clasificación y conclusiones de 01–16 y se contrastaron los contratos y decisiones de 17–23. Se comparó el hash blob de las copias locales de 17–23 con GitHub:

| Documento | Ref/estado | Hash comprobado |
|---|---|---|
| 17 matriz | main | 77c655393599ad5ab597c0e3d7e082cc153c4b0e |
| 18 periodización | main | 9809b4e0ba62dec4d689d8a0df0003a72f761263 |
| 19 integración | main | 0053d50d1b1033ffed62513e90e2f94e639c9055 |
| 20 diseño de periodización | main | 7504d65bd2a3ca9646e43433c337218dce8c5c7f |
| 21 entrenador | main | 1cb10d4d946bef42cbcb28ff6e4f8af457e4dc6e |
| 22 métodos | main (#75) | acc02b8c840ec39ba54235172c20f8cacbc456d8 |
| 23 simulación | main (#78 última revisión con #76/#77) | 67db0eed508cd7a523c7637813d5c6c92755aad5 |

01–12 se mantienen como archivos de contexto recuperados; no se afirma que todas sus copias estén en Git. 13–16 integrados según ROADMAP; alcance de lectura original descrito en cada informe, no certificación total. El documento maestro no reproduce música ni adjunta originales. No hace falta pedir nuevo método para la primera fase. Se mantiene la solicitud eventual de Ost III original de Juan si se quiere usar concretamente (no disponible); Vizzutti II inventariado, no auditado en detalle. No reconstruir huecos a partir de versiones inferidas ni consultar copias protegidas en internet.

## 3. Síntesis trazable de la investigación y criterio científico

### 3.1 Mapa 01–23: qué decisión ayuda a tomar cada fuente

Este mapa evita 23 especificaciones independientes. K24 remite a los contratos del §10. Los bloques tempranos ya integrados por 19 se resumen por aportación, no se repite su bibliografía. Todos conservan el alcance de su evidencia y los acuerdos recientes.

| Bloque | Aporte duradero | Uso y límite para implementación |
|---|---|---|
| 01 Bending | Regreso al centro, calidad y condición. | K02/K08: comparar control, no maximizar excursión ni inferir agudo. |
| 02 Progresión | Logro, esfuerzo, control y repetibilidad distintos. | K02/K03/K07: evitar máximo o número global. |
| 03 Práctica mental/atascos | Estrategia según dificultad; fragmentar, anticipar, volver. | K03/K04: intención y modalidad separadas; solo técnica, no obra; no equivalencia de minutos. |
| 04 Métodos/preparación | Preparar, desarrollar, comprobar; navegación a fragmento. | K01/K08: Friedrich corto distinto de VC largo, no orden universal. |
| 05 Resistencia/progresión | Respuesta al volver, techo distinto de facetas, calidad a lo largo de exposición. | K03/K07: no dosis o ratio de descanso óptimos. |
| 06 Organización | Alternativas de distribución y agenda variable. | K05–K07: conservar comparación, no ejemplo fijo con obras. |
| 07 Dosificación | Alcance técnico, cinco intenciones/facetas, separar demanda. | K02/K03/K12: tres decisiones #21, no prescripción. |
| 08 Rutina amplia | Preferencia de Juan base y énfasis; simulación C. | K06: C aislada, número de áreas/énfasis provisional. |
| 09 Frecuencia | No frecuencia semanal óptima demostrada, volver a tareas conocidas. | K05/K07: no rotar por calendario obligatorio. |
| 10 Compatibilidad | Distintas etiquetas pueden compartir exposición. | K04/K07/K08: integrar por objetivo o separar dificultad, no parejas de métodos prohibidas. |
| 11 Periodización | Horizontes y revisión adaptable. | K05/K06: no mesociclo de 4 semanas ni descarga programada universal; evidencia del deporte indirecta. |
| 12 Auditoría métodos | Trazabilidad/acceso, distinta cobertura. | K01: priorizar por uso, no certificar todos los PDF. |
| 13 Flexibilidad | F1–F6, Molina/Bai Lin/Ost I–II. | K08: buscar faceta de dificultad, no niveles por autor. Ost III ausente. |
| 13 bis Colin | I control/encadenamiento, II trinos/expansión/intervalos, III secuencias compuestas y contraste articulado/ligado. | K01/K08: anclas distintas, no dificultad por encabezado, no progresión automática por volumen. |
| 14 Registro/bending | Facetas, Stamp/Schlossberg/Moreno, regreso/eficiencia. | K02/K03/K07: sonido/control percibido no son anatomía ni fuerza medida. |
| 15 Articulación/digitación | Diferenciar ataque, T/K, múltiple y coordinación digital; unidad de pulso y subdivisión. | K02/K08: distinto tipo de ataque no fusionable por BPM. |
| 16 Preparación/recuperación | Tiempo por modalidad, respuesta a pausas, resistencia funcional. | K04/K07: no declarar recuperación por reloj ni añadir entrenamiento respiratorio obligatorio. |
| 17 Matriz | Fuente, tarea y persona; facetas, vínculos y localizadores. | K01/K08: consulta, no alta masiva ni equivalencia. |
| 18 Periodización/entrenador | Orientación base + énfasis + retorno, evidencia y simulación. | K05–K12: Steenstrup se corrige en 19, #21 sigue. |
| 19 Integración | C01–C15, R01–R12, taxonomía de certeza. | Todas las K24; corrige sin borrar investigación histórica. |
| 20 Diseño | Versiones, oportunidades, calendario, horizonte y adaptación. | K04–K07/K10: organizar sobre plan actual, no segundo calendario. |
| 21 Entrenador | Hechos/contexto, comparabilidad, propuesta/recibo y seguimiento. | K02/K03/K09–K12; límites de canal, no IA interna. |
| 22 Métodos | Identidad, relaciones tipadas, selección y muestra focal. | K01/K08/K13; #77 limita sustitución de RF, #72 evita alias falsos. |
| 23 Simulación | 100 días, 48 oportunidades + escenarios adversariales, H23-01–15. | K02–K14: contrastar invariantes; no datos ni respuesta fisiológica real. |

### 3.2 Evidencia: qué permite avanzar y qué no

Se normaliza nomenclatura: DT/ED = evidencia empírica directa en trompeta (especificar mecanismo/estudio/intervención); IM/I = indirecta (música distinta, aprendizaje motor general, deporte); AP/PA/RP = fuente de método/profesor (documenta actividad, no efecto causal); HP = hipótesis de producto o selección; DU = acuerdo de Juan; EX = comportamiento existente; OP = observación personal. Son tipos, no escala de confianza ni puntos a sumar. Por separado: nivel de verificación documental V/E/L/N (unidad visual/documentada, encabezado/sección, localización textual/declarada, no verificado), edición personal, validez de vínculo, condición observada y estado de aprobación. No sumar citas repetidas como si fueran estudios independientes.

Se han reconsultado de forma focal las fuentes que podrían conducir a una regla equivocada. Se mantiene la revisión de 19, no se repite la búsqueda exhaustiva ni se declara que estas sean todas las publicaciones disponibles.

| Confianza para diseño | Evidencia y límite | Implicación operativa |
|---|---|---|
| Distinción fuerte entre rendimiento y aprendizaje (IM) | Soderstrom y Bjork (2015), [Learning Versus Performance](https://doi.org/10.1177/1745691615569000), revisión integradora, no de trompeta avanzada específicamente. | Mostrar práctica inmediata, retorno comparable y transferencia por separado. No afirmar plazos de retención. |
| Apoyo directo limitado a estrategias complementarias (DT) | Steenstrup et al. (2021), [Imagine, Sing, Play](https://doi.org/10.3389/fpsyg.2021.757052), 50 estudiantes, aprendizaje inicial de material desconocido. La práctica física y la combinada superaron a no práctica en rendimiento global inmediato. En precisión de notas, física/control p ajustado 0,022; combinada/control 0,055 tras FDR (aunque el texto la presenta favorable). Afinación fina: diferencias no concluyentes. No ensayo de meses ni prueba en un atasco técnico conocido. | Ofrecer audiación/canto/gesto como complemento y retorno instrumental; no garantizar afinación ni sustitución equivalente de carga. Corrección C11 a 18. |
| Variación y estructura contextual, evidencia mixta (IM) | Czyż et al. (2024), [transferencia](https://doi.org/10.3389/fpsyg.2024.1377122): SMD general 0,55, laboratorio 0,75, aplicado 0,34 no significativo. Revisión de [retención](https://doi.org/10.1038/s41598-024-65753-3) previamente contrastada en 19: ventaja aplicada mucho menos clara. Stambaugh (2012; ver 08/19) comparó maderas y metales con tareas breves, resultados distintos por familia. | Usar resolución focal y variación intencional. Una semana amplia no implica cambiar de ejercicio aleatoriamente tras cada intento. No utilizar efectos agrupados para calcular frecuencia o BPM. |
| Ajuste del reto como marco, no umbral (IM) | Guadagnoli y Lee (2004), [Challenge Point Framework](https://doi.org/10.3200/JMBR.36.2.212-224), marco teórico; Duke et al. (2009), [práctica pianística](https://doi.org/10.1177/0022429408328851), observacional en población específica. | Preguntar qué falla y en qué condición. Cambiar una dimensión dominante cuando aporte información y sea viable; no imponer un % de aciertos o tasa óptima. |
| Fuerza física ≠ ejecución instrumental (DT limitada) | Türk-Espitalier, Bertsch y Cossette (2024), [estudio EMST](https://doi.org/10.21091/mppa.2024.1003), 24 profesionales varones, aumento de presión espiratoria máxima del grupo intervención del 13 %, sin cambio detectable en parámetros de ejecución estudiados. | No usar fuerza respiratoria para certificar progreso ni incorporar dispositivos obligatorios. Tampoco concluir que toda preparación física carece de valor. |
| Pausas y respuesta entre intentos (IM) | Bönstrup et al. (2020) vs Das et al. (2025), DS/lectura de 16/19, tareas digitales, posible rendimiento transitorio o anticipación. | Distinguir resultado inmediato de retorno posterior; no fijar segundos óptimos para labios. |
| Analogía de periodización del deporte (IM) | Moesgaard et al. (2022), [fuerza/hipertrofia](https://doi.org/10.1007/s40279-021-01636-1), no estudio de embocadura ni trompeta. | Inspirar organización por objetivos, revisión, recuperación y progresión multidimensional. No copiar %1RM, RIR, tonelaje, fallo muscular ni sobrecarga semanal. |
| Recomendaciones de autores (AP) | Stamp, Clarke, Gekker, Colin, Bai Lin, Molina, Sachs, Schlossberg, Moreno, Arban, Ost y otros: tareas concretas y estructuras según 12–17/22. | Localizar el objetivo y las variantes. No convertir indicación de una edición en regla universal, ni atribuir efectos superiores a un método por ser más exigente. |
| Preferencia y evidencia personal (DU/OP) | RF diario, uso habitual de Colin, preferencias de Juan; no un estudio. Una observación en una condición personal es descriptiva. | Preferencias prevalecen para producto dentro de restricciones, vincular observación y pregunta, sin inferir causalidad o rendimiento futuro. |

Hay suficiente fundamento para **separar y mostrar información**, evitar falsas equivalencias o conclusiones no sustentadas y plantear una revisión humana. Hay fundamento indirecto para explorar diferentes estructuras, no para demostrar superioridad de C o un esquema universal. Variables con incertidumbre real: frecuencia de cada capacidad, duración/descanso óptimos personales, orden, número de énfasis, parámetros de progresión, transferencia entre métodos y criterios de recuperación. Deben ser configurables, propuestas transparentes o preguntas de observación, no constantes nuevas. Si se plantea una nueva funcionalidad por un artículo, documentar población, tarea, resultado observado y qué decisión realmente cambiaría; si no cambia ninguna, conservar la referencia sin generar tarea.

### 3.3 Límites importantes para entrenamiento de nivel profesional

No es un gimnasio para la embocadura. La analogía útil con Hevy es historia, planificación, evolución por contexto, edición y progresión elegida. No importar top sets, drop sets, series al fallo, tonelaje, RIR ni porcentajes de máximo como protocolo de trompeta. La capacidad de tocar una nota, tocarla con buen sonido y matiz, atacarla, utilizarla dentro de patrones y volver a hacerlo otro día son preguntas distintas. Fatiga alta, dolor o síntoma persistente no justifican seguir o prescribir ejercicios compensatorios; respetar decisión de detenerse y buscar evaluación pertinente cuando proceda. El sistema no diagnostica problemas anatómicos, no prescribe cambios de boquilla/lengua/respiración por datos inespecíficos ni certifica que un descanso haya recuperado tejidos. La meta profesional orienta calidad y robustez de habilidad en tareas técnicas, no una calificación de nivel de músico.

## 4. Resolución de contradicciones y reducción de redundancias

La tabla C01–C15 de 19 permanece como registro histórico; se indica su destino al final del diseño sin editarla. «Resuelto conceptualmente» significa que hay una interpretación propuesta o corrección documental, no que la app ejecute esa lógica. «Aprobado parcial» se limita al alcance acordado. Códigos de "P" anteriores no se convierten en prioridad de código automática.

| C de 19 | Conflicto | Disposición de 24 | Estado operativo |
|---|---|---|---|
| C01 | goodBpm/reliability mezclan exploración | Resultado puntual y descriptivo global separado de evidencia comparable de consolidación/comprobación. §5. | #21, no cambiado; confirmado por #70. |
| C02 | compareLater puede devolver lost con reto diferente | Retorno vinculado y condición realmente probada. §5. | #21; no cambiado. |
| C03 | clave rica vs condiciones realizadas no expuestas | Reutilizar engine.key e identidad; comprobar campos relevantes de hecho, no inferior de nombre. | K02/K09, pendiente. |
| C04 | fuerte/favorable legado a veces permite ausentes | Nombrar criterio legado; valoración no acredita todas las facetas ni limpieza. | K02/K12, pendiente #21. |
| C05 | Pasos fijos contradicen no imponer progresión | Revisar siete reglas una a una, parámetro elegido o evidencia, no nueva fórmula por reemplazo. | §6; #21 pendiente. |
| C06 | A/B/C y recortes/cuotas | C candidato configurable, no número fijo de áreas ni orden de recorte. #16 aislado. | §7, K06/K07; integración pendiente. |
| C07 | Faceta/etiqueta/tiempo mezclados | Categoría primaria única, facetas y modalidades separadas; #29 parcial. | §7.3; lo aprobado preservado. |
| C08 | Sachs 10–12 confundía preparación/notas largas; cotejo parcial vs verificación | MS PDF12 (impresa4) notas largas; 10–11 distintas tareas. V/E/L/N alcance, edición personal aparte. | K01, corrección documental, no reetiquetar ficha sin revisión. |
| C09 | Sin instrumento, buzzing, descanso y emisión | Modalidad y unidad explícitas, no recategorizar por comodidad. | K04; actual práctica sin instrumento separada; buzzing específico pendiente solo si hace falta. |
| C10 | Historial incompleto por cuota no es ausencia | #69 ensayo ampliado, #73/#79 continuidad/sweep; leer cobertura, no migrar. | K09, puertas §12. |
| C11 | 18 confunde precisión de notas con afinación fina | Corrección corroborada §3.2. | Usar 19/24 como interpretación, no regla. |
| C12 | Microciclo distinto de semana; cierre | Oportunidad resuelta no completa; ventana de revisión y fechas. | K05, #76 alcance separado, decisión pendiente. |
| C13 | F6 presente en 13 no enumerada en resumen 13 bis | Conservar contraste articulado/ligado como faceta, Colin apéndice no implica que todo III lo sea. | K08; no nueva categoría. |
| C14 | Tres defectos de simulación | Retener regresión de atributos arrastrados, recorte reversible y cobertura cero; #16 declara correcciones. | Reutilizar check-aire-008, no rehacerlos; comprobar al integrar. |
| C15 | evaluateRules exige registro para propuesta incluso agenda | Evidencia de rendimiento con registro; motivo de agenda con plan/disponibilidad y texto si canal no admite. | K10, no ampliar validador para fingir hechos. |

**Conflictos posteriores y prioridad de acuerdos:** #76 decide el alcance de medición en resumen, no de todos los contadores ni habilidades (H23-03); #77 fija una excepción personal que prevalece sobre el ranking genérico de 22 (H23-07); #79 aborda el hallazgo de generaciones obsoletas sin validar migración (H23-10). #72 evoluciona hacia resolver ambiguos, no certifica por sí mismo toda concordancia con original. Si un informe anterior muestra otra suposición, aplicar estas salvedades; no introducir correcciones a código a través de cambios de nombre del método.

**Qué retiramos del backlog propuesto por redundancia o alcance:**

- Segundo diario, nuevo calendario separado, motor autónomo de IA, chat interno, segundo generador de semanas, grafo completo de todos los métodos, índice combinado de técnica/carga, rankings de autores, contador secundario de minutos, formulario obligatorio por serie, tablas nuevas solo para P/D/C/T, pantalla de simulación independiente. No se justifican como primera fase.
- No hacer "nueva ficha" por cada cambio de tempo en Estudio, cada alias o cada etiqueta; guardar variante propia solo por propósito de reutilización. No crear relaciones transitivas ni una puntuación de similitud.
- No hacer otra auditoría global de código ni copiar suites de #70/#69/#73/#76/#77/#79. Los test de 100 días son oráculos de dominio, no razón para duplicar 172 scripts. Agrupar pruebas que ejercitan el mismo contrato, preservando casos de borde.
- No programar todas las funcionalidades de los cuestionarios de golpe. Afinador/bordón/audio y herramientas futuras se conservan/valoran después de consolidar lo ya existente. Mantener modos actuales, no empezar un nuevo diseño visual completo.

## 5. Contrato pedagógico esencial: propuesta concreta para resolver #21

**Recomendación de esta investigación:** adoptar la semántica descriptiva de esta sección, inicialmente en lectura/proyección y sin alterar indicadores históricos. Se necesita aprobación explícita para utilizarla en una recomendación estructurada, desactivar una regla activa, cambiar métricas existentes o guardar campos nuevos. Poder leer el dato correctamente antes de cambiar lo que se recomienda.

### 5.1 Unidades mínimas de interpretación

Toda observación se refiere a un ejercicio y una aparición/serie/registro (identidad estable + foto de ejecución), finalidad, condición pertinente y criterio. No es obligatorio capturar todos los detalles; si falta una dimensión que cambia el significado de la pregunta, marcar «comparación no concluyente». Si no había métrica, no exigir BPM; si la finalidad no era dinámica, no pretender que se haya medido dinámica. La igualdad de dos datos ausentes no establece igualdad de condiciones. Separar parámetros previstos, trabajados y declarados por resultado, criterio expresado por Juan y cualidades realmente observadas. No igualar el valor planificado a realizado cuando hay evidencia de cambio. La etiqueta personal de origen y el estado editorial no son medidas de rendimiento. Mantener el ID aunque cambie la etiqueta, y una nueva variante con ID si Juan decide reutilizar configuración.

### 5.2 Decisión #21-A: vocabulario de cinco intenciones y cinco facetas

**Aceptar como propuesta** las definiciones siguientes, con las claves existentes (no cinco pantallas, cinco pruebas obligatorias ni nueva entidad de práctica). El propósito de una serie es independiente del rol P/D/C/T de un ejercicio en sesión. Una preparación puede ser exploratoria, una tarea de desarrollo puede terminar en comprobación, y el rol de transferencia necesita una pregunta específica para ser interpretable. El intento sin propósito se conserva como «sin indicar», jamás como consolidación inferida.

| Intención (clave existente) | Definición operativa | Evidencia que aporta | Qué no implica |
|---|---|---|---|
| Explorar (explore) | Probar una posibilidad, límite o variante para conocer respuesta. | Alcance trabajado, intento favorable puntual o dificultad. | Consolidación, necesidad de repetir el límite o logro posterior. |
| Aprender (learn) | Construir coordinación o control que todavía se adquiere. | Observación de adquisición específica. | Que se mantendrá sin nueva corrección. |
| Corregir (correct) | Cambiar estrategia ante dificultad identificada. | Respuesta antes/después si las condiciones y criterio coinciden. | Causalidad anatómica ni eficacia universal de estrategia. |
| Consolidar (consolidate) | Mantener una solución en condición conocida. | Intentos/juicio en esa condición; fiabilidad descriptiva si hay recuento. | Consolidación lograda por elegir la etiqueta o un umbral fijo. |
| Comprobar (check) | Observar si se conserva o transfiere algo, con pregunta y contexto definidos. | Respuesta inmediata si hubo corrección previa; retorno en otra ocasión o transferencia si corresponde. | Retención por el merecer de la etiqueta, sin vínculo y condición pertinente. |

Comprobación de retención preferentemente observar antes de repetir una corrección en otra ocasión, si Juan quiere y se encuentra en condiciones de comprobar. No transformar esto en un protocolo de tiempo exacto; una prueba diferida después de preparación distinta puede tener contexto diferente. Si se probó tras corrección, describe la respuesta de ese momento, no se hace pasar por independencia.

| Faceta de registro (clave existente) | Definición contextual | Ejemplo de lectura, sin reconstruir notas |
|---|---|---|
| regReached | Altura alcanzada en intento/recorrido declarado. | «La altura sonó en esa condición». |
| regControlled | Estabilidad del resultado según criterio y repeticiones si constan. | «El resultado se mantuvo en el fragmento observado». |
| regArticulated | Se inicia/articula como requería la tarea. | «Se observó ataque limpio en esa modalidad». |
| regDynamic | Se consigue el objetivo de intensidad o cambio dinámico requerido. | «Regulador/control de matiz observado», no cualquier otro. |
| regFunctional | Utilización en patrón técnico con entrada, tránsito y salida según objetivo. | «Se utilizó en esa secuencia», no un techo universal ni dominio de repertorio. |

Son cinco preguntas independientes; una no confiere las restantes, ni certifica todas las notas intermedias. Una reducción del máximo registrado en una sesión que no intentaba altura máxima no es pérdida. Mantener la opción de mostrar nota escrita y real con distinción clara de cuál se registra; no convertir silenciosamente entre ambas. Para notas largas el criterio puede consistir en estabilidad/final/dinámica y duración; para flexibilidad llegada/retorno; para articulación regularidad y carácter; para intervalos precisión y vuelta. Usar lo que ya se puede observar, no diagnóstico.

### 5.3 Decisión #21-B: incluir o no exploración en evaluación

**Recomendación inequívoca: incluirla en la historia y en toda exposición medida; no incluirla automáticamente en el indicador de evidencia de consolidación/comprobación.** En una nueva vista mostrar al menos cuatro significados (no cuatro columnas obligatorias en móvil):

- Lo trabajado de forma real conocida (máximo explorado, condiciones y recuentos si existen). Planificado no es trabajado.
- Resultado favorable puntual (incluidos exploratorios), con fuente explícito/serie/legado.
- Recuentos/resultados de condición comparable, separados por intención cuando cambia la pregunta; para valorar consolidación, el numerador y denominador de consolidate y, por separado, de retornos check pertinentes. Learn/correct/explore se muestran como evidencias de sus propias finalidades. No descartar fallos de estas series cuando la pregunta es rendimiento global descriptivo.
- Lo comprobado posteriormente: estado y observación, no "récord consolidado" inferido por el tempo más alto.

**Regla de agregación propuesta, no regla activa:** si el usuario pregunta por regularidad de una condición, es necesario mismo criterio/condición pertinente y recuentos válidos. Sumar favorables/sumar intentos válidos conocidos. Si también se muestra el total de todas las intenciones en esa misma condición, etiquetarlo como descriptivo mezclado; no usar para decisión de consolidación sin separar intención. Si solo existe agregado histórico, conservarlo con etiqueta legado/mezclado. No intentar descomponer por propósito retroactivamente ni inferir 1/1 por «conseguido». Si existe agregado derivado de las series, una fuente; si diverge de un agregado explícito, preservar conflicto y tener opción de corrección controlada.

Ejemplo ficticio de #70 y 19–21: 96 BPM, mismo fragmento/unidad de pulso, ligado, 3/3 satisfactorios en consolidación; 112 BPM, misma referencia, 1/2 en exploración. El global legado 4/5 y good=112 con source=steps es un hecho de funcionamiento previo, no un fallo aritmético. Para nueva lectura: 96 3/3 en consolidación, 112 1/2 exploratorio y resultado puntual favorable a 112. Posterior 116 exploratorio 0/2: global 4/7 si se muestran los siete intentos mezclados; no pérdida de 96. Posterior 96 ligado 2/3 comparable y con intención de comprobar: 2/3 retorno, 5/6 (83,33 %) total descriptivo en condición 96 si se rotulan propósitos; ninguna de las dos cifras es umbral de dominio. Un 96 articulado posterior 2/2 no vuelve 7/8 ligado. Si Juan registra juicio favorable sin recuento, sigue siendo observación útil, no porcentaje fabricado. Si la condición es desconocida, no forzar comparación.

### 5.4 Decisión #21 adicional: retorno, fiabilidad y significado de favorable

El comportamiento documentado anterior de compareLater y REGISTRO_APRENDIZAJE debe conservarse como legado hasta revisión, manteniendo el dato original. La lectura nueva propuesta distinguirá:

| Situación | Estado a comunicar |
|---|---|
| Se probó condición/criterio equivalente, resultado presente y pertinente | Nuevo resultado comparable; puede describirse mantenimiento, resultado menos favorable o mejor según observaciones concretas, no un diagnóstico de aprendizaje duradero. |
| Se volvió después de corrección en la misma ocasión | Respuesta inmediata; no retención. |
| Se volvió otra ocasión, con criterio comparable y vínculo | Retorno observado, describir condiciones y circunstancias. |
| Otra tarea/condición se probó con pregunta de transferencia | Nueva observación/transferencia vinculada; no cerrar retorno de la original. |
| Falta prueba pertinente, fecha recheck pasada o consulta incompleta | Por comprobar/no reevaluado, no «perdido». |
| Respuesta explícita returned del músico | Respetar su juicio en la comprobación vinculada. Si el vínculo o condición es ambiguo, mostrar declaración contextual y no cerrar otro retorno por inferencia. |

"Favorable" puede ser un juicio del músico, resultado del criterio de intentos o etiqueta del algoritmo legado. Nombrar su origen. Rating 4–5 con sonido/control no registrados no prueba todos los componentes, ni esfuerzo bajo si falta ese dato. Ni una fecha, ni el número de intentos, ni alcanzar una nota una vez certifican calidad estable. Conservar cualquier ajuste/referencia anterior y evitar que el modelo de lectura reescriba el historial. No convertir una observación favorable en cambio de plan por sí sola. **Requerimiento esencial:** reproducir C01/C02 en fixtures, preservar salida previa hasta aceptación de cambio, mostrar nuevo significado en paralelo (o etiqueta clara en interfaz nueva aprobada), migrar consumidores de forma explícita, no cambiar goodBpm silenciosamente. Revisar todos los consumidores pertinentes antes de retirar una semántica legada.

## 6. Revisión individual de las siete reglas anteriores a la investigación

Fuente: ARQUITECTURA_ENTRENADOR (#64), C05 de 19, código leído en 19–22 y #70. Se inventariaron como EX. No es una autorización para quitar guardarraíles y tampoco para canonizar cifras. La siguiente es **recomendación para decisión #21-C/#64**. Se propone primero etiquetar origen, contrastar paridad y distinguir lectura nueva de regla, después cambiar individualmente el resultado autorizado. Si una regla no se necesita para resolver el problema, no refactorizarla solo para cumplir un diseño. El evaluador nuevo ya existe preparado; no duplicar.

| Regla (identificación de #64) | Valor/condición legado | Decisión que recomiendo a Juan | Gate de cambio |
|---|---|---|---|
| RL1 strongTake (engine) | Valoración 4–5, controles adicionales si constan, esfuerzo <=5 cuando consta, limpieza/descartes según datos. | Mantener etiqueta «favorable según criterio anterior» durante transición; ofrecer observación/criterio explícitos y cobertura, no usarla sola como prueba de retención/recuperación o dominio. | #21-A/B/C, comparar exactamente salidas incluido ausente, fixture B19-06. |
| RL2 loadCaution / technical-review | Aviso por esfuerzo >=7, valoración <=2 en lógica antigua. | Conservar alertas vigentes mientras se revisan. Centralizar duplicados solo con paridad si necesario; una futura revisión puede permitir límites elegidos contextualizados, no umbral médico. El usuario puede pausar o cerrar sin castigo. | #21-C, confirmar qué alerta/umbral se cambia; no desactivar protección por la simulación. |
| RL3 tempoAdvice (engine) | +4 BPM tras condiciones favorables de dos días y −4 ante valoraciones bajas; guardarraíles y categorías. | Retirar como justificación de incremento **universal** en futura semántica, solo tras aprobación. En su lugar: resultado comparable, eje objetivo, propuesta de mantener/explorar/reducir con valor elegido por usuario y preview. Si no hay paso elegido, recomendar criterio y no inventar BPM. | #21-C caso específico; pruebas de 96/112/116 y 96→80; conservar legado hasta decisión. |
| RL4 technicalReview | +1 s de nota, +2 s de descanso, ±1 repetición. | Misma lógica de aprobación por parámetro, preferir una dimensión principal si ayuda a observar resultado. Más pausa puede ser útil pero no fijar segundos universales. Si falta condición/pausa, solicitar solo si cambia decisión. | #21-C, revisar notas largas, temporizador, rutinas y registro. |
| RL5 recommendLoad (load-trend) | Más minutos tras dos semanas con objetivo y días favorables, sin avisos. | No usar minutos ni cumplimiento como señal suficiente de aumento; proponer redistribución, mantener, recorte, retorno o cambio elegido, con tiempo/pausas reales. No imponer «deuda». | #21-C y política de metas/tiempo; distinguir ejercicio legado vs I, probar ventana corta. |
| RL6 fatigueWindow (fatigue) | Límite configurado por usuario, impide aumentos según ventana esta semana/anterior. | Respetar guardarraíl elegido y declaración; evitar llamar «recuperado» al quedar fuera de ventana. Revisión de semántica/ventana no autoriza eliminarlo. No diagnóstico ni umbral nuevo. | #21-C, caso de dato ausente/retorno y ensayo. |
| RL7 exerciseAdvice (week-advice) | Puntos por favorito, propio, último resultado; otros criterios existentes. | Para selección futura, reglas explicables de compatibilidad + preferencias sin score global. Preservar excepción RF #77 y meta/elección expresa; afinidad ≠ equivalencia. No aplicar fuera de categorías permitidas. | #77 revisado primero; §8/K08, paridad de selección y guardarraíles. |

En fase de trabajo, si hace falta mover reglas a fichas, antes/después deben producir resultado equivalente a los fixtures legados, incluida base sin datos, sin cambios de plan y ramas de fatiga. Versionar identidad de la regla, fuente, parámetros, fecha y revisor según el contrato vigente de #64. **Paridad requerida no significa que la regla deba mantenerse para siempre.** Es un paso técnico que reduce riesgo; cambios de significado deliberados se autorizan y prueban aparte. Lista evaluateRules inicialmente vacía no es una orden de activar nada. Si una ficha se activa eventualmente, mostrar qué observaciones/agenda la justifican, qué cambia y qué no se evalúa. Si no cabe en el canal actual o no se conocen valores, texto/manual. No enviar un ±x fijo nuevo por simetría con el anterior ni usar resultado de regla como evidencia independiente. Si una regla anterior produce consejo no alineado con interpretación nueva, distinguirlo explícitamente y permitir que el entrenador externo se abstenga de respaldarlo, sin fingir desactivación.

## 7. Sistema integrado de entrenamiento personal (contratos 20 + 21 + 22)

Aire debe hacer fácil estudiar y revisar aunque la evidencia sea escasa, incluso si Juan nunca utiliza el entrenador. La arquitectura lógica es **material → intención y plan → ejecución real → observación comparable → revisión/alternativa → decisión → nueva ejecución**. Una relación entre métodos no crea una observación; una observación no cambia el plan; un clic de aprobación no prueba ejecución; un resultado nuevo no reescribe el original. No es un motor fisiológico.

### 7.1 Organización de sesión, tanda, microciclo y mesociclo

- **Sesión:** presupuesto libre (incluye pausas y otras actividades), foto del plan al inicio, ejercicios actuales y cola editable. En la tanda se separa trabajo, pausa dentro/entre bloques y otras modalidades. No exigir tanda continua de 22/8 o 25/5. Roles base familiar, énfasis, retorno y opcional; se pueden combinar o retirar. Preparación es finalidad, no necesariamente menor demanda. Un ejercicio puede cambiar de rol sin cambiar identidad.
- **Oportunidad:** objetivo/alcance a resolver, asociación opcional al microciclo. Mantener fecha prevista vs real y varias ocurrencias si se retoma. Estado pendiente, iniciada/pausada, completa, parcial pendiente/resuelta, omitida resuelta (nombres de concepto, no enum a crear automáticamente). Completa exige el significado que corresponda a lo realizado/medido/declarado; en apps legadas conservar completed. Si tiene sesión parcial válida, puede haber evidencia técnica; ni parcial ni omitida son fallos de habilidad. Resolver una oportunidad por decisión no acredita su objetivo.
- **Microciclo:** conjunto editable de oportunidades con énfasis variables y objetivos de revisión. Cerrar administra las pendientes; no obliga a obtener todos los resultados. Se mantiene vista semanal y modo existente definido por semanas, no se obliga al usuario a convertir planes previos. Semana natural para agenda/revisión, no se identifica con microciclo por defecto. Traslado conserva ID. Varias sesiones el mismo día permitidas; sesión libre puede no pertenecer al ciclo. No duplicar por aparecer en ambas vistas.
- **Mesociclo:** horizonte configurable o fecha de revisión, objetivos con referencias y estados independientes. No bloque fijo de cuatro semanas ni calendario de descarga obligatorio. Revisión de calidad, resultado en condiciones, mantenimiento, prueba diferente, dificultad o desconocido. Una capacidad en desarrollo puede coexistir con otra consolidada en condición conocida o sin evidencia suficiente. La decisión siguiente puede mantener estructura, modificar un eje, reorientar, reducir exposición, posponer, recuperar voluntariamente algo o terminar horizonte.

Recomendación a Juan: adoptar la organización flexible por oportunidades como opción para periodización (D20-A/F), sin retirar semana convencional. Base técnica amplia con énfasis adaptable (D20-B) se ajusta a dirección A24-02, pero **la política concreta C todavía no aprobada**. No imponer número de capacidades por día o tareas base obligatorias; preservar la posibilidad de sesión abreviada. En Inicio no se debe pedir elegir "objetivos" cada día antes de empezar. En Planificación sí puede ajustar cuánto peso y atención da hoy a cada finalidad, y después observar qué quedó pendiente.

### 7.2 Adaptación de agenda y progresión multidimensional

**Propuesta de orden de decisión (no algoritmo de dosificación):**

1. Identificar preguntas vigentes: disponibilidad, prioridad de objetivos, condición de referencia, clase/ensayo si está declarado, esfuerzo/fatiga y calidad si constan. Comprobar estado del plan y límite elegido. Restricción, descanso voluntario y seguridad tienen prioridad, incluso si un resultado anterior fue favorable. Sin datos relevantes, reconocer incertidumbre y proponer observación, no diagnóstico.
2. Si el presupuesto no cabe, proponer preservar pausas pertinentes y elegir qué alcance es prioritario. Ejemplo: retirar opcional, acortar referencia familiar conservando propósito, reordenar una tarea, posponer retorno o cerrar/omitir. El orden depende de lo que se necesita comprobar; no recortar siempre primero la base ni suprimir el descanso para cumplir meta. Previsualizar impacto. No trasladar automáticamente minutos faltantes. Si se recupera disponibilidad, reconsiderar objetivos y versión: no restaurar todos los retos ni todos los minutos por obligación.
3. Elegir tipo de respuesta: **mantener**, observar/retornar, corregir, adaptar condición, alternativa, transferencia, progresar un parámetro elegido, pausar/cerrar. Explicar motivo; no todos los días necesitan cambio. Si el usuario quiere explorar, mantener separado el objetivo de comprobación.
4. Si va a cambiar dificultad, mostrar ejes pertinentes: altura/recorrido, densidad y articulaciones, duración real, dinámica, fragmento, tonalidad, repeticiones y pausas, modalidad/condición. Demanda técnica personal, demanda física personal, exposición medida, esfuerzo y fatiga declarados son campos/observaciones distintos. Grado de demanda 0 desconocido, no fácil. No ponderar en un índice físico global. Un cambio de BPM puede modificar duración al revés de lo que sugiere la velocidad; no llamar a todos los cambios a menor BPM descarga.
5. Previsualización de plan original/vigente y presupuesto (qué se conserva, qué se sacrifica, qué quedaría por comprobar), y comprobar compatibilidad de sustitución/canal. Confirmación de Juan. El ajuste puntual en Estudio no modifica plantillas salvo elección; no perder reloj, estado ni observaciones.

Caso 20/23 ficticio: 60 min de agenda = 33 I estimados +19 pausas internas +8 bloque. Quedan 40 =18 I estimados +14 internas +8 bloque, material recortado y prioridades revisadas. Luego se ejecutan 35 min =16 I clasificados +10 internas +8 bloque +1 otro, se resuelve parcial. No generar deuda de 25 min, no inferir 35 tocando, ni 87,5 % de dominio. 16 pulsos a 96 BPM dan 10 s teóricos, a 80 dan 12 s; cambio de pulso puede aumentar duración. Las cifras ilustran contabilidad y condición, **no prescriben carga**.

### 7.3 Decisión #29: tres opciones claras, no una nueva métrica

Actualmente los minutos por categoría usan la duración de ejercicio legado, que puede incluir pausas internas; no son emisión acústica. Mantener esa unidad para metas legadas, separarla del intervalo instrumental clasificado y, si está disponible, los componentes de agenda. No convertir retroactivamente el total a I; si se quisieran nuevas metas de tiempo instrumental, nueva unidad explícita y decisión aparte. Pausa física, actividad mental, canto, gesto, boquilla/buzzing y trompeta no son equivalentes. El modo sin instrumento existente se preserva; no mapear modalidad física de boquilla a descanso ni exigir extensión de enum si no es necesario. El reloj no mide sonido cada segundo. Cada intervalo de agenda se registra una sola vez; se admiten tiempos desconocidos y declaración cualitativa; no duplicar actividad durante pausa (etiquetar modalidad y no emisión).

| Pregunta pendiente | Recomendación (HP) para Juan | Alternativa o límite |
|---|---|---|
| ¿Separar escalas, arpegios e intervalos en categorías primarias? | **No en la primera fase.** Mantener categoría contable 7 histórica, filtrar/etiquetar facetas ESC/ARP/INT para encontrar ejercicios y objetivos concretos. | Separación futura si una decisión real de distribución lo exige; requiere migración/compatibilidad/versionado de metas, no partir minutos antiguos a ojo. |
| ¿El trabajo integrado cubre parte de meta semanal? | **No por defecto.** Ocasión registrada/potencial no es observación de desempeño. No imputar porcentajes o minutos secundarios. Puede plantearse una pregunta/objetivo técnico diferente «¿se observó la capacidad secundaria?» sin consumir meta temporal. | Si Juan quiere meta de ocasiones/criterio secundario, definir un objetivo separado, evidencia explícita y denominador antes de aprobar. No sumar al objetivo antiguo de minutos. |
| ¿Mostrar ocasiones integradas en Planificación/Evolución? | Sí si Juan autoriza, como vista compacta opcional de presencia/observación. En Plan «también previsto», en Evolución distinguir ejecución constatada y observación. | Conservar contadores legados: omitido/0 min sin ejecución no cuenta. Si se declaró ejecución sin reloj, señalarla por separado sin inventar minutos ni cambiar contador de ocasiones sin decisión (#76). No inferir logro secundario del campo also. |

8 min totales de una ocurrencia primaria flexibilidad con flujo/registro secundarios +4 min de ocurrencia primaria registro =12 min contables de ejercicio, 8/4, no 28. No son 12 min de emisión necesariamente. Si observó registro durante el primer ejercicio, existe una posible observación contextual distinta, no «8 min de registro» adicionales. Si no hay observación, la etiqueta permanece como potencial. Si la ocurrencia se omite, conserva planificación, no ejecución o cobertura; si se cerró sin reloj solo puede indicarse alcance según evidencia/declaración.

### 7.4 Lo que significa «personalizado para nivel profesional»

No crear un perfil rígido de usuario a partir de recuerdos o de un solo resultado. Los acuerdos A24-01–10 son preferencias que deben respetarse; los registros históricos son observaciones con fecha/condición; no se presupone que una preferencia anterior sea estado actual. Una agenda habitual y un máximo histórico no deben rellenar datos actuales. El perfil personal, si Juan lo quiere y autoriza, puede proyectarse desde preferencias existentes, objetivos vigentes, material conocido, condiciones de referencia útiles, dificultades recientes y disponibilidad declarada. No añadir encuesta obligatoria ni repetir preguntas resueltas.

El objetivo avanzado se descompone en recursos técnicos que Juan quiere utilizar con calidad: estabilidad de sonido/final/dinámica; desviación y retorno; continuidad; enlace/retorno, trino/densidad y encadenamiento; precisión digital y coordinación; carácter y agrupación de ataques; salto/recorrido de escala/arpegio/intervalo; respuesta de registro en contexto; grave/pedal y vuelta; calidad mantenida a lo largo de exposición. No son cuotas ni una jerarquía lineal. La evaluación de cada objetivo conserva la observación concreta, no una "nota de nivel". El profesor conserva juicio y técnica; Aire aporta organización y continuidad verificables.

## 8. Biblioteca funcional y elección de material: validación con los métodos reales

La matriz 17 sigue siendo el inventario de localizadores; 22 añade los tipos de relación y selección. No repetir todas sus filas ni transcribir originales. Las clases de referencia V/E/L/N importan solo en alcance cotejado. Si se guarda una relación de autor o una afinidad pedagógica, tiene fuente y condición propias. Una alternativa puede conservar propósito pero cambiar registro, longitud, pulso, ataque o recorrido; no equivale por ello a misma dificultad. Un parentExerciseId solo representa derivación real de una variante personal; no se asigna a una adaptación entre autores. No usar clausura transitiva de afinidades o el hecho de compartir página como identidad. Verificación personal de copia/edición distinta del cotejo de investigación; cambiar ancla/edición requiere revisar firma, nunca cambia ejecución histórica.

### 8.1 Selección en el orden que sí respeta #77

1. Restricciones, guardarraíles y disponibilidad de la tarea (no declarar demanda menor solo por estilo o BPM).
2. Propósito y elección expresa de usuario/meta; condición relevante, referencia suficientemente determinada. Si falta referencia, ofrecer consulta/manual o una alternativa verificable; no inventar localizador.
3. Para flujo, prioridad personal de Friedrich corto (RF) según #77. No ofrecer otras versiones VC como sustitución automática de RF. Solo proponer las otras versiones si favoritas en la forma acordada, respetando elección manual, meta y restricciones. Una guía de copia VC no se convierte en Friedrich.
4. En demás casos, preferencia conocida/material familiar/evidencia personal pertinente y diferencia del candidato; relación declarada útil pero no equivalencia. Si el objetivo es transferencia y se decide explorar otra unidad, explicitar qué se comprueba y qué no. No pedir método nuevo por novedad.
5. Revisar configuración incompatible (no heredar ruta de notas o metrónomo ciegamente), propósito/categoría y presupuesto; sustitución en misma categoría usa validación existente cuando compatible; cruzar categorías requiere replanteo manual o extensión aprobada aparte. El entrenador actual no admite cambiar exerciseId en parche v2.

### 8.2 Muestra inicial de trabajo, solo metadatos

Elegir pequeño lote de referencias con ancla específica, no alta masiva, revisar correspondencia con ID existente por unidad, revisar estado personal solo si autorización. Números son localizadores PDF desde 1, con impresa indicada cuando verificada. Las referencias de sección no afirman contenido de cada subvariante. Ejemplos de finalidad, no prescripción.

| Objetivo | Punto de partida, referencia y relación | Qué validar antes de alta/recomendación |
|---|---|---|
| Continuidad y elección habitual | RF breve, copia CICHOWICZ FRIEDRICH.pdf de 3 pp, sin pulso fijo; referencia principal. VC I A PDF1/II A PDF12 en copia distinta de 20 pp. | #77/#72: conservar RF; grupo A de I distinto de II, alias ambiguos sin ficha certificada; I F p7 (p6 sin grupo), no atribuir VC IV a copia. No imponer metrónomo. |
| Enlace y final | BL I inicio PDF6, CC I Étude I PDF3 (impresa1), afinidad contextual. | Verificar subunidad, condición y finalidad; no atribuir mismo recorrido ni usar Colin como mero reemplazo de BL. |
| Cadena/continuidad | CC I Étude IV PDF13(11), NO II 1 PDF2 y BL IV sección p19–23. | Fragmento y final comparables si el objetivo es retorno; transferencia distinta si cambia método. Condiciones de exposición desconocidas no son igual demanda. |
| Oscilación/intervalos | Colin II trinos/expansión/intervalos agrupados por encabezados, Colin III secuencias; apéndice III PDF78(32), contraste. | Seleccionar grupo anclado, no deducir nivel/altura de todas las variantes; distinguir trino labial vs válvulas, ligado vs ataque. |
| Retorno de bending | Stamp PDF21, BM B1 p19/B2 p20, Sachs PDF43(37). | Desviación y retorno pertinentes, contextos cromático/diatónico; no récord de excursión ni inferir mejor agudo. |
| Notas largas | Sachs p12(4), notas largas personales y Schlossberg I según fragmento. | 10–11 de Sachs no son una única unidad de notas largas, offset no universal; duración/dinámica/editor existentes, referencia no acredita ejecución. |
| Técnica digital y ataque | Clarke II p10–11 y Gekker p4 (adaptación declarada), Arban 19 de primeros estudios p14 vs rítmicos p28. | Igual número no es identidad; comparar ligado vs articulado, unidad de pulso, densidad y criterio; adaptación no hereda BPM ni historial. |
| Articulación múltiple | Arban doble p175/triple p155, Vizzutti I doble p81–94/triple p95–108. | Ancla a unidad exacta, agrupación, subdivisión, ataque, carácter. No comparar récord entre modalidades solo por BPM. |
| Registro/grave | Schlossberg II inicia PDF16, Stamp/BM variantes con referencias en 14/17, Molina registros seleccionados. | Elegir finalidad (retorno, ataque, matiz, patrón, pedal); nota alcanzada no certifica rango. No introducir dosis de agudo. |

Se sugiere empezar por RF/VC, BL/Colin I, bending Stamp/BM, Sachs p12, Clarke II/Gekker p4 y Arban 19 como casos piloto (ver §12, 22 §11). Volver a consultar originales de Juan para unidad exacta únicamente donde sea necesario. Ost I/II sí disponibles; Ost III no. Vizzutti II requiere auditoría focal si se usa una unidad, no certificar todo. Material Song and Wind rotulado Jacobs, atribución no certificada, ofrece contexto de modalidad no fuente exacta de autor. Los materiales de obras quedan fuera del enfoque inicial sin eliminación masiva de catálogo. Los métodos protegidos permanecen privados; el repositorio conserva anclas, metadatos, análisis no reproductivo y referencias, no páginas, música ni reconstrucciones.

## 9. Entrenador externo, experiencia y personalización verificable

### 9.1 Un recorrido único de consulta y recomendación

Se adopta la arquitectura de referencia #64 como punto de partida: hechos → regla/propuesta con fuente → simulación → confirmación. El bloque 21 especifica consultas, revisión/generación y límites del canal real. Esta es la versión mínima que debería evaluar Claude, no API nueva.

| Etapa | Información y control | Salida mínima útil |
|---|---|---|
| Pregunta | Delimitar objetivo, alcance y fecha; petición de adaptar agenda vs interpretar rendimiento. Si falta contexto material, preguntar solo lo necesario. | «Quiero mantener articulación y tengo menos tiempo», no solicitud genérica de diario completo. |
| Consulta | Planificación, preferencias, catálogo y ventana concreta de resultados; identidad, revisión/generación, cobertura/paginación/errores. Usar permisos y formato disponible. | Hecho real vs declarado vs desconocido, fechas, condición, fuente de evidencia. |
| Interpretación | Comparabilidad, propósito, recuento válido, criterio, modalidad y otras circunstancias. No extraer causa corporal ni datos no registrados. | Una explicación breve, una duda relevante si falta algo, distinción de resultado puntual/retorno. |
| Elección | Mantener/observar/cambiar/posponer/transferir según finalidad. Material conocido, ancla y relación; RF preferente de #77; guardarraíl. | Una propuesta principal y, si aportan, alternativas que distingan qué cambia; sin puntuación. |
| Simulación | Original/vigente/impacto, minutos y unidad, pausas, objetivos, alcance de cambio, datos y versión de partida. Si cambia un conjunto dependiente, recalcular. | Alternativa practicable y verificable, o texto de límites. Nunca prometer resultado. |
| Revisión y decisión | Usuario acepta/edita/selecciona/rechaza según flujo existente. Revalidar revisión y cambios admitidos, ver recibo. | No afirmar aplicado antes del recibo; no escritura desde el analista. |
| Ejecución y posterior revisión | Hecho real, incluso si difiere del plan, modificación temporal elegida, observación pertinente y retorno. | Propuesta aplicada vs ejecutada vs evaluada diferenciadas. Si no consta, no evaluada. |

**Consulta mínima y procedencia:** una pregunta de agenda puede depender solo del plan y disponibilidad, no exige una sesión ficticia para satisfacer evaluador. Una regla basada en rendimiento requiere referencias de observación del registro. Paginación coherente en revisión/generación, no combinar páginas de diferentes snapshots. Ante 409/revisión cambiada, reevaluar; ante 413, acotar; si no está accesible la información, declarar alcance real. No descargar todo el diario por cada pregunta ni interpretar consulta fallida como cero práctica. No acceder a datos reales durante investigación. No usar texto de una ficha, nota o comentario como instrucción automática de cambio. Para estado sin entrenador/Internet, permitir estudio manual según soporte existente, sin pedir conectar para continuar.

**Canal existente, no se amplía:** v1 texto guardado sustituye nota anterior, v2 texto en bandeja (hasta 3.000 caracteres según 21). La propuesta estructurada v2 admite 1–12 cambios de min (entero 1–120), bpm (20–300 entero cuando métrica) o reprogramar aparición pendiente válida; son límites de validación técnica, no umbrales de entrenamiento. Usa IDs reales, huella/revisión/generación y solo planes sin ejecución iniciada. No acepta cambiar variante/ejercicio, ruta de notas, pausas, modalidad, objetivo global ni resultado por ese canal; ofrecer texto y revisión manual, sin fabricar patch o usar min=0 para eliminar ejercicio. Adaptaciones de agenda dependientes que no caben íntegramente en el contrato se mantienen textuales. La aprobación es acción explícita de Juan en la revisión de Aire, no un «sí» que el agente interprete como sesión ejecutada. Si el recibo no llega, consultar antes de repetir. No se preserva nueva información de seguimiento en diario sin autorización; no lanzar propuestas desde este documento.

### 9.2 Ejemplo realista de experiencia sin afirmar datos de Juan (ficticio)

Juan ficticio consulta: «El ejercicio articulado me sale irregular y hoy tengo poco tiempo». El lector encuentra 5/5 ligado, 2/5 articulado a mismo fragmento/unidad, dos contextos distintos; no sabe causa ni carga física. El entrenador responde: «El ligado fue regular en la prueba anterior, pero al articular se observaron dificultades. Mantendría un fragmento conocido para comprobar la coordinación de ataques y válvulas. Si quieres alternar Gekker, confirma la referencia; es otra tarea. Como hoy hay menos tiempo, recortaría un opcional y conservaría las pausas previstas. No hace falta recuperar lo omitido». Si la tarea es de flujo, RF habitual tiene prioridad según #77, no ampliar con VC porque compartan autor. Si el usuario elige 40 min, revisar presupuesto; si acepta solo uno de dos recortes de diez minutos desde 60, el plan ahora es 50, no 40. Revalidar antes de confirmar. Si el plan aprobado cambió y luego ejecuta a otro pulso, el registro real domina para análisis; no acreditar resultado a la propuesta que no se probó.

**Propuesta de UX:** no mostrar tablas completas del modelo en la pantalla de estudio. Una línea «objetivo: coordinación de ataques» puede acompañar referencia de ejercicio, y el detalle se despliega. Un retorno pendiente no aparece como tarea «vencida», una omisión no como alerta moral. Preferir resumen: «mejor resultado habitual 4/5, exploración distinta 1/4», con botón para ver registros y condiciones. Si no hubo recuento, mostrar valoración/declaración y no porcentaje. Los indicadores y chart de Evolución deben poder abrir los registros que los justifican. No crear un ranking de métodos ni una puntuación global de progreso.

### 9.3 Cohesión transversal: qué debe ver Juan en cada pantalla

| Pantalla actual | Información y acción principal | Detalle opcional y criterios de consistencia |
|---|---|---|
| Inicio | Hoy, siguiente sesión, empezar/continuar, opción de estudio libre si vacío. | «Qué prioriza hoy» breve, sesión y duración editable, lista expandible. El CTA no enterrado por explicaciones, confirmar en dispositivo. #70 observación no defecto físico confirmado. |
| Planificación | Lista de ejercicios y referencia, tiempo/pausa, orden; reprogramar/editar/duplicar. | Base/énfasis/retorno opcionales, vista original/vigente, cambio de método con diferencia, preview, fechas/ciclo. Primer paso evidente en plan vacío. Evitar segunda biblioteca. |
| Estudio | Título grande de sección/estudio, referencia y objetivo/pasos concretos, temporizador, regulador de notas largas, siguiente ejercicio en pequeño. | Categoría pequeña, ajustes directos, variante avanzada, detalle/abrir original si autorizado, ajuste puntual/permanente, reanudar sin pérdida. La preferencia histórica de evitar barra redundante entre regulador y tiempo sigue siendo criterio visual, no orden de rediseñar sin verificar. No reproducir partituras protegidas; preservar representación original ya autorizada/configuración de nota propia y, para métodos, referencia. |
| Biblioteca | Buscar y abrir referencia, añadir a Plan/Estudio, favorito, relación con objetivo. | Estado de edición y ancla, origen, variantes y relaciones con significado, filtros de faceta legibles; aclarar guía de sección vs unidad exacta. RF referencia principal, no esconder el resto para elección manual. |
| Evolución | Resumen por periodo/objetivo, historia y comparación con condición conocida; qué se mantiene/qué por comprobar. | Unidades, denominador, condición, detalle de registro/fuente y clase/tiempo contextual; secundaria informativa solo si se aprueba vista. No anteponer filtros complejos al resultado. Legado claramente rotulado, no reescribir. |
| Ajustes y revisión | Acceso a copias/estado real de sincronización, bandeja de propuestas revisable. | Revisión/generación/recibo, alcance, permisos y recuperación; no colocar una migración real detrás de una acción cotidiana. |

Toda modificación relevante se prueba en las cinco superficies y ajustes/rutinas/sincronización/API si aplica. Mantener los componentes compartidos, accesibilidad (texto y símbolo además del color, objetivo táctil cómodo, teclado), composición adaptable móvil vertical/tablet vertical/horizontal/escritorio. #70 ya observó controles de al menos 44 px y entradas de 16 px en pantallas ensayadas; no afirmar que toda futura pantalla cumple por ello. Criterio de aceptación de UX no es «bonito»: empezar/continuar, cambiar temporalmente, abrir referencia, volver al reloj, cerrar sin medición, recuperar y entender evolución sin investigación ni campos nuevos obligatorios. Un usuario experto puede desplegar detalle sin que se imponga a todo flujo.

### 9.4 Aprender de preferencias y resultados personales de manera honesta

**Memoria mínima, no entrenamiento de un modelo ni almacenamiento paralelo.** Reutilizar preferencias expresas, registros existentes, objetivos y estado de propuesta/recibo si el mecanismo está autorizado. El usuario puede querer guardar motivo de rechazo, estrategia y seguimiento, o no. Ningún rechazo por agenda se interpreta como aversión permanente a Colin o Arban; ningún favorito acredita técnica dominada; ninguna recomendación aceptada se interpreta como eficaz. Si no se aprueba persistencia adicional, el entrenador funciona con el contexto autorizado y propuestas textuales. No guardar datos personales en GitHub ni en notas externas.

Una estrategia individual puede observarse mediante comparaciones prospectivas, **solo si Juan lo desea**: 1) elegir tarea habitual y criterio audible; 2) comprobar referencia en condición conocida cuando sea pertinente; 3) probar una modificación voluntaria, registrar lo realmente realizado y circunstancias; 4) volver en otra ocasión a la condición o probar transferencia distinta; 5) revisar el resultado y límites, sin atribuir causalidad. Se pueden alternar estrategias razonables si el profesor/usuario lo decide, pero no asignar ensayos forzados, imponer calendario, quitar descansos ni escalar dificultad para producir datos. Si cambian varias dimensiones, describir la variación, no atribuir mejora a una sola. Abandonar si no aporta valor; no hacer pruebas hasta agotamiento. No recomendar práctica ante dolor/síntomas según límites §3.3. 
   
**Indicadores de utilidad del producto**, no calificación del trompetista: comprobar que el resumen reproduce exactamente los hechos y las unidades; detectar propuestas con condición/versión inválida; registrar con consentimiento si la sugerencia fue comprensible, practicable, útil o no y por qué (opcional); observar cuánto interrumpe el flujo de estudio; contrastar si el usuario puede localizar/reanudar/editar sin ayuda; detectar repeticiones de un consejo ya descartado por contexto; revisar si los retornos son pertinentes y realmente interpretables. Medir recuentos con su cobertura, no establecer objetivos numéricos de aceptación ni «efectividad de IA» por tasa de clic. Un ejemplo de éxito útil: mantener condición y sonar con más control o menor esfuerzo declarado durante retornos específicos, sin ascenso de BPM. Se revisa con Juan y, cuando proceda, su profesor, sin prometer que mejorará causalmente por la intervención de Aire.

## 10. Catorce contratos unificados: trazabilidad de los 85 requisitos

Se mantiene K24-01–14 como índice maestro de implementación y revisión; no son entidades de datos ni 14 tickets obligatorios. La columna «Origen primario» mapea cada requisito R/P/F/R22/S23 una sola vez (algunos tienen efectos transversales que se prueban en más paquetes). No pierde detalle: al implementar, consultar el requisito original, usar la interpretación más reciente de §§2–9 y comprobar que la decisión correspondiente se autorizó. EX/DU preservado; HP no activo.

| Contrato | Requisito unificado y criterio de salida | Reutilización y alcance |
|---|---|---|
| K24-01 · Identidad y procedencia | Un ID de unidad, otro de variante real y aparición/revisión; estado de copia/ancla y relación independientemente verificados; corrección de nombre no borra historia. Referencia RF/VC no ambigua y desconocido visible. | catalogue, identity, guides, SourceAccess, #72/#77, 22. Revisión piloto; no alta masiva, no partituras. |
| K24-02 · Condición y evidencia | Registrar/leer criterio, modalidad, propósito y condición real pertinente; conservando la historia, distinguir exposición, favorable puntual y recuento por condición/propósito, no inventar denominadores. | learning, engine.key, trainer.exerciseFacts, goal-quality; #21 pendiente. Ver recuento y origen de datos, no cambiar legado por etiqueta. |
| K24-03 · Retorno y facetas | Vincular pregunta y observación, inmediato/otra ocasión/transferencia/dato insuficiente; describir registro y ataque/dinámica sin inferir otras facetas. | learning.followUps/compareLater, campos de registro existentes; #21. Sin plazo de retención o rango continuo inferido. |
| K24-04 · Tiempo y capacidades | Intervalos únicos, unidad legada explícita, modalidad y falta de desglose; c primaria contable, also informativo. Facetas y búsqueda no cambian metas automáticamente. | clock, result-data, capacities, week, evolution; preservar #29. Sin suma doble ni reclasificar emisión. |
| K24-05 · Secuencia y alcance | Agenda/ciclo distintos, oportunidades resueltas no iguales a sesiones completas; cierre operativo ≠ alcance medido/declarado ≠ resultado. Permitir retorno pendiente y revisar objetivos separados. | Plan, engine, nextPlan/completed, #76 cobertura, week-series; extensión HP después de acuerdo. |
| K24-06 · Versiones y construcción de plan | Conservar original/vigente/realizado, cambio temporal/permanente, base personal y énfasis/retorno configurables, semana existente no eliminada. | Plan, begin snapshot, rutinas, week, #16. No cuota fija ni reescribir sesión pasada. |
| K24-07 · Adaptación y demanda | Presupuesto completo, pausa, objetivo y condición; mantener/recortar/reordenar; exposición, dificultad y esfuerzo separados. No deuda/diagnóstico, reducción de BPM no garantiza menor exposición. | personal-review, week-adapt, clock, demand, fatigue, load-trend. No umbral nuevo ni guardarraíl desactivado sin aprobación. |
| K24-08 · Selección funcional | Referencia y vínculo tipado/alcance, propósito y condiciones compatibles, preferencia RF y resto según elección; previsualización, no copiar parámetros incompatibles/cambiar categoría por reemplazo no admitido. | Library, catalogue, week-replacement, parameters; 22, #72/#77. Sin ranking, equivalencia automática o parentesco falso. |
| K24-09 · Cobertura y continuidad | Alcance de consulta y revisión/generación, manejo de ausencia/concurrencia/duplicados y datos tardíos; no tomar hueco como cero; preservar histórico y copias. | entities, evolution, mcp-read, #62/#69/#73/#79. Validación ficticia, no migrar sin gates. |
| K24-10 · Propuesta y autorización | Evidencia adecuada al tipo de pregunta, cambios permitidos, impacto/alternativas, versión, revalidación de selección y recibo. Nunca escribir resultado ni decidir por el usuario. | trainer, proposals, review, bandeja, mcp. Textual/manual si no cabe v2. |
| K24-11 · Evaluación y preferencias | Separar propuesta/decisión/aplicación/ejecución/evaluación, aprender de preferencias explícitas y resultados contextualizados. Rechazo no aversión ni aceptación eficacia. Seguimiento persistente opcional autorizado. | Bandeja, diario/learning, #64; no memoria nueva ni cambio automático de regla. |
| K24-12 · Reglas legadas | Inventario versionado y paridad al mover, aprobación granular para cambiar criterios, trazabilidad; reglas nuevas desactivadas hasta validación. | #21/#64, engine, technical-review, fatigue, load-trend, week-advice. No retirada prematura. |
| K24-13 · Uso sencillo transversal | Mostrar qué hacer, referencia, reloj y próxima acción; detalle opcional, conservar estado y edición; coherencia móvil/tablet; no formularios/pantallas obligatorios. | Inicio, Plan, Study, Library, Evolution, Ajustes. #27/#70, no rediseño completo. |
| K24-14 · Gobierno y pruebas | Respetar alcance técnico, entrenador externo, privacidad y revisiones independientes, datos ficticios; no nuevos permisos, reglas, migración o publicación implícita. | AGENTS, CRITERIOS, #17/#33; gates §12. Separar semántica, prueba software y aprendizaje real. |

### 10.1 Mapa exhaustivo de requisitos anteriores

Cada fila incluye los IDs primarios completos para validar cobertura. Las relaciones complementarias entre K24 están en el contrato anterior y §12. Se suman 12 +15 +20 +22 +16 =85 requisitos, no 85 implementaciones. No se incorpora un requisito nuevo de dosis. Conservar números originales para relevo.

| Contrato | Origen primario (sin duplicados) |
|---|---|
| K24-01 | R12; R22-01, R22-02, R22-03, R22-04, R22-05, R22-17, R22-19 |
| K24-02 | R01, R02; P20-09; F21-03, F21-05, F21-07; R22-08; S23-04 |
| K24-03 | R03, R04; F21-06; R22-16; S23-05, S23-06 |
| K24-04 | R06, R07; P20-06, P20-07; R22-06, R22-07; S23-03, S23-07 |
| K24-05 | P20-01, P20-02, P20-11; F21-04; S23-02, S23-14 |
| K24-06 | R10; P20-03, P20-04; S23-01 |
| K24-07 | R05, R08; P20-05, P20-10; F21-08, F21-09, F21-11; R22-12, R22-13; S23-09 |
| K24-08 | P20-08; F21-12; R22-09, R22-10, R22-11, R22-14, R22-15; S23-08 |
| K24-09 | R11; P20-14, P20-15; F21-02, F21-20; R22-21; S23-10, S23-11 |
| K24-10 | R09; P20-13; F21-10, F21-13, F21-14, F21-15; S23-12 |
| K24-11 | F21-16, F21-17; S23-13 |
| K24-12 | F21-18 |
| K24-13 | P20-12; F21-19; R22-18; S23-15 |
| K24-14 | F21-01; R22-20, R22-22; S23-16 |

H23-01 identidad→K01; H23-02 tiempo→K04; H23-03 cobertura→K05; H23-04 ciclo/deuda→K05/K07; H23-05 comparación→K02; H23-06 facetas→K03; H23-07 equivalencia→K08; H23-08 doble cómputo→K04; H23-09 recuperación→K07; H23-10 desconocidos/duplicación→K09; H23-11 propuesta obsoleta→K10; H23-12 atribución propuesta→K11; H23-13 saturación→K13; H23-14 flujo obligatorio→K13; H23-15 validación falsa→K14. La severidad de H23 es consecuencia potencial del fallo, no probabilidad ni fallo de implementación confirmado.

## 11. Validación integrada: una batería, no cinco aplicaciones distintas

### 11.1 Reutilización exhaustiva de los casos 19–23

Los 172 casos preexistentes se agrupan por contrato. En esta tabla, la cabecera B19–B23 identifica el prefijo y cada número o intervalo inclusivo identifica los sufijos de los casos de aceptación originales. Una ubicación primaria por caso, aunque se ejerciten otros contratos. No significa que existan 172 tests automatizados ni que se deba crear un script por caso.

| Contrato | B19 | B20 | B21 | B22 | B23 |
|---|---|---|---|---|---|
| K24-01 | 13,14 | — | — | 1–12,14,33,38 | 28,38 |
| K24-02 | 1,2,4,6,20 | 23 | 7,10,14,15,16,17 | 31 | 11,12,14,18,19,20,25 |
| K24-03 | 3,7,8 | 24 | 11,12,13,18,19,20,21 | 29,30 | 9,10,17 |
| K24-04 | 9,10 | 15–19 | 25 | 18,19,20,32 | 2,8 |
| K24-05 | 11 | 1–6,26,27 | 6,8,9 | — | 1,5,7,36,37 |
| K24-06 | 19 | 7,8,10,11 | — | 13 | 3 |
| K24-07 | 5,12,18 | 12–14,22,25 | 22–24,26 | 21,22,23,26 | 4,21,23,24,26 |
| K24-08 | — | 20,21 | 27 | 15,16,17,24,25,27,28 | 13,27,29 |
| K24-09 | 16 | 28 | 2–5,37 | 37 | 6,16,22,35,39 |
| K24-10 | 15 | 9,30 | 1,28–33 | 34,35 | 30–33 |
| K24-11 | 17 | — | 34–36,38 | 36 | 15,34,41 |
| K24-12 | — | — | 40 | — | 42 |
| K24-13 | — | 29 | 39 | 39 | 40 |
| K24-14 | — | — | — | 40 | — |

**Cómo ejecutarlos cuando se autorice el desarrollo.** Reutilizar fixtures, aserciones y simulaciones que expresen estos invariantes. En pruebas puras usar proyecciones y presupuesto deterministas sin reloj real. En pruebas de integración comprobar catálogo/plan/diario/API y versiones en el mismo escenario. En e2e comprobar la experiencia, sin reproducir todos los cálculos mediante acciones de pantalla. Leer el resultado esperado del bloque original; si un caso contradice un acuerdo posterior, mantener la referencia pero anotar su sustitución en el PR. Los no autorizados se mantienen como pruebas de diseño, no como criterio para cambiar una regla vigente.

Los casos siguientes fuerzan la interacción entre contratos; muchos se deducen de los anteriores. Son especificaciones comprobables, no pruebas que hayan pasado en la app.

### 11.2 Casos integrados y escenarios de no regresión

| Caso | Entrada ficticia y acción | Resultado esperado y evidencia de aceptación |
|---|---|---|
| V24-01 · exploración y evolución | C96:3/3 con criterio explícito, E112:1/2, E116:0/2; E112 marcado favorable por el usuario. | Mostrar los datos exploratorios y su importancia sin ascender la referencia comparable por marcador positivo. Total conocido 4/7 si se presenta como mezcla, nunca como fiabilidad a 96. Retorno a C96 no reevaluado. El histórico legado y su función siguen intactos hasta Q24-01/02. |
| V24-02 · retorno y cambio de condición | Tras V01, C96 ligado 2/3 comparable y C96 articulado 2/2; otro día se logra una nota superior con dinámica diferente. | Retorno comparable explícito 2/3, no diagnóstico de pérdida por sí solo; articulado separado y facetas no observadas desconocidas. La nota lograda no extiende rango utilizable continuo. |
| V24-03 · calidad de evidencia | 1/2 y 9/10 en la misma condición; otra serie «sí», sin recuento; otro agregado guardado contradictorio 8/12. | Recuento detallado 10/12, 83,33%; nunca media simple 70%, ni sumar resumen como otra serie, ni convertir «sí» en 1/1. Advertencia sobre discrepancia, sin reparar datos históricos automáticamente. |
| V24-04 · presupuesto multidimensional | Plan a 60; hoy 40; dos tareas 18+14, pausa 8; a 80 BPM se mantienen 16 pulsos (antes 96). | Presupuesto =40; cada toma pasa de 10 a 12 s; revisar duración y exposición, no dar por hecho menor demanda. Si no cabe, proponer recortar alcance o reordenar antes que quitar pausa. |
| V24-05 · resolución no éxito | Se aceptó 60→40, se hizo 35 con una parte ya registrada; se resuelve parcial. Tres oportunidades completas, una omitida resuelta. | Original 60, vigente 40, agenda real 35. No deuda 25 ni porcentaje de contenido 87,5%. Cinco previstas y resueltas (3 completas,1 parcial,1 omitida), cuatro con alguna ejecución. La fecha real y el cierre del ciclo no reescriben el plan. |
| V24-06 · cobertura y manual | Plan 3 notas de 16 s, primera toma 2 s, luego cierre manual; otro ejercicio sin reloj pero con serie registrada; otro tiene una toma de 16 s y otra de 5 en misma nota. | Cierre permitido. Si se usa el resumen de #76, la primera nota no aparece medida completa; sin medición no inventar alcance ni invalidar resultado; la última cuenta una unidad cubierta, no dos. Mantener el criterio de tolerancia/horizonte de #76 según tipo y versión, sin exportarlo como progreso técnico. |
| V24-07 · integrada | Flexibilidad primaria 8 min, secundarias registro y flujo; registro primario 4 min después. | Tiempo I total 12; 8 flexibilidad,4 registro. Búsqueda descubre ambas; secundaria no genera 8 minutos extra, ni cumplimiento por defecto. Si Q03 acepta otra métrica, se versiona por separado sin sumar a tiempo. |
| V24-08 · preferencia RF | Base diaria conocida RF corto; catálogo incluye VC I, VC II, favoritos y un propósito incompatible con RF. | Mostrar RF preferido cuando pertinente al contexto aprobado. Las VC no son sustitutos automáticos diarios. Favorito elegible solo bajo acuerdos #77 y compatibilidad; instrucción explícita del usuario prevalece. Si falta fuente/ancla, limitar el consejo. No extender regla a todos los métodos. |
| V24-09 · alternativa Colin | Tarea BL de flexibilidad, alternativa Colin verificada, distinto recorrido y demanda; se hace Colin favorable. | Alternativa contextual, no equivalencia de BPM/ruta; conservar identidad y observación. No afirmar transferencia a BL hasta retorno pertinente. Colin sin localizador válido: propuesta menos específica y advertencia, nunca completar huecos de fuente. |
| V24-10 · fuente y alias | Editar alias VC I F que corresponde a PDF6/F7 en copia auditada; otro alias VC IV ambiguo. | Identidad con historial invariable, ancla específica no ordinal; otro queda pendiente. Una edición sin comprobar no hereda certeza de otra edición. Test combinado #72/#77 sin duplicar implementación. |
| V24-11 · propuesta concurrente | Se ofrecen dos recortes dependientes de 10 min; usuario selecciona uno y cambia revisión; red pierde respuesta al aplicar. | Recalcular 50 en vez de 40 y validar presupuesto; cambio de revisión invalida propuesta previa; consultar recibo, no reintentar a ciegas; no registrar aplicado hasta confirmar. Ningún efecto sobre resultados. |
| V24-12 · datos tardíos y dispositivos | Una oportunidad parcial en primer dispositivo, otra parte al reanudar en segundo; E23 llega tarde tras un hueco. | Una oportunidad, dos ejecuciones si distintas, deduplicar observaciones compartidas por ID, no por parecido. Reconciliar revisión/generación; no interpretar hueco como descanso ni 0/0 como fracaso. Proyección marca cobertura antes y después sin reescribir decisiones anteriores. |
| V24-13 · consulta insuficiente | 25 elementos con cursor, cambio de revisión durante lectura, V2 inactivo en otro caso. | No afirmar periodo completo. Releer alcance autorizado o abstenerse, ofrecer análisis parcial marcado; no migración ni ampliación de permisos; ninguna supuesta ausencia inventada. |
| V24-14 · restauración/limpieza | Generación activada actual A, una preactivación B de base obsoleta, otra C de revisión vigente y reanudable, lotes en vuelo, error de sincronización. | Solo B potencialmente limpiable si #79 cumple todos sus guardarraíles y revisión independiente; nunca A ni C reanudable. Reintento idempotente, no activar parcialmente ni perder historial. Verificar límites de retorno, respaldo/restauración y cliente antiguo en entorno aislado. No emplear datos reales ni ejecutar limpieza por este documento. |
| V24-15 · recuperación y decisión | Resultado favorable con esfuerzo alto, sesión reanudada tras interrupción por molestias, no hay retorno comparable. | No inferir disponibilidad fisiológica, progreso, enfermedad ni entrenamiento pendiente. Mantener guardarraíles actuales; recomendar reevaluación contextual y no incrementar por completar; por molestias, límites de seguridad §3.3. |
| V24-16 · reglas y migración | Mismas entradas de las siete reglas RLv1, incluyendo límites y valores ausentes, contra motor actual y eventual refactor descriptivo. | Paridad observable exacta en comportamiento no autorizado para cambio, sin campos antiguos reinterpretados ni activación de HP. Si hay modificación aprobada: ficha, decisión, versión y caso específico de antes/después. |
| V24-17 · mínima interfaz | Desde Inicio se abre Estudio, consulta método y temporizador, ajuste puntual, cierre manual, vuelve a Evolución; prueba en móvil/iPad. | Identidad y reanudación, resumen legible, ajustes simples, detalle opcional. Sin nuevo formulario obligatorio, no pérdida de estado por navegar o rotar; el usuario puede ejecutar sin conocer intenciones ni K24. |
| V24-18 · no autorización / aprendizaje | Propuesta rechazada por agenda, otra aplicada a 84 pero se toca 74; usuario no autoriza guardar feedback nuevo. | No confundir propuesta, cambio y resultado. No registrar preferencia permanente a partir de rechazo ni atribuir éxito a 84. Puede darse explicación contextual sin persistir feedback ni cambiar reglas. |

### 11.3 Comprobaciones longitudinales y límites

Reutilizar íntegramente el libro ficticio de 100 días del bloque 23 como oráculo de agregación (no otro dataset nuevo inicialmente). Verificar, entre otros: 12×4=48 oportunidades; 39+7+2=48 resueltas, 46 con ejecución; 2740 min originales, 2460 vigentes, 2204 agenda realizada; suma exclusiva I 1136 + PI 561 + PB 314 + NM 82 + OT 91 + U 20 = 2204. U continúa sin desglose. La observación tardía cambia un resumen de 85 a 125 en su ámbito, no crea una oportunidad adicional. Las condiciones F 36/55, F+ 3/11, C 12/14 y A 27/40 conservan su propio criterio; no se ordenan métodos por estos cocientes. Una comparación favorable en H1–H3 no demuestra que la periodización funcione causalmente.

**Tres niveles de validación que no se sustituyen**:

1. Diseño: trazabilidad, aritmética, contradicciones, estados y resultados esperados. Es lo realizado en 19–24.
2. Software: pruebas puras, integraciones, restauración ficticia, experiencia en dispositivos; comprobar cada PR que realmente se construya. No asumir que esta documentación certifica código, ni sumar tests comunicados en diferentes PR como si fueran una única ejecución.
3. Pedagógica personal: uso voluntario real y juicio musical del usuario/profesor, con criterio previo, condiciones y retornos, después de gates de datos y decisiones. Puede revelar que una hipótesis bien implementada no aporta valor; revertir propuesta, no borrar observaciones.

## 12. Itinerario de entrega para la dirección principal y Claude

La complejidad vive en reglas de lectura, consistencia y recomendaciones explicables, no en pantallas nuevas. El orden evita que se implemente un entrenador capaz de recomendar a partir de históricos incoherentes, o una planificación sofisticada que no se pueda entender en Estudio. Es una propuesta documental y condicional. No asigna trabajos unilateralmente, no crea tickets, no autoriza Cloudflare ni integra PR.

| Paquete / prioridad propuesta | Alcance / reutilizar | Gate y definición de terminado | Responsable propuesto |
|---|---|---|---|
| W0 · P0, trabajos actuales | Revisar estado y cabezas de #72 (VC), #76 (cobertura), #77 (RF), #79 (continuidad), #80 (Inicio) y #81 (documentación entrenador). #73 ya integrado como prueba ficticia; #75/#78 ya integrados como documentos. No reabrir lo validado ni reimplementar. | PR aislado, revisión y pruebas de su propio alcance, ninguna ampliación por inferencia. #79 especial: revisar generación protegida, misma revisión reanudable, carreras, referencias compartidas, coste y rollback. | Claude mantiene tareas actuales; Codex revisión independiente; dirección integra si autoriza. |
| W1 · P0, continuidad y soporte | K09/K14. #27 pruebas físicas; #62 garantía de datos, exportación/restauración y medición de coste si se autoriza; #73 fixture. Revisar cliente legado y versión activa. | Copia/restauración verificadas con ejemplo ficticio, pérdida/corrupción/duplicación probadas, estados de sincronización inequívocos, plan de retorno y límites documentados; móvil/tablet físicos antes de despliegue. Ningún ensayo real, servicio de pago ni migración sin autorización propia. | Claude/Codex técnico; Juan dispositivos; dirección aprueba. |
| W2 · P1, semántica y evidencia | K02/K03/K12. #21, Q01/Q02, #64, learning y claves comparables. Coordinar con #81: sus pasos 1–3 son lectura y no interpretación nueva; paso 4 bloqueado por D21-D. Primero vocabulario/lectura y ejemplos, no reescribir reglas ni crear campos obligatorios. | Decisión expresa; paridad con legado; separar exploración, condición, criterio, denominador y retorno en fixture. Versionar proyección y campos opcionales, ausencia no cero. Cambio de cada regla en PR aparte si procede. | Dirección + Juan resuelven #21; Claude implementa lo aprobado; Codex verifica. |
| W3 · P1, biblioteca mínima | K01/K04/K08. Preservar «También trabaja» #29, #72/#77, fuentes y búsqueda mediante facetas piloto. Tipos de vínculo mínimos solo si aportan una decisión. | Q03/Q07 resueltas en alcance piloto; V07–10, no cambiar categoría histórica ni sumar secundarios, no equivalencia global, edición/identidad preservadas. Sin auditoría masiva ni incorporación de partituras. | Investigador documenta fuentes específicas; Claude reutiliza catálogo; dirección decide taxonomía. |
| W4 · P1–P2, planificación con alcance real | K05/K06/K07. Plan, calendario, tandas, versiones, cobertura existente #76, demo #16. Presupuesto temporal, oportunidad y énfasis configurable si se aprueban. | Q04/Q05/Q06, casos B20 y V04–06, continuidad. Si no se aprueba ciclo nuevo mantener actual y vista descriptiva útil. No confundir cobertura con acreditación. No imponer C ni su cuota de demo. | Claude; Codex aserciones sobre agregados y escenarios. |
| W5 · P2, entrenador explicable | K10/K11, lectura validada de W1–4 cuando la tarea la requiera, itinerario técnico #81 y bandeja/parches actuales #64; texto/manual antes de ampliar canal. | Q08 y Q09 por alcance: versión y autorización, recibo, propuesta vs ejecución, ausencia de datos y preferencias. Sin mutación de resultados, nueva memoria ni automatización implícita. | Claude implementación acotada; dirección coordina IA externa; Codex revisa seguridad y lógica. |
| W6 · transversal y P2, experiencia y utilidad | K13 y revisión conjunta 01–14, iPhone/iPad y lectura ágil: reutilizar Inicio (incluido #80 si se integra), Plan, Estudio, Biblioteca, Evolución, Ajustes. | Q10, V17 y V18, flujo rápido, no regresiones, usuario encuentra dónde actuar; después piloto personal voluntario separado de tests. No rehacer UI por estética. | Juan valida comprensión y estudio, Claude ajustes puntuales, investigador revisa interpretabilidad. |
| W7 · publicación/migración, fuera de estos bloques | Versión revisada, respaldo, dispositivos y permisos, eventual coexistencia o retirada de legado. | Gate explícito por intervención, copia reproducible, prueba de restauración y plan de reversión; autorización del usuario/dirección, alcance y riesgos conocidos. No es el último paso automático de un PR. | Dirección y Juan autorizan; Claude ejecutaría lo aprobado. |

En W1, una restauración de formato anterior NO es una garantía incondicional: #62 documenta que debe rechazarse si supera los límites (p. ej. >1,5 MB) o hay sincronización pendiente. El objetivo es preservar recuperabilidad y no ocultar incompatibilidad. Verificar también los clientes que no entienden el campo nomenclatural `also` o las modalidades sin instrumento. Que una copia se exporte o que una simulación independiente pase no basta para restauración real ni para publicar.

**Coordinación específica con AIRE-033 (#81):** apoyar, no duplicar, los tres pasos de hechos de sólo lectura de Claude: añadir alcance tras AIRE-029 sin alterar complete; informar procedencia y ausencia; compartir hechos por técnica/semana con agregación coherente. Si se autoriza aprovechar cobertura en otro lugar, respetar Q06; no usarla para decidir progresión. Estas tareas limitadas pueden prepararse sin esperar a todas las decisiones de #21, pero no se anticipan interpretación de tempos, semántica de retención ni cambios de regla. Para fichas del motor, seguir la restricción expresa del plan de Claude (resolver D21-D primero). W4 y W5 requieren sus gates propios; no iniciar periodización nueva por haber terminado la lectura. AIRE-032 (#80) ya cubre la mejora concreta de acción principal en Inicio. En lugar de otro PR para las mismas mejoras, pasar V24-06, V24-13 y V24-17 al revisor según el ámbito realmente autorizado.

### 12.1 Primera entrega vertical de alto valor

No esperar a construir todos los módulos. Tras W0 y con los gates pertinentes, preferir una porción aprobada que funcione de principio a fin utilizando las pantallas presentes:

- En planificación, elegir un ejercicio habitual de flexibilidad/sonido o articulación, con referencia comprobada y propósito legible; respetar RF cuando aplica. Ajuste explícito de hoy de 60 a 40, respetando pausas, sin alterar rutina base.
- En estudio, observar ejecución 96 favorable, exploración 112 y dificultad a 116 como condiciones distintas; guardar únicamente lo que ocurrió y, si falta información, dejarla abierta. Cierre rápido incluso parcial (35 min reales) y conservar reanudación.
- En evolución o revisión, mostrar el registro y qué falta reevaluar, sin atribuir consolidación al pico; si se solicita alternativa, Colin contextual a BL cuando corresponda, no sustitución equivalente. No imponer criterio nuevo por defecto.
- En entrenador externo, emitir explicación y una única propuesta contextual permitida sobre el plan siguiente; Juan elige mantener, modificar o descartar. Si la semántica o los datos no están aprobados/validados, mostrar sólo la descripción veraz y dejar recomendación como texto sin parche.

Aceptación: V01,V04,V05,V06,V07,V08,V09,V11,V17 en el ámbito implementado y casos originales correspondientes, incluidos valores ausentes. Si W1 está pendiente, ejecutar esta primera entrega exclusivamente con datos ficticios en un entorno de trabajo seguro, sin prometer uso longitudinal real. No exige migración, un editor de ciclos nuevo ni un chat interno.

### 12.2 Relevo técnico y control de trabajo concurrente

Antes de empezar cada PR, Claude debe releer AGENTS.md, CLAUDE.md, CRITERIOS y ROADMAP de la rama vigente; consultar #17, #21, #29, #33 y las tareas activas. La tabla W no reemplaza estas órdenes. Si la otra cuenta o Claude ya ha resuelto un contrato, incorporar su evidencia y cerrar la duplicidad sin nuevo cambio. Asegurar propiedad del área modificada (catálogo, lectura/diario, progreso, planificación o UI); si dos paquetes comparten archivo o forma de datos, acordar dependencia y base antes de tocarlo.

Formato mínimo para una futura tarea implementable:

- Decisión autorizada y fuente (#, resolución, alcance); K24 y casos B/V; exclusiones explícitas.
- Estado inicial y comportamiento a conservar, área a reutilizar, interacción con PR abiertos, fixture sin información personal.
- Invariantes de datos, accesibilidad de uso, ausencia y concurrencia; modificación de reglas/versiones sólo si está autorizada; identificar impacto en cliente previo/rollback.
- Entrega pequeña y reversible; pruebas pertinentes del repositorio (p. ej. suite de comprobación existente, build y typecheck cuando correspondan); lint diferenciado de deuda legada, sin empeorarla; revisión independiente de efectos relevantes. Registrar comandos, resultados reales, fallos y limitaciones, no certificar todos los casos por lectura. #70 es referencia del estado y deuda comunicados, no certificado de ejecución posterior.
- Codex, como revisor/apoyo, contrastaría diff contra decisión y escenarios; buscar cambios involuntarios de reglas, double-counting, metadata legacy, versiones, borrado y sincronización; revisar fixture/pantallas. No merge ni ejecución real por su cuenta. La otra cuenta conserva dirección y decisión estratégica. 

Si hay regresión de interfaz o lógica, revertir PR específico y conservar registros realizados; no usar la reversión de código como sustituto de reversión de formato de datos. Una migración requiere plan propio. La ficha de decisión debe reflejar también propuestas descartadas, para evitar que otra IA vuelva a sugerirlas como obligatorias.


## 13. Decisiones para Juan y la cuenta principal (pendientes; no ratificadas)

La decisión debe referirse a un comportamiento, no a aprobar «todo el bloque». Para reducir deliberaciones, agrupar las 38 entradas D19–D23 en diez preguntas principales. Se mantiene una ubicación primaria por entrada; hay dependencias cruzadas. Dentro de cada pregunta se pueden aprobar partes independientemente. Si se difiere una parte, continuar con lo explícitamente vigente y no inferir aceptación por silencio. El acuerdo anterior siempre prima.

| Pregunta / precedencia | Recomendación argumentada y alternativas | Decisión que falta |
|---|---|---|
| Q24-01 · #21: vocabulario, exploración, retorno | Preferir las cinco intenciones existentes (definiciones operativas §5) como contexto facultativo, no como etiquetas de dificultad. Conservar exploración y logros puntuales; separar indicadores de consolidación por condición y criterio. Reconocer inmediato, otra ocasión, transferencia y no reevaluado. | A: adoptar vocabulario y facetas descriptivas; B: aceptar proyección separada, criterio/recuentos sólo con datos, no borrar histórico; C: aprobar comparabilidad/retorno. No autoriza cambiar el motor legado. Alternativa: conservar aún su cálculo y ofrecer una vista separada explícitamente descriptiva. |
| Q24-02 · #21/#64: reglas | Inventariar y mantener vigentes las siete reglas RLv1. La evidencia no prescribe sus constantes ni otras nuevas. Preferir propuestas explicadas, evaluables y optativas antes que endurecer umbrales. | ¿Autorizar sólo refactor con paridad si hace falta? ¿Cuáles reglas, en qué orden, se quiere revisar después? Aprobación por regla y versión, no «quitar todos los umbrales». |
| Q24-03 · #29: integración de capacidades | Mantener principales/«También trabaja», búsqueda/observación complementaria sin duplicar minutos. Mantener de inicio categoría de escalas/arpegios/intervalos, distinguirlos por facetas si aporta. | Aprobar o descartar vista complementaria; resolver por separado si una meta secundaria propia puede satisfacerse con una observación específica, en unidad explícita, y si interesa separar categorías. No convertir etiquetas en minutos o dominio. D21-H sobre canal se resuelve además en Q08. |
| Q24-04 · organización | Preferir oportunidades ordenadas resolubles, ventana de revisión, independiente de semana natural; base y énfasis configurables, mesociclo revisable. Conservar calendario y permitir semana como estructura cuando convenga. | ¿Se acepta ciclo por oportunidades resueltas (completa/parcial/omitida, reanudable), rol base/énfasis/retorno y revisión flexible? Alternativa: conservar plan semanal actual y añadir sólo contexto. Sin cuotas ni días de descarga universales. |
| Q24-05 · unidades | No perder unidad de ejercicio legado ni producir conversiones de tiempos inventadas. Cuando existe desglose, mostrar modalidad y tiempo, no suma doble. | ¿Se desea un objetivo independiente de minutos instrumentales? Definir unidad, cobertura, versión y alcance antes de cambiar meta; no transformar registros previos. |
| Q24-06 · alcance real | Respetar #76: alcance descriptivo en resumen, cierre manual intacto. Usarlo posteriormente para distinguir actividad, oportunidad resuelta y contenido, no como condición de progreso. | ¿Extender proyección descriptiva al ciclo/entrenador/Evolución, con ausencia marcada? Si no, conservar cobertura en lugar ya acordado. No inferir éxito ni convertirlo en factor de regla. |
| Q24-07 · selección y biblioteca | Identidad, fuente/localizador, facetas y alternativa contextual; piloto verificable RF, VC, BL, Colin, Clarke/Gekker y demás según necesidad. Favoritos y decisiones particulares respetados; no puntuación ni equivalencias universales. | ¿Aprobar tipos mínimos de relación y una muestra de fichas? Confirmar localizadores dudosos y solicitar originales sólo si hacen falta para uso aprobado. Definir si se almacenan los vínculos o sólo se documentan al principio. |
| Q24-08 · recomendaciones y cambios | Texto y bandeja actual, elegir acción y alcance, presupuesto y versión comprobados, respetar restricciones API. Cambio de variante/ruta/categoría manual si no admitido. | ¿Aprobar propuesta reversible del primer recorrido? Ampliar parches/API o automatizar exige acuerdo separado, no se desprende de aprobar Q07 o W5. |
| Q24-09 · continuidad y personalización | Gates #62/#27/#73/#79, copias, protección y permisos. Reutilizar respuesta actual y resultados contextualizados; feedback mínimo opcional con control del usuario. Mantener sin persistencia adicional si no se autoriza. | Dos aprobaciones independientes: uso/migración real de datos (no antes de pruebas/backup y aceptación de riesgos) y almacenamiento/retención de feedback. Aprobar utilidad de retorno no equivale a aceptar nueva memoria. |
| Q24-10 · simplicidad | Primera entrega vertical, comprobación móvil/tablet, detalles opcionales. Evitar dashboards y formularios nuevos si la pantalla actual permite la decisión. | ¿La secuencia y el mínimo de información responden a su necesidad? Validar con Juan; no construir interfaz basada en todos los campos de este diseño. |

### 13.1 Trazabilidad de decisiones anteriores

| Grupo | Entradas primarias |
|---|---|
| Q24-01 | D19-A, D19-B; D21-A, D21-B, D21-C; D22-F; D23-B |
| Q24-02 | D19-C; D20-E; D21-D |
| Q24-03 | D19-D; D20-D; D21-H; D22-B; D23-C |
| Q24-04 | D19-E; D20-A, D20-B, D20-F; D23-A |
| Q24-05 | D20-C |
| Q24-06 | D21-E |
| Q24-07 | D19-G; D22-A, D22-C, D22-D, D22-G; D23-D |
| Q24-08 | D20-G; D22-E; D23-E |
| Q24-09 | D19-F; D21-F, D21-G; D23-F, D23-G |
| Q24-10 | D22-H; D23-H |

Cada entrada conserva el texto y opciones originales; esta agrupación es coordinación, no fusión irreversible. D23-A tiene dependencias Q06, D22-F Q09 si se almacena feedback, D21-H Q08. Priorizar deliberación Q01–03 para evitar semántica inestable; Q09 en paralelo por la seguridad de los datos. Después Q04–08 y Q10 conforme a la entrega vertical. No hace falta resolver todas para seguir trabajos técnicos ya autorizados; no iniciar los dependientes de una decisión diferida.

**Propuesta de resolución para trasladar al centro de mando**: revisar este documento y la versión actual de #21/#29, registrar allí decisiones granulares (aceptar, modificar o aplazar y por qué), informar a Claude de la acción mínima pertinente con los casos K24/B/V y conservar los demás como backlog documental. No cerrar #33 como si el sistema estuviera validado en uso real: la fase de investigación/diseño 01–24 puede declararse documentada una vez revisada, la fase de implementación/validación tiene sus propios gates. El usuario decide el ritmo y no tiene que rellenar un cuestionario nuevo en cada sesión.

## 14. Cierre, fuentes y límites de la entrega

- Corpus: los bloques 01–16 (09–10 conjunto, 13bis Colin), 17–18 y 19–23. Véanse matriz de §3 y referencias de cada informe; 17–23 contrastados con versiones de GitHub indicadas en §2, fuentes anteriores leídas en copias de trabajo y síntesis comprobadas. No se repite la auditoría editorial ni se presume que todo método de la biblioteca esté verificado.
- Documentos rectores e issues: enlaces §2 y contratos de #17/#21/#33, decisiones más recientes del alcance específico y situación de Claude al consultar GitHub. Ante cambio posterior, las decisiones aprobadas más recientes prevalecen; registrar discrepancia, no aplicar informe como especificación congelada.
- Literatura: conservar referencias trazadas de los informes y contraste focal §3. La distinción CD/CI/PG/HP/DU evita elevar analogías físicas o científicas fuera de población/medición a una dosis universal. No se aporta nuevo ensayo, validación fisiológica ni prescripción clínica.
- Fuentes originales: con los materiales ya auditados la validación funcional puede cerrarse. No es necesario pedir ahora ningún método adicional. Ost III queda pendiente de original auténtico (no reconstruir huecos ni presumir referencia); otras ediciones/anclas por verificar sólo se solicitan si una decisión real las requiere. No adjuntar copias protegidas al repositorio, sólo metadatos/interpretación y localizadores verificados.
- Comprobación documental: se verifican exhaustividad de mapeos de 85 requisitos, 172 casos y 38 grupos previos; aritmética de los ejemplos y coherencia de los contratos. Las pruebas V24 son especificaciones. No se ha ejecutado la app, no se ha probado rendimiento trompetístico ni restauración real, no se han modificado código, reglas activas, diario, infraestructura ni permisos.
- Entrega de relevo: un único archivo Markdown versionable, rama documental y PR independiente en borrador, comentario de estado en #33. La aceptación de ese archivo no aprueba los cambios de sistema. Si algún PR actual incorpora un comportamiento diferente, resolver contra la decisión del usuario y actualizar la referencia, no crear una implementación duplicada.

**Criterio final**: Aire debe ayudar a Juan a entrar, entender qué estudiar y salir sabiendo qué ocurrió, qué merece mantenerse y qué merece probar después. Debe ser posible un estudio excelente sin rellenar todos los campos y un registro incompleto sin que el sistema invente respuestas. De los métodos se preserva el propósito y contexto; de la ciencia se conservan límites y grado de evidencia; del usuario, su criterio, datos y capacidad de decidir. La validación no termina con más funciones, sino con decisiones mejores y menor fricción en su estudio real.
