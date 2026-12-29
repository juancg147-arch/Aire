# Aire 28 — Experiencia diaria: preparar, tocar y revisar sin fricción

28/12/2026 · #33 · Diseño funcional, base main `4be1f86cf5565cb9cc309fd42945a88109465aa4`. Continuación 24–27, auditoría AI-13. No diseños nuevos de marca, código ni pantallas obligatorias. Claude consolida; #80 ya integrado (acción principal Inicio), #77 RF integrado; #76/#84 corregidos, revisados focalmente e integrados. Codex biblioteca.

**Precedencia (revisión 28/12):** [PR #91](https://github.com/juancg147-arch/Aire/pull/91), P1.1–P4.10, consolida las 33 decisiones confirmadas por Juan; #21/#29 tienen resuelta la dirección, aunque siguen abiertos para concreción técnica. El documento #91 aún es un PR, no una regla activa ni autorización de código, esquema, migración, tratamiento de datos reales o publicación. Las propuestas anteriores se subordinan a estas decisiones; no se repiten cuestionarios.

**Estado técnico actualizado antes del relevo (corte anterior main `7a16d7aa8601bf62121ad742b46b1fcbf2039caf`; nueva base #99 `3366077e97ec5d05ef9e91bc2625f6cd2bf40123`):** #76 (30887e0) y #84 (cba06b7), correcciones verificadas en pruebas focales independientes, integrados en main durante esta revisión. La base de diseño sigue siendo 4be1f86; el diff hasta 7a16d7a añadía sólo los cambios de cobertura/procedencia y sus pruebas, sin cambios a estos documentos. No implica publicación ni uso fuera de sus alcances. #76 separa completo/parcial por nota o vuelta, «Solo tiempo» con origen y «Sin medición»; 0 declarado es dato, descartados/omitidos aparte. #84 separa procedencia de tempos trabajados, satisfactorio y tempo único no-comparable; ceros medidos y modalidades según timeSources, sin cambiar criterio legado. Revalidar diff compartido clock.mjs y pruebas pertinentes sobre la base integrada al empezar #98. #79 en d8addb2 corrige por registro atómico la carrera residual de preparaciones (11 grupos y 48 comprobaciones relacionadas comunicadas por Claude); revisión independiente de Codex favorable en la punta d8addb2 (11 grupos check-aire-031 en Node 24/SQLite ficticio, incluidos reintentos, recibos, formato anterior y registro atómico; reproducción adversarial de la carrera antigua), y workflow «Comprobar» completado con éxito en esa misma punta. PR integrado en main (base de #99 3366077); sin Cloudflare/D1 real ni migración. #98 especificó T30-03 sobre main 7a16d7a, con #76/#84 integradas; Juan autorizó el alcance completo (cobertura descriptiva y contexto secundario sin crédito). Claude implementó #99 sobre 3366077, abierto y pendiente de revisión independiente por Codex; sin cambios a complete, métricas o reglas según PR. No duplicar hechos ni conectar perfiles #89 en ese alcance. Véase 30 §2. Claude revisó ambos PR documentalmente (sin contrastar PDF originales): #88, recuento 132/56/68/8 y 19 colecciones, dos ajustes de atribución Bai Lin V y dependencias #76/#84 resueltos según Codex en dbfca1f; #89, once perfiles y relaciones revisados, siete correcciones y matices atendidos según Codex en bed387d, con pruebas focales favorables comunicadas. Ambos siguen abiertos; la revisión de Claude corresponde a las puntas anteriores, verificar las correcciones e integrar antes de consumir el contrato; no duplicar inventario, perfiles ni consulta. Conexión de perfiles al entrenador tras integración de dependencias y autorización técnica correspondiente de #21; #98 ya autorizado en su alcance propio, implementado por Claude en #99 abierto (sin conexión de perfiles).

## 1. El producto visto desde Juan

Entra para tocar, no para administrar un sistema. La ruta normal debe funcionar sin introducir propósito, valoración, facetas, esfuerzo, historial ni propuesta. Si surgen dudas, detalle contextual. Diseño eucalipto, claro, iPhone/iPad. La información que más destaque es **qué toca (sección/estudio/notas o referencia)** y reloj; categoría/técnica más discreta. La representación muestra la referencia al método y la información necesaria de ejecución, no reproduce una partitura protegida ni reconstruye huecos. Si hay pentagrama propio/autorizado existente en notas largas, mantenerlo integrado sin tapar controles; regulador sincronizado a fase de nota y temporizador visible, sin barra redundante.

## 2. Inicio: decidir en segundos

Reutilizar #80. Una acción principal: «Continuar» si hay sesión activa; «Empezar ahora» si próxima planificada; «Estudio libre» o «Planificar» cuando no hay plan. Fecha y semana compacta, nombre, hora opcional, duración/tandas, énfasis si existe, próxima sesión y lista expandible. Para un día corto, acción secundaria «Ajustar tiempo» abre el editor/preview existente; no solicita fatiga si la duda es sólo agenda. Una sesión vacía mantiene acción «Completar sesión» dentro del comportamiento vigente. Si hay propuesta externa pendiente, aviso contextual en lugar habitual; no impedir empezar hasta leerla.

Ejemplo ficticio, sin texto decorativo:

```
 Hoy · jueves
 Sesión técnica — 60 min previstos
 Base habitual · énfasis: flexibilidad
 [Empezar ahora]  Ajustar tiempo
 Próximo: Friedrich breve · referencia verificada
 Ejercicios (4) ▾
 Más tarde: ensayo (agenda)
```

Si no se ha registrado nada no mostrar mensaje «has perdido el día». Si hay dos dispositivos y conflicto, preservar sesión y comunicar estado real, no ofrecer iniciar duplicado sin verificar. La sesión en curso tiene prioridad sobre siguiente recomendación.

## 3. Planificación: agenda y ciclo con una sola fuente

Calendario/listas como hoy. El editor compacto indica rutina/ejercicios, duración y pausas, roles/énfasis aprobados como dirección (P2.1/P3.4), una vez implementados; parámetros frecuentes editables directamente, avanzado común despliega más. Opción de ver ciclo desde calendario, no herramienta separada. Mostrar previsto y vigente después de ajustar; histórico en revisión, no sobrecargar fila. Si pasa 60→40, vista antes/después muestra qué queda, qué se mueve, pausas y alcance «solo hoy». Si el usuario edita una propuesta, recalcular; guardar en rutina es otra acción explícita. Cierre/omisión/reprogramación no generan deuda. Mantener histórico y tiempos primarios sin duplicar; P3.2 aprueba escalas/arpegios/intervalos como capacidades específicas visualmente agrupadas. P3.3 permite mostrar evidencia secundaria pertinente distinta de la etiqueta, sin crédito automático ni conversión de minutos. Mapeo/unidades/regla de crédito pendientes de autorización.

Detalle de propuesta (resumen):

```
 Ajuste para hoy · 60 → 40 min
 Mantener: referencia habitual
 Reducir: alcance del desarrollo
 Mover: comprobación (opcional)
 Pausas: incluidas en 40
 [Revisar y aplicar]  Mantener plan
```

No aparece «Aplicado» antes de recibo. Un cambio de variante entre categorías sin soporte se explica y se hace manualmente si lo desea.

## 4. Estudio: ejercicio actual y próxima acción

Mostrar sección/estudio grande, título del método más pequeño cuando sea complementario, notas o referencia precisa, parámetros esenciales, temporizador destacado, regulador dinámico cuando aplique, control actual (iniciar/pausa/descanso/avanzar/repetir), pequeña vista siguiente. Indicaciones visuales concisas según objetivo (P3.7), separando instrucción original del autor de adaptación pedagógica; no instrucciones extensas repetidas. Intención opcional configurable desde Planificación (P1.1), no campo obligatorio durante Estudio. Para notas largas usar espacio de la barra redundante para regulador animado alineado con tiempo de ejecución; durante pausa se congela y comunica estado, al reanudar retoma. Si dinámicas no aplican no insertar widget sin sentido. Cerrar ejercicio manualmente como ahora; nunca sustituir ese estado por cobertura. No afirmar contenido por reloj (#76 AI-04). Descartado conserva hecho sin acreditarlo. En main actualizado, dentro del resumen #76 (no versión publicada): completo/parcial sólo por nota/vuelta; «Solo tiempo» con origen y «Sin medición» diferenciados, descartados/omitidos aparte y 0 declarado conocido. No usar cobertura como calidad. El tiempo sin instrumento y pausa no equivalen. Ajustar valores rápidos sólo en ocurrencia salvo alcance elegido; fuente e historia preservadas.

En móvil, la hierarquía no debe obligar a desplazarse para el temporizador o acción principal con tamaño normal razonable. En iPad, aprovechar ancho para referencia/control y cola lateral si encajan, sin duplicar interfaz ni pantalla con tablas gigantes. Al rotar, volver de Biblioteca o abrir ajustes, no reiniciar reloj/sesión. Pruebas con nombres largos y pantalla pequeña. No confundir Chromium/WebKit con dispositivo físico.

Ruta habitual:
1. Empezar o reanudar.
2. Ejecutar ejercicio y descansos; acción principal cambia de fase, el avance permanece confirmado por defecto.
3. Editar BPM/duración si necesario; ver alcance de edición.
4. Si hay problema, abrir «Me he atascado» como acceso contextual opcional (propuesta pendiente): anotar dificultad/estrategia existentes, consultar referencia o pedir orientación externa más tarde. No exigir etiquetar cada toma ni enviar datos automáticamente.
5. Cerrar parcial o completo según elección, con resumen acorde al alcance disponible y opción de valoración breve.

## 5. Biblioteca: información proporcional

Buscar por autor, método, estudio, capacidad/faceta o favorito utilizando el trabajo de Codex. Ficha: referencia exacta y estado de localizador, indicación breve de qué se trabaja, acciones estudiar/planificar/crear variante, historial contextual cuando disponible. Fuente y adaptación personal distinguidas. Las alternativas se muestran sólo cuando aportan una acción: p. ej., «otra tarea para tránsito/continuidad», no «equivalente a 96 BPM». No imponer Colin ni reconstruir Ost III; RF y VC separados. Abrir recurso propio sólo si autorizado, si falta mostrar referencia y estado en vez de un falso visor. Al volver a Estudio preservar la fase. No crear catálogo paralelo ni nuevas taxonomías desde UI.

## 6. Evolución: de gráfico a hecho y decisión

Vista inicial: resumen de periodo elegido, tiempo explícito por modalidad/pausas, agenda versus plan, ejercicios/capacidades practicados, resultado comparable cuando existe. El usuario puede tocar una tarjeta/gráfico para abrir historial filtrado y dato fuente. No gráfico global de «nivel». Para progreso técnico, separar «trabajado», «logro puntual», «comparables» y «retorno» conforme dirección #91; hasta autorizar e implementar la proyección, indicar lectura legada con origen y no cambiar métricas. Mezcla de datos se rotula. Si una valoración falta, «sin valorar» (no cero); el dato de 0 medido se muestra. Retorno pendiente no es pérdida. Mostrar una exploración satisfactoria como logro puntual exploratorio, no como consolidación; si vuelve a la misma condición con intención exclusivamente exploratoria, mostrarla en historial sin cerrar la comprobación pendiente. No exigir campos adicionales. No usar #76 en Evolución sin decisión separada de alcance. No doble sumar por «también trabaja». Evidencia secundaria: abrir observación concreta y criterio del objetivo (p. ej. ataque controlado en altura especificada durante una tarea primaria de flexibilidad); no confundir etiqueta con logro. Mostrar una sola vez tiempo por primaria, y evidencia vinculada a la misma serie/ocurrencia; si falta criterio/resultado pertinente, mostrar sólo oportunidad. Crédito calculado pendiente de alcance técnico. El gráfico de tempo permite abrir condición, propósito y fuente, no equiparar fragmentos distintos. Fatiga/sensaciones en eje separado; tendencia no diagnostica.

Un resumen semanal deseable, tras aprobación, podría ser:
- 3 de 4 oportunidades resueltas (2 completas, 1 parcial; 1 pendiente).
- Agenda registrada 130 min de 165 vigentes; 75 intervalos instrumentales, 35 pausas, 15 otros/mental, 5 sin desglose (fixture).
- 96 BPM: 3/3 condición ligada, 112: 1/2 exploratorio; nueva comprobación aún pendiente.
- Próxima decisión: mantener referencia o ajustar una actividad (no obligación). 
No decir 3/4 de objetivos dominados ni 130 min sonados.

**Propuestas y profesor:** exponer lo más relevante primero, sin imponer cupo; las demás mejoras útiles en detalle accesible. Mostrar breve motivo, antes/después, fundamento y origen desplegable y estado aceptada/rechazada/modificada cuando exista; no atribuir eficacia por aceptación. Priorizar una indicación del profesor si está documentada y es pertinente; no inventarla. Al revisar estrategia, enlazar resultado posterior comparable. Guardado de nuevos campos de feedback y permisos requiere autorización técnica independiente.

## 7. Presupuesto de fricción

| Momento | Necesario | Opcional | Nunca obligatorio |
|---|---|---|---|
| Inicio | sesión/acción | énfasis, tiempo disponible | seleccionar cinco objetivos |
| Estudio | ejecutar, cronómetro si se desea, avanzar/cerrar | tempo real, valoración, tentativa/faceta, comentario | cuestionario por toma, grabación, declarar esfuerzo |
| Dificultad | nada si no pide ayuda | nota breve, estrategia, retorno | localizar causa médica o escoger diagnóstico |
| Evolución | leer resumen | filtros, gráfico, historial, revisión | revisar todos pendientes |
| Propuesta externa | si aplica, confirmación de cambios | motivo de rechazar, editar selección | aprobar para estudiar, nuevo historial de feedback sin consentimiento |

Se recoge automáticamente sólo lo conocido por plan/ejecución/reloj; no rellenar intenciones o calidad. Reutilizar modal/editor existente. Configuración de visibilidad personal si se justifica, no múltiples perfiles. El resultado ideal es no aumentar número de acciones del flujo normal respecto de conducta actual (medir con recorrido real, no prometer cifra antes de prueba).

## 8. Estados adversos y accesibilidad

Offline: avisar si sincronización pendiente, no ocultar reloj o referencia disponible; conservar cambios locales según mecanismo actual. Sin internet/PDF: seguir estudio si material conocido, indicar falta de fuente. Propuesta caducada: acción revisar de nuevo, no confirmar a ciegas; si error red, verificar estado/recibo. Texto largo, control táctil y tamaños de texto razonables; iconos con texto para acciones ambiguas. Indicadores con significado textual, no sólo color. Usar jerarquía eucalipto coherente y áreas de interacción no superpuestas. El regulador no anima durante descansos ni cuenta como música generada. Si temporizador no fijo, mostrar cronómetro ascendente existente. Si hay interrupción, reanudar o cerrar conscientemente.

## 9. Requisitos y aceptación (no pruebas ejecutadas)

| ID | Criterio concreto | Reutilizar/gate |
|---|---|---|
| P28-01 | Inicio móvil: Empezar/Continuar visible; sesión vacía conserva acción #80; día libre no bloquea | AgendaViews; no duplicar #80 |
| P28-02 | 60→40, preview y alcance; Inicio/Plan mismo plan; ajuste puntual no plantilla | editor/plan, P25 |
| P28-03 | Nota larga con regulador visible y reloj sincronizado, pausar/reanudar, sin barra redundante | Estudio y reloj, pruebas tiempo |
| P28-04 | Cierre sin valorar y parcial, alcance desconocido sin inferencia | #76 sólo su alcance |
| P28-05 | Regresar de ficha/ajustes/rotación mantiene sesión y reloj | #27 y pruebas offline |
| P28-06 | Buscar/abrir método verificado; acceso ausente marcado; alternativa sin identidad mutada | Biblioteca actual, Codex |
| P28-07 | Gráfico abre registros exactos, cero≠ausente, 96/112 distintos; 116 explore favorable se etiqueta puntual, volver a 96 sólo explore 2/2 no marca retención comprobada ni cierra pendiente | #21/#84, P26 |
| P28-08 | 8+4=12 min; etiqueta sola indica oportunidad, una observación pertinente vinculada puede contribuir a meta de criterio; no duplicar tiempo ni intentos; crédito calculado pendiente | #29 |
| P28-09 | Propuesta vista/editar/rechazar sin bloquear Estudio; error no falso éxito | bandeja P27 |
| P28-10 | Ruta completa en iPhone/iPad físico cuando autorizado; sin acciones obligatorias extra | #27 y gates W1 |

Aprobado: preferencias visuales y navegación, ruta rápida, edición alcance, cierre manual, #80 y #77 dentro de ámbito; #91 P1.1–P1.7 (intenciones/facetas opcionales, dimensiones y retorno), P2.1/P2.4/P2.8, P3.1–P3.8 (capacidades agrupadas, evidencia secundaria, roles, indicaciones concisas, variantes), P4.2–P4.10 (prioridad, memoria, profesor, explicaciones breves, revisión humana). Pendiente técnico: localización y comportamiento de roles/retorno, nueva vista de progresión, mapeo/grupo visual y crédito secundario, acceso contextual «atascado», alcance de cobertura fuera de resumen, representación de propuesta y persistencia. Priorizar un recorrido vertical, no construir pantallas nuevas. Revisión por Juan de comprensión; Codex/Claude pruebas de accesibilidad y estado, sin despliegue. Diseño no certifica comportamiento real.
