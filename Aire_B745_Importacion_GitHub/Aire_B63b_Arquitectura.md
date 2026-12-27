# AIRE — B6.3b
## Diseño de almacenamiento escalable, sincronización y migración reversible

**25 de diciembre de 2026 · Propuesta técnica validada conceptualmente · No publicada.**

Punto de partida: código de Aire B6.3a validado, 172 comprobaciones numeradas previas, con diario de dominio v9. Se estudió la copia local del código y se construyó un laboratorio SQLite separado con datos exclusivamente sintéticos. No se modificó el código de Aire, la cuenta, el Sitio publicado ni el esquema de producción. La implementación real requiere una autorización posterior.

---

## 1. Objetivo funcional

Aire debe seguir siendo una herramienta personal para estudiar trompeta, no un producto complejo que obligue a administrar datos. La mejora debe hacer posible almacenar años de estudio, planificar y periodizar, comparar periodos, consultar los ejercicios y continuar desde iPhone/iPad aunque se interrumpa la red. El usuario seguirá viendo Inicio, Planificación, Estudio, Evolución, Biblioteca y Ajustes como hasta ahora. No se añade IA autónoma; ChatGPT continúa como herramienta externa, de consulta y propuestas autorizadas.

Principios:

- Una fuente de verdad privada por cuenta; una única identidad para cada ejercicio, plan, programación y ejecución.
- La prescripción original, lo realizado, sus intentos, correcciones, notas, sensaciones y tiempos se conservan; corregir el nombre visible de un ejercicio no reescribe una ejecución pasada.
- No descargar ni reenviar la historia completa para abrir el estudio de hoy o guardar una anotación.
- Los cambios relacionados se confirman juntos. Ninguna pantalla dispone de una base independiente.
- No reducir datos ni eliminar automáticamente sesiones, intentos o correcciones para hacer espacio.
- No se cambia la semántica musical durante la migración. No se generan nuevos vínculos dudosos ni se inventan referencias bibliográficas.
- No se promete capacidad ilimitada: existen límites de hospedaje y dispositivo. Se miden y avisan antes de bloquear; se respalda y exporta.

## 2. Diagnóstico de B6.3a

| Punto del código | Situación y riesgo |
|---|---|
| `db/schema.ts`, `app/api/log/route.ts` | `diaries.body` concentra todo el diario en un JSON. Cada actualización escribe el cuerpo completo y genera un recibo; las tablas de recuperación conservan cuerpos completos. |
| `app/persistence.mjs` | `DIARY_LIMIT=1500000`; `currentDiary`, `restoreDiary`, `readRemote`, guardado y exportación dependen del JSON íntegro. |
| `app/page.tsx`, `app/identity.mjs` | Un único estado `d` y la actualización recorren todo el diario; `prepare` normaliza ejercicios/planes. No basta ampliar la base de datos si se mantiene el recorrido general en cada edición. |
| `app/practice.mjs` | `validBackup` valida referencias globales, y ciertas comprobaciones cruzan agenda, planes y sesiones. Debe mantenerse para importación/comparación y descomponerse para comandos pequeños. No se sustituye por un mero chequeo superficial. |
| `app/agenda.mjs` | Plan reutilizable, ocurrencia programada y sesión real son objetos distintos. Actualmente una ocurrencia por instancia de plan; mantener dicha regla, así como horas opcionales y varias instancias en un día. |
| `app/engine.mjs`, `app/clock.mjs`, `app/notes.mjs` | Ejecución conserva prescripción, adaptación, grupos, resultados, intentos, reloj y correcciones. Es una unidad de coherencia; no fundir dos resultados incompatibles campo por campo. |
| `app/catalogue.mjs` | El catálogo común combina ejercicios personales, métodos de referencia, ejercicios usados en planes y en historial. Una carga parcial de sesiones no debe hacer desaparecer ejercicios que solo existan en historial. |
| `app/evolution.mjs` | Estadísticas se derivan de registros y diferencian ausencia, cero, cumplimiento, fatiga, ejecución y descanso, entre otros. Hoy operan sobre arrays cargados. |
| `app/replica.mjs` | IndexedDB almacena el estado, autorización, copia y ramas juntos en una sola entrada. Escalar requiere stores por entidad/fragmento y colas de operaciones; la autorización y separación por cuenta se conservan. |
| `app/reconcile.mjs` | Comparación de tres versiones completas, por identidad, con revisión ante cambios dependientes. Mantener semántica y mejorar el transporte, no sustituir por “el último gana”. |
| `app/mcp/route.ts` y `notes` | ChatGPT lee directamente `diaries.body` y guarda una propuesta como mensaje. Migrar sus lecturas al mismo repositorio que Aire; las propuestas nunca se aplican sin aprobación. |
| `drizzle/0000…0002` | Migraciones históricas, revisión anterior, recibos y snapshots protegidos. No cambiar SQL aplicado ni borrar esas tablas; nuevas migraciones aditivas. |

### Por qué no cambiar simplemente 1,5 MB a otro número

