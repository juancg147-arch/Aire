# Aire — roadmap maestro de producto y desarrollo

Actualizado el 29 de diciembre de 2026 · Dirección de producto · Propuesta documental para revisión.
Base contrastada: main, commit 8dd2ef3bbfcfc5b7341a1bff61554ab8c528f011. El estado operativo de cada PR se consulta en GitHub, no se presume a partir de este documento.
Issue de seguimiento: [#133](https://github.com/juancg147-arch/Aire/issues/133). Hoja de ruta anterior: [versión del 28/12/2026](https://github.com/juancg147-arch/Aire/blob/8dd2ef3bbfcfc5b7341a1bff61554ab8c528f011/docs/ROADMAP.md).

## 1. Qué queremos construir

Aire es la herramienta personal de Juan para entrenar la técnica de trompeta con aspiración profesional. No es un producto comercial ni un catálogo de partituras. Debe ayudar a decidir qué practicar, cómo, con qué grado de dificultad y cómo adaptar el entrenamiento a los resultados, sin convertir el estudio en un trámite administrativo.

El resultado buscado es un único ciclo continuo:

**Conocer → planificar → estudiar → registrar → interpretar → revisar → proponer → aprobar → volver a planificar.**

Cada sesión debe tener continuidad con las anteriores y las siguientes. Biblioteca aporta conocimiento; Planificación organiza el entrenamiento; Inicio permite empezar; Estudio ejecuta y registra; Evolución explica qué ha ocurrido; el entrenador externo propone mejoras. Todos usan identidades, parámetros y hechos compartidos.

### Principios no negociables

- La decisión final es de Juan. El profesor regular sigue siendo referencia para cuestiones técnicas individuales; se podrán registrar sus indicaciones sin convertirlas en reglas generales.
- No hay una rutina universal ni un tiempo obligado. Los aproximadamente 90 minutos de estudio actuales, incluyendo pausas, y cinco o seis días semanales son contexto personal, no mínimos, máximos, recetas ni objetivos de cumplimiento. La disponibilidad y la respuesta real pueden cambiar.
- Base técnica estable con énfasis relativos variables. No reducir cada día a uno o dos objetivos excluyentes: abordar las capacidades pertinentes y variar la selección, complejidad, dosificación y prioridad. Preferencias como el Friedrich corto o Molina son puntos de partida, no verdades inamovibles.
- Diferenciar dificultad técnica de demanda física. No asumir que bajar BPM, acortar un ejercicio o escoger otro método reduce siempre la carga. Separar esfuerzo percibido, tiempo efectivo, tiempos de descanso y otros tiempos.
- Progresar en varias dimensiones: tempo, registro, duración, densidad, articulación, dinámica, coordinación, regularidad y variantes cuando corresponda. Ningún incremento automático no aprobado.
- Distinguir ejecución, logro, retención, transferencia, esfuerzo, intención y exploración. Sin puntuaciones globales ni récords por simple exposición.
- La preparación mental, intencionalidad, visualización, análisis y estrategias sin emisión son opciones legítimas y se registran separadamente si Juan lo desea; no se confunden con minutos tocando.
- Favorecer estabilidad, integración y sencillez antes de agregar herramientas. Modo claro, verde eucalipto, iPhone e iPad primero; interfaz esencial, controles avanzados desplegables. No copiar interfaces de otros productos.
- Excluir por ahora repertorio y obras, conciertos, vídeo, análisis acústico automático y pruebas musicales de rendimiento específicas. No inferir diagnósticos ni imponer carga o descanso. Herramientas complementarias quedan para después de consolidar el entrenamiento.

## 2. Estado de partida y entregas existentes

No empezar de cero. Aire ya tiene planificación semanal, registro, catálogo, ejecución, revisión y un canal de entrenador externo. El trabajo consiste en unirlos, preservar lo que funciona y completar capacidades nuevas por pasos.

| Área | Estado conocido a la fecha de esta revisión |
| --- | --- |
| Transferencia, repositorio privado, instalación, compilación y comprobaciones básicas | Realizado; conservar como base reproducible |
| Revisión semanal plan/ejecución y semana adaptable | Integrado en main |
| Estudio sin instrumento, aprendizaje, Biblioteca y capacidades secundarias («También trabaja») | Integrado en main |
| Investigación pedagógica | Informes extensos, auditoría de 01–24 y continuaciones. Consultar el índice y [#33](https://github.com/juancg147-arch/Aire/issues/33); no todos los bloques posteriores están necesariamente fusionados. #96 (bloque 29) requiere resolver su estado antes de considerarlo integrado; #97 documenta bloque 30 |
| Decisiones pedagógicas | 33 decisiones consolidadas; autorizaciones de alcance registradas en [#120](https://github.com/juancg147-arch/Aire/issues/120). Aprobación de un principio no equivale a aprobación de un algoritmo o de su activación |
| Hechos comunes para entrenador y revisión | #99 integrado: exerciseFacts, periodFacts, weekFacts |
| Evaluación individual (1A) | #105 integrado: condiciones comparables y dimensiones de evidencia; sin activar nuevas reglas |
| Presentación de la evaluación (1B) | #132 en curso al redactar esta versión; confirmar revisión e integración |
| Biblioteca | #102, #106 y primer lote #119 integrados; #115 fija prioridades. Nuevos lotes #123 autorizados con límites |
| Planificación y propuestas | Funciones previas de adaptación semanal y propuestas; especificaciones #103 y #116. Los alcances posteriores deben reutilizarlas |
| Experiencia diaria | #112 integrado con correcciones de uso; pendientes la evaluación integrada y la simplificación posterior |
| Entorno de pruebas | Cloudflare privado documentado como activo desde 28/12/2026; no equivale a publicar la nueva aplicación ni a haber probado el dispositivo físico |
| Versión pública de uso privado | Según la hoja anterior, B7.45 (3ed8e0d), distinta de main; verificar versión real antes de cualquier intervención |

Esta tabla es una referencia de partida, no una certificación de las ramas actuales, CI, despliegue o datos. El [panel #17](https://github.com/juancg147-arch/Aire/issues/17) y los estados directos del PR prevalecen para la coordinación. El repositorio privado sigue siendo la fuente de verdad.

## 3. Qué es ya el entrenador personalizado externo

No crear otro entrenador. ChatGPT ya dispone de herramientas de Aire para consultar planificación, resultados y fatiga, y enviar una propuesta de estudio para revisión. El conector existente permite dejar una propuesta en Plan sin cambiar por sí solo las rutinas ni los registros. No se han leído datos personales para redactar este documento ni se ha probado la conexión en vivo.

Aire ya ofrece funciones de planificación semanal y adaptación, sugerencias de parámetros y revisión histórica. En el repositorio existe la arquitectura de propuestas y de hechos comunes; comprobar qué variante de esa interfaz/API está desplegada antes de cambiarla. El diseño de revisión estructurada de propuestas no debe confundirse con su disponibilidad en la versión publicada.

La evolución requerida es:

1. Consultar el mismo contexto que ya existe, con hechos comparables y trazabilidad (no inventar historial).
2. Interpretar por ejercicio y capacidad la evidencia observada: qué se trabajó, qué funcionó, en qué condiciones, qué se desconoce.
3. Relacionar preferencias, indicaciones del profesor, objetivos, tiempo disponible, carga prevista, resultados y conocimiento de métodos revisado.
4. Redactar propuestas comprensibles de cambio de parámetros, selección de ejercicios, estrategias, distribución semanal o práctica sin instrumento.
5. Presentar cambios concretos sobre el plan actual, explicando por qué, qué evidencia los respalda y qué incertidumbre queda. Permitir editar, aceptar selectivamente o rechazar.
6. Registrar decisión y comprobar posteriormente si la intervención fue útil en condiciones comparables. Aceptación y eficacia no son lo mismo.

ChatGPT externo aporta interpretación y asistencia, Aire conserva datos, presenta y ejecuta decisiones aprobadas. No requiere IA integrada, un proveedor nuevo, API de pago ni otra cuenta. Se aprovecharán los componentes existentes (documento [ARQUITECTURA_ENTRENADOR.md](ARQUITECTURA_ENTRENADOR.md), hechos comunes, evaluación individual, revisión semanal, propuesta y adaptación). Los algoritmos y sugerencias anteriores deberán inventariarse: no activar nuevas reglas, ni eliminar silenciosamente las antiguas, ni asumir que umbrales previos de BPM, duración, descanso o fatiga constituyen criterios científicamente validados. La transición de esos criterios requiere revisión específica de [#21](https://github.com/juancg147-arch/Aire/issues/21).

**Ejemplo de uso deseado (ficticio):** Juan solicita revisar la semana. ChatGPT detecta que un ejercicio se ha practicado a un tempo nuevo, con un resultado favorable pero sin comprobaciones posteriores de retención. No lo declara consolidado. Puede sugerir mantener esa configuración y revisar otra capacidad, explicar por qué y enviar cambios concretos a Aire. Juan los acepta o modifica. La siguiente revisión distingue la sugerencia de lo realmente ejecutado. No existe una subida de BPM impuesta por este ejemplo.

## 4. Recorrido de uso: criterio transversal

### A. Preparar semana (Planificación y Biblioteca)
- Ver sesiones previstas y base técnica, énfasis relativos, volumen y descansos; consultar ciclos si son útiles, no obligatorios.
- Partir de rutina previa o crear desde cero. Seleccionar una ficha del catálogo y configurar una variante identificable. Escalas, arpegios e intervalos separados pedagógicamente, agrupados visualmente cuando convenga.
- Editar tiempo, parámetros específicos y objetivos opcionales; ver las consecuencias sobre los bloques relacionados. Permitir sustituir un ejercicio con motivos explícitos y sin dar por equivalentes cargas diferentes.
- Conservar el plan original y los cambios, sin reescribir registros antiguos. No generar deuda de minutos.

### B. Abrir Aire (Inicio)
- Día y sesión de hoy, siguiente sesión, lista desplegable y estado de continuidad. Tiempo estimado, no prescripción.
- Estudio libre y rutinas rápidas. Sin estadísticas duplicadas ni cuestionarios al entrar.

### C. Estudiar (Estudio)
- Ejercicio actual, parámetros esenciales, representación musical autorizada cuando proceda, temporizador, pausa y lista restante.
- Modificar parámetros, repetir, adaptar descanso o estudiar menos. Registrar lo realmente hecho, intentos válidos y descartados cuando corresponda, y cambios respecto al plan.
- En una dificultad, acceder a orientaciones concisas o estrategias alternativas sin abandonar la sesión. Opcionalmente anotar intención, sensación o indicación; no exigir completar cinco formularios.
- Conservar estudio al navegar o recargar. Separar completo, parcial y no medido según evidencia, sin penalizar la decisión de finalizar manualmente ni reinterpretar todo el historial antiguo.

### D. Cerrar y revisar (Evolución)
- Mostrar resultados con contexto, sin una nota artificial de trompetista. Distinguir planificado, ejecutado y evidencia consistente. Consultar los registros que sustentan el resultado.
- Comparar periodos y configuraciones realmente comparables. Un intento aislado, un vacío o una corrección histórica no equivale a dominio o retroceso.
- Recuperación, fatiga percibida y calidad en dimensiones separadas; no sacar causalidad de correlaciones.

### E. Adaptar (Planificación y entrenador externo)
- Usar las mismas identidades y hechos. Formular una propuesta, revisarla y aprobarla antes de cambiar el futuro.
- Mantener la referencia estable cuando convenga; si hay estancamiento, plantear estrategia, ajuste de parámetros o alternativa técnicamente justificada. La misma capacidad puede trabajarse con demandas distintas.
- Comprobar la utilidad en sesiones posteriores, no por el número de recomendaciones aceptadas.
- Volver a Inicio sin reconstruir la rutina a mano.

Un recorrido completo debe poder hacerse con datos sintéticos sin divergencias entre pantallas. Los casos con incógnitas deben ser válidos y usables.

## 5. Fases maestras y criterios de salida

Las fases expresan dependencias de producto, no una obligación de trabajar estrictamente en serie. Se solapan cuando no comparten archivos o contratos pendientes. No abrir una nueva función por el mero hecho de terminar una tarea. Cada fase se cierra con una evidencia funcional, no por contar PR ni líneas de código.

| Fase | Entrega central | Estado aproximado | Criterio de aceptación de la fase |
| --- | --- | --- | --- |
| 0. Base y continuidad | Repositorio, memoria, acceso, pruebas, entorno seguro, copias | Avanzada; quedan aceptación física y migración | Checkout limpio reproducible, prueba privada sin datos reales y ruta de recuperación conocida |
| 1. Fundamentos pedagógicos | Investigación, clasificación, decisiones, criterios y distinción de evidencia | Avanzada; aplicación de decisiones pendiente | Conclusiones rastreables; incertidumbre y decisiones pendientes explícitas; criterios de aplicación aprobados |
| 2. Evaluación individual | Hechos y evidencias comunes, 1A/1B y Evolución útil | Núcleo integrado; presentación en curso | Un ejercicio se sigue desde su plan hasta resultados, con comparación válida y estados parciales/ausentes |
| 3. Biblioteca integrada | Métodos, referencias, perfiles, variantes y alternativas | En expansión priorizada | Ejercicios elegidos por función y condiciones, trazabilidad bibliográfica y enlace idéntico en todas las pantallas |
| 4. Periodización adaptativa | Base estable, énfasis, revisión semanal, adaptación multidimensional y alternativa | Base existente; ampliación autorizada por partes | Plan de varias semanas que cambia de forma revisable y guarda plan/ejecución; soporta cambios de disponibilidad sin deuda |
| 5. Consolidación del entrenador externo | Interpretación individual, propuestas estructuradas, revisión de eficacia | Parte existente; nuevos criterios y flujo integrados progresivamente | ChatGPT consulta hechos, propone una modificación justificada y Juan revisa/aprueba; el cambio y su resultado se rastrean sin automatismo unilateral |
| 6. Uso diario y fiabilidad | Simplificar pantallas, revisión móvil, continuidad sin red, restauración | Transversal, en marcha | Una semana representativa utilizable en iPhone/iPad y cambio de dispositivo, sin pérdida ni pantallas inconexas |
| 7. Versión privada utilizable | Candidata estable, copias, validación de conexión y publicación aprobada | Pendiente de aceptación | Juan prueba y autoriza explícitamente; copia recuperable, migración y reversión ensayadas, sin pérdida del entrenador |
| 8. Herramientas complementarias | Metrónomo, afinador, bordón, generadores, audio opcional | Futuro | Cada herramienta reutiliza parámetros, respeta permisos/compatibilidad y añade valor sin duplicar flujos |

### Orden de construcción de la siguiente versión útil

Priorizar una **primera semana de entrenamiento completa** sobre tener todo el catálogo terminado o todos los algoritmos diseñados. Candidata para probar: fichas verificadas de los métodos habituales, plan individualizado revisable, estudio con registro, evaluación visible, revisión semanal y propuesta de mejora externa; interfaz clara y datos ficticios primero. Los PDF y otras herramientas podrán incorporarse incrementalmente sin bloquear este ciclo si el acceso a la referencia es correcto.

## 6. Cola de desarrollo y caminos de dependencia

No se asignan aquí nuevas tareas de programación fuera de las autorizaciones explícitas. Confirmar siempre estado real de ramas, reglas de coordinación y comentarios de #120/#17.

| Camino | Tarea / autoridad | Alcance y dependencia |
| --- | --- | --- |
| Evaluación | #105 (1A) → #132 (1B) → #122 | Acabar presentación y revisar antes de compactar Evolución; no duplicar evaluación, conservar acceso a evidencia |
| Lectura para entrenador | #99 y 1A/1B → #110 | Fases 2A–5 autorizadas de lectura; después de 1B. No activar reglas ni modificar estudio |
| Periodización y orientación | #113 | 6A, 6B, previsualización, orientaciones contextuales y alternativas personalizadas; sin deuda, incertidumbre visible. Respetar dependencias de los hechos y no intervenir automáticamente |
| Biblioteca | #104/#119 → #123, lotes 2 y 3 | Lotes separados sobre el primero integrado; ceñirse a las tres identidades nuevas y diez perfiles existentes descritos en el alcance aprobado. Verificar los originales, no crear datos musicales ausentes |
| Coordinación | #127 | Preparar política acotada de revisión de bajo riesgo para documentación/pruebas; revisión de la política antes de aplicación, SHA actual, checks verdes y ningún hallazgo abierto. Excluir UI, dominio, arquitectura, seguridad, datos y debilitamiento de controles |
| Investigación | #33, #96 | Resolver estado del informe pendiente; aplicar conocimiento sólo como documentación y propuestas hasta aprobación |
| Fiabilidad y aceptación | #27, #62 | Pruebas físicas de Juan y ampliación del diario ensayada; no migración real sin autorización, copia y restauración probadas |
| Reglas pedagógicas | #21 | Decidir paso a paso la transición de reglas anteriores y las nuevas. No es autorización global para modificar sugerencias activas |

### Siguientes paquetes propuestos (tras verificar dependencias)

Estos paquetes describen resultados futuros y criterios para que Dirección abra issues de alcance concreto. No equivalen a permiso para implementarlos.

**P1 · Cerrar evaluación y lectura.** Claude Entrenador y UX coordinan 1B, #110 y #122. Demostrar que una nota, un tempo o una variante diferentes no se mezclan; los registros históricos sin dimensiones nuevas siguen siendo utilizables. Comparar planes y hechos en una revisión sintética.

**P2 · Consolidar catálogo para la primera semana.** Biblioteca aplica los lotes autorizados, respetando los originales. Priorizar Friedrich corto, Molina, Moreno y referencias habituales, no necesariamente ampliar todos los métodos exhaustivamente antes de usar Aire. Identidad común con fuente, sección, página y variante cuando verificadas; pendientes identificados. Capacidad principal/secundaria, objetivo según configuración y alternativas justificadas, sin duplicar tiempo ni inventar equivalencias. Auditar especialmente los múltiples apartados de Molina y Moreno progresivamente. Los PDF privados no se suben al repositorio.

**P3 · Adaptación utilizable.** Periodización integra ajustes de disponibilidad, énfasis, alternativas, parámetros y explicaciones; visualiza diferencias de plan. Se comprueba una semana completa más una segunda revisada. Casos: menos tiempo, más fatiga percibida, resultado estable sin aumento, cambio de ejercicio, intento exploratorio, práctica sin emisión, datos ausentes y sesión no realizada. Ningún ajuste pedagógico se aplica sin consentimiento.

**P4 · Entrenador: completar el bucle y no duplicar.** Una vez verificados P1–P3, inventariar entradas, salidas, contratos, revisión y persistencia de los canales de consulta/propuesta existentes. Diseñar cambios mínimos de esos contratos donde sean imprescindibles. Asegurar revisión de cambios y relación entre propuesta, aprobación y registros posteriores. Pedir decisiones pendientes de #21 antes de activar nuevas reglas. Una recomendación debe explicar el motivo, poder editarse/rechazarse y no generar medidas artificiales de progreso. Consultas/propuestas externas con datos reales sólo en sesión autorizada de Juan.

**P5 · Simplificar el recorrido real.** UX usa P1–P4 para quitar pasos duplicados y unificar acciones, conservando navegación y contexto. Probar pantalla de inicio, planificación, ficha, sesión, resumen y evolución en móvil. Priorización por frecuencia de uso y dificultad real, no rediseño completo por moda. No agregar onboarding comercial ni información innecesaria.

**P6 · Candidata privada.** Integrar y comprobar los paquetes; verificar instalación/anclaje, dos dispositivos, desconexión, reproducción de temporizadores, restauración, seguridad básica y actualizaciones. Preparar instrucciones breves de prueba para Juan. No desplegar ni cambiar datos sin autorización.

## 7. Conocimiento y ciencia: cómo pasar de investigación a producto

Consultar [CONTEXTO_PRODUCTO.md](CONTEXTO_PRODUCTO.md), [CRITERIOS.md](CRITERIOS.md), [REGISTRO_APRENDIZAJE.md](REGISTRO_APRENDIZAJE.md), los informes en [investigacion/](investigacion/) y #33 antes de proponer nuevos criterios. Usar lo ya investigado; no repetir una auditoría completa para una modificación acotada.

La matriz de Biblioteca diferencia identidad, referencia, capacidades, función, dificultad técnica, demanda física, parámetros modificables, posibilidades de progresión, complementos, redundancias y evidencia. Similitud funcional no significa equivalencia exacta. Cada ficha puede tener función de preparación, desarrollo, consolidación o transferencia según contexto.

Distinguir evidencia directa, indirecta, recomendaciones de autores y profesores, hipótesis y decisiones de Juan. Documentar las limitaciones. No prescribir normas de entrenamiento de otros deportes como demostradas para trompeta. Los umbrales universales de fatiga, descansos, frecuencia o incrementos no están autorizados. No atribuir métodos ni reconstruir contenido ausente; fuentes protegidas y documentos personales fuera de GitHub. No subir partituras originales. Referenciar páginas y abrir copias privadas autorizadas cuando se decida su almacenamiento.

Las propuestas pedagógicas que cambien una regla activa requieren: justificación, fuente, límites, ejemplo, resultado esperado observable, alternativa o ausencia de recomendación si faltan datos, criterio de revisión y aprobación en #120/#21 según corresponda. La interfaz debe permitir actuar sin conocer toda la investigación.

## 8. Validación proporcionada, conservación de datos y publicación

- Cada PR describe cambios, dependencias, alcance, evidencia de prueba y riesgo; prueba específica del cambio y regresión pertinente. No ejecutar repetidamente auditorías globales cuando el cambio sea sólo documental, ni omitir pruebas de persistencia/seguridad cuando son realmente relevantes.
- Mantener CI crítico y no empeorar deuda conocida de lint. Las revisiones automáticas de riesgo bajo sólo se aplicarán si la política #127 se aprueba e integra; no exigir múltiples revisiones exhaustivas sin necesidad. Comprobar el último SHA y ausencia de hallazgos bloqueantes antes de presentar la fusión a Juan.
- Verificar recorridos principales con datos ficticios. WebKit automatizado no equivale a Safari físico. #27 sigue siendo la aceptación real de Juan.
- El diario anterior admite aproximadamente 1,5 MB (estimación sintética anterior: 180 sesiones de seis ejercicios). La ampliación ha sido ensayada; leer [AMPLIACION_DIARIO.md](AMPLIACION_DIARIO.md) y #62. Revisar limpieza de operaciones abandonadas, migración, conflictos, restauración y copia anterior recuperable. La migración de datos reales no se autoriza aquí.
- La versión publicada anterior puede rechazar una copia de main que use «También trabaja». Verificar compatibilidad para la versión exacta antes de actualizar y asegurar recuperación.
- Alojamiento privado de pruebas: [ENTORNO_PRUEBAS.md](ENTORNO_PRUEBAS.md). Cloudflare definitivo es una posibilidad, no compromiso. Comprobar autenticación, permisos, conexión externa y consumo. No mover producción, facturar servicios ni cambiar visibilidad del repositorio por este roadmap.
- Separar claramente integrado en main, probado en entorno privado, probado por Juan y publicado. Un PR verde no significa producción lista. Autorizar publicación y migración por separado.

## 9. Coordinación con mínima intervención de Juan

| Responsable | Función |
| --- | --- |
| Juan | Decide dirección, reglas pedagógicas importantes, preferencias, autorizaciones de desarrollo, fusiones, publicación, gastos y uso de datos |
| ChatGPT Dirección | Mantiene roadmap, comprueba decisiones y dependencias, define criterios y sintetiza avances. Solicita únicamente decisiones necesarias |
| Segunda cuenta de ChatGPT | Investigación, análisis independiente, documentación y apoyo de coordinación con el mismo repositorio |
| Claude Code Coordinación | Mantiene #17, asigna y releva tareas según autorización, señala PR realmente revisables, bloqueos y dependencias; facilita continuidad entre sesiones |
| Claude Code Entrenador / Periodización / Biblioteca / UX | Desarrollan los caminos asignados, siguiendo contratos, alcance y pruebas; no trabajan sobre el mismo cambio pendiente sin relevo |
| Codex | Apoyo de implementación o revisión independiente según cola, priorizando tareas sin duplicidad y PR bloqueados |

AGENTS.md y CLAUDE.md rigen las condiciones concretas. #17 es el panel central, #120 registra decisiones, #33 investigación y #121 la coordinación pertinente. Una nueva sesión debe leer el panel y el último estado real de GitHub antes de reiniciar trabajo. No generar un issue o comentario nuevo por cada revisión rutinaria. Si hay un conflicto de alcance o una autorización insuficiente, informar y esperar; las tareas independientes ya aprobadas pueden continuar.

Los agentes no pueden asumir que un comentario de GitHub los despierta o inicia otra sesión. Los mecanismos periódicos existentes deben comprobarse en su propia herramienta; si una sesión se ha detenido, Coordinación puede retomarla con el panel como contexto. No atribuir paradas a cuota, bloqueo o falta de trabajo sin evidencia. No utilizar cuentas ajenas ni compartir credenciales entre agentes.

### Priorización de costes
- Repositorio privado Free por ahora. No hacerlo público para ahorrar CI: se expondrían código, documentos y posiblemente historial y configuración. Antes de plantear un cambio, medir uso y valorar reducir ejecuciones redundantes o una alternativa autorizada.
- Aprovechar capacidad de Claude en trabajos de programación, segunda cuenta para investigación/revisión y esta cuenta para decisiones de producto y coordinación. Modelo medio por defecto; alto sólo para arquitectura, datos, evaluación compleja o problemas que lo requieran. Modelos ligeros para documentación, tareas acotadas y resumen; no exigir el máximo en cada sesión.
- Comprobar consumo real de cuotas de cada proveedor. No disparar ninguna API de pago ni autorizar compras o ampliaciones. Verificar los límites de facturación y sus condiciones antes de asumir que el servicio se bloqueará sin costes. No modificar configuración de facturación.
- Evitar auditorías repetidas, PR diminutos y paralelismo sobre un mismo contrato. Agrupar cambios coherentes con prueba dirigida y revisión proporcional; no agrupar cambios para eludir controles.
- Estimaciones de plazo: una vez terminada cada etapa, fijar el siguiente hito según incidencias y aceptación real. No fijar una fecha de publicación ni porcentaje global de finalización sin evidencias. Medir ciclos completos utilizables, problemas pendientes, intervenciones de Juan, uso de recursos y regresiones.

## 10. Cómo reconocer que hemos llegado al objetivo

La primera versión que consideremos realmente útil debe permitir que Juan configure su base técnica de la semana, entrene con métodos habituales, registre resultados con poco esfuerzo, consulte una comparación fiel y reciba una propuesta de adaptación revisable desde ChatGPT. Se conserva el historial, se le explica el motivo de los posibles cambios y puede seguir con el estudio siguiente sin reconstruir manualmente nada.

No es necesario terminar todos los métodos ni todas las herramientas para alcanzar ese hito. Sí es necesario que las funciones implicadas funcionen **juntas**, en dispositivos objetivo y con datos persistentes. Tras verlo en uso, decidir qué mejoras merecen los recursos siguientes.

## 11. Autoridad de este documento

Juan ha aprobado desarrollar y compartir la hoja de ruta. Sus decisiones pedagógicas y alcances concretamente autorizados siguen registrados en sus issues. Este documento orienta y ordena el desarrollo; no autoriza por sí mismo nuevas implementaciones, fusiones automáticas, publicación, gasto, migración, cambio de reglas activas, ni tratamiento de datos reales. Cualquier cambio de rumbo se presenta a Juan antes de programar.
