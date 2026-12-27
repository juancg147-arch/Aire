# Aire B6.2 · Validación independiente y consolidación

24 de diciembre de 2026. Copia aislada de B6.2. No se ha modificado la aplicación publicada, su base de datos ni el diario personal. El esquema del diario sigue siendo 9 y el protocolo de servidor de B6.1 permanece sin migración nueva.

## Correcciones de esta revisión

| Riesgo detectado | Corrección y criterio |
|---|---|
| Dos dispositivos crean por separado un diario vacío o parten de una migración sin una base acreditada. | Persistir la acreditación de la base común en la réplica y el borrador. Sin ella, exigir una elección del diario completo; no combinar automáticamente. Una operación confirmada por el servidor sí acredita su base. |
| Se confirma una edición mientras el usuario hace otra. | Guardar transaccionalmente la base confirmada y la rama pendiente. La cabeza no retrocede a una revisión anterior. |
| Se retira el acceso offline con trabajo pendiente. | Verificar una copia de emergencia o la escritura transaccional correspondiente a la edición actual antes de revocar. Si fallan ambas memorias, detener la revocación y pedir una exportación. La copia permanece asociada a la cuenta original. |
| Nueva autorización en dos pestañas del mismo navegador. | Reutilizar el permiso existente de la misma cuenta. Verificar identidad y revisión de nuevo después de instalar el arranque offline. Si cambia la cuenta, bloquear y no enviar datos. |
| Se recupera un borrador de IndexedDB después de revocar el permiso. | Una vez confirmado online, archivar la rama exacta sin volver a activar el permiso; conservarla separada y evitar que reaparezca como pendiente en la siguiente revisión. |
| El service worker antiguo continúa activo al actualizar. | Distinguir la URL de la versión y exigir la marca del HTML actual en una nueva caché. Si la primera comprobación detecta una caché anterior, solicitar actualización. Nunca declarar disponible el inicio offline con una versión obsoleta. |
| Conflicto confirmado sobre una revisión que ha cambiado de nuevo. | Revalidar la revisión y el estado de seguridad antes de aplicar; conservar el borrador y exigir una nueva comparación. |

Se mantuvieron todas las secciones y sus componentes; las correcciones se concentran en la persistencia compartida, no en pantallas independientes.

## Pruebas y resultado

- 149 comprobaciones numeradas satisfechas: 116 de B1–B6.1, 20 de B6.2 de desarrollo y 13 de B6.2 de validación. También se ejecutaron siete grupos heredados.
- Las pruebas específicas B62V.01–13 incluyen los callbacks de la aplicación compilada, la API real ejecutada contra SQLite en memoria, transacciones y red simuladas, y una prueba aislada de los eventos del service worker. Se conservan en scripts/check-b62-validation.mjs; la regresión completa se ejecuta con sh scripts/check-all-b62.sh.
- En Chrome de escritorio, sobre un origen de ensayo: IndexedDB real, dos ramas recuperadas desde otra conexión, avance de revisión sin eliminar la otra rama, retirada del permiso y Cache Storage. Se detectó una caché antigua durante la primera prueba; se corrigió el mecanismo de actualización y la repetición verificó la caché actual.
- En el ensayo visual de cuenta ficticia de Chrome: se activó acceso offline, se interrumpió la API de prueba, se guardó una preferencia, se retiró el permiso, se observó el bloqueo del diario, se recuperó la conexión y se recuperó el borrador. Se verificaron la revisión 4 y el texto exacto recuperado. Después se reforzó el archivo de la rama confirmada; este último ajuste se validó mediante la prueba B62V.06 y regresión completa.
- Compilación y generación de shell del cliente satisfactorias. Consultar resultados-b62-validacion.txt y compilacion-b62-validacion.txt.

## Límites

El HTML autónomo es una prueba local aislada y no reproduce la sincronización de cuenta. El ZIP contiene la versión conectada, pruebas, documentación y HTML de arranque. No ejecutar el simulador ni migraciones contra el diario real. La prueba Chrome usó una API ficticia y no una interrupción de toda la red. Falta verificar dispositivos iPhone/iPad reales, Safari instalado, cambios reales de sesión, presión de almacenamiento, cierre forzado y dos dispositivos físicos. No se garantiza persistencia si el navegador borra los datos. El permiso offline es por navegador; no se añade cifrado de las copias ni PIN. Los archivos de borradores conservados pueden crecer. El tamaño máximo del diario sigue siendo 1.500.000 bytes; el historial extendido y la política de retención deben resolverse en B6.3.

## Siguiente fase propuesta, sin iniciar

B6.3: recuperación y crecimiento. Auditar el límite del diario, histórico de revisiones recuperables, política de retención, restauraciones comprobables y estrategia de migraciones. Someter diarios sintéticos grandes a pruebas de estrés y comprobar copias antes de cualquier migración. No publicar hasta revisión y autorización. Modelo recomendado para diseñar y ejecutar el siguiente bloque: GPT-6.2 con razonamiento alto; reservar Astra 6.3 alto para una decisión estructural o una migración especialmente compleja que lo justifique.
