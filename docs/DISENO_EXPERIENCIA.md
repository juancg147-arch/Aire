# Aire · Diseño de experiencia de estudio
**Aire V3 · 30/12/2026 · #179.** Base de lectura `6c8a5b735501805099ea92f2d3a5cf612e6a41d8` (main, #175). [Juan encarga desarrollar la V3 por entregas](https://github.com/juancg147-arch/Aire/issues/120#issuecomment-8231583933). El apartado 10 actualiza las propuestas visuales anteriores. Este PR es documental. Los cambios funcionales van por separado con revisión independiente. **Cambio de navegación aprobado.** La decisión de V3 en [#120](https://github.com/juancg147-arch/Aire/issues/120#issuecomment-8231583933) sustituye la conservación de las cinco secciones de [ESPECIFICACION_FUNCIONAL, §7](ESPECIFICACION_FUNCIONAL.md) y [CRITERIOS](CRITERIOS.md) por los ocho destinos del apartado 2. Estudio sigue vinculado a la sesión. Los demás contratos siguen vigentes.

## 1. Qué problema estamos resolviendo

Juan probó la interfaz y describió esfuerzo para encontrar controles, preparar una semana, registrar un resultado y finalizar; el exceso de datos no ayuda a comprender cómo mejora. Hay una diferencia entre una funcionalidad existente y una funcionalidad usable mientras sostiene la trompeta. La navegación debe mostrar destinos comprensibles; la pantalla debe responder a una sola intención primaria. La complejidad es válida cuando se pide, no antes.

| Observación de Juan | Evidencia actual en la base indicada (lectura, no prueba de ejecución) | Dirección y criterio observable |
|---|---|---|
| Inicio disperso; quiere tocar al entrar, semana muy compacta | `app/Home.tsx` 18–26: semana, sesión, otras y accesos rápidos; `home-adapt.mjs` selecciona una acción | Sesión principal, una acción inequívoca; semana colapsable; sin tabla de objetivos. Si ya hay sesión, reanudar tiene prioridad. |
| No crece la rutina al subir los minutos; observó máximo 3 h | `app/practice.tsx` 17–44: adaptación hoy acepta 1–1440 min y presenta hueco libre; `app/week-config.mjs` valida presupuesto diario hasta 1440; `app/week.mjs` 144–181 reparte según objetivos y limita por necesidad; #176 confirma hueco libre. Claude Coordinación lo localizó y se contrastó directamente: `app/RoutineDraft.tsx` 90–91, límite de 180 y actualizar propuesta por separado; 69–74 regenera explícitamente; `app/routine-draft.mjs` 58 y 121 rechaza >180 en propuesta y revisión. Editar el presupuesto solo llama a `limit`, no a regenerar: evita pisar cambios manuales pero no explica bien el efecto. La generación también limita por objetivos restantes. No se ha reproducido en navegador el dispositivo de Juan; evidencia estática suficiente para abrir corrección focal autorizada. | Separar disponibilidad y contenido. Editar y ver límite de calendario/encaje real. Proponer mantener, ampliar contenido o editar; nunca aumentar dosis automáticamente. Caso 60 → 210 min de disponibilidad como prueba de interfaz, no consejo. Distinguir límite real del generador de rutinas y disponibilidad semanal: cambiar coherentemente UI, propuesta y revisión (con protección de calendario, encaje y recursos) según la autorización de desarrollo de #183. Mostrar «Revisar propuesta» y vista antes/después, preservar edición manual. |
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
En ejercicio sin recorrido definido, mostrar tempo/registro, tramo/repetición si se conoce, nunca inventar notas; material protegido solo a través de fuente del usuario autorizada, sin reconstrucción. Guiado añade indicación específica, resultado anterior comparable y cola plegada. Foco solo lo necesario, sin enlaces genéricos, mantiene «Terminar ejercicio» y «Finalizar sesión» accesibles; Lista mantiene la cola editable y estado actual sin segundo reloj. Recordar en el dispositivo la última elección explícita según F7.3, autorizada en #120 y desarrollada en #182. Si no hay preferencia utilizable, conservar el acceso a la preparación. Cada vista tiene exactamente las mismas transiciones. Nota/paso anterior/siguiente modifica posición (y pausa/continúa conforme al modo explícito) sin marcar logro ni cerrar ejercicio; opciones por nota avanzadas si quiere. Cuando se acaban notas, mostrar «Recorrido terminado» y botón correcto; no saltar resultados. La etiqueta de paso sigue al tipo de ejercicio (nota, repetición, fragmento, serie) y no ambiguo «Siguiente».
Tiempo previsto cumplido: continuar, ajustar, descansar, retomar más tarde; tiempo orientativo no obliga a repetir; duración inherente a recorrido puede requerir confirmación de corte. El sistema no sabe si toca realmente ni si ha conseguido el objetivo. Fatiga/sensaciones opcionales al principio/final, avisos solo según reglas ya aprobadas y contexto; no crear alertas nuevas.
Reloj, pausas, avisos, dinámica, nota escrita/real, práctica sin instrumento, alternancia de serie, tiempos de otro tipo: componentes/contratos actuales preservados. Nunca reiniciar por cambiar pestaña, editar o recibir una recomendación.

