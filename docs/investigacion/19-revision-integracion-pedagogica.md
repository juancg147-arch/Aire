# Aire · Investigación 19 — Revisión e integración pedagógica

**28 de diciembre de 2026 · Informe de integración y especificación funcional preliminar.**  
Responsable: ChatGPT investigador (cuenta secundaria). Dirección y coordinación estratégica: cuenta principal de ChatGPT. Desarrollo: Claude Code; apoyo/revisión complementaria: Codex. Decisiones reservadas: Juan.  
Coordinación: [#33](https://github.com/juancg147-arch/Aire/issues/33), [#17](https://github.com/juancg147-arch/Aire/issues/17), [#21](https://github.com/juancg147-arch/Aire/issues/21). Base de consulta: `main` en `2d15139f1cc7ef63e36ae7dbcd3f249e34cae86b`. Entrega exclusivamente documental, pendiente de revisión independiente. No autoriza reglas, cambios técnicos, migración, acceso a datos personales ni publicación.

## 1. Resultado ejecutivo: qué debe aprender Aire de los 18 bloques

La investigación ya tiene suficiente fundamento para **diseñar** un sistema de entrenamiento técnico personalizado y verificable; no para prescribir la rutina óptima de todo trompetista ni automatizar aumentos de carga. El avance principal ahora es convertir las conclusiones en contratos comprensibles, que aprovechen lo existente y eviten que los indicadores conviertan un intento aislado en dominio, o una omisión en déficit.

El sistema debería distinguir cinco capas:
1. **Material:** identidad, variante, referencia y procedencia verificable.
2. **Prescripción:** finalidad, condición prevista, organización y alcance de cambios.
3. **Ejecución:** lo realmente realizado, parámetros y tiempos; incluidos intentos difíciles y las interrupciones.
4. **Aprendizaje observado:** evidencia favorable específica, estabilidad al volver y transferencia comprobada, o incertidumbre.
5. **Decisión:** propuesta motivada, simulada y revisable por Juan; seguimiento de lo que sucede después.

Las capas no forman una puntuación. Pueden existir, por ejemplo, mucha práctica y poco control, un avance de regularidad sin subir BPM, una mejora inmediata con retención aún desconocida, o una semana abreviada que conserva las referencias prioritarias. Para el nivel profesional que persigue Juan interesa incrementar la calidad, reproducibilidad y disponibilidad de recursos técnicos **en condiciones útiles**, no coleccionar máximos.

Tres hallazgos que requieren especial atención:

- Hay una imprecisión científica en 18 §3.3: el estudio de Steenstrup distingue precisión de las notas y afinación fina; no mostró diferencias concluyentes en esta última. El informe 05 ya era más preciso. §4 de este informe conserva la corrección.
- Existe una diferencia comprobada entre la semántica propuesta en 07/18 y el comportamiento actual de `learning.mjs`: el resultado de exploración puede alimentar el tempo satisfactorio, la fiabilidad agrupa intentos y en determinados retornos un resultado sin tempo satisfactorio puede interpretarse como pérdida. **No se corrige aquí**; #21 requiere una decisión de criterio.
- AIRE-024 (#64) y el ensayo AIRE-025 (#66) ya están integrados. No diseñar un segundo entrenador ni un segundo diario. La capacidad demostrada con material ficticio no equivale a migración real autorizada ni a cobertura longitudinal garantizada.

## 2. Estado comprobado y fuentes recuperadas

Leídos `AGENTS.md`, `CLAUDE.md`, `docs/CRITERIOS.md`, `docs/CONTEXTO_PRODUCTO.md`, `docs/ROADMAP.md`, `docs/ESTADO_INICIAL.md`, `docs/REGISTRO_APRENDIZAJE.md`, `docs/EJERCICIOS_MULTIDIMENSIONALES.md`, `docs/SIMULACION_SEMANAL.md`, `docs/ARQUITECTURA_ENTRENADOR.md` y `docs/AMPLIACION_DIARIO.md`, los issues de coordinación y los PR pertinentes. Revisión selectiva de funciones vigentes en el SHA de consulta, no auditoría general de código.

| Corpus | Estado de acceso y revisión |
|---|---|
| 01–12 | Once archivos de investigación recuperados de los documentos personales; 09 y 10 están reunidos. Incluye la revisión 08 de la simulación de Claude. |
| 13, 13 bis, 14, 15, 16 | Cinco informes documentales conservados; están en main según ROADMAP. Se recuperaron sus conclusiones, localizadores, reservas y casos. |
| 17 | [PR #65](https://github.com/juancg147-arch/Aire/pull/65), abierto al consultar. Leído íntegro, copia local contrastada con el blob Git `77c655393599ad5ab597c0e3d7e082cc153c4b0e` del commit `e54ffbcc8aa3f59eb3feb55f7bddcadbf29c6e8b`. |
| 18 | [PR #67](https://github.com/juancg147-arch/Aire/pull/67), abierto al consultar. Leído íntegro, copia local contrastada con el blob Git `9809b4e0ba62dec4d689d8a0df0003a72f761263` del commit `0bc487885e7f238e43582e998a250f97769f82c7`. |
| Originales | Dos ZIP privados (20 y 2 PDF), Moreno y Colin aportados aparte; copias locales de Ost I/II, Arban, Vizzutti I/II, Bai Lin, Clarke, Sachs, Schlossberg, Stamp, Gekker, Molina y archivos de auditorías anteriores. Se recuperan sus lecturas previas y se vuelve a cotejar un localizador relevante de Sachs. |
| Fuera de cobertura | Ost III no disponible como original íntegro verificado; no reconstruirlo ni usar transcripciones inferidas. Vizzutti II localizado como archivo, no analizado en detalle. Los otros materiales de repertorio/audiciones no entran en la línea técnica actual. |

No es necesaria una nueva entrega de métodos para los bloques 19–21. Para 22 se priorizará la incorporación de referencias ya verificadas; si Juan desea incorporar Ost III o se necesita una edición distinta, solicitar exclusivamente ese original o una referencia legítima que él pueda aportar. Los métodos y diarios privados no se adjuntan al repositorio.

### 2.1 Estado del proyecto y coordinación técnica

| Elemento | Estado observado, no una proyección |
|---|---|
| Publicación | ROADMAP identifica B7.45 (`3ed8e0d`) como versión publicada; main está adelantada. No se consultó ni alteró la aplicación desplegada. |
| #17 | Cola/relevo permanente. Separar investigación, desarrollo y revisión; no autofusionar. |
| #21 | Abierto, sin comentarios al consultar: definiciones de cinco intentos/facetas de agudo; tratamiento de exploración; incrementos de reglas antiguas. |
| #29 | «También trabaja» aprobado el 28/12 en ficha, edición y Estudio. Lectura integrada en metas/reparto y criterio de cobertura siguen pendientes; no duplicar minutos. |
| #16 / #27 | Simulación A/B/C aislada ya existente; ROADMAP indica defectos resueltos; aceptación de la semana en iPhone/iPad pendiente. |
| #63 / PR #64 | Arquitectura del entrenador integrada en main; inventario de siete reglas existentes, hechos de ejercicio y evaluador sin reglas activas por defecto. No es autorización pedagógica. |
| #62 / PR #66 | Ensayo de almacenamiento por piezas integrado, solo datos ficticios. El formato real conserva límite de 1,5 MB. No confundir mejora del ensayo con migración real. |
| #65 / #67 | Documentación 17/18 abierta. Este informe enlaza los PR, no presume aceptación o fusión de su contenido. |

Claude ha terminado las entregas encadenadas sobre consumo, uso móvil, continuidad entre dispositivos, revisión transversal, arquitectura y ensayo de diario (PR #55, #57, #59, #61, #64, #66). La última entrega comunica 138 comprobaciones correctas, dos recorridos Chromium correctos y un máximo de 31 consultas por petición en su ensayo. Son resultados de Claude, no pruebas reejecutadas en este bloque. `AMPLIACION_DIARIO.md` enumera limpieza de versiones intermedias, arranque directo/offline, caso de sesión concurrente, restauración de copia y Cloudflare/dispositivos físicos como pendientes; no se debe llamar al ensayo desde las rutas reales.

## 3. Consolidación de las investigaciones 01–18

No repetimos las auditorías. La siguiente matriz identifica el valor duradero de cada bloque, qué puede llevarse al diseño y qué no ha decidido Juan. Cada fila remite al informe original; para los bloques 13–16, consultar las rutas de `docs/investigacion/` y para 17–18 los PR indicados. Los IDs de la última columna son requisitos de §7.

| Bloque | Aportación que se conserva | Limitación / propuesta pendiente | Destino |
|---|---|---|---|
| 01 · Bending/estudio | Evaluar desviación intencional, regreso al centro y resultado al volver; Moreno como referencia personal, Sachs como alternativa. | Explicación mecánica no acredita dosis, mayor agudo o eficacia individual; comparación 25/5–22/8 aplazada y confundida por distintos minutos. | R03, R05, R08 |
| 02 · Progresión | Logro, calidad, esfuerzo, reproducibilidad y transferencia no son un máximo común; conservar condiciones. | No escala universal de BPM ni rutina fija; entrenamiento específico del profesor prevalece. | R01–R05 |
| 03 · Práctica mental/atascos | Estrategia vinculada a dificultad audible; fragmentar, anticipar, cantar, coordinar, retomar. | Los ensayos de aprendizaje de material nuevo no prueban recuperación física ni eficacia en todo atasco antiguo. Antiguas referencias a obras se restringen a ejercicios técnicos. | R04, R06, R08 |
| 04 · Métodos/preparación | Preparar, desarrollar y transferir son roles contextuales; navegación al fragmento real; distinguir Friedrich corto de VC largo. | No secuencia de inicio demostrada superior; el metrónomo aproximado o personal no se transforma en obligación atribuida al autor. | R05, R07 |
| 05 · Progresión/resistencia | Primera ejecución al regresar, separar techo de registro y sus facetas, preservar exploración; alternativas a insistir. | No dictamen sobre tiempo óptimo, descansos ni progresiones; comparaciones propuestas no son ensayos realizados. | R02–R05, R09 |
| 06 · Organización semanal | Varias distribuciones posibles con tiempo comparable; protege descanso y falta de disponibilidad. | A/B son contrastes experimentales, no elección cerrada; ejemplos de cinco días/sexta opcional no constituyen frecuencia obligatoria. | R08, R10 |
| 07 · Dosificación técnica | Demanda técnica/física, esfuerzo y resultado separados; cinco intenciones, cinco facetas; ejemplo de control de condición. | Las tres decisiones de #21 se mantienen abiertas; no trasladar mecanismos fisiológicos a umbrales. | R01–R05, R09 |
| 08 · Rutina amplia/revisión | Preferencia de Juan por cobertura amplia y énfasis variables; misma base adaptable, sin falta de deuda y sin duplicar tiempos. | C como implementación todavía no aprobada; sus minutos y nº de énfasis son ilustrativos. No reabrir defectos ya corregidos sin reproducirlos. | R07, R10 |
| 09 · Frecuencia | No frecuencia semanal óptima demostrada para cada capacidad; referencias familiares que vuelven. | Rotaciones de autores son propuestas situadas, no reglas. | R05, R10 |
| 10 · Compatibilidad | Etiquetas diferentes pueden compartir exposición; combinar por objetivos o separar dificultad. | No prohibir parejas de métodos ni cuantificar carga fisiológica por nombre. | R05, R07, R10 |
| 11 · Periodización | Horizontes, revisión y cambios de una dimensión cuando sea útil; adaptar frente a observaciones reales. | Cuatro semanas es modelo ilustrativo; evidencia de fuerza física solo inspira estructuras, no dosis, ni demuestra una fase de descarga fija. | R08, R10, R11 |
| 12 · Métodos I | Trazabilidad de ediciones, varias capacidades y distintas maneras de realizar una tarea; priorizar auditoría por utilidad. | No todos los documentos están analizados; no igualar los fragmentos. | R07, R12 |
| 13 · Flexibilidad | F1–F6, dificultad de transición, amplitud, densidad, longitud y coordinación contextual; Molina, Bai Lin, Ost. | Familia no es nivel ni índice de demanda. Ost III pendiente. | R05, R07, R12 |
| 13 bis · Colin | Vol. I control, II trinos/expansión/intervalos, III secuencias compuestas y variantes del original; conservar las tres dimensiones sin ranking. | Encabezado de registro no certifica tesitura de toda la página; ninguna dosis autoral sustituye evaluación personal. F6 sigue vigente como propuesta del 13. | R05, R07, R12 |
| 14 · Registro/bending/eficiencia | Cinco facetas independientes, variantes de referencias Stamp/Schlossberg/Moreno, regreso a la base; separar eficiencia física y sensación. | Fuente no permite inferir causa anatómica. No extraer máximo continuo de una nota extrema. | R01, R03, R05, R07 |
| 15 · Articulación/digitación | Diferenciar ataque, regularidad T/K, agrupaciones, coordinación digital y de ataques; densidad/unidad de pulso y contexto. | Igual BPM no significa igual tarea; articulación no observada no se acredita por digitación. Los estudios directos no validan un método como superior. | R01, R05, R07 |
| 16 · Preparación/resistencia/recuperación | Tiempo real por modalidad, referencia de calidad a lo largo de exposición y retorno; no forzar fallo. | No hay un medidor de recuperación validado, ni tiempos universales de descanso o ejercicios respiratorios exigentes por defecto. | R05, R06, R08 |
| 17 · Matriz multidimensional | Ejes fuente/tarea/persona, capacidades y relaciones, localizadores y alternativas según finalidad; buena base para un catálogo relacional. | No todas las filas son verificaciones visuales de cada fragmento ni relaciones de equivalencia; propuestas, no alta masiva aprobada. | R07, R12 |
| 18 · Periodización/entrenador | Base + énfasis, cinco intenciones, condiciones comparables, retorno, revisión y propuesta simulable con evidencia. | Corrige precisión de la afirmación sobre Steenstrup; #21 y organización C pendientes de aprobación concreta; arquitectura #64 y diario #66 ya avanzaron. | R01–R12 |

### 3.1 Jerarquía de decisiones

Se mantiene lo más reciente: **técnica exclusivamente**, obras con profesor, clase/ensayo/concierto en agenda como contexto; duración libre (90 min habitual, no obligación); estudiar con cobertura amplia sin imponer uno o dos objetivos excluyentes. Revisión explícita por Juan, prioridad de claridad e integración, datos históricos intactos, instrumentos y modalidades separadas, privacidad. Las sugerencias de 01–06 acerca de aplicar a repertorio o probar una duración fija se reinterpretan en este alcance; no se borran como investigación histórica. Una restricción de agenda personal anterior tampoco se convierte automáticamente en requisito permanente.

Separar cuatro tipos de estado: **acuerdo expreso**; **comportamiento vigente** (puede ser legado, no equivale a aprobado como pedagogía); **propuesta documental**; **desconocido o decisión aplazada**. Así no se hace pasar una opinión repetida en varios informes, o algo incluido en main, por criterio autorizado. Esto vale también para las cifras de #21 y el reparto de C.

## 4. Contraste científico focalizado y correcciones

### 4.1 Clasificación común propuesta para 20–24

No convertir la nomenclatura en grados numéricos de certeza; usar ejes independientes:

- **DT**: estudio empírico directamente en trompeta; anotar si es mecanismo/descripción, comparación transversal, intervención o seguimiento.
- **IM**: evidencia indirecta (otras familias instrumentales, motor general, deporte). Precisar población y tarea; un meta-análisis no se hace directo por incluir algún metal.
- **AP**: recomendación o descripción pedagógica atribuida a autor/edición, con localizador; traducir a uso contextual, sin aval experimental implícito.
- **HP**: hipótesis de producto/pedagógica que hay que evaluar; no inferencia validada.
- **DU**: decisión de Juan, criterio de producto. **OP**: observación personal registrada; solo describe ese caso, no evidencia general.
- Campo separado: *verificación de fuente*, fecha, alcance, limitación. Otro campo separado: *estado de decisión*. Una recomendación AP puede ser documentada de forma fiable y no haber demostrado efecto; una preferencia DU puede ser obligatoria para Aire sin ser científicamente universal.

Correspondencias con 17: PA→AP, I→IM, H→HP, A→DU; referencias V/E/L/N describen acceso/localización, no fuerza científica. En 13–16 equivalencias conceptuales similares. No contar repetidamente el mismo estudio citado por 03, 05, 16 y 18 como cuatro experimentos.

### 4.2 Fuentes que pueden cambiar una decisión

Cotejo selectivo de los artículos y secciones indicados, el 28/12/2026. No hemos hecho una revisión sistemática nueva ni una búsqueda exhaustiva de ensayos recientes.

| Fuente primaria/revisión comprobada | Lectura precisa | Consecuencia para Aire |
|---|---|---|
| Steenstrup et al., 2021 [Imagine, Sing, Play](https://doi.org/10.3389/fpsyg.2021.757052), texto completo, resultados por parámetro | DT: 50 estudiantes avanzados, material desconocido. Práctica física y combinada superaron al control en rendimiento global inmediato. En precisión de notas, el contraste combinado/control perdió significación convencional tras FDR (p = 0,055); en física/control p ajustado = 0,022. En afinación fina no hubo diferencias concluyentes. Expresión: señal favorable de combinación frente a control, no superioridad demostrada frente a física. | Corregir 18 §3.3 y conservar 05. Complementar con audiación/canto y retorno instrumental; no garantizar afinación, no convertir tiempo mental en carga física ni en sustituto fijo. |
| Stambaugh [Psychology of Music](https://doi.org/10.1177/0305735612449505), resumen y referencia institucional | IM cercana: 46 universitarios de madera y metal con válvulas, tareas de siete notas, respuestas diferentes según familia; el hallazgo en maderas no se extrapola a metales. | No imponer alternancia aleatoria. Un bloque de resolución y un retorno posterior son opciones. |
| Czyż et al. (2024), [retención](https://doi.org/10.1038/s41598-024-65753-3) ([texto](https://pmc.ncbi.nlm.nih.gov/articles/PMC11237090/)) y [transferencia](https://doi.org/10.3389/fpsyg.2024.1377122), resumen/resultados | IM: retención agrupada SMD 0,63, aplicada 0,23 (modelo multinivel, no significativa); transferencia global 0,55, aplicada 0,34 (no significativa). Beneficios más convincentes en laboratorio que en práctica aplicada; heterogeneidad de tareas. | C no debe justificarse como efecto demostrado de interferencia contextual; separar preferencia de variedad, diseño de retornos y elección de orden local. |
| Bönstrup et al. (2020) [DOI](https://doi.org/10.1038/s41539-020-0066-9) frente a Das et al. (2025) [DOI](https://doi.org/10.1073/pnas.2509233122), texto accesible de Das | IM. La ganancia en rendimiento tras pausas de segundos puede ser transitoria y parcialmente explicada por planificación anticipada, no necesariamente consolidación. Son tareas digitales. | Registrar respuesta inmediata tras pausa y otra ocasión por separado. No desacredita descansar ni demuestra un ratio de pausas para trompeta. |
| Türk-Espitalier, Bertsch y Cossette (2024), [Effect of Expiratory Muscle Strength Training on the Performance of Professional Male Trumpet Players](https://pubmed.ncbi.nlm.nih.gov/38413827/), resumen [DOI](https://doi.org/10.21091/mppa.2024.1003) | DT: 24 profesionales varones, intervención cinco semanas, aumento de presión espiratoria máxima (13%, grupo intervención), sin mejora detectable de parámetros de ejecución estudiados. Título exacto anterior; 18 lo parafraseó y 07 nombró imprecisamente autoría. | No usar fuerza respiratoria como indicador sustitutivo de progreso instrumental. No incorporar EMST por defecto ni extrapolar a todas las poblaciones. |
| Barbenel, Kenny y Davies (1988), [Mouthpiece forces produced while playing the trumpet](https://pubmed.ncbi.nlm.nih.gov/3417693/), resumen | DT de mecanismo: 60 participantes; fuerza aumenta con registro y volumen en ese contexto, sin relación significativa con nivel o estilo. | Separar condiciones; jamás estimar fuerza de contacto a partir de BPM, valoración o altura. |
| Iltis et al. (2024), [A Descriptive Comparison of Oral Cavity Movements Between Brass Instrumentalists Performing Large Interval Slurs](https://pubmed.ncbi.nlm.nih.gov/39641566/), resumen | Comparación descriptiva incluida en 09–10: 10 trompetistas, **9 trompistas de trompa**, 10 trombonistas, intervalos y dinámica concretos. No son dos grupos de trompetistas, pese a la similitud de palabras en castellano. | Precisar muestra, conservar distinción de tareas; no extraer prescripción anatómica única ni medida de fatiga. |

La inferencia conjunta más útil es modesta: tiene sentido ofrecer variantes, observar calidad y retorno, y adaptar según la experiencia registrada. La evidencia no fija cuántos días de Colin, cuándo subir 4 BPM, cuándo descargar el mesociclo, cuántas repeticiones de notas largas, ni cuánto se tarda en recuperar la embocadura de Juan. El entrenamiento físico (Moesgaard et al., bloque 11) inspira **organización** por horizontes y revisión, no porcentajes, índices de carga ni protocolos de fuerza. Las recomendaciones clínicas/generales de descanso ya reunidas en 16 tampoco constituyen estudios comparativos de dosificación. Evitar tocar forzadamente ante molestias; el entrenador no diagnostica ni sustituye valoración profesional.

### 4.3 Clasificación del grado de decisión

| Suficientemente fundamentado para diseñar (sin afirmar superioridad del protocolo) | Mantener configurable / comprobar en Juan | No justificado para automatizar |
|---|---|---|
| Separar ejecución, criterio, condición, modalidad, datos ausentes y retorno. | Qué referencias repetir y con qué frecuencia; cómo varían los énfasis. | Cumplimiento por categorías secundarias sin observación; pérdidas por registros ausentes. |
| Separar demanda, exposición medida y esfuerzo/fatiga percibidos; no usar BPM como medida de intensidad global. | Descanso, longitud, número de tareas y amplitud adecuados al objetivo y respuesta. | Índices de carga/recuperación con pesos inventados; calendarios de descarga o límites universales. |
| Ofrecer práctica sin trompeta y retorno sin atribuir transferencia automática; conservar decisiones revisables. | Estrategia de aprendizaje y preparación específica; orden local y vuelta. | Recetas de respiración o cambios de embocadura derivados de un síntoma o de la categoría de un ejercicio. |
| Referencias reales, identidad y condiciones, contar tiempos una sola vez (criterio ya acordado). | Qué campo resulta cómodo registrar; agrupación de capacidades e intenciones. | Referencias inventadas, emparejar variantes por BPM, certificar métodos enteros a partir de un ejemplo. |

## 5. Registro de contradicciones y brechas

Clave: **P0 semántica** (puede inducir conclusiones falsas; resolver antes del nuevo entrenador), **P1 diseño/dependencia**, **P2 precisión editorial**. No son tickets de implementación ni nuevas prioridades aprobadas. Los casos técnicos proceden de lectura del código en el SHA fijado, no de pruebas en ejecución. Se distinguen hechos de recomendaciones.

| ID | Hallazgo y prueba de origen | Resolución propuesta; decisión |
|---|---|---|
| C01 · P0 | 07 y 18 §8 separan exploración; `app/learning.mjs:53–60` toma el mayor BPM de una serie con `outcome=yes` sea cual sea el propósito, si no hay valor explícito, y `:63–65` calcula fiabilidad agregada. | Mantener el histórico y máximos exploratorios como tales; indicador comparable específico aparte. No redefinir `goodBpm` sin plan de compatibilidad. #21 A/B. |
| C02 · P0 | `learning.mjs:75–92` compara clave y tempo satisfactorio. Si antes hay tempo favorable y luego existe valoración pero no tempo satisfactorio, puede devolver `lost`; si antes no hay tempo, usa `reliable`. Falta distinguir si realmente se probó la condición/objetivo anterior. `key` no contiene BPM: lo usa otra lógica. | Retención por pregunta explícita o condición y criterio comparables realmente probados. Una prueba a mayor BPM no favorable no demuestra pérdida al anterior. Resultado del nuevo reto ≠ ausencia ≠ fallo comparable. #21 y 21 (bloque, no issue). |
| C03 · P0 | `engine.mjs:17–26` construye una clave rica (identidad, ref, variante, sub, reg, route, fragment, on/off/count, articulación/dinámica, rutas, práctica) pero algunos parámetros realizados, como `dynamicReal`/`articulationReal`, y significado de criterio o unidad de pulso necesitan comprobarse en el contrato de hechos; `trainer.mjs:21–24` no los expone explícitamente. | Reutilizar clave, no sustituirla por nombre; ampliar/verificar las dimensiones necesarias y conservar ausencia; contraste del fragmento real y condición. Evitar afirmar que hoy toda comparación es incorrecta. |
| C04 · P0 | `strongTake` (engine 124–129) admite calidad/control/esfuerzo ausentes y recuento no medido si rating es alto y resto no impide; `goal-quality.mjs:32–35` añade filtros. No son pruebas de todas las facetas ni de recuperación. `qualityGroups` agrega registros de condición/BPM, no intención. | Preservar «favorable según criterio anterior» como descripción; exponer dato presente/ausente. No hacer pasar valoración alta por 100 % ni «recuperado». Un ejercicio parcial puede contener un resultado útil; decidir criterios de inclusión sin reescribir el pasado. |
| C05 · P0 | #21: reglas antiguas `tempoAdvice` (engine 131–149: -4 BPM ante rating 1–2, +4 condicionado a categorías [4–7] y dos días, bloqueo por fatiga), `technicalReview` (+1 s, +2 s descanso, ±1 rep), umbrales y `recommendLoad` de #64. Bajar BPM puede alargar emisión. | No retirarlas ni propagarlas. Inventario técnico #64 basta de base. Proponer registro versionado de criterios con paridad si se migra; cambios de resultado aprobados y probados por separado. #21 C. |
| C06 · P1 | 08/18 usan base y énfasis; simulación C recorta primero opcional, luego habitual y después énfasis, orden provisional. Otros documentos proponían A/B o cifras. | Variedad como preferencia, C como opción, recorte contextual con alternativas y pausas; no cuota ni «seis áreas» obligatorias. Bloque 20. |
| C07 · P1 | 17 usa S/R1, B/R2, FL/F4, R7, RES y MEN; sin distinguir ejes se duplican capacidades y minutos. El documento #29 agrupa aún escalas/arpegios/intervalos en una técnica. | Catálogo: técnica primaria contable, capacidades/facetas observables, modalidad y rol separados; RES resultado transversal; MEN modalidad/intención; alias y relaciones no duplican IDs. Decidir separación de técnicas y metas integradas con Juan. |
| C08 · P1 | 17 emplea V tanto para visual cotejado como localizador heredado; E/V y L no garantizan contenido completo. Sachs fila MS PDF 10–12 mezcla preparación: original consultado pp.10–11 trata buzzing/combinación con trompeta, p.12 notas largas. | Conservar el ancla de notas largas en PDF 12 (impresa 4); otras unidades, localización y modalidad propias. No asignar segundos ni nota exacta al encabezado. En 22, fuente/relación/evidencia de ejecución separados y alcance preciso. |
| C09 · P0 | 17/18 y bloques 03/16 distinguen actividad sin emisión, descanso y emisión. `REGISTRO_APRENDIZAJE.md` actual separa tiempo sin instrumento; documento maestro antiguo lo incluye en expresión amplia «otros tiempos». El reloj no mide sonido real cada segundo. Buzzing es actividad física. | Usar los apartados vigentes y no duplicar; distinguir instrumento, boquilla/labios, mental/digitación silenciosa, pausa real y otros mediante modalidad; si no cabe un tipo preciso actualmente, decidir futura extensión, no clasificar erróneamente. |
| C10 · P1 | #62 y #66: historial informativo incompleto puede deberse a cuota, no a ausencia de práctica. 18 se basaba en #64 todavía draft, ahora integrado; #66 es ensayo ficticio. | Bloque 21 necesita alcance/cobertura temporal, procedencia y abstención; diseño y simulación pueden seguir, uso longitudinal real condicionado a persistencia/copia verificada. |
| C11 · P0 | 18 §3.3 usa «afinación» para el resultado de Steenstrup §4.2. | Usar precisión de las notas, con matiz FDR y distinción de afinación fina; cambiar la justificación, no invalidar la idea de práctica mental. Corrección a revisar al integrar PR #67. |
| C12 · P1 | Históricamente Juan distinguía microciclos por sesiones completadas de semana natural. 11/18 y CRITERIOS contemplan calendario, semana y ciclos opcionales; no exigen identidad entre ambos. | Diseñar dos vistas temporales sin crear dos registros: agenda por fecha y unidad pedagógica por objetivo/sesiones. Si una ocurrencia se omite o mueve, no declarar automáticamente ciclo completado o cargar deuda. Confirmar criterio de cierre en 20. |
| C13 · P2 | 17 menciona F1–F6, 13 bis resume F1–F5. 13 §4 sí define F6 (contraste de articulación y ligado); Colin III apéndice PDF 78 aporta un ejemplo autoral. | Conservar F6 como relación/contexto y distinguir resultados; no duplicar fichas ni generalizar todo el volumen. |
| C14 · P1 | El informe 08 reproduce tres defectos de simulación. `SIMULACION_SEMANAL.md` describe corrección de recorte irreversible, cobertura con cero minutos y herencia de atributos. | Coinciden por descripción; no repetir desarrollo. En 23 convertirlos en regresión límite longitudinal y combinar correcciones. Pruebas independientes todavía no reejecutadas aquí. |
| C15 · P1 | `trainer.mjs:31–50` exige evidencia de registros existentes; propuestas por disponibilidad o preferencias pueden tener motivo válido sin ejecución previa. | Conservar exigencia para reglas basadas en resultados; en 21 distinguir propuestas de agenda (evidencia de plan/disponibilidad), no inventar sesión para satisfacer validador. Validar revisión y versión de plan. |

## 6. Contrato pedagógico de datos e interpretación

Las siguientes son especificaciones de significado, no un esquema nuevo. Un campo se añade solo si existe una decisión que no puede responderse reutilizando otro.

| Elemento | Qué responde | Criterio de interpretación |
|---|---|---|
| Identidad y versión | ¿Qué material real? | Método/edición/fragmento, variante vinculada y versión; entidad común; histórico conserva su estado aunque se corrija el catálogo. |
| Condición | ¿Qué se hizo exactamente? | Unidad de pulso, subdivisión, rango y recorrido, articulación/dinámica, duración/pausas, repeticiones y modalidad cuando pertinentes. Diferir o desconocerse no son igualdad. |
| Intención y criterio | ¿Para qué intento y qué escucho? | Cinco tipos opcionales de 07/18; no convertir rol de sesión en intención de cada serie. Si Juan no registra, sigue pudiendo estudiar. |
| Resultado efectivo | ¿Qué se observó? | Valoración, logro, recuento conocido, observación y fuente. Ningún requisito de registrar todos; explícito domina inferido, pero en el contexto de la condición indicada. |
| Exposición | ¿Qué tiempo/parametrización se experimentó? | Cronometraje y medición, no dosis fisiológica; demanda técnica y física potencial, esfuerzo y fatiga son independientes. |
| Retorno | ¿Se mantiene? ¿Se transfiere? | Retorno inmediato, otra ocasión comparable y otra tarea son tres afirmaciones distintas; no cerrar una por otra. |
| Propuesta y seguimiento | ¿Qué me recomiendas y por qué? | Hechos y reglas con versión/fuente; alternativa, efecto previsto, ausencia, alcance, aprobación, resultado ulterior. |

### 6.1 Ejemplo de interpretación coherente (ficticio)

Serie de coordinación a 96 BPM, misma subdivisión y fragmento: consolidación 3/3; exploración a 112 BPM 1/2. Total histórico registrado 4/5 si son los cinco intentos válidos y se muestran como **mezclados**. La fiabilidad específica de 96 es 3/3, la exploración de 112 es 1/2, no evidencia de dominio de 112. Si días después prueba 116 y no sale, no hay dato nuevo de 96. Si vuelve a 96 después de otra tarea ese mismo día, se puede observar respuesta inmediata; si vuelve otro día antes de corregir, informa mantenimiento en la nueva ocasión. No se prescribe plazo. Si 96 se tocaba ligado y ahora picado, el resultado es de otra condición. La evolución puede mostrar esta riqueza sin más de una línea visible por ejercicio y detalle desplegable.

En 18 la idea de «fiabilidad» debe convertirse en lectura transparente: suma de limpios/suma de válidos **con recuento conocido dentro de un grupo**, no media de porcentajes. Un resultado «Conseguido» sin denominador es útil como cualitativo, pero no se infiere que hizo una única repetición perfecta. Si el agregado anterior incluye etiquetas desconocidas no puede desglosarse retrospectivamente. Mantener el agregado legado cuando corresponda.

### 6.2 El significado de progreso profesional

No es necesario poder certificar todos los aspectos de cada método. Los ejemplos de 13–16 permiten observar cambios muy diferentes: sostener más tiempo con mismo resultado; reformular el ataque de una nota que ya sonaba ligada; mayor estabilidad al final de una cadena de flexibilidad; regularidad de articulación a una velocidad conocida; transferencia a un cambio de dirección distinto. Una mejora así puede coexistir con la ausencia de cambios en altura máxima o con menos minutos disponibles. El entrenador debe poder sugerir mantener una tarea, no solo aumentarla; también permitir que Juan diga que la finalidad no era progresar en esa variable.

## 7. Requisitos funcionales transversales que se heredan a 20–24

Los requisitos de consistencia derivan de CRITERIOS; los mecanismos concretos de implementación siguen **propuestos**. Cada bloque posterior debe referirse a estos IDs y añadir detalle solo donde corresponda.

| ID | Requisito | Reutilización y estado |
|---|---|---|
| R01 | Identidad, condición real, modalidad y criterio explícitos; los registros históricos no cambian al editar variantes. Separar valores trabajados/satisfactorios. | `identity.mjs`, `parameters.mjs`, `engine.key`, `result-data.mjs`, `learning.mjs`, snapshots. Ya existe parte; ampliar semántica según #21. |
| R02 | Explorar/aprender/corregir/consolidar/comprobar identificables y opcionales. Mostrar exploración y recuentos sin mezclar fiabilidad comparable. | `purpose`, `outcome`, `sets`, `goodBpm`. Vocabulario implementado, definición/inclusión/criterio pendientes. |
| R03 | Cinco facetas de registro independientes: alcanzado, controlado, articulado, dinámico, funcional (en tarea técnica); no inferir rango continuo ni otra faceta. | `registerKinds`, `registerHistory` y campos existentes. Definiciones y comparación pendientes; no cinco campos obligatorios. |
| R04 | Estrategias, referencia y retorno enlazados. Comprobaciones no vencen como fallos; inmediato, diferido y transferencia diferenciados. | `difficulty`, `strategy`, `recheck`, `returned`, `followUps`; revisar semántica C02. |
| R05 | Exposición por ejes, no índice fisiológico global. Explicar cambios simultáneos de parámetros; distinguir dificultad y fatiga. | `clock.mjs`, `evolution.mjs`, `goal-quality.mjs`, `fatigue.mjs`; reglas legado sin tocar. |
| R06 | Modalidades diversas y cronometraje mutuamente excluyente. Práctica mental no acredita instrumento ni descanso; buzzing separado por significado. | `practice-mode.mjs`, `clock.mjs`, `learning.mjs` y categorías existentes; revisar caso buzzing en 20/22. |
| R07 | Biblioteca seleccionable por finalidad, condición y relación; «también trabaja» no equivale a dominio/objetivo cumplido. Nunca multiplicar minutos. | `catalogue.mjs`, `capacities.mjs`, `Library.tsx`, `Plan.tsx`, `Study.tsx`. #29 distingue lo aprobado. |
| R08 | Respetar tiempo disponible y pausas, preservar plan de partida, recortar/reordenar reversible, evitar deuda automática. Situaciones de fatiga se describen, no diagnostican. | `week.mjs`, `week-adapt.mjs`, `personal-review.mjs`, `weekly-summary.mjs`. Diseñar sobre piezas actuales. |
| R09 | Propuestas externas explicables, con evidencia y alternativas, incertidumbre, huella/versión del plan, aprobación explícita; rechazo sin efecto. No vender predicciones. | `trainer.mjs` hechos/evaluador; `entities/proposals.mjs` preparado, `personal-review` y flujos existentes. Guardar respuestas requiere autorización. |
| R10 | Base amplia editable y énfasis variable, independencia calendario/ciclo, objetivos y revisión por capacidad, nunca obligación de 90 min ni cobertura fija diaria. | `WeekPlanner.tsx`, `week-series.mjs`, `series-axis.mjs`, ciclos/sesiones existentes y demo A/B/C. Estructura C pendiente. |
| R11 | Mostrar cobertura del historial, registros parciales y procedencia; abstención con datos insuficientes. Sin predicción sobre periodos no almacenados. | `evolution.mjs`, `entities/`, copias y ensayo #66. No activar migración. |
| R12 | Fuente exacta y nivel real de verificación; distinguir adaptación personal, orientación, relación funcional, evidencia empírica y acceso. Material inaccesible se indica, no se inventa. | Fichas y metadatos de biblioteca, auditorías 13–17; estructura funcional de 22. |

### 7.1 Minimalismo de interfaz: criterios de valor

Inicio responde «¿qué hago hoy?» con empezar/continuar; no un informe científico. Estudio conserva ejercicio actual, método/referencia, temporizador y próxima acción, con detalle opcional. Para un intento basta una intención/resultado si se desea; faltantes explícitos en el análisis, no alertas de cumplimentación. Planificación ofrece vista de cambios y no duplica el catálogo. Evolución permite abrir el registro original y separar evidencia de objetivo, no otra escala de progreso absoluto. Biblioteca reutiliza ficha, identidad y variantes, y el motivo de alternativas se puede abrir sin obligar a aprender códigos F3/R5. Exigir paridad de contenido y navegación en iPhone/iPad, adaptando composición; no afirmar pruebas físicas aquí.

## 8. Criterios de aceptación, casos verificables y regresión

Estos casos se proponen como pruebas de contrato posteriores; se trata de **diseños sintéticos**, no ejecuciones de Aire. Algunos complementan 18 §14 al identificar exactamente qué legado debe contrastarse. Distinguir prueba de comportamiento actual y resultado esperado si se aprueba el criterio.

| ID | Entrada ficticia | Resultado exigible tras aprobación del requisito |
|---|---|---|
| B19-01 | 96 consolidar 3/3; 112 explorar 1/2; valor satisfactorio no explícito. | 4/5 histórico mezclado, 96 3/3 en consolidación; 112 1/2 exploratorio, sin convertirlo en registro dominado. Si la serie exploratoria está marcada «conseguido», el comportamiento legado puede devolver 112; el indicador nuevo no debe promoverlo automáticamente. |
| B19-02 | Dos grupos de igual condición y criterio: 1/2 + 9/10; tercer intento/serie «sí» sin recuento. | 10/12 (83,33 %), no 70 %, denominador de recuentos medidos conocido; observación cualitativa aparte. |
| B19-03 | Antes 96 favorable; vuelta a 116 no favorable, sin intento a 96. | Reto a 116 no conseguido; retorno a 96 pendiente. Con condición equivalente y fallo válido a 96 sí es evidencia no favorable, sin diagnóstico. |
| B19-04 | Dos series a 100 BPM, cuatro notas/pulso vs dos; una ligada, otra picada. | 400 vs 200 notas/min estimadas, sin equiparar número de ataques ni dificultad. No fusionar condiciones como si fueran idénticas. |
| B19-05 | 16 pulsos a 96 BPM, después a 80. | 10 s vs 12 s de duración teórica del fragmento; no decir que «más lento» es sinónimo de menos exposición. No confundir cifra teórica con segundos medidos. |
| B19-06 | Valoración 5; control, esfuerzo y recuento no registrados. | Mostrar juicio favorable declarado; no «100 % limpio», «sin fatiga», ni calidad de todo criterio. Mantener semántica legado rotulada mientras #21 no se resuelva. |
| B19-07 | Un resultado bueno tras pausa y el mismo fragmento probado otro día antes de corregir. | La primera observación no se rotula retención; la segunda puede informar retorno comparado. Otro ejercicio aporta transferencia solo si se verifica propósito. |
| B19-08 | Nota alta en ligado, sin dato de ataque/dinámica; otra variante articulada falla. | Altura alcanzada en su condición; datos de ataque separados; no rango pleno ni pérdida global. |
| B19-09 | Jornada 50 min: 32 instrumento, 13 pausa, 4 sin instrumento, 1 otros. | Total 50, no 54; registro por modalidad, sin convertir los cuatro minutos sin instrumento en minutos tocados ni duplicar minutos si el ejercicio tenía dos capacidades. Buzzing no se cuenta como pausa física. |
| B19-10 | Objetivo flexibilidad, ejercicio primario de escalas, `also` flexibilidad, realizado 6 min. | 6 minutos una vez en primaria; ocasión integrada señalada por separado, sin meta de flexibilidad cumplida automáticamente. Omitido o solo pausa no acredita ejercicio realizado. |
| B19-11 | Una sesión planificada de un ciclo se mueve de martes a lunes siguiente, con descanso entre ambos. | Mantener identidad y fecha real; calendario de semanas distinto del estado del ciclo; ningún aumento compensatorio por faltar un día. Estado de cierre según decisión 20. |
| B19-12 | Se reduce disponibilidad de 70 a 45 min, después vuelve a 70. | Oferta reversible desde versión de partida, sin comprimir pausas ni inventar tareas; si Juan editó voluntariamente cambios, no deshacer en silencio. |
| B19-13 | Proponer Colin a partir de etiqueta de volumen alto, sin fragmento verificado, u Ost III inexistente. | Abstenerse de citar ejercicio concreto o evaluar su dificultad; ofrecer fila localizada y alternativa contextual. |
| B19-14 | Referencia Sachs MS 10–12 presentada como notas largas con boquilla y trompeta. | Separar pp.10–11 preparación y modalidad; p.12 ancla de notas largas; no inferir una dosis para todo el intervalo ni un desfase de páginas universal. |
| B19-15 | Propuesta cita registro borrado/ausente, o plan ya editado. | No aplicar; revisar evidencia y base. Si solo cambia disponibilidad, admitir motivo de agenda explícito sin inventar historial. |
| B19-16 | Historial de periodo de estudio no completo por capacidad o registros no sincronizados. | Indicar ventana observada, no «no practicaste», no progresión por silencio. No migrar automáticamente. |
| B19-17 | Juan rechaza una propuesta, luego aparece contexto diferente. | Sin cambios al plan ni al diario por el rechazo. Si se propone después, explicar la nueva razón; conservar respuesta solo con mecanismo aprobado. |
| B19-18 | Día favorable con esfuerzo alto o malestar declarado; la regla anterior sugeriría progresión. | Describir conflicto, respetar pausa/decisión del músico y no diagnosticar. No prometer que el resultado demuestra recuperación; conservar la conducta vigente hasta resolver #21. |
| B19-19 | Juan modifica un ejercicio en Estudio para esa sola ocurrencia. | Versión de plantilla y plan siguiente intactos; historia muestra condición realmente usada en Evolución/Biblioteca; al abrir Inicio conserva el plan autorizado. |
| B19-20 | Importación de diario antiguo sin intención ni campo de variante realizado. | Histórico intacto, etiqueta legado/desconocido; no inventar propósitos, porcentajes ni equivalencia. |

Verificación documental de aritmética: 4/5 = 0,8; 10/12 = 0,8333…; media simple de 1/2 y 9/10 = 0,7; 100 × 4 = 400, 100 × 2 = 200; 16 × 60/96 = 10, 16 × 60/80 = 12; 32+13+4+1 = 50. Los ejemplos no son prescripciones de ejercicio ni medidas reales.

## 9. Decisiones de Juan: propuestas agrupadas y prioridades

No es necesario interrumpir el diseño para resolverlas todas. Los bloques 20–24 trabajarán con ramas explícitas de decisión o con escenarios alternativos cuando haga falta. No se modificarán reglas activas hasta que se apruebe su alcance.

| Decisión | Estado | Recomendación para revisión estratégica | Si todavía no hay decisión |
|---|---|---|---|
| D19-A (#21 A) · cinco intenciones/facetas | Pendiente; nombres ya en código | Adoptar las definiciones de 07/18 como vocabulario descriptivo, corregir «funcional» al contexto técnico, opcional y no inferido. | Mantener campos y comportamiento actual, distinguirlos en diseño. |
| D19-B (#21 B) · exploración | Pendiente | Guardar toda exploración y tiempo, mostrar logro exploratorio separado; fiabilidad de consolidación y comprobación comparable con cobertura y denominadores. | No mezclar nuevo indicador con el legado, no cambiar reglas. |
| D19-C (#21 C) · incrementos, umbrales y reglas | Pendiente | Revisar individualmente las siete reglas inventariadas en #64; preferir conservar/proponer ensayo ajustable antes que cifras universales. Migrar con paridad solo si procede. | Comportamiento legado intacto, no duplicarlo en el entrenador nuevo. |
| D19-D (#29) · capacidades integradas | Parcialmente aprobado | Preservar «También trabaja» e imputación primaria; las ocasiones no certifican dominio. Ofrecer vista de cobertura antes de decidir si puede cumplir metas. Separar ESC/ARP/INT solo si mejora decisiones y se autoriza. | No computar metas secundarias, no repartir porcentajes. |
| D19-E · organización C, cierre de microciclo | Preferencia por amplitud aprobada; política concreta pendiente | Base y énfasis editables, calendario independiente de ciclo; decidir qué cuenta como completado, y cuándo ampliar, abreviar o cerrar. | Demostrar alternativas, no activar reglas o duraciones. |
| D19-F · propuesta, persistencia y retorno | Aprobación explícita de cambios ya acordada; guardar respuesta e historial largo pendientes | Reutilizar arquitectura #64, decidir qué conservar de respuestas y resultados, resolver garantías de #62 antes de uso real longitudinal. | Solo simulación/documentos; sin diario real ni migración. |
| D19-G · fuentes y acceso | Trazabilidad/privacidad acordadas; modelo de relaciones pendiente | Localizadores con cobertura, parentesco de variante y alternativas contextuales; pedir originales faltantes solo cuando hagan falta. | Fichas dudosas permanecen pendientes. |

## 10. Orden de trabajo de los bloques 20–24 y reparto entre agentes

El orden solicitado tiene sentido con una dependencia cruzada: el 20 especifica cómo se organiza, el 21 cómo interpreta y decide, el 22 da las identidades/relaciones que necesitan los dos primeros; se pueden definir contratos provisionales en 20–21 y cerrar su vocabulario en 22, sin esperar una alta masiva. El 23 debe comparar las alternativas aún pendientes, no entrenar un algoritmo con reglas no aprobadas. El 24 integra y reduce.

| Bloque | Pregunta y entregable independiente | Evitar duplicidad / salida |
|---|---|---|
| 20 | ¿Qué hago hoy, en este microciclo y al revisar el mesociclo? Contrato de sesiones/tandas/ciclos, escenarios de disponibilidad, distribución por capacidades y descanso, progresiones por parámetro y criterio de cierre. | Reutilizar `week`, `week-series`, agenda, simulación A/B/C; no reimplementar generador. Entregar decisiones D/E y escenarios con tiempos no duplicados. |
| 21 | ¿Qué hechos consulta el entrenador externo? Modelo de hechos, incertidumbre, comparabilidad, obstáculos, propuestas, explicación y seguimiento. | Partir de #64, entender los límites de #66, aislar #21. No desarrollar IA interna ni segundo motor; contratos de evidencia, ejemplos y abstención. |
| 22 | ¿Qué ejercicio real encaja con una dificultad? Identidad, fuente, facetas, variantes, relaciones y compatibilidad contextual. | Partir de 17 y catálogo/selector #29; no volver a auditar todo ni crear fichas inventadas. Casos Colin/Bai Lin/Ost, Clarke/Gekker/Arban, Sachs/Stamp/Moreno/Friedrich. |
| 23 | ¿Qué ocurriría durante varios microciclos? Simulación longitudinal con estados, acciones, alternativas y resultados ficticios, denominadores y cobertura, interrupciones, estancamiento y recuperación. | Extender los casos de simulación semanal y de este bloque; no repetir infraestructura de #66. Evaluar políticas alternativas y dejar rastros verificables sin datos reales. |
| 24 | ¿Las propuestas forman un sistema coherente y simple? Matriz trazable desde criterio hasta casos y pantalla; inconsistencias, redundancias, prioridades, indicadores de calidad del producto y validación personal. | No programar ni fusionar; elaborar paquete de decisiones concretas para Juan y revisión de Claude/Codex. Distinguir validación sintética, técnica y pedagógica real. |

**Entregas:** una rama desde main identificado por bloque, un Markdown independiente en `docs/investigacion/`, PR en borrador, enlace y actualización del #33. Los PR #65/#67 son dependencias documentales, no ramas de código a mezclar; si se integran entre bloques, actualizar base y estado. Mantener ramas de Claude intactas. En caso de conflicto, la cuenta principal coordina y Juan decide; Codex puede revisar la especificación contra casos ficticios, no duplicar investigación. No usar nuevos campos en reglas activas sin autorización.

### Revisión solicitada (sin activar trabajo de código)

Cuenta principal: revisar C01–C15, en particular las diferencias entre doctrina propuesta y regla vigente; llevar D19-A–G a los bloques correspondientes y agrupar decisiones antes de solicitar aprobación. Claude: contrastar el contrato con #64, señalar solamente incompatibilidades o casos no representables, sin programar. Codex: revisión independiente de consistencia y de casos sintéticos si se encarga. Al integrar posteriormente documentación de 17/18, considerar correcciones C08/C11; este PR no edita las propuestas de los demás.

## 11. Alcance, verificaciones y reversión del PR documental

- Escritura limitada a `docs/investigacion/19-revision-integracion-pedagogica.md`; ningún archivo de código, configuración, criterio maestro, test, fuente musical ni diario.
- Se comprobaron los blobs de 17 y 18 mediante `git hash-object` de las copias adjuntas, comparados con los SHA devueltos por GitHub; consulta de documentación y módulos en un commit concreto; comparación de afirmaciones con fuentes de §4 y lectura dirigida de Sachs PDF 10–12 con texto extraíble. No se revalidó cada línea musical ni se certificaron nuevas ediciones.
- Casos de §8 son criterios propuestos, no resultados del software. No se ejecutó compilación ni tests de aplicación porque no cambia código; las cifras de #66 proceden de su PR. No se consultaron datos personales, no se verificó Safari/iPhone/iPad reales, no se ensayó la rutina de Juan, no se publicó aplicación.
- Reversión antes de integración: cerrar PR documental; main y app intactas. Si se integra más adelante, revertir exclusivamente el commit documental mediante revisión, no revertir dependencias ajenas.
- No se solicita material adicional para continuar diseño de 20. El único original explícitamente ausente de interés identificado es Ost III, y solo se necesitará si se decide estudiarlo/catalogarlo. Para Vizzutti II hay copia, falta auditoría focalizada si resulta necesaria. Otras referencias son suficientemente útiles para diseñar primero.

**Conclusión:** construir el sistema sobre observaciones honestas, no sobre certeza inventada. Aire puede ayudar a Juan a tomar mejores decisiones de entrenamiento aunque no conozca la rutina ideal: elegir ejercicios verificables, saber qué se hizo y con qué resultado, dar continuidad al aprendizaje y decidir el próximo paso con alternativas y evidencia. El bloque 20 detallará la organización de estas decisiones sin convertir la preferencia personal o una hipótesis de ciencia indirecta en una prescripción automática.
