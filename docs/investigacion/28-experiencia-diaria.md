# Aire 28 — Experiencia diaria: preparar, tocar y revisar sin fricción

28/12/2026 · #33 · Diseño funcional, base main `4be1f86cf5565cb9cc309fd42945a88109465aa4`. Continuación 24–27, auditoría AI-13. No diseños nuevos de marca, código ni pantallas obligatorias. Claude consolida; #80 ya integrado (acción principal Inicio), #77 RF integrado; #76/#84 aún revisados. Codex biblioteca.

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

Calendario/listas como hoy. El editor compacto indica rutina/ejercicios, duración y pausas, roles/énfasis si se aprobaron; parámetros frecuentes editables directamente, avanzado común despliega más. Opción de ver ciclo desde calendario, no herramienta separada. Mostrar previsto y vigente después de ajustar; histórico en revisión, no sobrecargar fila. Si pasa 60→40, vista antes/después muestra qué queda, qué se mueve, pausas y alcance «solo hoy». Si el usuario edita una propuesta, recalcular; guardar en rutina es otra acción explícita. Cierre/omisión/reprogramación no generan deuda. Mantener unidad de categoría y «también trabaja» informativo #29.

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

Mostrar sección/estudio grande, título del método más pequeño cuando sea complementario, notas o referencia precisa, parámetros esenciales, temporizador destacado, regulador dinámico cuando aplique, control actual (iniciar/pausa/descanso/avanzar/repetir), pequeña vista siguiente. Indicaciones visuales de qué hacer, no instrucciones extensas repetidas. Para notas largas usar espacio de la barra redundante para regulador animado alineado con tiempo de ejecución; durante pausa se congela y comunica estado, al reanudar retoma. Si dinámicas no aplican no insertar widget sin sentido. Cerrar ejercicio manualmente como ahora; nunca sustituir ese estado por cobertura. No afirmar contenido por reloj (#76 AI-04). Descartado conserva hecho sin acreditarlo. El tiempo sin instrumento y pausa no equivalen. Ajustar valores rápidos sólo en ocurrencia salvo alcance elegido; fuente e historia preservadas.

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

Vista inicial: resumen de periodo elegido, tiempo explícito por modalidad/pausas, agenda versus plan, ejercicios/capacidades practicados, resultado comparable cuando existe. El usuario puede tocar una tarjeta/gráfico para abrir historial filtrado y dato fuente. No gráfico global de «nivel». Para progreso técnico, separar «trabajado», «logro puntual», «comparables» y «retorno» sólo una vez aprobada semántica #21; hasta entonces indicar la lectura legada con su origen y no cambiar métricas. Mezcla de datos se rotula. Si una valoración falta, «sin valorar» (no cero); el dato de 0 medido se muestra. Retorno pendiente no es pérdida. No usar #76 en Evolución sin decisión separada de alcance. No doble sumar por «también trabaja». El gráfico de tempo permite abrir condición, propósito y fuente, no equiparar fragmentos distintos. Fatiga/sensaciones en eje separado; tendencia no diagnostica.

Un resumen semanal deseable, tras aprobación, podría ser:
- 3 de 4 oportunidades resueltas (2 completas, 1 parcial; 1 pendiente).
- Agenda registrada 130 min de 165 vigentes; 75 intervalos instrumentales, 35 pausas, 15 otros/mental, 5 sin desglose (fixture).
- 96 BPM: 3/3 condición ligada, 112: 1/2 exploratorio; nueva comprobación aún pendiente.
- Próxima decisión: mantener referencia o ajustar una actividad (no obligación). 
No decir 3/4 de objetivos dominados ni 130 min sonados.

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
| P28-07 | Gráfico de comparación abre registros exactos, cero≠ausente, 96/112 distintos | #21/#84, P26 |
| P28-08 | 8+4=12 min; secundaria visible informativa, sin meta duplicada | #29 |
| P28-09 | Propuesta vista/editar/rechazar sin bloquear Estudio; error no falso éxito | bandeja P27 |
| P28-10 | Ruta completa en iPhone/iPad físico cuando autorizado; sin acciones obligatorias extra | #27 y gates W1 |

Aprobado: preferencias visuales y navegación, ruta rápida, edición alcance, cierre manual, #80 y #77 dentro de ámbito. Pendiente: mostrar roles y retorno, nueva vista de progresión, distinción secundaria en otras vistas, acceso contextual «atascado», extensión de cobertura y detalles de propuesta. Priorizar un recorrido vertical, no construir pantallas nuevas. Revisión por Juan de comprensión; Codex/Claude pruebas de accesibilidad y estado, sin despliegue. Diseño no certifica comportamiento real.