**Resultado de ejercicio** (hoja corta, no pantalla de formulario). Un encabezado identifica ejercicio y condición prevista/real conocida; resultado de objetivo si hay objetivo y condición única comparada: «Conseguido», «Aún no», «No comprobado». Sin objetivo concreto, «Valoración (opcional)» según escala vigente. En condiciones mixtas, la valoración general opcional no acredita ningún BPM o serie particular (F4.3 y «Principios» del §4 de la especificación). «Comprobar por condición» abre el detalle. #174 impide cerrar el aviso con una articulación o dinámica distinta. Sigue pendiente el caso 1 de #172 cuando dos registros del mismo día carecen de orden conocido. Botón «Guardar y siguiente» (o «Cerrar ejercicio» si último); «Continuar sin valorar» permite completar sin evidencia (desconocido). Por separado distinguir completado, parcial, omitido, descartado y objetivo; no marcar conseguido al cerrar. Editar tiempos/intentos, calidad/sonido/control, esfuerzo, series, notas, observaciones y condiciones es voluntario, con editor compartido existente. Resultado se modifica con trazabilidad; reanudar si cancela el diálogo no altera registro. Reloj se pausa antes del modal; siguiente ejercicio preparado sin arranque salvo acción explícita «Guardar e iniciar siguiente». Si corresponde descanso conserva esa transición.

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

La dirección y los recorridos acordados están autorizados para desarrollo en ramas. Cada entrega requiere su propia revisión y las pruebas correspondientes. Coordinar las zonas antes de editar. #171, #177 y #178 conservan su propio alcance. El orden permite trabajar en paralelo en archivos independientes.

| Corte | Alcance / zona candidata (revalidar al tomar) | Criterio y precedencia |
|---|---|---|
| D0 | Diseño y contraste de Claude / Juan: este documento, prototipo ficticio privado | Acordar navegación y recorridos. No CI funcional nueva ni app. |
| D1 | Shell de navegación, Inicio, accesos a Estudio/Diario/Entrenador/Herramientas/Profile; `page.tsx`, estilos y navegación | Rutas y retorno/pausa, alertas, todos los destinos accesibles, semana compacta. No tocar cálculos; compatibilidad acciones existentes. Herramienta aún no disponible se indica, no se finge. |
| D2 | Constructor libre + Estudio + registro/cierre; `Study.tsx`, editor/cola, ResultPanel y adaptadores | Principal circuito diario sin nuevas reglas, condiciones mixtas F4.3, coincidencia de articulación y dinámica #174 y tiempos; revisar #111/#171 antes de editar. Pruebas sobre nota, múltiple condición, libre/rutina/planificada, cierre parcial y reanudación. |
| D3 | Plan semana + disponibilidad / ampliar con contenido + comparación; `WeekPlanner.tsx`, `AgendaViews.tsx`, `Plan.tsx`, adaptador | Cambiar disponibilidad visible, vista previa y alcance, días bloqueados, semanas, plan original. La ampliación del límite de rutinas está autorizada en #183. Las nuevas reglas pedagógicas (F1, F2, investigación #178, #176) requieren autorización propia. |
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
| U05 Resultado rápido | Un toque de elección opcional + guardar/siguiente, o continuar sin valorar. Ver y editar detalles sin obligación; objetivo vs valoración vs terminado. F4.3. Explorar 116 no acredita 96 sin resultado propio. Comprobar también la coincidencia de articulación y dinámica de #174. |
| U06 Finalizar / interrumpir | Finalizar visible en Foco/Guiado/Lista, cerrar parcial con desconocidos, reanudar conserva posición y reloj, alternar modos y abrir Métodos. No doble sesión ni descartes. |
| U07 Disponibilidad | Cambiar 60 a 210 min (prueba de entrada, no dosis). Ver dos magnitudes y tres opciones, alcance hoy/futuras; propuesta no automática, revalidación; mantener/excepción sin penalizar. Cubrir `RoutineDraft.tsx` y `routine-draft.mjs`: 180 y 181/210; cambio de presupuesto no borra edición manual, recalcular solo al elegir; comprobar UI, generación y revisión, no solo el atributo max. |
| U08 Orden y rutina | Día normal base según preferencia; día corto ajustable; cambio de horas, tandas, pausas, múltiples sesiones, 0 min, solapamiento, antes/después, semana anterior y próxima. No rellenar ni compensar deuda. Validación con reglas aprobadas y #176. |
| U09 Métodos | Buscar «Molina» y por capacidad, identificar un ejercicio disponible y estado; volver, añadir varios y variante guardada con procedencia, no inventar páginas ni contenidos. |
| U10 Diario y Evolución | Registro posterior sin reloj, dato faltante desconocido y editar sin alterar plan original. Abrir la evidencia exacta de un cambio desde Evolución; comparación solo de condiciones comparables; tiempo en detalle; mismo diario no repetido. |
| U11 Entrenador | Ver explicación y cambios antes/futuro, seleccionar/rechazar, mantener o editar. No regla ni dato aplicado hasta confirmación con base actual; versión obsoleta bloqueada. |
| U12 Resiliencia | Guardado offline/reanudación, conflicto y capacidad no ocultos, reload mientras sesión pausada, sin pérdida de identidad/histórico/copia. Foco teclado, texto aumentado, lector; estados vacíos, errores y carga. |
| U13 Herramientas | Acceder sin abandonar sesión ni reloj oculto; si pausa, informar. Funciones no disponibles no generan mediciones, audio/micrófono solo al pedir. |

