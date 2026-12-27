# Aire · B6.3a · validación independiente (25/12/2026)

## Alcance y decisión
Se partió del archivo Aire_B63a_Desarrollo.zip intacto y se trabajó en una copia separada. No se conectó el simulador a una cuenta real ni se publicó ninguna versión. No se transformaron datos personales. Este documento complementa B63A.md y sustituye su indicación de validación independiente pendiente.

El objetivo es consolidar la captura, consulta, restauración y conservación de borradores antes de abordar la reorganización estructural de almacenamiento B6.3b.

## Hallazgos corregidos

| Riesgo reproducido | Corrección y comportamiento |
|---|---|
| Migración parcial: la existencia de la tabla de revisiones no garantiza la captura atómica. | La API comprueba también la presencia del trigger de captura, última sentencia de la migración 0002. Rechaza nuevas escrituras si falta. Se mantiene la comprobación de tabla, CAS y recibo idempotente. El catálogo del motor SQLite debe verificarse en el alojamiento real antes de desplegar. |
| Revocar el permiso durante la preparación del arranque offline podía dejar una autorización antigua en la interfaz. | Al abrir conectado se vuelve a leer la autorización persistida y sus ramas después de preparar el shell; no se reutiliza el permiso si ha cambiado ni se aplica automáticamente su borrador. En la recuperación de conexión también se revalida el permiso antes de declarar el shell listo. |
| Una edición superior al límite, posterior al envío de otra edición válida, podía convertirse en un falso conflicto tras el acuse. | Se separa la capacidad de los conflictos de versión; el borrador completo se mantiene, no se manda un diario excesivo y se reanuda el guardado al volver a un tamaño válido. |
| Una escritura fallida de IndexedDB podía generar un token de rama que nunca se guardó; un acuse posterior retiraba ese token en lugar del último durable. | Se registra la identidad de la última rama que realmente se escribió en el dispositivo y se añade esa identidad exacta a la retirada al confirmar. No se retiran las ramas de otras pestañas ni se descartan sus registros. |
| El cliente offline podía conservar el código anterior aunque se hubiera desplegado un cliente nuevo. | Se incrementa la versión del shell a b63av y del caché a aire-b63-shell-2, con comprobación del marcador nuevo. |

## Resultado reproducible
172 comprobaciones numeradas exitosas: 149 heredadas hasta B6.2 + 15 de B6.3a + 8 nuevas de validación. Se ejecutaron además siete grupos heredados. La API real se compiló y se ejercitó sobre SQLite en memoria; los callbacks del App real se probaron con almacenamiento transaccional, hooks y red simulados. Las 8 nuevas son B63AV.01–08:
1. Migración parcial.
2. Trigger retirado tras migración.
3. Revocación concurrente durante apertura online con borrador.
4. Revocación durante reinstalación del shell.
5. Acuse en vuelo y borrador excesivo, reducción y nuevo envío.
6. Fallo de IndexedDB seguido de acuse y retirada de la rama durable.
7. Modificación de la revisión original después de la vista previa.
8. Respuesta de un historial malformado, duplicado, identidad o huella incorrectos.

La compilación del candidato final con vinext se completó sin error; se compararon byte a byte HTML de arranque y service worker del código con el resultado compilado. Los registros completos están en resultados-b63a-validacion.txt y compilacion-b63a-validacion.txt. El comportamiento visual de la versión anterior ya fue comprobado en Chrome; esta revisión se validó con pruebas de la API y callbacks, no con una prueba adicional de navegador físico. El HTML de historial es un simulador de cuenta ficticia, no una copia de datos personales ni una prueba de D1 real.

Reproducir: sh scripts/check-all-b63.sh; node scripts/local.mjs; node scripts/local.mjs --shell; node scripts/local.mjs --demo; npm run build. Para el simulador aislado: node scripts/browser-b63a.mjs. No desplegar sus archivos.

## Qué queda pendiente y qué no se autoriza
- Límite del diario activo: 1.500.000 bytes; con la serie sintética de sesiones completas y enlazadas, 81 caben y 82 superan el límite. Es una medición de ese escenario, no una capacidad fija en sesiones. No se amplía aquí.
- La política de copias es provisional (12 últimas, una por día reciente hasta 14 días y base de migración protegida). Las versiones completas consumen almacenamiento adicional.
- No se garantiza la conservación de ediciones solo en memoria si ambos almacenamientos fallan; se debe descargar el borrador. No hay recuperación integrada en la interfaz normal si el diario activo de la cuenta no se puede cargar.
- La validación en SQLite local no demuestra compatibilidad del catálogo sqlite_master, semántica de migración o cuotas en D1 hospedado. Antes de publicar: copia real recuperable autorizada, prueba de migración en entorno separado, lectura/comprobación de trigger, CAS, recibos, recuperación, pruebas físicas en iPhone e iPad, y validación de persistencia y acceso con red interrumpida.
- No se ha comenzado B6.3b, ni se ha agregado IA, herramientas complementarias o una lógica de periodización nueva.

## Próxima fase y modelo
B6.3b: arquitectura del almacenamiento escalable, entidades relacionadas y versiones, migración reversible y exportación completa, con prueba sintética de varios años. Mantener una fuente común y todas las relaciones entre Biblioteca, Planificación, Estudio y Evolución. Diseñar antes de programar; no tocar datos reales sin autorización.

Se recomienda Astra 6.3 con razonamiento Alto para ese diseño (no Máximo por defecto), por el carácter transversal y la criticidad de la migración. Tras definir los contratos y decisiones, utilizar Sol/GPT-6.2 Alto para tareas de implementación acotadas y controles independientes cuando sean suficientes. La publicación seguirá requiriendo aprobación separada.