La documentación oficial de D1 indica un máximo de 2.000.000 bytes por cadena/BLOB/fila [1], no para toda la base. El tope de Aire es una protección de su formato actual. Aun si se ampliase marginalmente, las copias completas, tráfico, CPU y memoria del navegador continuarían creciendo. Se necesita almacenamiento fragmentado y lecturas acotadas. Las capacidades específicas y cuota del plan hospedado por Sites deberán verificarse en el entorno de pruebas; no se presupone que una cuota comercial general se aplique al sitio.

## 3. Decisión de arquitectura

Se recomienda **repositorio por entidades de dominio, versiones inmutables de cada entidad y una cabecera de cuenta que identifica la revisión confirmada**. Las entidades se consultan mediante índices; su contenido se mantiene como JSON de dominio intacto y fragmentado si es necesario. De esta manera evitamos una reescritura masiva y prematura de todos los parámetros musicales. El almacenamiento estructurado es independiente del formato de exportación.

Alternativas consideradas:

| Alternativa | Ventaja | Motivo de descarte o aceptación |
|---|---|---|
| Aumentar el JSON monolítico, comprimirlo o cortarlo en bytes sin cambiar lecturas | Bajo esfuerzo inicial | Mantiene los cuellos de botella de lectura, copia y bloqueo global. La compresión no resuelve la dependencia por pantalla. |
| Normalizar hasta cada nota, parámetro e intento en tablas rígidas | Consultas muy detalladas | Migración extensa; riesgo de perder campos legacy y romper la lógica compartida. Podrá añadirse una proyección analítica, pero no es el primer paso. |
| Entidades agregadas con payload JSON versionado y proyecciones indexadas | Cambios acotados, preserva schema v9, recuperable, integrable | **Elegida.** Exige validar límites por operación, consistencia de índices y mantenimiento de historial. |
| Un JSON exclusivo por cada pantalla / múltiples fuentes | Implementación aparente rápida | Prohibido por el principio de integración. |

La entidad mínima para una sesión es la **sesión íntegra**, no la nota aislada. Dentro conserva el orden de tandas/ejercicios, la prescripción y adaptación, las correcciones y todas las ejecuciones, incluso si se almacenan en fragmentos físicos. Los planes se separan de los microciclos (no reescribir todo un microciclo por modificar una sesión). Los estados de agenda y sesión se actualizan juntos si corresponde.

### Modelo lógico

```
Cuenta (uid) -> Cabecera (generación, revisión)
  |
  +-> Macrociclo -> Mesociclo -> Microciclo
  |                                |
  |                 Plan (independiente o dentro del microciclo)
  |                                |
  |                    Ocurrencia programada (planId)
  |                                |
  |                    Sesión real (sessionId, planId, occurrenceId)
  |                       |     |
  |                       |     -> prescripción/adaptación/correcciones
  |                       -> ejercicios ejecutados/tiempos/intentos
  |
  +-> Catálogo: exerciseId, variantes, fichas, fuentes, favoritos
  +-> Rutinas, tandas, preajustes, objetivos, etiquetas, actividades
  +-> Ajustes personales
  +-> Mensajes y propuestas externas (independiente de aplicarlas)
  |
  +-> Revisiones confirmadas -> versiones de entidades -> payloads/fragmentos
```

| Agregado | Identidad y compatibilidad |
|---|---|
| Macros / mesos / ciclos | ID existente, padres opcionales según schema, orden estable. |
| Plan (instancia) | `plan.id` global dentro de cuenta; `lineage`, `slotId`, `exerciseId`, revisión del slot quedan separados. Mover entre ciclos no cambia ID ni historia. |
| Ocurrencia | `agenda.id`, `pid`, fecha/hora/estado e historial de reprogramaciones. |
| Sesión real | `sessionId`; conservar `pid,cid,oid,scheduledDate,scheduledTime,date`. No igualar fecha real a planificada; preservar sesiones incompletas y activas. No recalcular prescripción basándose en el plan actual. |
| Ejercicio personal/variante | `exerciseId`, `parentExerciseId`, identidad canónica, origen, parámetros. Referencias de catálogo se proyectan con la prioridad actual. |
| Preferencias biblioteca | Por `methodPrefs.id` y `exercisePrefs.id`. Mantener notas del usuario diferenciadas de instrucciones de método, vínculos PDF y estado de verificación. |
| Rutina/tanda/preajuste/objetivo/actividad | Mantener ID original si es único. Si falta, asignar identidad de almacenamiento y conservar exactamente el contenido de dominio. |
| Días | Fecha local como ID, conservar objetivo de carga, descanso/recuperación/descarga. |
| Raíz/configuración/compatibilidad | Campos escalares y metadatos de presencia; conservar `plans` de referencia, `legacy`, `previous` y otros campos heredados sin interpretarlos como ejecuciones nuevas. Los objetos que crezcan se fragmentan. |

