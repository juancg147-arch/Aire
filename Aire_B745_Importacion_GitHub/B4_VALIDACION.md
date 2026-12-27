# Aire · B4 validada en desarrollo
Fecha: 24/12/2026. Base: B4 de desarrollo, sin publicación. Datos sintéticos únicamente.

## Correcciones transversales
1. Calendario: una sesión puede contener un ejercicio originalmente previsto, otro que lo sustituye, o un ejercicio no ejecutado. Se distingue fecha prevista, evidencia de ejecución y sesión en curso. Un ejercicio omitido/sustituido no recibe un marcador de ejecución; el sustituto solo se atribuye a la fecha real. En calendario filtrado se indica explícitamente el alcance y se abre el registro concreto cuando corresponde.
2. Identidad: los filtros incluyen también ejercicios del plan original que ya no están configurados y los de rutinas guardadas. Se conservan denominaciones y categorías históricas como alias de una única identidad. El gráfico por ejercicio distingue variantes.
3. Datos antiguos: se excluyen espacios en blanco, booleanos y magnitudes fuera de las escalas de fatiga/esfuerzo y valoración. Se conserva el dato histórico tal como está, sin sobrescribirlo. Cero válido no equivale a dato ausente. Actividades externas indican cobertura y no muestran cero minutos si no consta duración. Fatiga sin tiempos clasificados no implica cero segundos de ejecución. Los indicadores de fatiga inicial/final abren precisamente el conjunto que formó la media.
4. Comparabilidad: una sesión que desactiva la serie temporizada no se trata como la serie original. La llave común de condiciones evita colisiones por separadores de texto y preserva la identidad exacta (no se modifica ningún identificador almacenado). Se aclara la configuración en el selector. Afecta a Evolución, resultados comparables de Biblioteca/Estudio y propuestas de progresión en Plan, con las correspondientes pruebas previas.
5. Periodo inválido: un rango B incorrecto no se presenta como cero sesiones o tiempo y no se puede copiar como comparación. Las barras por día comparten escala incluso con el histórico desplegado.
6. Exportación: los registros antiguos sin sessionId utilizan la misma referencia local de sesión en todos los apartados de una exportación. Se incluyen las correcciones del ejercicio seleccionado, sin incluir las de otros ejercicios. No se asigna retroactivamente identidad persistente a un registro legacy.
7. HTML validado utiliza una clave de memoria local distinta de la prueba B4, y la prueba con ejemplos usa otra. No comparte diario personal ni hace cambios en producción.

## Comprobaciones
- 7 suites históricas, 58 comprobaciones nominales B1–B4 y 9 de validación B4 (67 en total por bloques, además de suites históricas). Una de estas últimas comprueba 100 combinaciones de tiempos, conciliación de sumas y ausencia de mutación. Pruebas anteriores incluyen 240 escenarios de reloj.
- Compilación completa; HTML local idéntico al de dist. Resultados: resultados-b4-validacion.txt, compilacion-b4-validacion.txt.
- Navegador en 390/820 px con tres sesiones de ejemplo. Totales: 261 s ejecución, 264 s descansos, 9 s otros = 534 s totales. Ejercicio sustituido: el cumplimiento del original cambia de 5/33 a 4/33, sin alterar los tiempos totales. Actividad externa sin duración: 0/1 con duración y «—». Fatiga final: 5,5 en dos sesiones; al pulsar el indicador, solo Prueba 2 y Prueba 3 (no Prueba 1 sin fatiga final).
- Calendario: al elegir el original, el día 24 solo tiene marcador planificado y la sesión «Previsto · sin registro ese día»; con el sustituto, el mismo día se marca registrado y «Registrado · no previsto ese día». Comparación con fecha inicial posterior a final: muestra «—» en las celdas B, aviso y botón de copia deshabilitado. Resumen visible y coherente en ambos tamaños.

## Alcance y límites
- Modelo de registro v9, sin nueva migración de esquema ni cambios en producción.
- Validación de desarrollo: no se ha probado sincronización online real, conflicto entre dispositivos, importación de datos personales ni iPhone/iPad físicos.
- Se mantienen los criterios provisionales de B4 (valoración 4–5/5 para máximos satisfactorios; fases temporizadas no equivalen a detección acústica; dinámica prescrita, no medida).
- No se ha verificado el contenido de métodos ni su referencia musical. Sigue siendo B5; se revisará sin inventar referencias y con documentos originales autorizados. No se añaden herramientas sonoras ni IA.
- Siguiente trabajo recomendado: B5 (catálogo común, fichas, variantes, trazabilidad bibliográfica y conexiones con planificación, estudio e historial), previa autorización. Publicación de cualquier versión exige aprobación y copia recuperable.
