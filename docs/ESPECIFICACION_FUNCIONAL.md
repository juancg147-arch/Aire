# Aire — especificación funcional maestra (8 bloques)

Fecha: 30/12/2026. Base inspeccionada: `ac376a0ada3677e99c9ea7b35ff6676df8ab22c6`. Encargo [#4](https://github.com/juancg147-arch/Aire/issues/4). **Documento de producto para revisión independiente.** Consolida las respuestas de Juan, no certifica el estado funcional ni autoriza por sí solo implementar, fusionar, migrar, publicar, cambiar permisos o datos, ni activar reglas pedagógicas. Los requisitos existentes de [CRITERIOS](CRITERIOS.md), [CONTEXTO_PRODUCTO](CONTEXTO_PRODUCTO.md), [DECISIONES_PEDAGOGICAS](DECISIONES_PEDAGOGICAS.md) y [ROADMAP](ROADMAP.md) siguen vigentes; las aclaraciones recientes de Juan prevalecen donde concretan la dirección. Ante una incompatibilidad real, registrar el conflicto y escalar únicamente ese punto, sin reinterpretar aprobaciones. AGENTS.md conserva el gobierno del repositorio.

## 0. Propósito y límites

Aire es una herramienta privada de estudio técnico de trompeta. Debe ayudar a estudiar mejor globalmente, no obligar a definir un énfasis diario, maximizar minutos, completar cuotas o subir dificultad periódicamente. Mantiene una base amplia, adaptable y reconocible, permite progresar en contenidos y calidad, y reduce fricción antes, durante y después de tocar. El profesor y el criterio del usuario siguen siendo relevantes. No se convierte en herramienta comercial ni en programa de rendimiento clínico. Repertorio, análisis acústico avanzado y preparación de conciertos quedan fuera del núcleo actual; clases y ensayos sirven como contexto. Sin IA integrada en la aplicación: ChatGPT externo es el entrenador.

**Separación de estados (requisito transversal).** Disponibilidad (posibilidad de estudiar), recomendación (propuesta razonada), plan original, plan vigente, ejecución real y evidencia de aprendizaje son conceptos distintos. Guardar o aprobar uno no acredita ninguno de los otros. Mantener el historial: cambios futuros no reescriben hechos anteriores. No duplicar tiempo por categorías secundarias. Dato ausente ≠ cero, fracaso, éxito o descanso confirmado.

**Lenguaje de este documento.** «Confirmado» significa preferencia funcional expresada por Juan en los cuestionarios; no equivale a aprobación de implementación. «Por especificar» significa hipótesis, contrato técnico o detalle de presentación pendiente. Las pruebas de aceptación propuestas son casos sintéticos, no resultados ejecutados ni prescripciones de ejercicio.

## 1. Planificación y periodización

| ID | Preferencia confirmada |
|---|---|
| F1.1 | Permitir establecer disponibilidad diaria en minutos o un presupuesto semanal total con reparto propuesto/editable. Ambos son alternativas para construir una misma semana. |
| F1.2 | Usar la semana anterior como punto de partida y proponer modificaciones, en lugar de exigir reconstruirla. En ausencia de historial, usar F5.5. |
| F1.3 | Horizonte de varias semanas orientativas, concreción semanal y posibilidad de adaptación diaria. Los ciclos siguen siendo opcionales y de duración flexible. |
| F1.4 | Si cambia la disponibilidad, ofrecer ajustar solo la sesión afectada o recalcular las sesiones futuras de la semana, mostrando consecuencias. No modificar hechos registrados ni aplicar nada por defecto. |
| F1.5 | Conservar estructura habitual configurable de tandas/descansos y sugerir cambios justificados, no imponer una regla universal. |

**Flujo objetivo:** introducir/reutilizar disponibilidad → conservar base y referencias → preparar propuesta de ejercicios y horarios → revisar qué cambia respecto al plan anterior → aceptar, editar o rechazar → guardar. Se puede actuar manualmente y organizar sesiones independientes, reutilizar rutinas y tandas, tener varias sesiones por día, reprogramar, marcar no realizada o cancelar respetando el original. La agenda y ciclos no son modelos independientes del mismo hecho. Si el usuario edita una propuesta se vuelve a revisar su coherencia antes de guardar.

**Más tiempo:** la opción natural es incorporar ejercicios complementarios; si la base ya está suficientemente cubierta, ampliar el contenido (avanzar a otro ejercicio, fragmento, tonalidad, variante o recorrido pertinente) antes que repetir lo mismo para llenar tiempo. Puede mantenerse el plan y dejar tiempo libre. El aumento de disponibilidad no demuestra tolerancia a mayor carga.

**Menos tiempo:** versión abreviada que preserve sonido y referencias habituales, priorizando notas largas y Cichowicz/Friedrich corto; si encaja, incluir flexibilidad u otros complementos. No comprimir obligatoriamente todas las capacidades ni recuperar automáticamente lo omitido. Conservar disponibilidad real y pausas necesarias; no tratar una sesión parcial o no realizada como deuda.

**Por especificar:** cómo editar y reconciliar presupuesto diario/semanal; qué ocurre si difieren ambas entradas; selección de contenido y recomendación de volumen según evidencia; adaptación prospectiva sin tocar sesiones iniciadas/registradas. No inventar mínimos, porcentajes de aumento ni tablas de reparto.

**Aceptación sintética:** semana de referencia con día corto y otro que pasa de 60 a 90 min disponibles (solo valores de prueba). Revisar alternativas de hoy/resto de semana; añadir contenido solo si se elige, permitir mantener la carga, conservar histórico y no compensar lo omitido. Comprobar el total de agenda incluidas pausas y la coherencia de los dos modos de disponibilidad.

Fuentes de decisión: [bloque 1](https://github.com/juancg147-arch/Aire/issues/4#issuecomment-8214195398), [base diaria](https://github.com/juancg147-arch/Aire/issues/33#issuecomment-8213905233), [días cortos](https://github.com/juancg147-arch/Aire/issues/33#issuecomment-8213933678), [más tiempo](https://github.com/juancg147-arch/Aire/issues/33#issuecomment-8213967980).

## 2. Estudio diario y ejecución

| ID | Preferencia confirmada |
|---|---|
| F2.1 | Orden habitual: notas largas → bending → Cichowicz/Friedrich corto → notas pedales o trabajo similar → flexibilidad → Clarke → resto flexible. Los primeros bloques son la base fundamental habitual. En días normales, cobertura diaria amplia de las capacidades, con una base estable y extensa cuya función y presencia se conservan; adaptar tiempo y, cuando convenga, ejercicios de cada capacidad, especialmente articulación, registro y digitación. No fijar dosis, intensidad ni rotación obligatoria. En días cortos se aplica F1. |
| F2.2 | Respetar ese orden y repartir según lo que quepa en cada tanda. 30 min es un ejemplo de referencia, no un valor obligatorio. |
| F2.3 | Si el contenido de un ejercicio sale satisfactoriamente antes del tiempo previsto, terminar y avanzar; depende del ejercicio y del contenido previsto ese día. No exigir consumir minutos ni repetir por repetir. |
| F2.4 | Si acaba el tiempo pero no se consigue el objetivo, ofrecer continuar, simplificar, descansar o retomar después según contexto. |
| F2.5 | Si aumenta la fatiga o empeora la calidad, sugerir una adaptación y mostrar también su efecto en sesión y semana. La decisión es del usuario. |

**Flujo objetivo:** Inicio → empezar/continuar (o preparar si necesita ajustar) → ejercicio actual y parámetros esenciales → ejecutar/pausar/descansar → resultado contextual rápido → siguiente → resumen de sesión → registro/retorno al contexto. El orden de ejercicios responde a la preferencia del usuario, no se presenta como regla fisiológica universal. La base diaria extensa se aplica a sesiones normales; cuando no cabe, F1 gobierna. No confundir calentamiento habitual, tiempo efectivo tocando, pausas, práctica sin instrumento y otros tiempos. Conservar Guiado/Foco/Lista, retorno sin perder sesión, cuenta atrás y avisos configurables, avance confirmado por defecto, cronómetro cuando no haya duración prefijada, control de notas/recorridos autorizados y registro parcial. El reloj orienta; nunca acredita contenido ni obliga a terminar.

**Por especificar:** interacción para distinguir tiempo orientativo de duración inherente a un recorrido/serie; resolver finalización temprana conservando objetivo y tiempos; modificación de cola/session sin perder resultados; orientación de recuperación y sustituciones sin inferir diagnósticos. No automatizar cambios de dificultad o ejecución sin decisión.

**Aceptación sintética:** completar temprano una serie, avanzar sin repetir; ejercicio no conseguido al acabar tiempo, escoger una alternativa; cambiar una tanda solo hoy con ejercicio previo registrado; registrar sesión incompleta o reanudarla en otro momento sin perder estado. Comparar dos días normales: conservar orden y función de la base amplia, poder adaptar tiempos y ejercicios de articulación, registro y digitación sin imponer cuotas ni sustituir fundamentos por un énfasis diario. Revisar iPhone/iPad y teclado/sonido con pruebas físicas cuando corresponda.

Fuente: [bloque 2](https://github.com/juancg147-arch/Aire/issues/4#issuecomment-8214427274).

## 3. Biblioteca, métodos y continuidad

| ID | Preferencia confirmada |
|---|---|
| F3.1 | Por capacidad, trabajar un método principal durante un periodo y después cambiar si tiene sentido. No imponer varios métodos simultáneos ni periodicidad de rotación. |
| F3.2 | Seleccionar los ejercicios más adecuados, pudiendo saltar los que Juan ya domina. La continuidad del método es habitual, no obligación de recorrer todas las páginas. |
| F3.3 | Permitir referencia general (método/estudio) y precisa (número, fragmento, página) según método y necesidad. |
| F3.4 | Modificar por sesión y permitir guardar variante reutilizable si aporta valor. Conservar identidad, vínculo y parámetros realmente ejecutados. |
| F3.5 | Acordar juntos referencias iniciales; después Aire propone alternativas justificadas. |

**Modelo de conocimiento propuesto, a especificar sin duplicar la identidad existente:** método/autor/edición → familia y sección → ejercicio/referencia verificable → variantes personales → relación pedagógica (continuidad cuando esté documentada, afinidad, complemento, adaptación documentada, retorno). No inferir una secuencia por orden de páginas, equivalencia de dificultad por afinidad, ni atribución por nombre. Todas las relaciones deben declarar origen y alcance; si no conocemos el siguiente ejercicio, no inventarlo. El catálogo común conserva creación personal, favoritos, indicaciones del autor separadas de orientación y acceso a fuentes propias autorizadas; no incorporar ni reconstruir partituras protegidas ni subir PDF privados al repositorio.

**Progresión de material:** avanzar dentro del método cuando tenga sentido; introducir matices en un mismo ejercicio cuando aporten algo (no sistemáticamente); cambiar a otro método tras trabajo significativo sin plazo fijo; volver a referencias anteriores para comprobación/mantenimiento. El avance por páginas no es dominio. Los complementarios pueden aportar un objetivo distinto sin obligar a usar varios métodos como referencia habitual. Las diferentes capacidades pueden asociarse a una ejecución sin duplicar sus minutos ni otorgar crédito automático.

**Por especificar:** referencias iniciales por capacidad (proceso conjunto con Juan), mapa de secuencias/selección y fuentes verificadas, estados de contenido (trabajado, pendiente, próximo, omitido deliberadamente, evidencia de retención), interacción para generar propuesta sin falsear dominio, identificación de variantes. Biblioteca actual tiene relaciones de afinidad, complemento y adaptación; la relación de continuidad requiere análisis específico.

**Aceptación sintética:** abrir una referencia, seleccionar un candidato siguiente realmente identificado, saltar otro por decisión expresa, aplicar variante solo hoy, guardarla si se solicita y volver a una referencia anterior con historial intacto. Caso con edición dudosa: mostrar incertidumbre, sin inventar localizador o secuencia.

Fuentes: [bloque 3](https://github.com/juancg147-arch/Aire/issues/4#issuecomment-8214479130), [continuidad](https://github.com/juancg147-arch/Aire/issues/33#issuecomment-8214086244).

## 4. Registro y evaluación

| ID | Preferencia confirmada |
|---|---|
| F4.1 | Registro adaptado al ejercicio: datos esenciales con detalle opcional. |
| F4.2 | Combinar valoración general y resultado del objetivo cuando sean útiles, distinguiendo terminar de conseguir. |
| F4.3 | Permitir registro rápido general y registrar individualmente condiciones (BPM, registro, articulación…) cuando se quiere comprobar progreso. |
| F4.4 | Sensaciones inicio/final de sesión, con esfuerzo/fatiga por ejercicio opcionales. |
| F4.5 | Permitir registrar después una sesión resumida o ejercicios individualizados usando solo datos recordados. |

**Principios:** resultado general no acredita una serie/tempo concretos si hay varias condiciones; separar exploración, logro puntual, consolidación y retorno comprobado según decisiones vigentes. No convertir ausencia de dato en cero ni resultado favorable automático. Mantener tiempo medido separado del declarado, contenido y calidad separados de tiempo, tiempo instrumental separado del resto. Sin puntuación global inventada. Registro rápido debe permitir continuar sin información redundante y detalle contextual cuando se desea. Correcciones históricas conservan original/origen. Mantener comparación legítima por identidad, variante y condiciones del ejercicio. Los avisos de comprobación siguen la decisión «solo si compruebo» y los casos abiertos de coherencia transversal (#172).

**Por especificar:** campos esenciales por familia, retención y condiciones de serie según contratos actuales, interfaz de registro manual y origen sin exigir migración; no asumir que necesita campos nuevos. Mantener las escalas personales acordadas sin valor diagnóstico.

**Aceptación sintética:** dos series a BPM distintos, una exploratoria y otra comprobación sin resultado; la valoración general no acredita la comprobación. Registrar sesión sin reloj con datos parciales/unknown; tiempo y contenido aparecen coherentes en Estudio, Evolución, planificación y entrenador. No sumar doble minutos ni inferir dominio.

Fuente: [bloque 4](https://github.com/juancg147-arch/Aire/issues/4#issuecomment-8214541598).

## 5. Progresión, carga y recuperación

| ID | Preferencia confirmada |
|---|---|
| F5.1 | Ante buenos resultados, recomendar alternativa adecuada y ofrecer otras posibilidades, incluida mantener. No forzar progresión. |
| F5.2 | Ante estancamiento, analizar dificultad y proponer ajuste, cambio de estrategia o sustitución. |
| F5.3 | Una semana excepcionalmente baja/alta no se copia automáticamente: considerar historial habitual, resultados y circunstancias recientes. |
| F5.4 | Recomendación flexible que distinga disponibilidad, carga prevista, estudio realizado y avisos cuando haya evidencia suficiente. |
| F5.5 | Si falta historial, partir de la rutina habitual de Juan e ir adaptando conforme se obtengan datos reales. Mostrar incertidumbre. |

**Dimensiones independientes:** contenido/recorrido, tempo, registro, duración, repeticiones, dinámica, articulación, densidad, descansos, dificultad técnica, demanda física, precisión/calidad, regularidad, transferencia. Más tiempo o menor BPM no implican siempre mayor aprendizaje o menor esfuerzo; la carga de agenda no equivale a exposición instrumental. Estudiar toda la base no implica maximizarla cada día. Mantener es una decisión válida. Reforzar una capacidad únicamente cuando el contexto/evidencia lo aconseje; no exigir elegir énfasis ni premiar cubrir déficits de minutos. Mostrar fatiga/recuperación como observaciones y opciones, sin diagnóstico ni promesa de seguridad.

**Investigación obligatoria:** inventario de reglas vigentes (por ejemplo `tempoAdvice`, `technicalReview`, `recommendLoad`, `weeklyBalance`, `fatigueWindow`, `adaptWeek`), origen de umbrales, significado y límites. No declarar válidos ±4 BPM, +1 s, +2 s, ±1 repetición, ventanas temporales, cuotas o pasos fijos exclusivamente porque existen en el código. Preservar comportamiento vigente hasta decidir cambios, con guardarraíles y pruebas independientes. Distinguir evidencia directa en trompeta, evidencia indirecta musical/motora, fuente pedagógica, preferencia personal e hipótesis; no extrapolar tasas de retorno tras lesión ni de otros instrumentos como dosis universales. Si falta evidencia, plantear pregunta concreta a Juan con detalle (alternativas, razones, incertidumbre, posibles consecuencias, comprobación posterior); experimento voluntario y revisable solo si se acuerda.

**Aceptación sintética:** resultados favorables sin aumento; reto exploratorio exitoso sin inferir dominio; estancamiento con alternativas; fatiga y semana atípica frente a base habitual; no historial; semana con más disponibilidad sin justificación para aumentar ejecución instrumental. Describir la propuesta y qué evidencia faltó; no aplicar cambios automáticamente.

Fuentes: [bloque 5](https://github.com/juancg147-arch/Aire/issues/4#issuecomment-8215014631), [investigación focal #33](https://github.com/juancg147-arch/Aire/issues/33#issuecomment-8213828250), [#21](https://github.com/juancg147-arch/Aire/issues/21), [TRANSICION_REGLAS](TRANSICION_REGLAS.md).

## 6. Entrenador externo y propuestas

| ID | Preferencia confirmada |
|---|---|
| F6.1 | Revisión completa semanal por defecto; consultas/ajustes diarios solo cuando se soliciten o sean necesarios, sin imponer revisión diaria. |
| F6.2 | Plan resultante con cambios y motivos visibles; aceptar todos o por partes, modificar o proponer cambios propios y recibir ayuda a partir de ellos. El objetivo no amplía el contrato vigente de revisión v2 (DECISIONES_PEDAGOGICAS §4): solo minutos, BPM y fecha u hora se aplican con confirmación; sustituir un ejercicio requiere revisión manual. |
| F6.3 | Aire sigue funcionando con criterios previamente validados y ajustes manuales; recomendaciones complejas en ChatGPT externo. |
| F6.4 | Indicaciones del profesor generales o vinculadas a ejercicios, tenidas en cuenta en propuestas posteriores. |
| F6.5 | Mantener lo que funciona; variaciones opcionales únicamente con finalidad pedagógica. |

**Ciclo objetivo:** consultar hechos y contexto autorizados → detectar necesidad → proponer y explicar cambio con evidencia/alcance → usuario acepta, edita o rechaza → revisar coherencia del resultado → confirmar y registrar → comprobar resultados posteriores. Diferenciar preferencia, aceptación y eficacia real. No evaluar aprendizaje por número de propuestas aceptadas. Recabar solo información importante. Conservar control manual aunque no se consulte ChatGPT; no depender permanentemente de IA ni implementar IA interna. No programar tareas de entrenador o acceder a datos reales como consecuencia automática de este documento.

**Por especificar:** revisar contratos de lectura/propuesta existentes (MCP y bandeja), impacto de aceptación parcial/edición, vigencia de propuestas, detección de plan cambiado, recepción confirmada, trazabilidad entre cambio y resultado. No duplicar el entrenador ni crear un canal alternativo sin justificación.

**Aceptación sintética:** propuesta semanal con varias acciones, usuario modifica una y rechaza otra; recalcular, confirmar solo lo elegido, conservar original. Volver sin conexión o sin consultar al entrenador y seguir con ajustes manuales. Propuesta obsoleta no pisa cambios recientes. Mostrar una recomendación compleja con evidencia e incertidumbre.

Fuente: [bloque 6](https://github.com/juancg147-arch/Aire/issues/4#issuecomment-8215102893).

## 7. Interfaz, navegación y evolución

| ID | Preferencia confirmada |
|---|---|
| F7.1 | Vista semanal principal en Planificación, con acceso a mes y ciclos más largos. |
| F7.2 | Inicio: sesión de hoy, semana muy compacta o desplegable como la actual y solo recomendaciones pertinentes; evitar sobreinformación. |
| F7.3 | Guiado/Foco/Lista alternables y recordar última elección. |
| F7.4 | Evolución: resumen semanal combinado y detalle por capacidad, método o ejercicio. |
| F7.5 | Progreso del método: historial cronológico y vista estructurada de trabajado/pendiente/próximo, resultados y parámetros solo con evidencia suficiente. |

**Presentación:** mantener estética y secciones existentes (Inicio, Planificación, Biblioteca, Evolución, Ajustes; Estudio contextual). Claro, verde eucalipto, iPhone/iPad prioritarios, elementos compactos desplegables. Inicio no es un panel estadístico ni obliga a leer propuestas. Planificación permite ver la semana y editar sin saltar entre modelos duplicados. Estudio muestra ejercicio, reloj y datos necesarios para tocar, controles accesibles y detalles secundarios desplegables. Evolución permite comparar sin mezclar condiciones ni ocultar la evidencia; acceso al registro fuente. Mostrar estados descriptivos independientes de logro/retención, no «dominio» o penalización injustificada. PDFs propios, afinador, metrónomo, bordón y demás herramientas siguen sus acuerdos de producto, sin bloquear núcleo.

**Por especificar:** prototipo/recorrido de vista semanal coherente con mes/ciclo y edición; persistencia adecuada de modo estudio; compactación del resumen y evolución por método usando datos existentes; diseño de estados y navegación móvil. No reescribir todo ni duplicar componentes sin necesidad. Comprobar qué ya resolvió #111 y evitar repetir.

**Aceptación sintética:** abrir día, recorrer planificación semanal/mensual, empezar y alternar modos, regresar sin pérdida, cerrar y abrir registro desde Evolución; encontrar el progreso en el método, leer incertidumbre y regresar al plan. Probar textos largos y aumento de tipografía con WebKit/Chromium y distinguir dispositivo físico de emulación.

Fuente: [bloque 7](https://github.com/juancg147-arch/Aire/issues/4#issuecomment-8215553888).

## 8. Validación, prioridades y futuras versiones

| ID | Preferencia confirmada |
|---|---|
| F8.1 | Primera versión plenamente utilizable: planificación, estudio, registro, evolución y entrenador conectados. No depende de completar toda la biblioteca ni herramientas adicionales. |
| F8.2 | IA ejecutan pruebas técnicas y revisiones independientes; Juan prueba los recorridos principales y decisiones pedagógicas. |
| F8.3 | Versiones agrupadas para cambios importantes, pequeñas para correcciones necesarias. Publicación real manual autorizada; entorno de pruebas conforme gobierno vigente. |
| F8.4 | Diferenciar evidencia e hipótesis; si insuficiente, consultar a Juan detalladamente y acordar tratamiento/ensayo voluntario, revisable, conforme a su experiencia. No activar hipótesis por criterio unilateral de un agente. |
| F8.5 | Tras consolidar núcleo, priorizar ampliación de biblioteca y personalización pedagógica por delante de herramientas complementarias. |

**Cierre de primera versión:** una semana representativa preparada sobre referencias habituales, ejecutada y registrada; revisión validada y propuesta siguiente editable y aprobable. Probar situaciones de disponibilidad variable, éxito, dificultad, fatiga, sesión parcial/omitida, condición no medida, cambios en sesión, regreso de un método, propuesta rechazada y restauración. Mantener permisos mínimos, presupuesto y reglas de integración; producción manual, ninguna migración real sin autorización y copia recuperable. La aceptación de Juan no sustituye pruebas técnicas ni a la inversa.

Fuente: [bloque 8](https://github.com/juancg147-arch/Aire/issues/4#issuecomment-8215622181).

## 9. Contraste inicial con el desarrollo (no auditoría exhaustiva)

Observaciones sobre código y documentación de la base, no verificaciones de la aplicación publicada. Coordinar con PR abiertos y estado de main al iniciar cada tarea; no duplicar.

| Bloque | Base existente / diferencia a contrastar | Próximo paso de diseño y validación |
|---|---|---|
| F1 | `WeekPlanner.tsx`, `week.mjs`, `week-adapt.mjs`, `week-transfer.mjs`, `PERIODIZACION.md` §5. Más tiempo se describe como hueco libre sin añadir trabajo; adaptación centrada en déficit/traslados. | Revisar flujo de presupuesto común, ampliación de contenido y ajuste de futuro. Configurar base diaria de F2 sin forzar cuota. |
| F2 | `Study.tsx`, `Plan.tsx`, `practice.tsx`, `session-adjust.mjs`; tandas, modos y edición de cola. #171 pendiente al corte. | Validar orden habitual, tiempo orientativo y contenido, cierre temprano, adaptación contextual. No crear un segundo reloj. |
| F3 | `knowledge/library-profiles.mjs`, `library-research.mjs`, `catalogue.mjs`; afinidad, complemento y adaptación. | Mapa de referencias principales y continuidad verificable; trabajar con #104/#123 y estado vigente de biblioteca. |
| F4 | `ResultPanel`, `learning.mjs`, `result-data.mjs`, `coverage.mjs`; evaluación y series. #172/#174 abiertos al corte. | Revisar coherencia por condiciones, registro rápido/manual y semántica desconocida. No reinterpretar historial. |
| F5 | `progress.mjs`, `technical-review.mjs`, `load-trend.mjs`, `week-balance.mjs`, `fatigue.mjs`; reglas legadas. | Inventario y matriz de evidencia #33/#21, simulaciones adversariales y decisiones explícitas antes de alterar reglas. |
| F6 | `trainer.mjs`, `mcp/route.ts`, `ProposalInbox.tsx`, `entities/proposals.mjs`. | Contrastar contrato y recorrido de aceptar/editar/rechazar, vigencia y trabajo sin entrenador. |
| F7 | `Home.tsx`, `AgendaViews.tsx`, `WeekPlanner.tsx`, `Study.tsx`, `Evolution.tsx`; Plan abre calendario mensual y Study inicializa Guiado en la base `ac376a0` indicada en la cabecera. | Verificar estado actual, diseñar vista semanal principal y modo recordado, revisión móvil compacta con #111. |
| F8 | `PRUEBA_ACEPTACION.md`, #27/#173 y entorno de pruebas; revisiones de PR. | Aceptación integral ampliada, revisiones independientes y pruebas físicas, sin publicar por defecto. |

## 10. Orden de trabajo propuesto y preguntas reservadas

1. **Cerrar el documento y contrastar con CRITERIOS/ROADMAP.** Revisión documental independiente (Codex o Claude no autor). Coordinación conserva los PR y tareas autorizados que no contradigan el objetivo; ante divergencia pedagógica, no iniciar ampliación fuera de su alcance.
2. **Investigación focal #33/#21 y especificaciones F1–F5**: matriz regla/evidencia/limitación/alternativa/prueba; referencias por capacidad, secuencias de métodos y condiciones comparables; sin crear reglas activas. Prioridades a investigar: selección de contenido, volumen/descarga, frecuencia, retención, progresión multidimensional. Consultar a Juan cuando una decisión sea de preferencia o una hipótesis requiera su criterio; no volver a hacer los 8 cuestionarios.
3. **Plan de implementación en lotes pequeños, priorizados por el circuito completo**: base semanal + disponibilidad y adaptación; continuidad de métodos + evaluación; entrenador y revisión; UX y aceptación. Cada lote con issue, alcance autorizado, propietario/revisor, zonas reservadas, dependencias, pruebas/degradación, y criterio observable. Detectar solapamientos, no duplicar trabajos en marcha. Los paquetes son propuestas de dirección, no permisos.
4. **Candidata privada** tras verificar el circuito F8, con publicación manual, criterios aprobados y recuperación probada. Después ampliar biblioteca/personalización; herramientas complementarias según roadmap.

**Preguntas aún pendientes, no resueltas artificialmente:** referencias iniciales concretas por capacidad más allá de las habituales; criterio de paso y revisión por método/ejercicio; definición de tolerancia/carga y advertencias; frecuencia y condiciones de retorno; reconciliación técnica del presupuesto semanal/diario; contratos/persistencia mínimos e interfaz. Si una evidencia es insuficiente, preparar una consulta detallada para Juan que distinga hechos, limitaciones, opciones y qué probaría cada una.

**Regla de cierre de diseño:** cada nueva decisión se enlaza al ID F correspondiente, con origen, fecha, alcance y criterio de aceptación. No considerar el PR documental como prueba de funcionalidad o aprobación para activación de reglas. Las decisiones específicas de Juan y las reglas de seguridad/publicación de AGENTS.md prevalecen.
