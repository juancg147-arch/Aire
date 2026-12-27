# Aire B6.1 · Validación técnica en entorno aislado
24 de diciembre de 2026

**Resultado:** B6.1 validada técnicamente como base de B6.2. No es aprobación de publicación. La aplicación publicada y el diario personal no se han consultado o alterado. La B6.1 candidata y B5 validada se conservan.

## Alcance
Segunda revisión de la copia fuente B6.1, centrada en los caminos de persistencia en Inicio, Estudio y Ajustes (lógica común de App), acciones destructivas, fallos de red y almacenamiento, coexistencia de pestañas y compatibilidad de las migraciones. Se mantuvo la estructura funcional B1–B5. No se adelantó la réplica offline ni se introdujo una IA interna.

## Hallazgos y ajustes efectuados
1. El modo local independiente podía escribir una copia obsoleta en la misma clave al tener más de una pestaña abierta. Se compara el valor previamente leído con el actual antes de escribir. Si ha cambiado, la otra copia se conserva y se ofrece exportar esta edición. Es un guardia conservador, no una transacción distribuida; queda pendiente la protección transaccional B6.2.
2. Una recuperación/descarga de cuenta asíncrona podía terminar sobre datos editados entre tanto. Las acciones de sustitución se protegen mediante un bloqueo imperativo y la generación del estado en memoria; si cambia, se cancelan sin sustituir el diario. Se protege además el reloj activo.
3. Un acuse de envío manual podía escribir el objeto de una renderización anterior. El guardado del acuse usa la copia actual de trabajo y conserva como pendiente cualquier edición posterior.
4. Si había conflicto de versiones y fallo de memoria a la vez, el aviso podía no distinguir la falta de copia local. Se revalida el guardado del borrador actual ante errores y conflictos; se indica expresamente cuándo exportar. No se permite recargar por actualización desde la versión local si existen cambios sin copia.
5. Posible pérdida de visibilidad de un borrador cuyo contenido final coincide con la cuenta pero tiene un envío distinto en vuelo. Ahora se conserva para revisión.
6. Petición con revisión acertada sobre una fila remota sintácticamente válida pero inválida para el esquema: se rechaza 422 antes de escribir. La actualización comprueba también los bytes de la fila de origen para evitar sustituir una fila alterada entre lectura y escritura. Se rechazan incrementos fuera del intervalo entero seguro.
7. Si la red queda esperando indefinidamente, se limita a 15 segundos la lectura del diario, la descarga de la revisión anterior y el envío (incluido el cuerpo de respuesta). El timeout de un envío se considera ambiguo: se conserva el identificador de operación para reintentar sin duplicar. Se ofrece Reintentar guardado en Ajustes; no se sustituye automáticamente la cuenta. El límite de espera de 15 segundos es una decisión técnica revisable.
8. Se conservan las copias anteriores y la confirmación manual antes de sustituir; se verificaron las descargas exactas, el rechazo a un archivo nulo, el fallo de checkpoint y la retención de 256 recibos por cuenta.

## Pruebas ejecutadas
- 85 comprobaciones numeradas acumuladas B1–B5, 15 B6.1 y 16 validaciones adicionales B6.1 (116 numeradas). Los siete grupos heredados también superados.
- Nueva batería scripts/check-b61-validation.mjs. Compila las rutas reales y App en archivos temporales. Ejecuta los callbacks de los elementos que devuelve App y simula hooks/almacenamiento, eventos y red con SQLite en memoria. Comprueba los contenidos y estados del UI, no la interacción física del navegador, su representación visual ni sus service workers. Todas las cuentas, copias y respuestas son sintéticas. Se preservan las pruebas anteriores.
- Compilación completa reproducida correctamente y versiones HTML generadas. Ver resultados-b61-validacion.txt y compilacion-b61-validacion.txt.
- El ejecutor no dispone de un binario Chromium funcional. No se certifica el render en navegador, Safari real, iPhone, iPad, servicio publicado, D1 real ni la retención del navegador bajo presión de almacenamiento. Tampoco se verificaron las copias reales del usuario ni una muestra de cada versión histórica. Se conserva la separación entre ensayo y producción.

## Pendientes antes de publicación
La réplica offline unificada, transaccional y por cuenta, manejo de conflictos por entidad, estado y resolución explícita de borradores, retención/crecimiento, propuesta externa a ChatGPT y validación física/online siguen pendientes según B6.0. No existe aún fusión de cambios. El guardia local no reemplaza IndexedDB o una protección equivalente. La aplicación conectada no puede abrir una cuenta sin confirmación remota; una pestaña abierta de una cuenta anterior requiere la protección de acceso de B6.2, aunque las escrituras estén bloqueadas. La recuperación de una sola revisión y el límite de 1.500.000 bytes se mantienen. No se ha ejecutado la migración en producción. Ver B61.md para los detalles de desarrollo. Requiere autorización explícita, copia real recuperable y prueba de migración antes de publicar.

## Próxima fase B6.2 — no iniciada
Recomendar Astra 6.3, o un modelo con razonamiento alto si se quiere economizar. Diseñar y ejecutar la réplica por cuenta; garantizar operación sin red y reanudación, acceso offline de confianza, cambios simultáneos independientes e incompatibles con comparación de tres vías, e integración en Inicio, Planificación, Estudio, Biblioteca, Evolución y Ajustes. Se preservarán las instantáneas y las identidades históricas sin cambiar automáticamente los datos ejecutados. Ensayo con datos ficticios antes de cualquier intervención real.