Prototipo privado de interacción separado: usa escenas y datos inventados (sin datos reales/score musical), navegación y flujos simplificados, no ejecuta el motor de Aire, no recoge datos ni accede a GitHub/Cloudflare/API, no confirma exactitud pedagógica, capacidad de persistencia o dispositivos físicos. Sus tiempos, nombres genéricos y resultados no son plan recomendado. El código de la app y pruebas existentes permanecen intactos; evaluación del prototipo sirve para identificar fricción, no para aprobar producción. Comprobados 34 escenarios de estado/renderizado de plantillas con un arnés Node de DOM simulado (incluidos selección múltiple, nota, resultado, salida y reanudación, parcial, disponibilidad y alcance, búsqueda, corrección y propuesta); sintaxis JavaScript válida y HTML sin recursos externos. No se pudo lanzar Chromium local porque falta su ejecutable, por lo que no se han certificado geometría, accesibilidad real, WebKit ni dispositivo físico.

## 8. Decisiones de Juan y cuestiones después de probar la propuesta

Ya decidió diversificar y mostrar barra deslizable, métodos primero con técnica, Inicio de estudio, avanzar notas sin resultado obligatorio, simplificar registros y separar tiempo de progreso. No volver a preguntar los ocho bloques. Quedan elecciones de presentación:
1. **Barra:** Juan confirma que la separación entre apartados mejora la app y el nombre «Métodos». Mantener Diario y Evolución como destinos separados como en la dirección que Juan considera mejor; el orden exacto y el diseño visual siguen en revisión.
2. **Resultado:** Juan aprecia la rapidez de la maqueta, con detalle especificable dentro de cada método. Mantener el registro de objetivo con salidas explícitas cuando procede, valoración opcional y detalle por condición si se solicita; no convertir la rapidez en menor capacidad de caracterizar el ejercicio. Sin predeterminar logro.
3. **Modo de trabajo:** Juan responde favorablemente a Foco como primera vista en la propuesta. Mantener los tres modos y recordar elección (desarrollo autorizado en #120, tarea #182). No elegir otro modo automáticamente por dispositivo.
4. **Rutinas:** quedan dentro de Plan con acceso directo desde Inicio/Estudio. Si al probar es difícil encontrarlas, valorar un noveno destino; no añadirlo de partida.
5. **Más tiempo y material:** selección por candidato verificado y contenido, sin llenar obligatoriamente. Falta criterio específico de extensión y repertorio metodológico (#178/#33); no bloquear la reorganización por esa investigación, ni inventar carga.

Se autoriza trabajar sobre la dirección visual de la V3. Contrastar las diferencias con Claude Diseño y verificar en pantalla la adecuación de las soluciones. La prueba personal sigue pendiente. Los colores y controles de las versiones anteriores son antecedentes.

## 9. Segunda iteración visual y profundidad de Métodos (feedback de Juan)

**30/12/2026, #179.** La primera maqueta mejora la sencillez y separación de apartados, pero su estética le parece demasiado básica; no quiere cambiar la distribución/botones simplemente para decorar. Desea un diseño más trabajado, con Foco y el registro ágil conservados. Propuesta visual v2: cuaderno de estudio contemporáneo, marfil cálido (#F3F1E9), eucalipto profundo (#204D40), tinta (#172E29) y latón apagado (#A87740) en acentos, tipografía editorial serif solo para títulos principales y marcas propias; sistema para texto funcional y números de rápida lectura. Jerarquía por peso, superficie y espaciado; ritmo de tarjetas frente a listas, nav con iconos de trazo uniforme y texto, sesiones destacadas con contraste, Foco como instrumento visual de alto contraste con nota y temporizador protagonistas. Cubiertas tipográficas propias en Métodos, no cubiertas impresas ni recursos protegidos. Dirección alternativa original, no copia de Hevy ni decisión definitiva de colores. No dar por validado el contraste, la geometría ni los tamaños hasta la prueba en navegador y dispositivo.

**Profundidad del catálogo sin interferir durante el estudio:** Método → familias/secciones realmente documentadas o agrupación explícita de navegación → referencia individual o selección delimitada → ficha → edición contextual → sesión. Lista compacta; mostrar título, autor, edición, recuento *catalogado* y técnica. Dentro del método, buscar por referencia, capacidad, nombre; conservar favoritos y retorno exacto. En ficha: localizador/edición, alcance (ejercicio, selección, sección), estado de cotejo y qué falta, capacidades, descripción, guía/hipótesis separada, parámetros que se pueden concretar. No exigir abrir una ficha detallada si ya conoce el ejercicio: añadir tal cual o editar, y desde el registro rápido abrir detalle posterior. No duplicar entidades de catálogo. Ajuste personal de fragmento, tempo, registro, articulación, dinámica, duración/pausas y objetivo se vincula a la referencia original; puede ser solo hoy o variante reutilizable por acción explícita. Si la fuente identifica una selección de varios estudios pero no los límites, permitir fragmento declarado por Juan, nunca inventar una identidad o dividir automáticamente un PDF. Preservar origen y diferencia entre previsto y ejecutado. Los perfiles y criterios existentes se reutilizan, sin activar incrementos de autor ni nuevas reglas.

**Ejemplo de maquetación de Toni Molina, `12 rutinas para trompeta`**, copia de 120 páginas del informe 13, tomado de [PERFILES_BIBLIOTECA](PERFILES_BIBLIOTECA.md) y `app/knowledge/library-research.mjs`, no verificación nueva de partituras. Agrupación de navegación, no reproducción del índice impreso:

| Agrupación de Aire | Referencia | Alcance / estado informado |
|---|---|---|
| Flexibilidad | Ejercicio 1, PDF 76 | Unidad localizada en informe (V), rutina N |
| Flexibilidad | Ejercicios 1–2, PDF 31 | Selección localizada V, rutina N, límites individuales pendientes |
| Flexibilidad | Ejercicios 3–4 y continuación, PDF 32–33 | Selección localizada V, rutina N, límites individuales pendientes |
| Flexibilidad | Rutina I, PDF 12–15 | Localización general E; no cotejo individual |
| Extensión y registro | Rutina I, PDF 15–16 | E, solo consta el comienzo de la sección PDF 15 |

La confirmación personal de la copia sigue pendiente; no usar V para acreditar todos sus estudios. En todos los casos los campos de práctica del prototipo son ficticios. El prototipo v2 muestra estas fichas y permite especificar un fragmento personal y los parámetros, añadirlo solo a sesión o guardar una variante ficticia vinculada. Conserva los 8 destinos, registro y Foco. Validación del prototipo: 44 aserciones de estado/HTML mediante DOM simulado en Node, incluidas las cinco referencias, secciones, favorito, variante temporal que no entra al catálogo, variante guardada con linaje y los recorridos anteriores; sintaxis JS y recursos externos comprobados. No se ha certificado renderizado real ni dispositivos físicos; la segunda maqueta queda como antecedente.

## 10. Candidata V3 y traslado a la aplicación

Juan pide avanzar con el diseño y las funcionalidades acordadas tras revisar la tercera maqueta. [Autorización transmitida](https://github.com/juancg147-arch/Aire/issues/120#issuecomment-8231583933). Se sustituye la restricción anterior a la preparación del diseño. Siguen reservadas las decisiones de integración, publicación, datos, permisos, gasto y pedagogía de AGENTS.md.

### Identidad visual

El aspecto vigente está en el [apartado 11](#11-el-trazo-sistema-visual-de-la-v3-31122026-202).

- Fondo marfil `#FAF9F5`, tinta `#142F2A`, verde de acción `#155D50`, portada `#0B3C35`, verde de Foco `#0B3831`. Latón `#F5C979` para la nota y el transporte sobre oscuro. Coral `#F48154` como acento gráfico, nunca como único indicador.
- Títulos editoriales con serif de sistema de 24 a 36 px y texto funcional de 15 a 17 px, cifras tabulares en reloj, sin recursos de red. La maqueta emplea Fraunces y DM Sans. Evitar dependencias nuevas. Separación lateral de 18 a 24 px, áreas táctiles de 44 px cuando sea posible. Tamaño flexible con zoom y texto largo. Ningún texto esencial horneado en imágenes.
- Inicio sitúa la sesión real tras la semana compacta, con portada ilustrada de trompeta y una acción principal en crema. La información tiene prioridad sobre el dibujo. Mantener el aviso de sincronización, recuperación de sesión y los estados sin plan e historial. Accesos a Estudio libre y Rutinas antes de informes y contenido secundario.
- Navegación con Inicio, Plan, Estudio, Métodos, Diario, Evolución, Entrenador y Herramientas, más Todas y acceso a Perfil. Al estudiar, salida inequívoca que conserva la sesión. Evitar cambios de contexto al volver de una ficha. No renderizar la maqueta como una imagen con botones encima.
- Estudio distingue cambiar de nota, terminar ejercicio y finalizar sesión. Foco en verde oscuro con nota escrita y reloj grandes, pentagrama solo cuando haya información real. Guiado conserva las indicaciones y Lista sirve para consultar la sesión. El registro rápido permite indicar resultado o seguir sin valorar. Sin marcar éxito por defecto ni deducirlo de completar. Cuando existan varias condiciones, se conserva la comprobación específica y su acceso detallado.
- Métodos usa cubiertas originales diferenciables, autor y técnica. Índice, ficha y variante separan lo documentado, lo pendiente y el ajuste personal. Ver apartado 9. Diario permite encontrar y corregir una sesión. Evolución destaca observaciones comparables y enlaza su fuente. Entrenador presenta propuestas editables y su motivo. Dos observaciones no prueban consolidación.
- Tiempo disponible y contenido son diferentes. El ejemplo de 210 minutos disponibles y 70 planificados ilustra que se puede ampliar el material dejando tiempo libre. Ninguna duración, regla de carga o dato de la maqueta constituye una prescripción.

### Trabajo por zonas

| Corte | Primer trabajo | Criterio de continuidad |
|---|---|---|
| D1 | #181 Inicio y #184 navegación | Enlazar las vistas existentes sin perder avisos ni retornos. |
| D2 | #182 elección de vista | Después, cola libre y registro, manteniendo comprobaciones y pausas. |
| D3 | #183 límite y margen, #186 orden personal | Después, día o semana con vista previa y propuesta de contenido reversible. |
| D4 | #185 Métodos | Compartir la identidad con estudio y plan, sin inferir localizadores. |
| D5 | Diario, Evolución y Entrenador | Coordinar con #171 y la navegación de #184 antes de tocar zonas comunes. |
| D6 | Accesibilidad y recorrido integral | Reusar #27, #173 y #177, sin dar por probados dispositivos físicos. |

La prueba privada de concepto usó datos inventados. Se revisaron las representaciones de 19 vistas y 51 comprobaciones de estado con DOM simulado. No son pruebas de la aplicación ni de Safari. No copiar los gráficos de demostración, el histórico ficticio ni los valores de ejemplo a la aplicación.

## 11. El trazo: sistema visual de la V3 (31/12/2026, #202)

Une las dos propuestas de aspecto de #202, la de Coordinación y la de «Diseño, estudio diario». Para el aspecto, sustituye al apartado 10 en tres puntos que Juan pidió cambiar al probar la demostración: la portada ya no lleva ilustración, Foco es claro y descansado para sesiones largas, y toda la aplicación usa una sola letra. El resto del apartado 10 sigue en vigor, y nada de esto cambia datos, reglas pedagógicas ni el sentido de los botones.

### La idea

**Cada ejercicio es un trazo.** La forma dice la técnica, el largo dice los minutos y una coma de respirar separa las tandas. El dibujo sale de la sesión real, nunca es relleno, y es el mismo en todas partes:

| Dónde | Qué se ve |
|---|---|
| Logotipo y apertura | La onda de Aire, con el punto cobre. Al abrir, la portada ya está puesta y la onda respira; cuando llega el diario, se recoge en su sitio y el punto pasa a ser «Empezar ahora». |
| Portada de Inicio y Plan | La sesión por tocar, una línea por tanda. |
| Estudio | La misma línea se entinta mientras se toca. El trazo del ejercicio en marcha se ve de cerca bajo el reloj. |
| Diario y cierre | La sesión ya escrita. |
| Métodos y Ejercicios | El trazo cerrado en anillo es el icono de la técnica, y un método se reconoce por los trazos que contiene. |

**El cobre dice «aquí».** Es el disco que empieza lo principal de una pantalla (Empezar ahora, Planificar semana) y el punto que recorre la línea y el reloj. Hay uno a la vez y ese color no se usa para nada más.

### Reglas

1. **Un campo por pantalla.** Lo que toca ahora va sobre un campo de color: verde noche con crema y latón si está por tocar, salvia si está en marcha, elegido o hecho. Todo lo demás son filas abiertas con separadores finos.
2. **Poco y grande.** Un título, una acción principal y el dato que hace falta para seguir. Lo que solo se consulta va plegado o en su sitio: cómo se estudia un método se explica en Métodos.
3. **La tinta es para lo elegido y para la acción principal.** Verde para enlaces. Ningún estado depende solo del color.
4. **Una letra y unas cifras.** Instrument Sans, incluida en la propia aplicación con su licencia (`app/fonts/OFL.txt`), y cifras estrechas para el reloj. Sin recursos de red. Las flechas y los iconos se dibujan: un carácter que la letra no trae saldría distinto en cada aparato.
5. **Un título no parte palabras.** Los nombres con partes («Notas largas · 3 notas») se cortan entre partes, y el titular de la portada ajusta su tamaño a la palabra más larga. Ninguna línea empieza por «·», y de dos datos seguidos baja el segundo entero.
6. **Las vistas de una pantalla son palabras** con una raya corta en la que se lee. El selector de carril queda para cambiar cómo se ve lo mismo (Semana o Mes; Guiado, Lista o Foco). «Volver a…» dice adónde, va a la izquierda con su flecha y, si la vuelta es dentro de la misma pantalla, debajo del título para no empujarlo; filtrar no la quita.
7. **Lo que sigue siendo lo mismo se mueve; no desaparece y vuelve a aparecer.** Al abrir y entre Inicio, Estudio y Foco viajan el campo, los trazos, el punto y el reloj. Con «reducir movimiento» todo cambia sin animación.
8. **Una hoja es papel pautado.** La etiqueta va encima, el valor en grande sobre una raya, lo que se consulta en filas plegadas y una sola acción principal al pie, siempre a la vista. En el teléfono sube desde abajo y esa acción queda abajo del todo, al alcance del pulgar; en iPad y ordenador se abre en el centro.
9. **Lo que está vacío lleva la coma de respirar**, una frase corta y, si hay algo que hacer, el mismo disco de la portada.
10. **Un botón que aún no se puede usar dice qué falta** («Marca uno o varios ejercicios») y se lee como cualquier otro texto: tinta suave sobre fondo claro.
11. **En pantalla ancha, Estudio conserva sus dos columnas** en Guiado y en Lista: a la izquierda, dónde estás; a la derecha, lo que se toca.
12. **Lo que se toca no se mueve de debajo del dedo, y lo que pasa se ve.** Al abrir una fila se cierra la anterior y la tocada se queda en su sitio; si no hay desplazamiento con que compensarlo, la anterior sigue abierta. Si al elegir cambia lo que hay encima (al sustituir un ejercicio) o desaparece algo del pie (al planificar la semana), lo tocado tampoco se corre; «Filtros» no cambia de esquina, la barra de destinos y la tira de técnicas solo se desplazan si lo elegido no se ve entero, en iPad el día elegido sigue en su sitio al pasar de Semana a Mes, y una hoja conserva su borde de arriba y crece hacia abajo. Lo que se despliega crece hacia abajo también al final de la página: ningún navegador recoloca por su cuenta (`overflow-anchor:none` en `body` y en `dialog`), así que Chrome y Safari hacen lo mismo. Si el resultado queda fuera de la pantalla, sube lo justo para verlo. Marcar no cambia el ancho de nada: cada rótulo reserva el sitio de su negrita (`data-label`) y el fondo se pinta por detrás, sin mover el texto. Lo guardado se dice donde se ha tocado: en el propio botón («Rutina guardada») o en un aviso, siempre con la misma forma y con su «Deshacer» entero por encima de la barra; nunca con una ventana del sistema. Los efectos de ratón son solo para quien lo usa: con el dedo se quedarían pegados.
13. **Se prueba con el caso largo:** «miércoles, 30 de septiembre», una semana entre dos meses y el nombre de ejercicio más largo, a 320, 375, 390, 393, 744, 810 y 1080 px, no solo con los datos de ejemplo. También en otro día de la semana y en los dos motores: Safari puede pintar el texto algo más ancho, así que un rótulo que debe caber en un renglón lleva holgura (de un 5 a un 7 %), nunca un píxel. Si dos cosas no caben en un renglón, la segunda baja entera: ni se pisan ni se parte una palabra, y el punto que las separa no se queda colgando.
14. **Encima del reloj, un renglón que siempre está.** Dice qué toca hacer o por qué se ha parado: una frase en Guiado, unas palabras en Foco (`app/study-words.mjs`, con todos los casos en `scripts/check-aire-202.mjs`). Al pasar de tocar a descansar, al pausar, al cumplirse el tiempo o al volver a la aplicación no se mueve nada: «Bien», «Revisar» y «Omitir» se tocan justo cuando acaba la nota.
15. **Cada número sale una vez y dice de qué es.** El reloj grande cuenta lo de ahora mismo (la nota, la repetición, el descanso); si eso no es el ejercicio entero, el botón de abajo dice lo que queda de él. En el descanso lo actual es el descanso: ningún ejercicio se marca.
16. **Simplificar no quita caminos.** Antes de dar por buena una pantalla más limpia se repasa qué se podía ver o hacer en la anterior: sigue a un toque, o se quita a propósito y se dice.
17. **Lo pasado pesa menos que lo de hoy.** En el teléfono, los días ya vividos ocupan un renglón con su resultado, para que hoy se vea al entrar en Plan también en fin de semana; «Hoy» lleva siempre a hoy, y un día pasado y vacío no se ofrece para planificar.
18. **Cada acción dice su nombre.** Un icono solo vale para lo que todo el mundo reconoce (cerrar, flechas de fecha); «Cambiar fecha» y «Etiqueta del día» llevan rótulo en todos los días y en el mismo sitio.
19. Siguen los mínimos del apartado 3: contraste 4,5:1 en todo el texto, 44 × 44 px táctiles, foco visible, lector de pantalla y texto ampliado.

### Colores

| Uso | Valor |
|---|---|
| Papel · tinta · texto secundario | `#FAF9F5` · `#10312A` · `#4A645B` |
| Portada por tocar · crema · latón | `#0D3931` · `#F6F1E2` · `#F0CF8B` |
| Campo en marcha · salvia · línea | `#C9DCCF` · `#DFEAE2` · `#DFE6DF` |
| Foco en marcha · Foco en descanso | `#B7CDBF` · `#D6E4DA` |
| Aquí estás | `#E2683F` |
| Enlaces | `#155D50` |

### Dónde está

`app/trazo.mjs` calcula los trazos y `app/Trazo.tsx` los pinta. `app/TechIcon.tsx` da los iconos y el carril de técnicas, `app/Title.tsx` corta y ajusta los nombres, y `app/Paso.tsx` con `app/glide.mjs` mueven las piezas entre pantallas. `app/Opening.tsx` es la apertura y también los avisos a pantalla completa (sin conexión, acceso bloqueado). Los iconos se generan de `public/aire.svg` con `scripts/iconos.cjs`. Los colores y medidas están al principio de los bloques V3 de `app/globals.css`. Una pantalla nueva usa estas piezas antes que otras.
