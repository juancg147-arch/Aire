# Aire · B3 validada en desarrollo
Fecha: 24/12/2026. Base: Aire B3 de desarrollo. No publicada; sin interacción con el diario real.

## Hallazgos y correcciones
1. El editor de ciclos reiniciaba la fase genérica incluso si solo cambiaba el avance automático/manual o guardaba sin cambios. Ahora el estado de la fase, el ID de intento y la extensión del descanso se conservan; una duración cambiada abre una fase nueva y mantiene los registros anteriores. Abrir la configuración tras terminar no vuelve a habilitar automáticamente la última vuelta.
2. Una cuenta atrás pendiente de un ejercicio aparecía como indicador durante el descanso entre tandas. Ahora se mantiene suspendida y el descanso muestra su propio reloj.
3. Editar las notas de un recorrido durante un descanso prolongado podía reiniciar su contador si los segundos transcurridos superaban la pausa original. Ahora el límite incluye la extensión y conserva los segundos y la fase cuando el elemento no ha cambiado.
4. Validación de parámetros temporales: los editores de planificación y estudio aceptan tiempos y repeticiones enteros para las series temporizadas, con el límite de 999 en nuevos ajustes. El motor usa valores válidos por defecto para parámetros antiguos incompatibles. Se preserva el estado de ejecución histórico, sin inventar mediciones. La validación v9 rechaza segundos negativos y fases genéricas imposibles, sin imponer nuevos límites superiores a las fases históricas.
5. Se conserva la separación entre plan, configuración final, medida real y correcciones del historial. No se toca la aplicación online.

## Pruebas
- 7 suites históricas.
- B1: 11 comprobaciones; B2: 15; B3: 12; B3V: 7 adicionales (una incluye 240 escenarios reproducibles de guardados intermedios comparados con cierre directo).
- Se comprobó la compilación, y el HTML local coincide con el incluido en la compilación.
- Interfaz: navegador en 390 y 820 px, solo datos de demostración en una clave de memoria local distinta. Rutina de referencia Antes del ensayo; serie de dos vueltas, 2 s de ejecución, 30 s de descanso, inicio manual. Tras los primeros 2 s, se abrió Ciclos, se desactivó el avance automático y se guardó; se mantuvo el descanso en 00:30. Se reanudó y se terminó manualmente tras 6 s reales. La sesión mostró 00:02 de ejecución, 00:06 de descanso, 00:08 de total y un intento finalizado con esos mismos tiempos. Se marcó válido, se salió a Inicio y se recargó. La vista de tableta recuperó la misma sesión, vuelta 2, tiempos y listado de intentos.
- Los otros escenarios de B3 (cuenta atrás, intentos descartados, historial tras cierre incompleto) fueron comprobados en la prueba anterior y se repitieron sus pruebas automatizadas.
- Resultados íntegros: resultados-b3-validacion.txt. Compilación: compilacion-b3-validacion.txt.

## Límites
Validación de desarrollo, no certificación de uso en dispositivos físicos iPhone/iPad. La compatibilidad con los datos reales y la sincronización no se han probado contra producción. Debe realizarse copia recuperable y prueba previa de migración antes de cualquier publicación.
El reloj mide la fase de ejecución, no audio real; el tiempo de suspensión del navegador no se garantiza. El reloj se pausa al salir de Estudio por defecto; permitir mantenerlo al navegar por otras secciones y el avance opcional al siguiente ejercicio siguen pendientes. No se ha incorporado ninguna herramienta sonora nueva.
La siguiente fase recomendada es B4: Evolución coherente y verificable (periodos, filtros por identidad, comparación, acceso a registros y cobertura), siguiendo los cuestionarios, con autorización previa. No publicar B3 sin aprobación.