La capa de identidad de almacenamiento usa claves estructuradas con tipo + ID. Para registros sin ID, legados con ambigüedad y campos históricamente sin identificador, generar **una clave estable en la migración inicial** basada en el origen congelado y posición, guardarla en la tabla de correspondencias y mantenerla para futuras ediciones. No regenerar un ID a partir del contenido mutable. No inyectar un `sessionId` en una sesión legacy si eso cambia su comportamiento. Si una clave ya existente se repite en un conjunto que debería tener identidad única, detener y presentar el caso; no deduplicar datos por nombre, fecha o hash. El orden de arrays es semántico: se preserva al importar y se usa una clave de orden persistente para mover/incluir sin recalcular innecesariamente todos los demás. Renumeraciones si fueran necesarias: una operación explícita, atómica.

## 4. Contrato físico propuesto (D1)

Nombres conceptuales, todavía no son migraciones ejecutables.

| Tabla | Campos principales / función |
|---|---|
| `aire_heads` | `uid` PK, `generation_id`, `rev`, `format`, estado. Única raíz visible. |
| `aire_generations` | `uid,generation_id` PK compuesta; base/source revision; tipo y estado preparing/sealed/published/abandoned; totales, digest manifiesto. Generaciones separadas solo para migraciones, restauraciones e importaciones extensas. |
| `aire_commits` | PK `uid,rev`, UNIQUE `uid,operation_id`; generación, base_rev, digest canónico de operación, clase, hora, source_rev opcional, recibo. Metadatos de revisiones sin copias completas. |
| `aire_current` | PK `uid,generation_id,kind,key`; padre, posición, fecha, links, digest, versión de entidad; índice para sesiones por fecha, agenda por fecha/hora, planes por padre, relaciones por ID. |
| `aire_versions` | PK `uid,generation_id,kind,key,rev`; referencia al payload y atributos para reconstituir versión, marca tombstone si se elimina. El último registro <= revisión elegida determina la existencia/estado. |
| `aire_payloads` | PK `uid,digest`, número de bytes/fragmentos y estado de sellado. Contenido canónico inmutable. Deduplicación solo **dentro de la cuenta**; no entre cuentas. |
| `aire_chunks` | PK `uid,digest,seq`; BLOB de bytes. Propuesta conservadora: fragmento de 128 KiB antes de codificar, paginación y límites de solicitud mucho menores que el límite de fila. Validar binding BLOB real antes de implementar. |
| `aire_refs` / proyecciones | Relaciones actuales con identidades (plan/ejercicio/sesión), actividad, fecha, categoría, fuente y orden. Derivadas; reconstruibles; no otra copia autoritativa de parámetros ni resultados. Índices para las pantallas. |
| `aire_legacy_map` | Mapeo de identidad de origen y clave estable, importación idempotente, metadatos verificables, sin inferir enlaces musicales. |
| `aire_jobs` | Progreso persistente de preparación por lotes, base, hash de origen, manifiesto, contadores y expiración segura. |
| `diaries`, `diary_recovery`, `diary_revisions`, `diary_operations`, `notes` | Tablas existentes conservadas intactas; se introducen protecciones de escritura legacy al activar el nuevo formato. El estado antiguo permanece recuperable. |

Los fragmentos nunca son entidades editables. JSON canónico: orden estable de propiedades, arrays sin ordenar, UTF-8, sin convertir nulos a ausencia, cero a vacío o texto a número; se verifican byte_count, orden, número de fragmentos y SHA-256 reconstruido. El hash detecta incongruencia; no sustituye autenticación ni una copia íntegra. Rechazar objetos no JSON, claves peligrosas y entradas excesivas de manera explícita. Los bytes originales legacy deben guardarse exactamente (la equivalencia semántica no equivale a igualdad de bytes). Se requiere especificar y versionar un único canonicalizador antes de usarlo con datos reales.

Una versión nueva referencia contenido existente si es idéntico. El índice actual puede modificarse; una versión confirmada no. La autorización se comprueba por el uid autenticado por Sites, nunca por solo un valor suministrado en URL o cuerpo. Todas las claves, joins, fragmentos, jobs y cursores se restringen por uid. Importación no puede elegir otra cuenta como destino ni usar un hash para leer datos ajenos.

### Escritura normal (pequeña y atómica)

