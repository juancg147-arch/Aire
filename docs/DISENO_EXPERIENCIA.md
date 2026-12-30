# Aire · Diseño de experiencia de estudio
**Propuesta para Juan y revisión independiente · 30/12/2026 · #179.** Base de lectura: `6c8a5b735501805099ea92f2d3a5cf612e6a41d8` (`main`, #175 integrado). Diseño preparatorio, no arquitectura aprobada ni implementación. Complementa [ESPECIFICACION_FUNCIONAL](ESPECIFICACION_FUNCIONAL.md) (F1–F8), [CRITERIOS](CRITERIOS.md), #111, #176 y #177. No altera sus responsabilidades ni la semántica pedagógica. La intención es conservar la funcionalidad construida y hacerla encontrable: no un cambio de colores, no una reescritura, no una copia de otra aplicación.

## 1. Qué problema estamos resolviendo

Juan probó la interfaz y describió esfuerzo para encontrar controles, preparar una semana, registrar un resultado y finalizar; el exceso de datos no ayuda a comprender cómo mejora. Hay una diferencia entre una funcionalidad existente y una funcionalidad usable mientras sostiene la trompeta. La navegación debe mostrar destinos comprensibles; la pantalla debe responder a una sola intención primaria. La complejidad es válida cuando se pide, no antes.

| Observación de Juan | Evidencia actual en la base indicada (lectura, no prueba de ejecución) | Dirección y criterio observable |
|---|---|---|
| Inicio disperso; quiere tocar al entrar, semana muy compacta | `app/Home.tsx` 18–26: semana, sesión, otras y accesos rápidos; `home-adapt.mjs` selecciona una acción | Sesión principal, una acción inequívoca; semana colapsable; sin tabla de objetivos. Si ya hay sesión, reanudar tiene prioridad. |
| No crece la rutina al subir los minutos; observó máximo 3 h | `app/practice.tsx` 17–44: adaptación hoy acepta 1–1440 min y presenta hueco libre; `app/week-config.mjs` valida presupuesto diario hasta 1440; `app/week.mjs` 144–181 reparte según objetivos y limita por necesidad; #176 confirma hueco libre. No se ha reproducido 180 en esta base, no atribuirlo a un control concreto sin versión/recorrido. | Separar disponibilidad y contenido. Editar y ver límite de calendario/encaje real. Proponer mantener, ampliar contenido o editar; nunca aumentar dosis automáticamente. Caso 60 → 210 min de disponibilidad como prueba de interfaz, no consejo. Rastrear específicamente el 180 informado antes de eliminar un límite. |
| Plan difícil de preparar | `app/page.tsx`: pestaña Plan por defecto Calendario; `AgendaViews.tsx` calendario + hojas; `WeekPlanner.tsx` panel Tiempo/Ejercicios/Ajustes y numerosos balances | Semana como inicio de Plan, con día y disponibilidad editables en contexto; confirmar vista previa, no modificar al teclear. Mes/ciclos/rutinas accesibles explícitamente. |
| Estudio libre selecciona un solo ejercicio | `page.tsx` (1095, `quick('free')` abre ExerciseEdit; `libraryStudy` gestiona sesión abierta); `Study.tsx` ya edita cola | Constructor común de sesión: seleccionar varios, reordenar, añadir durante, terminar. Reutilizar cola y sesión existentes; nunca crear una segunda actividad simultánea ni una identidad adicional. |
| No sabe si va por nota o ejercicio, cuesta avanzar y registrar/terminar | `Study.tsx` 310–341: nota actual, transporte contextual «Siguiente», acciones por nota y resultado; Foco usa salto `focus` para siguiente ejercicio; ResultPanel 43–79; `quick-result.mjs` salva/continúa. El modo se inicializa a 0 (110). | Distinguir «Siguiente nota/paso» de «Terminar ejercicio». Este último abre registro contextual (o confirma sin valorar) y prepara siguiente pausado; «Finalizar sesión» siempre alcanzable. Conservar intentos/tiempo y modo recordado. No obligar a valorar cada nota. |
| Métodos con pocos ejercicios o agrupados confusamente; prefiere acceso por método y para qué sirve | `Library.tsx` 164–191: Métodos/Ejercicios, búsqueda, filtros, fichas; `week.mjs` `compose` elige índices de técnica, una fuente por índice en la propuesta actual | Visibilidad de métodos primero, ejercicio individual identificable con capacidad principal y secundarias verificadas. Buscar por ambas dimensiones, un catálogo. No atribuir ni inventar contenido que falte: estado pendiente de catalogar/verificar, no «no existe». |
| Evolución saturada, historial y estadísticas repetidos | `page.tsx`: Evolución contiene cuatro vistas y filtros; `Evolution.tsx` 166–: resumen empieza por estudio registrado, detalle de tiempos/objetivos; revisión semanal/propuestas en `WeeklySummary.tsx`/Plan | Diario = hechos; Evolución = cambio comparable; Entrenador = decisiones sobre futuro. Enlace a dato fuente, no ficha duplicada. Tiempo es dedicación/contexto, no mejora. |
| Quiere barra con más destinos visibles, desplazable, en vez de bloques ocultos | `page.tsx`: nav actual Inicio, Plan, Biblioteca, Evolución, Ajustes; Estudio sin nav. Propuestas de ChatGPT en Plan | Destinos estables identificados con texto, desplazamiento horizontal explícito, acceso alternativo a todos; Perfil arriba. La navegación no cambia estado de sesión silenciosamente. |

