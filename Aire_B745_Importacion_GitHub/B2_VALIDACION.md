# B2 — Validación de integración (24/12/2026)

Estado: B2 validado en pruebas automatizadas y listo como base local de B3. No publicado.
Base: paquete Aire_B2_Desarrollo.zip. Se conserva íntegro. La nueva demostración usa la clave de almacenamiento aislada aire-b2-validacion-1 (no recupera el diario de la demostración B2 anterior).

## Correcciones transversales
1. Calendario semanal de Inicio, mensual de Plan y calendario de Evolución comparten calendarFlags. Solo la fecha real aparece como registrada. La programada sigue visible aunque se haya ejecutado otro día. La sesión abierta tiene indicador y nombre accesible.
2. Cancelada y no realizada tienen un marcador gris y se mantienen en el día correspondiente; reactivación conserva identidad.
3. En tarjetas y consulta MCP, la ejecución realizada otro día mantiene enlace inequívoco a la programación original. Se identifica si el registro corresponde a la fecha consultada; el identificador de ejecución no se confunde con el de la ocurrencia. El título histórico procede de la ejecución.
4. Si existe un registro real y otro programado en la misma fecha, Inicio prioriza el real entre las sesiones cerradas; no llama "estudio registrado" a un día que solo contiene una planificación realizada otro día.
5. El acceso desde Ciclos "Nueva sesión sin ciclo" preselecciona realmente Sin ciclo.
6. Los editores de fecha no guardan una fecha vacía o inválida; el esquema valida también identificadores de programación no vacíos y válidos.

## Pruebas
7 conjuntos históricos + 11 pruebas B1 + 12 pruebas B2 + 3 adicionales B2V superados, compilación correcta. Nueva prueba MCP simulada comprueba ambas fechas, enlace y distinción de registros. Migración de la copia histórica en memoria válida, idempotente y archivo original inalterado. El HTML local normal coincide byte a byte con el incluido en el build. Código reproducible y resultados guardados en este ZIP. Se ha realizado validación de lógica y compilación, no nueva prueba interactiva completa de los últimos controles ni prueba en hardware Apple. Las pruebas UI anteriores de B2 se conservan documentadas en B2.md.

## Límites
Sin publicación, conexión de producción ni escritura de datos personales. El conector MCP es candidato y no ha sido desplegado. Antes de publicar, probar en iPhone/iPad y Safari, sincronización multi-dispositivo, conflicto, respaldo y actualización desde clientes v7; no se han abordado los cambios temporales del bloque 03. El uso del usuario es limitado: próxima fase B3 requiere autorización previa al desarrollo y al publicar. Modelo recomendado GPT-6.2 Extra alto por complejidad de ejecución, no Astra salvo bloqueo.