1. Cliente inicia comando identificado con operationId, revisión de base, generación, claves/revisiones de entidades afectadas y payloads modificados. Los writes no contienen una copia completa.
2. Servidor verifica cuenta, autorización, formato, tamaño, hash y dependencias con base actual; valida un conjunto de cambios utilizando reglas que proceden de B6.3a. La lectura/validación preliminar queda respaldada por una CAS de la revisión global.
3. Si ya hay recibo de ese operationId y digest exacto, responde con la revisión de la operación y la última conocida (sin repetir cambios). Si el digest no coincide, 409. El digest incluye versión de protocolo, uid, generación, base, operación y cambios completos/canonicalizados, no solo el hash de un bloque.
4. Si el payload es grande, cargar fragmentos en área de preparación verificable y sellada, sin hacerlos visibles con una revisión. El sellado exige cantidad, continuidad, bytes/hash y que todos los fragmentos se hayan guardado; después no son modificables.
5. Ejecutar una `DB.batch()` de D1 con sentencias preparadas. La primera inserta un commit **solo cuando la cabecera coincide** mediante una subconsulta escalar para rev+1 en columna NOT NULL y UNIQUE; si no coincide se fuerza fallo de restricción, no un INSERT SELECT silencioso de cero filas. Si otra invocación confirma el mismo operationId, resolver por recibo, no reejecutar. Las operaciones de current, versiones, proyecciones y nueva cabecera son parte del mismo batch. Validar también generación/estado y sealed digest; error en cualquier fase revierte ese batch. La documentación oficial confirma semántica transaccional de batch [2]. No usar BEGIN/COMMIT enviados al binding [3].
6. El cliente solo marca guardado cuando verifica uid, operationId y revisión recibida. Si el acuse se pierde, reintenta exactamente el mismo comando. Una edición posterior permanece separada. Si la revisión más reciente avanzó, abrir reconciliación con base verificable.
7. Si la revisión está desfasada y los cambios son compatibles, permitir reaplicar sobre la nueva base *como operación nueva* después de validar; no cambiar el comando ya enviado. No mezclar automáticamente una sesión y un plan modificado concurrentemente, dos sesiones activas, ni versiones de una restauración completa.

Para escrituras habituales fijar un máximo provisional de 32 entidades mutadas, con tope de bytes y número de sentencias medidos; el valor final se ajusta al runtime real y al coste de proyecciones. Los cambios de alcance de muchos planes, importar o restaurar no se dividen en commits visibles que dañarían la integridad: ver operación masiva. Si no se puede preparar, queda el borrador local y se explica el motivo. El laboratorio usa transacciones SQLite directas exclusivamente para verificar propiedades; no prueba el binding D1.

### Operación masiva: una generación en sombra

Una migración, restauración o importación extensa construye una generación a partir de una revisión fija. Todas sus filas/índices pueden prepararse en lotes idempotentes, bajo un job. El formato provisional queda fuera de las consultas públicas. Verificar todo el manifiesto (incluidos enlaces, contadores, payloads, reglas de dominio y proyecciones) antes de sellarlo y garantizar que una generación sellada ya no se pueda alterar. Al activar, batch reducido que verifica generación sellada, dueño, fuente/base y revisión global aún vigente, inserta revisión nueva y cambia cabecera. La generación anterior queda conservada. Si hay modificación simultánea, no sobrescribir: abortar/promover alternativa con consentimiento, nunca un merge masivo implícito. Se reutilizan payloads idénticos ya verificados, por lo que la nueva generación no precisa duplicar todos los cuerpos, aunque sí sus índices y versiones de referencia. Los jobs interrumpidos no pueden aparecer como diarios activos. Antes de activar desde origen legacy verificar rev y bytes exactos; un origen invalidado o sin respaldo no se activa.

### Historial, recuperación y retención

Para una revisión histórica primero se resuelve su generación y luego la última versión de cada entidad dentro de esa generación con rev <= objetivo. Excluir tombstone y filtrar por fechas **después** de determinar la última versión, evitando resucitar registros eliminados o cuya fecha se corrigió. La consulta corriente usa el índice actual sin reconstruir el resto. Restaurar crea una revisión nueva desde la seleccionada; no rebobina el número de revisión ni borra la evolución anterior. Ver previa de cuentas/registros, descargar una copia y confirmar, preservando las reglas B6.3a.

Mantener como mínimo la política provisional B6.3a (últimas 12 revisiones, una por día reciente hasta 14 días, y base protegida inicial) u otra superior tras medir su coste y explicar/autorizar cualquier cambio. La primera implementación no ejecutará limpieza automática destructiva. Antes de una poda futura, conservar versiones ancla necesarias para reconstruir **cada revisión que sigue retenida**, y todos los blobs alcanzables por cabeceras, revisiones retenidas, generaciones protegidas, jobs en curso y ramas de recuperación; crear/verificar checkpoint y validar reconstrucción tras la poda en pruebas. Una corrección de sesión es parte del diario activo, no una copia redundante a podar. Los recibos de operaciones enviados no se eliminan por política de snapshots mientras puedan reintentarse; se debe diseñar horizonte explícito o conservador. La limpieza de jobs no confirmados requerirá autorización, TTL y comprobación de no asociación con una cuenta activa. Estimar coste físico antes de comprometer retención y de generar un backup histórico completo.

## 5. Repositorio y pantallas: integración transversal

Introducir una sola interfaz de dominio, independiente de React y de SQLite: `readWindow/readEntity/listRelations/executeCommand/observeHead/export/import/inspectRevision/restoreRevision`. Sus implementaciones: remoto v2, réplica local, fixture sintético. Nunca usar una tabla de PantallaInicio/TableEvolución como fuente independiente. Los adaptadores de transición pueden reconstruir el shape v9 completo para comparar los resultados bajo datos de prueba; no debe mantenerse como ruta de arranque o guardado habitual tras consolidar v2.