La auditoría #176 ya tiene la matriz de 40 requisitos; no repetirla. #111 ya corrigió o documentó varios problemas de presentación. La observación de Juan se conserva incluso donde el código actual parece más avanzado: la versión exacta del dispositivo no consta y una lectura estática no acredita usabilidad.

## 2. Modelo mental y navegación

### Elección recomendada: ocho destinos con acceso directo
La secuencia mental es preparar → tocar → registrar → aprender → ajustar. Mantener el separador entre lo hecho y lo recomendado. Propuesta de etiquetas y orden (no cerrado):

| Destino | Pregunta que responde | Entrada habitual | Qué NO muestra por defecto |
|---|---|---|---|
| Inicio | ¿Qué toca hoy? | Empezar o continuar la próxima sesión | Estadísticas, formularios semanales, explicaciones |
| Plan | ¿Qué y cuándo estudiaré? | Semana, disponibilidad y sesiones; Mes, Ciclos, Rutinas | Detalle de todos los parámetros a la vez |
| Estudio | ¿Qué estoy tocando? | Sesión activa o elegir plan/rutina/libre | Estadísticas y planificación futura |
| Métodos | ¿Qué material tengo y para qué sirve? | Métodos, búsquedas, favoritos, catálogo transversal | Páginas no verificadas presentadas como hechos |
| Diario | ¿Qué hice y qué registré? | Sesiones cronológicas, añadir registro, editar | Juicio automático de aprendizaje |
| Evolución | ¿Qué está mejorando? | Resumen comparativo, capacidades; detalle por método/ejercicio | Minutos como marcador principal, propuesta de plan editable |
| Entrenador | ¿Qué conviene hacer después y por qué? | Revisión semanal y propuestas de cambios | Motor de IA interno, opinión no solicitada cada día |
| Herramientas | ¿Qué necesito ahora para tocar? | Metrónomo, afinador, bordón y disponibles; acceso contextual en Estudio | Duplicados de herramientas o promesas de funciones no construidas |

Perfil/Ajustes en la cabecera con texto accesible, cuenta y sincronización; conservar copias, conflictos, almacenamiento, offline, avisos y parámetros que ya estén aprobados. Alertas de datos/seguridad no se esconden para limpiar visualmente. El rótulo «Métodos» expresa la preferencia del usuario, aunque abarca ejercicios propios y catálogo; pestaña interna «Todos los ejercicios». «Diario» es más comprensible que «Historial» como destino, conservando el acceso al histórico desde Evolución. Rutinas viven en Plan → Rutinas y se lanzan desde Inicio/Estudio, mismas entidades y edición. Ciclos, agenda mensual y actividades permanecen en Plan. Entrada directa a Estudio sin sesión muestra preparar/nueva/sesión de hoy, nunca un callejón «sin sesión seleccionada».

**Alternativas a contrastar con Claude:**
- A (recomendada): barra directa horizontal de 8, orden fijo. Reduce búsquedas y responde a la preferencia de Juan; riesgo: últimos destinos fuera del primer campo visible. Mitigar con siguiente pestaña parcialmente visible, desplazamiento táctil y una acción «Todas las secciones» siempre accesible, selección visible y desplazada al centro. Medir descubrimiento desde Inicio, sin instrucciones.
- B: cinco destinos principales + menú «Más» con Diario/Métodos/Entrenador/Herramientas. Más ancho por botón pero vuelve a esconder funciones y crea una jerarquía que no desea Juan; no preferida.
- C: dos barras por contexto (estudio/organización) o panel de módulos en Inicio. Reduce scroll pero exige saber dónde vive una función y complica salir/reanudar. Descartar salvo evidencia física que A dificulta la navegación.
- iPad en orientación ancha: misma taxonomía en barra lateral estable, lista y detalle si caben; no una app distinta. En ancho compacto sigue la variante móvil. Modo Foco puede reducir rail a control «Volver / Pausar», y la acción para terminar no desaparece. No cambia la semántica.

