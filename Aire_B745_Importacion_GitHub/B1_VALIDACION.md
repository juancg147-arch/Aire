# Aire · Bloque 01 · Validación de la revisión
24/12/2026. Candidato de desarrollo, no publicado. Esta revisión parte de B1 y no modifica la publicación, el diario ni la cuenta original.

## Correcciones de esta revisión
- Al editar una sesión adaptada, se trasladan solo los parámetros modificados al destino elegido. Se evita sustituir por accidente duración, variante o registro originales por los valores de la adaptación. Una sustitución explícita de ejercicio toma la identidad y los parámetros del nuevo ejercicio; la duración original se mantiene si no se cambió.
- Si la fila perdió el vínculo con su revisión de origen, puede editarse para hoy, sin ofrecer la escritura en la plantilla. Se conserva el índice histórico.
- Una nota marcada sin tiempo registrado pasa a intento anterior al volver a medirla; la marca no se hereda. Se preservan intentos individuales.
- El historial y el texto para compartir diferencian minutos/pausas/repeticiones previstos de los resultados registrados. Se incluye la configuración final si difiere y el recorrido prescrito.
- HTML de validación aislado con clave nueva de almacenamiento y avisos sonoros desactivados inicialmente.

## Validación efectuada
- Regresión: los siete scripts anteriores y once casos de B1, incluidos los dos nuevos casos de propagación y nueva medición. Ver resultados.txt.
- Compilación web y HTML local: correctos. El análisis estático de Vinext no clasifica la ruta raíz, como en B1.
- Copia facilitada del 23/12: conversión 6 → 7 exclusivamente en memoria, comprobada como válida, idempotente y exportable; todas las sesiones cerradas y todos los resultados originales se conservan; el archivo original queda intacto. La copia transformada está por debajo del límite de 1,5 MB. No se incluyó la copia original ni migrada en la entrega.
- API: pruebas de peticiones con base de datos simulada, incluyendo rechazo y conflicto de revisión. No son pruebas contra el servicio publicado.
- Chrome: en el marco de 390 px se añadió a S1 desde Biblioteca una nota larga diatónica con 7 minutos previstos y primera nota de 8 segundos. Plan pasó a 97 minutos y 12 ejercicios, Estudio mostró 00:08 y 7 minutos, y Evolución recuperó el plan original y la misma nota tras registrar el ejercicio sin reloj ni valoración y cerrar como incompleta. Se detectó el rótulo ambiguo de minutos registrados en la descripción del plan, corregido en el candidato final y recompilado. El marco de 820 px mostró Inicio. Las pruebas visuales de B1 complementan esta evidencia.

## Pendiente antes de publicación
- No se ha comprobado el nuevo rótulo final ni el flujo completo en Safari físico de iPhone y iPad; no confundir resolución simulada con dispositivo real.
- Validar sincronización autenticada, conflictos reales y capacidad de almacenamiento a largo plazo. Revisar clientes anteriores y recuperación antes de publicar; la API candidata exige esquema 7 para escrituras. No desplegar sin aprobación expresa y copia actualizada.
- B1 establece una identidad mínima; los alias y la ficha canónica pertenecen a B5. El deshacer de cambios en plantillas es local a la vista, no un registro permanente de operaciones. Los tiempos se conservan con precisión de segundo; la clasificación completa de tiempos y máquina de estados queda en B3. No se han completado todos los requisitos maestros: agenda y navegación transversal completa están previstos en B2.
- Siguiente bloque propuesto: B2 (agenda/ocurrencias fechadas, ciclos opcionales, sesiones autónomas, Inicio centrado en el día, rutinas rápidas, navegación). Revisar dependencias y migración sin inventar fechas de sesiones o planes antiguos. El usuario elige modelo y autoriza antes de iniciar el bloque.

## Entregables y reproducción
El HTML de validación usa datos de ejemplo; no importar tu copia personal en él. El ZIP contiene una revisión separada de las fuentes y este informe, sin dependencias instaladas ni datos del diario. Ejecutar node scripts/local.mjs --demo para generar el HTML de validación, node scripts/local.mjs para HTML estándar y npm run build para compilar. Consultar B1.md para el registro de la primera revisión y detalles de arquitectura.