| Pantalla | Lectura prevista | Escritura y efecto común |
|---|---|---|
| Inicio | Hoy, franja semanal, siguiente sesión, activa y resumen breve; ocurrencia y ejecución relacionadas. | Comenzar/continuar es el mismo comando que desde Planificación; cambio de día sin descargar años. |
| Planificación | Calendario por rango; árbol de ciclos con expansión de planes; datos suficientes del contexto. | Añadir ejercicios/rutina/duplicar/mover/reprogramar: actualizar plan/agenda/relaciones atómicamente. No perder lineage/slotId. Si edición afecta a futuras sesiones, selección explícita. |
| Estudio | Sesión activa íntegra, su plan y prescripción, parámetros de la biblioteca. | Diario de ejecución y temporizador persisten solo la sesión afectada o conjunto mínimo de entidades. Guardar sensaciones, intentos, descansos, finalizar; al confirmar se actualiza Inicio y Evolución. |
| Biblioteca | Catálogo de referencia y personalizados, variantes y preferencias; índice de identidad/orígenes derivados de planes + historial **completo**, no solo la página visible. | Corregir metadatos comunes mantiene identidad y snapshots históricos; añadir a plan o estudiar directo va a comandos del repositorio. Ficha: última ejecución con índice por ejercicio. PDF continúa como referencia autorizada, sin copiar métodos protegidos. |
| Evolución | Rango/periodo, filtros, agregación a partir de registros y detalles paginados. Conservar nulos, tiempos desconocidos, indicadores actuales; comparar con resultados v9. | Corrección de registro es nueva versión de sesión, preservando registro anterior/valoración y recalculando proyección de forma coherente. |
| Ajustes | Estado de sincronización, capacidad lógica/física cuando esté disponible, exportar, copias, conflictos, preferencias. | Autorizar offline, importar/restaurar/proteger datos; siempre por mismo protocolo de guardado y revisión. |
| ChatGPT (MCP externo) | Consultas por rango, ciclo y ejercicio acotadas; mismo repositorio y filtros de uid, paginación clara; no devolver diario completo por defecto. | Propuesta separada con revisión de base, contenido, diferencia y estado; no muta entrenamientos sin revisar y aprobar. Conservar mensaje legacy; ampliación de propuestas después de estabilidad. |

### Consultas consistentes y evolución

- La primera página devuelve token autenticado de cuenta, generación, revisión, filtros, última clave ordenada. Orden estable por fecha/posición e ID; límite inicial 25–50 elementos con máximo explícito de bytes, no OFFSET sin control. Cursor de otro uid, revisión, filtro o generación se rechaza.
- Cada respuesta se fija a una revisión. En lectura corriente, si cabecera cambia entre páginas, devolver “datos nuevos, actualizar” o resolver explícitamente contra el snapshot retenido; jamás mezclar páginas de revisiones distintas. Lectura de head y datos en consulta/batch consistente; comprobar la semántica del binding y consistencia de lectura en entorno hospedado, no asumir que dos peticiones independientes son una transacción.
- Proyección de ejercicio/registro: datos derivados por ID, fecha, método/categoría, estado, plan y tiempos. Para metadatos del catálogo corregidos, usar la interpretación visual vigente sin tocar el registro prescrito; mantener búsqueda por alias histórico. Recalcular/validar proyecciones con funciones actuales y detectar diferencias antes de servir. En filtros históricos, primero el estado de la entidad para esa revisión, después el rango.
- Comparaciones: rehacer indicadores de cumplimiento y carga usando los mismos registros que B6.3a. No introducir métricas artificiales ni puntuación global; los valores sin medición no se convierten en cero. Cada gráfico enlaza a los registros que lo originan.
- Separar capacidad servidor y memoria dispositivo: espacio de datos lógicos, cuota estimada/medida cuando sea posible, espacio offline local y advertencia de borradores. 1,5 MB se conserva solo en el adaptador legacy, nunca como límite total del nuevo repositorio.
- No usar R2 para estos datos estructurados de entrada. Cuando se autorice audio, archivos privados en almacenamiento apropiado y referencias del diario (no audio incrustado). No se incorpora grabación ni nuevas funcionalidades todavía.

## 6. Réplica offline y sincronización

Diseño IDB nuevo, aditivo e independiente de `aire-device-b62` (versión vieja solo lectura y copia). Object stores por cuentas/cabeceras, entidades, fragmentos, rangos cubiertos, cola de operaciones, ramas por pestaña, autorizaciones y recibos. Indices por uid/gen/tipo/fecha. Las escrituras locales relacionadas se hacen en transacciones acotadas; solo se declara “guardado en dispositivo” tras confirmación real. No almacenar una cuenta entera ni descargar todos los años en localStorage. Conservar el protocolo de permiso de B6.2/B6.3a: dispositivo personal, revocable, no servir páginas privadas de la caché del service worker; shell versionado, sin llamadas privadas cacheadas. No hay cifrado adicional en B6.3b salvo que se diseñe y valide por separado; quien tenga acceso al dispositivo autorizado puede acceder a su copia.