**Reglas de rutas:** reutilizar el estado y las indicaciones de origen de `page.tsx`, `journey.mjs`, `library-navigation.mjs`. Definir destinos por identificador estable en adaptador de presentación, no seguir multiplicando índices. Mantener accesos profundos y retroceso contextual a sesión, ejercicio, fecha y filtro; teclado/lector reconoce sección activa. No introducir segunda fuente de estado ni migrar datos para renombrar rutas. Reanudar conserva ejercicio, nota, tanda, intentos, tiempo, modalidad y retorno. Salir de Estudio pausa conforme a conducta actual; informar del estado junto al acceso de reanudación. Si guardado/sincronización falla, conservar y mostrar error, no confirmar «guardado».

## 3. Lenguaje visual propio

**Aire: cuaderno de estudio, no tablero de métricas.** Claro, un fondo cálido suave (propuesta #F6F7F2), superficie blanca (#FFFFFF), eucalipto profundo para acción principal (#205B4C), tinta oscura (#203B35), leve verdoso (#E5EEE7), borde neutral (#D9E1DB). Ámbar moderado para «revisar» y texto con contraste; rojo solo si acción destructiva/error. No depender solo del color (estado con texto/icono). Tipografía de sistema legible, títulos 24–28 px, cuerpo 16–17, información secundaria 14–15; reloj/número de nota de alta jerarquía y números tabulares, sin saturar. Densidad de lista frente a tarjetas: una tarjeta principal por pantalla, filas con separadores, espacio y contraste. Evitar iconos ambiguos, números decorativos, banners repetidos, sombras pesadas, barras de progreso que impliquen obligación; no rellenar huecos con gráficos, fotos o datos que no ayuden a actuar.

Diseñar desde 320–430 CSS px de ancho, con teclado virtual, zona segura de iOS, texto aumentado al 130% y 200% en recorridos clave, contraste mínimo 4,5:1 para texto normal como objetivo de aceptación, acciones táctiles de 44×44 CSS px como objetivo, título, etiqueta y feedback de errores específicos. La barra y el dock no tapan último contenido ni controles del sistema. Teclado, foco visible, diálogo con foco contenido y devuelto al origen, lector, reducción de movimiento, scroll preservado. iPad: panel secundario de cola/indicaciones y detalle solo si no desplaza la práctica. El gesto de arrastre debe tener alternativa subir/bajar accesible. No reproducir marca, estructura exacta, iconos o apariencia de Hevy: solo ideas generales de flujo (cola, registro rápido, historial, sesión minimizada) en lenguaje musical de Aire.

## 4. Fichas de pantalla y jerarquía

### Inicio (F7.2, F2)
```
Aire                                      Perfil
Miércoles  [Hoy]  [Semana ▾]
Sesión de hoy
Base técnica · 2 tandas · 6 ejercicios
60 min previstos (incluye pausas)
[Empezar sesión]                  [Ver sesión]
  Si sesión activa: CONTINUAR · estado + ejercicio
Estudio libre                 Rutinas rápidas
(otras sesiones / sin sesión / aviso imprescindible)
Barra de destinos
```
Semana compacta expandible, marcadores de programada/registrada/descanso, hoy seleccionado; no mostrar el balance semanal aquí. Si no hay plan, ofrecer libre, rutina, planificar. Si hay varias, próxima sesión distinguida y otras plegadas/compactas. «Preparar» y «Empezar» no son lo mismo: empezar la sesión de hoy ejecutable explícitamente puede iniciar el reloj; preparar deja pausado. Confirmación previa solo si existe otra sesión abierta, conflicto, parámetros inválidos o decisión realmente necesaria.

### Plan (F1, F2, F3)
Semana primero, flechas y selector de semana con hoy, Mes/Ciclos/Rutinas como accesos visibles. Día elegido: disponibilidad (agenda con pausas), duración prevista, sesiones con hora opcional; «Cambiar disponibilidad» y «Editar sesión» separados. Resumen semanal pequeño: disponible / previsto / hecho (si se conoce); «Hecho» enlaza al Diario; no usar déficit como deuda. «Preparar semana» empieza desde anterior o rutina habitual mostrando qué reutiliza, no reinicializar sin preguntar. Editor progresivo:
1. Disponibilidad: diaria o total semanal con reparto editable, reconciliar ambas (mostrar diferencia y pedir cuál prevalece, no sumar). Conflictos hora/medianoche/solapamiento antes de confirmar. Día sin plan no es día fallido.
2. Propuesta: conservar referencia diaria notas largas → bending → Cichowicz/Friedrich → pedales/similar → flexibilidad → Clarke → resto; día corto según F1/F2. Como preferencia de orden, no regla fisiológica ni mínimos. Seleccionar contenido real por método/ejercicio. No priorizar una técnica automáticamente ni imponer rotaciones.
3. Revisar cambios: antes/ahora, nuevo contenido, alcance (solo hoy o sesiones futuras no iniciadas de esta semana), pausas y horas. Mantener, ampliar contenido cuando exista candidato válido o personalizar; si no hay fundamento, mostrar «No hay propuesta justificada» y mantener/editar. Ampliar no significa repetir ni subir duración/BPM; ninguna cifra de dosis nueva.
4. Confirmar cambios seleccionados o todos / rechazar, volver a editar sin perder borrador. Una acción guarda plan vigente; original preservado; sesiones iniciadas/registradas excluidas. Revalidar si otro dispositivo cambió la base. Dejar libre tiempo sobrante es válido.
Sesión editable: lista ordenada por tandas, método y referencia primero, capacidad y parámetros en subtítulo; añadir varios desde catálogo, duplicar, mover, cambiar alcance (solo hoy, plantilla/rutina si el usuario pide, futuros no iniciados); cancelación/reprogramación no recompensan ni redistribuyen sin consentimiento. En Plan diferenciar plantilla, ocurrencia, borrador y ejecución. Rutinas lista de habituales y guardadas, crear desde sesión/tanda y editar con alcance. Mes/ciclos no recrean sesiones duplicadas.

### Estudio sin sesión / constructor (F2–F4)
Estudio activo se reanuda en un toque; si no, sesión de hoy, «Nueva sesión libre» o «Mis rutinas». Libre abre **una cola**, no obliga a configurar primer ejercicio. Agregar varios: selector de Métodos/Ejercicios (buscador, favoritos, recientes, filtro capacidades); comprobar selección con número y botón «Añadir N». Elegir método y estudio real, personal si no está catalogado, edición opcional. Cola con tandas y pausas configurables, reordenar accesiblemente, quitar/añadir; sin duración fija si quiere cronómetro. Mostrar parámetros mínimos de cada ejercicio antes de iniciar. Si se agrega desde Biblioteca a una sesión activa, preservar intervalos e intentos y elegir posición; no iniciar otra; fuera de sesión permitir crear una libre/preparar Plan. Guardar plantilla solo si el usuario lo elige, sin resultados.

### Estudio activo (F2.3–5, F4, F7.3)
```
‹ Pausar y salir         Tanda 1 · Ej. 2 de 6
[Guiado] [Foco] [Lista]
Notas largas                Método / referencia
              Sol 4          Nota 2 de 5
      (pentagrama/nota escrita si aplica)
        00:12               reloj / estado
[Nota anterior] [Pausar/Seguir] [Siguiente nota]
[Terminar ejercicio →]       (abre registro)
Próximo: Bending
[Cola / ajustes]             [Finalizar sesión]
```
En ejercicio sin recorrido definido, mostrar tempo/registro, tramo/repetición si se conoce, nunca inventar notas; material protegido solo a través de fuente del usuario autorizada, sin reconstrucción. Guiado añade indicación específica, resultado anterior comparable y cola plegada. Foco solo lo necesario, sin enlaces genéricos, mantiene «Terminar ejercicio» y «Finalizar sesión» accesibles; Lista mantiene la cola editable y estado actual sin segundo reloj. Recordar última elección en el contexto permitido; #176 solicita confirmación, no activar aquí. Cada vista tiene exactamente las mismas transiciones. Nota/paso anterior/siguiente modifica posición (y pausa/continúa conforme al modo explícito) sin marcar logro ni cerrar ejercicio; opciones por nota avanzadas si quiere. Cuando se acaban notas, mostrar «Recorrido terminado» y botón correcto; no saltar resultados. La etiqueta de paso sigue al tipo de ejercicio (nota, repetición, fragmento, serie) y no ambiguo «Siguiente».
Tiempo previsto cumplido: continuar, ajustar, descansar, retomar más tarde; tiempo orientativo no obliga a repetir; duración inherente a recorrido puede requerir confirmación de corte. El sistema no sabe si toca realmente ni si ha conseguido el objetivo. Fatiga/sensaciones opcionales al principio/final, avisos solo según reglas ya aprobadas y contexto; no crear alertas nuevas.
Reloj, pausas, avisos, dinámica, nota escrita/real, práctica sin instrumento, alternancia de serie, tiempos de otro tipo: componentes/contratos actuales preservados. Nunca reiniciar por cambiar pestaña, editar o recibir una recomendación.

**Resultado de ejercicio** (hoja corta, no pantalla de formulario). Un encabezado identifica ejercicio y condición prevista/real conocida; resultado de objetivo si hay objetivo y condición única comparada: «Conseguido», «Aún no», «No comprobado». Sin objetivo concreto, «Valoración (opcional)» según escala vigente. En condiciones mixtas valoración general opcional, jamás trasladar a BPM/serie particular; «Comprobar por condición» abre el detalle; #174 es invariante. Botón «Guardar y siguiente» (o «Cerrar ejercicio» si último); «Continuar sin valorar» permite completar sin evidencia (desconocido). Por separado distinguir completado, parcial, omitido, descartado y objetivo; no marcar conseguido al cerrar. Editar tiempos/intentos, calidad/sonido/control, esfuerzo, series, notas, observaciones y condiciones es voluntario, con editor compartido existente. Resultado se modifica con trazabilidad; reanudar si cancela el diálogo no altera registro. Reloj se pausa antes del modal; siguiente ejercicio preparado sin arranque salvo acción explícita «Guardar e iniciar siguiente». Si corresponde descanso conserva esa transición.

**Finalizar:** resumen corto con ejercicios registrados, incompletos y no valorados; botones «Guardar sesión» (parcial si quedan), «Pausar y seguir más tarde», «Volver». Preguntar solo si descartar datos; no esconder finalizar tras doble menú. Conservar tiempos conocidos y estado histórico; si falta registro de ejercicio, vacío, no cero. Tras guardar: Diario focalizado en sesión finalizada o Inicio con siguiente sesión; confirmar éxito solo tras persistencia. Registro de estudio posterior (F4.5) vive en Diario, no obliga a arrancar reloj ni inventar tiempo.

### Métodos / catálogo (F3)
Métodos por defecto, buscador común, favoritos y capacidades como filtros alternativos. Tarjeta/fila compacta autor/título y cobertura de catálogo real («N ejercicios catalogados», nunca total impreso desconocido). Entrada de método: secciones según fuente identificada, lista de estudios con referencia exacta o estado «pendiente de identificar», capacidad principal y secundaria verificadas, historial de práctica/condiciones comparables por enlace. Apertura de estudio: qué es, para qué, referencia/edición, «Añadir a sesión / Planificar / Crear variante». Indicaciones y fuentes plegadas; distinguir autor, guía de Aire, hipótesis personal. Si Toni Molina tiene una sola referencia catalogada, no mostrar un rango inventado ni hacer creer que todos los estudios están en ella; tarea separada de biblioteca para catalogar con material autorizado. Método principal habitual por capacidad cuando Juan decida, sin duplicar tiempos ni contar afinidad como equivalencia. Preservar búsqueda/filtro al volver de un estudio.
### Diario (F4, F7.4)
Lista cronológica por semana/mes, estado y nombre, minutos tocados si se conocen (disponibles en detalle; no encabezado de progreso), una fila por sesión. Filtrar fecha/método/ejercicio, calendario opcional de hechos; «Registrar estudio ya realizado» con fecha, agregar ejercicios, datos recordados, ausencia explícita, sin reloj. Ficha: plan original enlazable, ejecución, resultados, tiempos, sensaciones, edición/corrección trazable y contexto. Consultar fuente desde Evolución lleva al registro/condición exactos y al volver restaura comparación. No copiar registros al Diario desde otras páginas. No eliminar datos ni migrar por rediseño.
### Evolución (F5, F7.4–5)
Periodo semanal por defecto, cambiar anterior/mes/personalizado y comparar. Encabezar máximo tres hallazgos útiles si hay evidencia: mejora observada en misma condición, mantenimiento, falta de datos/contraste pendiente. NO puntuación global ni visualización ficticia cuando no haya datos. Por capacidad: una fila con estado de evidencia y una línea de contexto; desplegar métodos y ejercicios, condiciones equivalentes y fuente; los exploratorios y satisfactorios no se mezclan. «Trabajado» frente a «conseguido», «consolidación» y «retorno» con reglas vigentes; cambios de variante/registro/tempo se comparan solo cuando proceda. Una métrica instrumental no valida otra. Tiempos/cumplimiento/dedicación y esfuerzo separados en detalle opcional. El tiempo puede explicar cobertura, no medir aprendizaje; sin inferir causalidad ni deber de recuperar. Enlace Entrenador para decidir el siguiente paso, no permitir editar plan en un gráfico. Si falta historial, explicar qué falta y abrir Diario/registro relevante, sin ranking vacío.
### Entrenador (F5–F6)
Revisión semanal a demanda habitual y ajustes solo cuando se soliciten o sean pertinentes según decisiones vigentes. Vista de semana, base habitual, qué se ha podido comprobar, qué no, indicaciones del profesor (registradas separadamente) y **propuestas**; antes/futuro, motivo y origen (regla aprobada/evidencia documentada/hipótesis que necesita Juan), alternativas incluyendo mantener. Selección individual/todas, rechazar, pedir ajuste, preparar manualmente. El destinatario es un borrador de Plan que se valida de nuevo con base/alcance vigentes; no hay otra agenda ni otra IA, no se escribe un diario real desde análisis. Reutilizar el contrato de `ProposalInbox`, `entities/proposals.mjs` y entrenador externo. Si propuesta está obsoleta/conflicto, explicar y recalcular o descartar; sin aplicación automática. Cambios de reglas o hipótesis de valor incierto se tramitan con Juan de forma detallada, no con un botón genérico.
### Herramientas y Perfil (F8)
Herramientas en destino propio y atajo contextual desde Estudio; distinguir disponibles, por desarrollar y permisos necesarios. Metrónomo, afinador, bordón previstos en CRITERIOS; no simular precisión acústica ni activar micrófono/grabación sin intención/permiso. El acceso desde sesión conserva contexto, si una herramienta modifica tempo solo tras confirmar alcance. Preferencia escrita/real y La configurable según especificación; no iniciar audio sin acción. Perfil contiene acceso, sincronización, recuperación, avisos, preferencias de estudio y apariencia; mantener alertas y recuperación de conflictos accesibles; no cambiar autorización de acceso offline ni automatismo del despliegue.

## 5. Contratos y estados que no deben perderse

Una sola fuente de verdad: catálogo/identidad/variante, rutina o plantilla, sesión planificada/ocurrencia, sesión e instante real, resultado/condiciones, propuesta y revisión. Separar `disponibilidad` ≠ `plan` ≠ `ejecución` ≠ `evidencia`; etiquetas visuales no cambian esos contratos. El rediseño no introduce entidades ni migraciones sin propuesta aparte. Reutilizar `app/agenda.mjs`, `entities/`, `engine.mjs`, `clock.mjs`, `practice.mjs`, `quick-result.mjs`, `result-data.mjs`, `learning.mjs`, `revisit-conditions.mjs`, `projection` y selectores vigentes según su interfaz real verificada al implementar. Un adaptador de presentación no recalcula progreso, no inventa recomendaciones ni reescribe hechos. Fuente de datos y trazabilidad quedan intactas. Reusar editor de ejercicio/Sheet y componentes compartidos donde sea posible; extraer por corte, no duplicar formularios. Mantener rutas, import/export, copia, diario offline, guardados, navegación y control de sesión.

| Estado | Acción | Resultado que se puede afirmar |
|---|---|---|
| Planificación sin confirmar | Cancelar/editar/confirmar | Solo confirmación tras validación cambia futuro; original intacto |
| Sesión en preparación | Iniciar explícitamente | Activa, tiempo empieza solo con acción determinada |
| Activa, nota/paso | Avanzar/repetir | Posición, intento medido o declarado si existe; no logro |
| Activa, terminar ejercicio | Pausar y abrir captura | Resultado opcional, guardar/continuar; no éxito por defecto |
| Descanso / tiempo cumplido | Seguir, prolongar, replanificar autorizado | Registrar lo ocurrido |
| Activa, cambiar pestaña | Pausar y mostrar reanudación | Estado íntegro, no cierre |
| Finalizar parcial o completa | Confirmar guardado | Hechos registrados; faltantes desconocidos; vuelta a Diario/Inicio |
| Sincronización pendiente/conflicto | Notificar y resolver con mecanismos actuales | No afirmar persistencia remota ni descartar local |
| Propuesta externa | Revisar, aceptar en Plan, rechazar | Cambio futuro explícito; no altera resultado ni enlaza como prueba |

## 6. Entrega por cortes, no por una reescritura

No comenzar código hasta decisión de Juan sobre el alcance importante y revisión independiente. El trabajo autorizado anterior (p.ej. #171, #177 y #178) sigue sin solaparse. Coordinación crea/reserva issues de cada lote, revalida main, SHA y zonas; no abrir ocho PR a la vez sobre page.tsx/globals.css. Orden sugerido, cada corte reversible y usable.

| Corte | Alcance / zona candidata (revalidar al tomar) | Criterio y precedencia |
|---|---|---|
| D0 | Diseño y contraste de Claude / Juan: este documento, prototipo ficticio privado | Acordar navegación y recorridos. No CI funcional nueva ni app. |
| D1 | Shell de navegación, Inicio, accesos a Estudio/Diario/Entrenador/Herramientas/Profile; `page.tsx`, estilos y navegación | Rutas y retorno/pausa, alertas, todos los destinos accesibles, semana compacta. No tocar cálculos; compatibilidad acciones existentes. Herramienta aún no disponible se indica, no se finge. |
| D2 | Constructor libre + Estudio + registro/cierre; `Study.tsx`, editor/cola, ResultPanel y adaptadores | Principal circuito diario sin nuevas reglas, semántica #174 y tiempos; revisar #111/#171 antes de editar. Pruebas sobre nota, múltiple condición, libre/rutina/planificada, cierre parcial y reanudación. |
| D3 | Plan semana + disponibilidad / ampliar con contenido + comparación; `WeekPlanner.tsx`, `AgendaViews.tsx`, `Plan.tsx`, adaptador | Cambiar disponibilidad visible, vista previa y alcance, días bloqueados, semanas, plan original. Separar una eventual corrección de límites y nuevas reglas pedagógicas (F1, F2, investigación #178, #176) con autorización propia. |
| D4 | Métodos/selector común y fichas; `Library.tsx`, catálogo/identidad existentes | Agrupar por método, búsqueda capacidad y variante, múltiples estudios; vacío/pendiente; no inventar fichas. Ampliación catálogo por tarea de biblioteca verificada. |
| D5 | Diario + Evolución + Entrenador, `Evolution.tsx`, `practice.tsx`, `WeeklySummary.tsx`, `ProposalInbox` | Diferenciar hechos, evidencia y futuro; referencias de fuente, comparación y aceptar/rechazar sin cambios de lógica. Especificar F4.5 si requiere esquema; separar. |
| D6 | Accesibilidad, integración transversal, iPhone/iPad y prueba física Juan; revisar #27/#173/#177 | Pruebas automatizadas + aceptación de recorrido. Agrupar versión candidata privada; producción exclusivamente manual. |

D1/D2 pueden adelantar diseño de D3/D4 sin editar zonas compartidas. D2 tiene máximo valor diario; entregar primero navegación+un trayecto completo antes de mejorar informes. No eliminar campos existentes por comodidad; moverlos a su destino y probar accesibilidad. Corregir fallos conocidos con alcance independiente; cambios de producto, datos o tipo de reglas requieren autorización según AGENTS.md. Reversión de cada PR por Coordinación/PR nuevo, sin migraciones en esta fase y sin desplegar real.

## 7. Aceptación y pruebas de uso

Los siguientes son objetivos propuestos, no resultados. Comparar baseline de #111/#176 y medir recorridos desde escritorio/dispositivo sin ensayar guion para descubrir destinos; tiempo y toques son indicadores de fricción, no métrica pedagógica. No exigir cuota de toques si seguridad/claridad piden confirmación. Registrar equivocaciones, acciones fallidas, vueltas, scroll, pasos y si entiende qué pasará. Capturas con datos ficticios. Chromium/WebKit, iPhone pequeño/grande, iPad en ambas orientaciones; física por Juan con trompeta, en entorno privado. No certificarlo mediante emulación.
 
| Caso | Éxito observable |
|---|---|
| U01 Inicio con plan / varios / sin plan / activa | Empezar o continuar desde Inicio en un toque explícito si válido; no abrir editor innecesario. Un destino visible para libre/rutinas. Semana plegada, no estadísticas. |
| U02 Navegación móvil | Encontrar ocho destinos sin explorar formularios. Últimos visibles desplazando/índice, activo y retorno; rail no tapa dock. Perfil y conflicto accesibles. |
| U03 Libre con 3 ejercicios | Agregar 3 mediante selección múltiple en una apertura, reordenar sin arrastre obligatorio, iniciar una única sesión; después añadir cuarto sin perder intento. |
| U04 Recorrido por notas y ejercicio no sequencial | Ver nota actual y total al primer vistazo; avanzar nota no registra logro; terminar ejercicio permite resultado opcional e inicia siguiente solo si se pide. En ejercicio sin recorrido, no inventar notas. |
| U05 Resultado rápido | Un toque de elección opcional + guardar/siguiente, o continuar sin valorar. Ver y editar detalles sin obligación; objetivo vs valoración vs terminado. #174 condición mixta/96 y 116: no inferir comprobación. |
| U06 Finalizar / interrumpir | Finalizar visible en Foco/Guiado/Lista, cerrar parcial con desconocidos, reanudar conserva posición y reloj, alternar modos y abrir Métodos. No doble sesión ni descartes. |
| U07 Disponibilidad | Cambiar 60 a 210 min (prueba de entrada, no dosis). Ver dos magnitudes y tres opciones, alcance hoy/futuras; propuesta no automática, revalidación; mantener/excepción sin penalizar. Verificar tope 180 informado en versión concreta. |
| U08 Orden y rutina | Día normal base según preferencia; día corto ajustable; cambio de horas, tandas, pausas, múltiples sesiones, 0 min, solapamiento, antes/después, semana anterior y próxima. No rellenar ni compensar deuda. Validación con reglas aprobadas y #176. |
| U09 Métodos | Buscar «Molina» y por capacidad, identificar un ejercicio disponible y estado; volver, añadir varios y variante guardada con procedencia, no inventar páginas ni contenidos. |
| U10 Diario y Evolución | Registro posterior sin reloj, dato faltante desconocido y editar sin alterar plan original. Abrir la evidencia exacta de un cambio desde Evolución; comparación solo de condiciones comparables; tiempo en detalle; mismo diario no repetido. |
| U11 Entrenador | Ver explicación y cambios antes/futuro, seleccionar/rechazar, mantener o editar. No regla ni dato aplicado hasta confirmación con base actual; versión obsoleta bloqueada. |
| U12 Resiliencia | Guardado offline/reanudación, conflicto y capacidad no ocultos, reload mientras sesión pausada, sin pérdida de identidad/histórico/copia. Foco teclado, texto aumentado, lector; estados vacíos, errores y carga. |
| U13 Herramientas | Acceder sin abandonar sesión ni reloj oculto; si pausa, informar. Funciones no disponibles no generan mediciones, audio/micrófono solo al pedir. |

Prototipo privado de interacción separado: usa escenas y datos inventados (sin datos reales/score musical), navegación y flujos simplificados, no ejecuta el motor de Aire, no recoge datos ni accede a GitHub/Cloudflare/API, no confirma exactitud pedagógica, capacidad de persistencia o dispositivos físicos. Sus tiempos, nombres genéricos y resultados no son plan recomendado. El código de la app y pruebas existentes permanecen intactos; evaluación del prototipo sirve para identificar fricción, no para aprobar producción.

## 8. Preguntas concretas para Juan, después de probar la propuesta

Ya decidió diversificar y mostrar barra deslizable, métodos primero con técnica, Inicio de estudio, avanzar notas sin resultado obligatorio, simplificar registros y separar tiempo de progreso. No volver a preguntar los ocho bloques. Quedan elecciones de presentación:
1. **Barra:** ¿Diario y Evolución como dos destinos (recomiendo sí), o un único destino con dos pestañas? ¿Renombrar Biblioteca a Métodos o «Biblioteca» pero lista de métodos por defecto? La separación propuesta tiene soporte de sus comentarios, las etiquetas/orden exacto son elección reversible.
2. **Resultado:** objetivo con tres salidas explícitas cuando procede, valoración y datos opcionales; alternativa tocar una valoración rápida 1–5 y objetivo en detalle. Recomiendo lo primero cuando hay objetivo, y escala rápida cuando no, para respetar F4 y no confundir logro con sensación. Probar si la hoja interrumpe o agiliza. Sin predeterminar logro.
3. **Modo de trabajo:** ¿Foco como primera apertura de una nueva instalación, recordando después su elección; o Guiado inicial? Recomiendo Foco en teléfono y Guiado cuando quiera, pero una misma preferencia recordada (confirmar #176); no cambiar automáticamente según dispositivo sin que lo pida.
4. **Rutinas:** quedan dentro de Plan con acceso directo desde Inicio/Estudio. Si al probar es difícil encontrarlas, valorar un noveno destino; no añadirlo de partida.
5. **Más tiempo y material:** selección por candidato verificado y contenido, sin llenar obligatoriamente. Falta criterio específico de extensión y repertorio metodológico (#178/#33); no bloquear la reorganización por esa investigación, ni inventar carga.

No se necesita decidir color exacto, orden de cada icono ni todos los detalles técnicos para revisar D0. Claude Diseño debe contrastar alternativas y desacuerdos concretos; Codex puede comprobar que la arquitectura preserva contratos y pruebas. Después, Juan valida los recorridos y autoriza el corte correspondiente. No publicar, fusionar ni modificar datos reales aquí.