Política inicial de réplica: sesión activa, planificación cercana (proponer 14 días anteriores / 31 futuros ajustables tras medir), favoritos/ejercicios necesarios y registros/rangos consultados, más todos los cambios propios sin confirmar. Mostrar qué periodos no están descargados, no interpretar ausencia de cobertura como ausencia de actividad. Posible descarga explícita de periodos adicionales; límites del navegador medidos, no garantizados. No purgar nunca una rama pendiente por presión de almacenamiento; avisar y ofrecer exportación. Los datos confirmados cacheados pueden desalojarse según política clara y cobertura, siempre que se conozca el recibo y no haya dependencias locales pendientes.

- Importar copia de IDB anterior únicamente tras identidad confirmada online o permiso offline válido según reglas actuales. Conservar originales y sus metadatos. Borrador con base verificada se traduce a operaciones explícitas después de reconstruir base y diferencias; si no tiene base, hacer elección de diario completo. Borrador oversize se conserva entero como evidencia/exportación; evaluar importación fragmentada y confirmar.
- Cada pestaña/dispositivo origina la propia rama con operaciones inmutables, revisión base y token durable. Operaciones pendientes sobreviven recarga/red/interrupción; no se retira rama del otro dispositivo ni la propia hasta recibir y persistir acuse exacto. Si hay edición ulterior, mantiene sus operaciones pendientes.
- Mantener B6.2: cambios independientes se combinan si no alteran reglas de dominio; misma sesión o dependencia sesión-plan, cambios en orden incompatibles, doble sesión activa y restauración completa requieren revisión explícita. Validar al aplicar decisión, no usar merge indiscriminado ni “última escritura gana”.
- Reutilizar reloj y persistencia de intentos; no depender de datos de una ventana remota durante estudio. Recuperar temporizador antes de ejecutar acciones tras recarga. Verificar tiempo efectivo/descanso/otros, estados y registros en interrupciones físicas iPhone/iPad.
- En exportación completa de muchos años, transmitir por páginas/stream o paquetes de tamaño acotado y manifiesto (alternativa mediante archivo multipart con todas las partes verificables). Evitar construir gigantescas cadenas/Blobs en la memoria del Worker. En iOS comprobar descarga/importación mediante Archivos y ofrecer progreso y posibilidad de reintentar sin perder cambios.

## 7. Migración de forma segura

No se autoriza ninguna operación sobre la cuenta real en este documento.

### Preparación y activación propuestas

1. **Copia recuperable**: exportar bytes exactos de diario activo y metadatos (uid, rev, hash), historial legacy, última recuperación, recibos y mensajes; preservar borradores de cada dispositivo, configuraciones y catálogo. Mantener copias en ámbito privado y separado del código. Verificar hash, leer/validar y ensayar restauración en entorno aislado. No usar datos de ejemplo mezclados con personales.
2. **Schema-only**: agregar nuevas tablas/índices/triggers mediante nueva migración Drizzle; mantener anteriores inmutables. Evitar backfill en migración según guía Sites. Probar migración en D1 local con las tres versiones de esquema anteriores. Un fallo dejando esquema aditivo no debe bloquear funcionamiento legacy.
3. **Puente de API**: v1 sigue operando mientras no se active v2. Nuevos endpoints separados y flag por cuenta. Pantalla de mantenimiento solo si se necesita; trabajo de preparación puede hacerse manteniendo el diario antiguo activo. Una versión antigua no sabe abrir v2; a partir de activación la API legacy debe responder con estado explícito de versión incompatible/actualización y sin cuerpo desfasado. No se reenvía v2 al endpoint antiguo. Guardados antiguos nunca deben sobrescribir v2.
4. **Fence en base de datos**: triggers schema-only de protección INSERT/UPDATE/DELETE en `diaries` por uid si hay cabecera v2 activa; protección contra escritores antiguos incluso si hay dos versiones del worker una vez activado. No confiar solo en el cliente. El laboratorio prueba UPDATE; se implementarán y probarán las tres variantes de bloqueo. Fences y permisos no impiden exportar evidencia legacy por ruta separada autenticada.
5. **Convertir fuera de la migración de esquema**: leer fuente congelada por rev y bytes, registrar hash, separar raíces/entidades, validar presencia/órdenes/valores y guardar clave estable de origen. Preparar por lotes idempotentes en generación no visible; errores, falta de cuota o interrupción mantienen v1 y todas las evidencias. No aplicar silenciosamente `migrate()` que cambia legacy ni reparar referencias durante conversión. Para esquemas anteriores a v9, ejecutar conversión existente de manera explícita y comparar, conservar raw original y no inventar campos. Primero probar v9; casos v1…v8 se habilitan individualmente después de pruebas.
6. **Comparación de paridad**: reconstruir desde destino y comparar canonical JSON de fuente normalizada, recuento por colección, IDs y orden, referencias, estados, intentos, prescripciones, tiempos y valores cero/ausentes. Comparar proyecciones Inicio/Planificación/Evolución/Biblioteca/MCP mediante fixture. Validar hash de cada payload, cardinalidad antes de sealed. Si difiere algo, bloquear activación y emitir informe, no corregirlo silenciosamente.
7. **Activación CAS**: revalidar fuente v1 (rev + bytes exactos; comprobar viabilidad de parámetro BLOB/texto en D1) y estado de job; en batch atómico publicar cabecera v2 y recibo de migración (rev legacy+1), enlazar fuente y generación, dejar v1 congelado por fence. Para cuenta vacía: verificar ausencia explícita, crear diario normal únicamente mediante protocolo de cuenta vacía, no confundir error de lectura con vacío.
8. **Validación y aprobación**: comprobar cuenta/entorno, estado de migración, copia del diario y de cada dispositivo, cliente compatible, recuperar y confirmar, privacidad, consistencia con MCP. No realizar despliegue de producción sin la autorización expresa ya establecida por Juan.

### Rollback y coexistencia

- Antes de activar: abandonar preparación, v1 continúa exacto; sin borrado automático de evidencias.
- Después de activar y antes del primer cambio nuevo: revertir solo con revisión, confirmación y CAS que asegure que ningún commit v2 posterior existe; conservar nueva generación y comprobación recíproca. No permitir rollback por un viejo worker ni por pulsación accidental.
- Después de escrituras v2: **no** volver automáticamente a v1, ya que el diario puede superar 1,5 MB. No perder cambios. Preferir corregir hacia delante o usar exportación que capture todas las entidades y restauración de una revisión v2. Un retorno v1 solo sería válido si la reconstrucción completa cabe, se verifica igual semántica, se preservan cambios y snapshots y se obtiene aprobación específica. Nunca borrar tablas nuevas ni volver a desplegar un escritor incompatible para simular una recuperación.
- Las revisiones anteriores de B6.3a se consultan por un adaptador de fuentes legacy autenticado, sin truncar ni reinterpretar bytes. Restaurar desde ellas debe generar revisión v2 nueva, con confirmación y respaldo actual. Las ramas offline antiguas deben mantenerse en recuperación; no marcar acuse recibido si no corresponde.

## 8. Laboratorio reproducible y resultados

Script `laboratorio.mjs` (se ejecuta en Node con SQLite local en memoria). Necesita carpeta de la versión **B6.3a validada** descomprimida, de la que solo importa generadores y validadores existentes; no altera su código. Desde cualquier directorio:

```sh
node /ruta/laboratorio.mjs /ruta/Aire_B63a_Validada
```

Ensayo con cinco años sintéticos, 260 semanas de cinco sesiones cada una, generados con `migrate`, `addPlan`, `schedule` y `begin` del código de Aire; separados en entidades y reconstruidos de forma semánticamente exacta. La distribución y contenido son ficticios, no una recomendación de carga ni estimación universal.

| Magnitud | Resultado de la última ejecución |
|---|---:|
| Sesiones sintéticas | 1.300 |
| Tamaño del JSON íntegro | 22.044.532 bytes (~22,04 MB decimales) |
| Relación frente a límite de 1.500.000 bytes actual | 14,70 veces |
| Entidades proyectadas | 3.936 |
| Contenido único versionado (tras añadir una observación) | 22.052.511 bytes |
| Payload de la sesión editada | 11.962 bytes |
| Versiones de entidad al realizar esa edición | 1 |
| Consulta del periodo | 25 sesiones solicitadas, índice por fecha usado |
| Ensayos de arquitectura | 15/15 correctos |

Así, en este escenario, modificar una observación serializa unos 12 KB de una sesión y una fila de referencia de versión, en lugar de volver a serializar 22 MB de diario. Esto **no es** medición del costo físico de D1, tráfico de red, cuota, latencia real, ni demuestra capacidad ilimitada. Se ejercitó además un objeto con Unicode >1,5 MB troceado, leído y comprobado sin pérdida.

`resultados.txt` conserva la salida de las pruebas, incluidas correcciones y favoritos, valores ausentes/cero, ID legacy, fragmentación Unicode, origen modificado durante migración, activación y bloqueo de UPDATE antiguo, idempotencia, conflicto y rollback, restauración atómica, restauración obsoleta, cambio de fecha/tombstone histórico, aislamiento de blobs, integridad, cinco años, consulta por índice y edición acotada.

El laboratorio **no implementa** una API D1/PWA de producción, no prueba identidad de Sites, permisos reales, límites del runtime, múltiples invocaciones concurrentes D1, sellado robusto frente a concurrencia, migración de IDB, exportación streaming, proyecciones de todas las pantallas ni garantías de corte de red. Es un banco de prueba del enfoque. Los 172 tests previos no se reejecutan en esta fase porque el código original queda intacto; son línea base de la siguiente fase.

## 9. Plan de implementación por bloques y criterios de aceptación

Cada bloque será una copia de desarrollo separada; nada se publica por el solo hecho de superar tests. Evitar empezar un bloque nuevo sin informar al usuario y recomendar modelo.

| Bloque | Trabajo | Puerta de salida |
|---|---|---|
| **B6.3b.1 — Codec, identidades y repositorio puro** | Definir contrato de entidades, canonicalización versionada, mapa para legacy, importación y reconstrucción, operaciones/diferencias, invariantes y validadores. No sustituir API ni UI. | Igualdad corpus v9 (incluye archivo legacy sintético, sesiones parciales/en curso, correcciones, variantes, PDF, notas largas, intentos, nulos, orden), generación reproducible de cinco años y prueba corrupción/duplicados. 172 regresiones previas sin cambios. |
| **B6.3b.2 — Persistencia D1 y API v2** | Schema aditivo, batches CAS/recibos, contenidos/fragmentos sellados, generación sombra, proyecto de proyecciones e índices, trabajos y migración de prueba; endpoints versionados. | D1 local/preview, transacciones abortadas y sin recibo, concurrencias reales de prueba, operación repetida, respuestas perdidas, aislamiento, límite real de solicitudes, múltiples años, huellas, restore/cutover/fence INSERT/UPDATE/DELETE. Ninguna cuenta real. |
| **B6.3b.3 — Repositorio cliente y réplica v2** | Comandos/ventanas paginadas, stores IDB, colas, importación desde B6.2, protocolo conflicto y autorización, exportación paginada, shell. | Fallos de storage, apagón red/recarga, dos pestañas/usuarios, grant revocado, acuse en vuelo, datos no descargados, diario de varios años, navegador móvil (si posible). |
| **B6.3b.4 — Integración funcional de todas las pantallas** | Migrar por recorridos completos (Biblioteca → Planificar → Estudiar → Evolución → ficha/historial) y MCP; estados/carga de Hoy, comandos compartidos, consultas y estadísticas. Sin persistencias separadas. | Regresión completa por pantalla y cruces, comparaciones exactas de resultados v9, sin refetch masivo al escribir, UI iPhone/iPad clara y sin duplicados. |
| **B6.3b.5 — Recuperación, migración y prepublicación** | Validar restauración nueva y antigua, exportación/importación completa, generación, retención y tamaño, inspección real del D1 hospedado (entorno aparte), ensayo de rollback, auditoría de permisos. | Conjunto de pruebas cumulativo; plan de backup verificable; navegador/plataforma reales; aprobación antes de cualquier intervención de producción y aprobación separada de publicar. |

Pruebas obligatorias adicionales durante implementación: sesión activa con contador ascendente/descendente, ajustes dinámicos y noteRoute, cambios de alcance de planes y tandas, corregir nombres de catálogo sin borrar etiquetas previas, ejecutar plan simultáneo en dos dispositivos, varios estudios mismo día y programaciones reprogramadas, intentos descartados, evolución por registro/tempo/dinámica/duración/categoría, diferencias valorado vs trabajado, fatiga sin asumir causalidad, restauración cuando legacy activo está corrupto, cancelación de importación en cualquier punto, exceso de cuota IDB o D1, compatibilidad de un cliente viejo con un servidor nuevo, cuenta vacía, autenticación fallida y datos incompletos. Comparar todos los resultados con versión anterior y documentar excepciones justificadas.

### Recomendación de modelos

- Siguiente bloque **B6.3b.1**: GPT-6.2 (Sol) con razonamiento Alto — trabajo puro, delimitado por contratos, pruebas comparativas y revisión. El diseño ya está definido; no consumir Astra Máximo.
- **B6.3b.2**: GPT-6.3 Astra Alto, por la atomicidad, compatibilidad D1 y migración; Máximo solo si surge un problema estructural que no se resuelva con Alto.
- Resto: decidir bloque a bloque; usar GPT-6.2 Alto para tareas de integración acotadas y validaciones independientes; elevar el modelo al cruzar la migración o la reconciliación de múltiples dispositivos si lo requiere.

Esta es una propuesta de desarrollo, no un compromiso de disponibilidad/consumo del selector de modelos. No se inicia el código de aplicación B6.3b.1 hasta que el usuario autorice.

## Referencias técnicas

Consultadas el 25/12/2026:
1. Cloudflare D1: [Limits](https://developers.cloudflare.com/d1/platform/limits/) — límites de filas y entradas, además de cuotas del servicio. No inferir el plan contratado por el hospedaje de Aire.
2. Cloudflare D1: [D1Database — batch](https://developers.cloudflare.com/d1/worker-api/d1-database/) — comportamiento transaccional y sentencias preparadas.
3. Cloudflare D1: [SQL statements — Transactions](https://developers.cloudflare.com/d1/sql-api/sql-statements/) — transacción gestionada por binding.
4. Guía de Sites, Storage: migraciones schema-only, backfill fuera de migración, bindings de D1 y R2, separación del entorno local y hospedado.
5. Fuente técnica primaria de Aire: B6.3a validada, `db/schema.ts`, `app/api/log/route.ts`, `app/page.tsx`, `app/mcp/route.ts`, `app/engine.mjs`, `app/agenda.mjs`, `app/identity.mjs`, `app/catalogue.mjs`, `app/clock.mjs`, `app/practice.mjs`, `app/evolution.mjs`, `app/persistence.mjs`, `app/replica.mjs`, `app/reconcile.mjs`, `app/recovery.mjs`, `drizzle` y `B63A_VALIDACION.md`.
