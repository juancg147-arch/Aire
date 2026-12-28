# Aire 25 — Periodización multidimensional: cómo construir y adaptar el plan

28/12/2026 · Diseño funcional, no regla activa · #33 · Base de análisis main `4be1f86cf5565cb9cc309fd42945a88109465aa4`. Autor: investigación/diseño ChatGPT; revisión: dirección principal, Claude y Codex según ámbito. Sólo escritura de este documento. No se toca la aplicación.

## 1. Resultado buscado

Juan abre Aire y encuentra una sesión reconocible, con su base técnica habitual, uno o varios desarrollos justificados y descansos. Si dispone de menos tiempo, la misma sesión puede reducirse sin convertirse en una sesión distinta ni generar deuda. Si cambia un mes, se revisa el objetivo, no se resetea todo. La capacidad prioritaria expresada de resistencia/eficiencia se trabaja a través de calidad en situaciones reales, no añadiendo minutos por obligación.

Este documento operacionaliza 20 y 24 (K24-04–08, Q24-04/05/07/08) y los hallazgos AI-03/04/11/12/15 de la auditoría #85. No sustituye sus fuentes ni repite la evidencia. #82 y #85 integrados; #81 integrado. #72, #77, #80 y #83 integrados; #76, #79 y #84 abiertos con observaciones de revisión. #21 no resuelto. El catálogo es trabajo de Codex: sólo se define el contrato de consulta, no fichas, alias ni clasificación.


**Coordinación al cierre:** Codex abrió #88 (inventario de cobertura: 132 identidades, 56 coincidencias exactas de guía, 68 orientativas y 8 sin guía, recuento comunicado, no certificación editorial) y #89 (consulta `libraryProfiles(diary)`, once perfiles piloto y relaciones dirigidas, sin conexión al entrenador). Ambos abiertos sobre la misma base; esperar su revisión/integración antes de consumir el contrato; no duplicar consulta, perfiles ni inventario. La conexión a trainer permanece bloqueada por #84/#21 en #89.

## 2. Unidad de control: una oportunidad que se puede realizar de distintas maneras

La semana calendario organiza la disponibilidad; el microciclo ordena oportunidades pedagógicas; el mesociclo define qué preguntas queremos revisar. No crear un calendario paralelo. Reutilizar sesiones, tandas, rutinas, week.mjs, week-adapt.mjs, week-series.mjs, series-axis.mjs, weekly-summary.mjs. Una oportunidad opcionalmente vinculada a ciclo puede desplazarse o repartirse en dos ejecuciones. Sus estados descriptivos (pendiente/programada, iniciada/pausada, completa, parcial pendiente/resuelta, omitida resuelta) no sustituyen complete existente ni acreditan alcance. No iniciar nuevo esquema sin aprobación D20-A. Un ciclo semanal sigue siendo posible.

Tres fotos: original O, vigente V y realizado R. Las ediciones temporales se aplican sólo a la ocurrencia; guardar rutina requiere acción aparte. El usuario puede resolver una parcial y continuar el orden, reanudarla o moverla. No se cuenta el traslado dos veces. Una sesión libre se conserva fuera del ciclo salvo vínculo explícito. Cerrar el ciclo significa haber decidido qué pasa con las oportunidades, no conseguir todos los objetivos.

## 3. Estructura personal de una rutina

En el editor existente, un rol es una sugerencia de orden, no campo obligatorio ni objetivo de cobertura. Preparación/base, desarrollo con énfasis, comprobación/retorno y opcionales. Se conservan los roles P/D/C/T del 17 como contexto semántico editorial; no duplicarlos si el producto ya expresa la misma función. El rol de una ocurrencia no cambia la intención de una serie (#21). Un retorno puede estar dentro de una base.

| Componente configurable | Candidatos personales, no receta | Qué conservar al adaptar |
|---|---|---|
| Referencia de continuidad/sonido | Friedrich corto diario preferido (#77); notas largas; bending Moreno cuando pertinente | Referencia comprobada, finalidad, contexto. No sustituir automáticamente Friedrich por VC. |
| Flexibilidad y coordinación | Molina hábito según #85; Bai Lin, Colin y Ost I/II como alternativas verificadas, no hábitos inferidos | Tránsito, amplitud, continuidad y regreso deseados; material diferente no equivale por BPM. |
| Digitación y articulación | Clarke, Arban, Gekker o Vizzutti I si unidad confirmada | Pulso/subdivisión, patrón, ligado/picado y criterio. No asumir categoría secundaria cumplida. |
| Registro/resistencia | En patrones conocidos: estabilidad, ataque, matiz, utilización contextual y respuesta dentro de sesión | No prueba de máximos obligatoria; si se cambia dinámica o amplitud, explicarlo. |
| Comprobación | Volver a una condición pertinente de una sesión anterior si Juan quiere | Pregunta, condición y pausa suficientes; no saltar a prioridad universal. |
| Complementos | Práctica mental, lectura, digitación sin instrumento, reflexión o pausa real | Diferenciar modalidad; no contarlos como emisión ni descanso salvo pausa real. |

El conjunto no exige hacer todos los métodos ni todas las familias cada día. En configuración, Juan puede marcar material habitual, preferencia y opcionalidad mediante funciones ya existentes. La interfaz sólo destaca los roles que ayudan a una decisión.

## 4. Generación: ordenar sin inventar dosis

Propuesta funcional, susceptible de aprobación por pasos. Un generador autorizado podría proceder así:

1. Leer fechas/ventanas disponibles, eventos de agenda que Juan haya decidido considerar, sesión activa y rutina elegida. Sin dato de disponibilidad: conservar duración flexible; no asumir 90 minutos exactos.
2. Partir de la última rutina explícita o semana elegida, copiar identidad y parámetros; no entrenar un modelo con frecuencia de uso. Semántica de Friedrich ya integrada. Si no hay rutina, ofrecer configurar/duplicar una existente; no llenar una lista arbitraria.
3. Identificar énfasis que Juan seleccionó o propuestas revisadas. Conservar base que él quiere y elegir candidatos que cumplan objetivo, modalidad, referencia verificada y condición. Si el catálogo no permite determinar equivalencia, mostrar alternativa como diferente, no copiar tempo/ruta. Codex decide representación interna conforme a 22.
4. Insertar en el orden elegido el retorno pertinente, si está aprobado y cabe. Si no, conservar como pendiente elegible; nunca añadir repeticiones por haber perdido un día.
5. Validar presupuesto de agenda por ocurrencia: nominal de ejercicio (con duración de fases y pausas internas incluidas si ya lo están), pausas de bloque, otros tiempos y margen editable. En ausencia de desglose, informar incertidumbre. No sumar pausa dos veces ni sacrificarla para preservar volumen. Sin techo temporal, dejar estimación.
6. Enseñar vista previa: qué permanece, qué cambia, qué no cabe, y por qué. Si dos prioridades compiten, se conserva la elección explícita o se ofrecen dos versiones comparables; no desempate encubierto mediante score. Reordenar manualmente. Aceptación y foto vigente.

Orden de recorte propuesto: primero actividades explícitamente opcionales o repetición accesoria; después reducir alcance o desplazar las demás según objetivo del día y elección de Juan. Mantener el sentido de cada tarea, las pausas configuradas y la preparación pertinente. Si no cabe una tarea entera, una parcial coherente o descanso puede ser mejor alternativa. No reducir los BPM sin recalcular tiempo y no comprimir pausas o densidad silenciosamente. Si sólo cabe una actividad, ofrecer esa opción sin obligación de cubrir base completa. No imponer orden universal de carga. Contexto de fatiga/ensayo puede favorecer una sesión familiar de menor demanda elegida, no se calcula fisiología.

## 5. Ejemplo de microciclo concreto (fixture, no prescripción)

A continuación se usan intervalos hipotéticos, todos en minutos de agenda, no segundos sonados. La suma es exacta.

| Oportunidad | Base habitual | Énfasis / pregunta | Retorno | Pausas/otros | Total |
|---|---:|---|---:|---:|---:|
| A | 15 | Flexibilidad y digitación, 25 | 10 | 10 | 60 |
| B | 15 | Articulación y coordinación, 35 | 10 | 15 | 75 |
| C | 15 | Sonido/matiz y control de registro, 20 | 10 | 15 | 60 |
| D | 20 | Integración técnica conocida, 25 | 10 | 15 | 70 |

Total original 265, cuatro oportunidades. En calendario lunes A, miércoles B, jueves C y sábado D; martes clase, viernes ensayo, domingo descanso (ejemplo, no compromisos reales). Si miércoles dispone de 45 minutos, alternativa B: base 12, énfasis 18, retorno 5, pausas/otros 10 =45. Vigente de ciclo 235; no hay deuda 30. C trasladada al lunes siguiente: sigue siendo la misma C; la semana natural no tiene que cerrar el ciclo. Si R de B fue 38 con cierre parcial, preservar 75/45/38; no inferir 84,4% de contenido ni recuperación. Si vuelve otro día, registrar sólo actividades realizadas; la oportunidad se resuelve una vez.

### Qué cambia en mesociclo

Ejemplo de cuatro revisiones orientativas, no cuatro semanas obligatorias: establecer referencia (revisión 1), variar un eje principal (2), consolidar o regresar (3), revisar y decidir siguiente pregunta (4). Las fases pueden solaparse en distintas capacidades. Juan podría tener articulación en adquisición, flexibilidad en retorno y sonido en referencia durante el mismo ciclo. Si la disponibilidad cae, mantener horizonte flexible y revisar qué tiene sentido, no declarar fase fallida. No aplicar descarga fija; ofrecer menos alcance, mantener tarea más familiar, pausas según necesidad declarada, descanso o reprogramación. No compensar con una sesión más intensa.

## 6. Matriz de énfasis: qué varía sin crear etiquetas contables nuevas

| Dimensión de planificación | Ejemplo de énfasis | Guardarraíl |
|---|---|---|
| Exposición | Tiempo de actividad, duración de notas, series/repeticiones | Distinguir agenda, intervalo instrumental, pausa, no instrumental y desconocido; reloj no mide sonido. |
| Complejidad | Patrón, subdivisión, recorrido, alternancia | Cambio de tarea no es mismo test. |
| Control | Dinámica, regularidad, claridad, retorno al centro | No declarar resultado previsto como alcanzado. |
| Contexto | Orden, pausa, preparación, clase/ensayo | Un evento no cuantifica automáticamente carga. |
| Atención | Qué intenta mejorar hoy | Opcional; no exigir finalidad a todas las series. |

Planificación puede mostrar distribución por primaria y etiquetas complementarias «también trabaja». Lo integrado no añade minutos ni satisface metas por defecto (#29). Escalas/arpegios/intervalos distinguibles en selección, clasificación histórica intacta mientras no haya aprobación. Unidad de meta actual preservada; cualquier nueva meta instrumental temporal es distinta y versionada. Nunca sumar BPM, esfuerzo, amplitud o dificultad en un índice de carga.

## 7. Revisión semanal que desemboca en decisión

Resumen corto: (a) oportunidades resueltas vs previstas, (b) agenda original/vigente/registrada y tiempos clasificados, (c) qué referencias se compararon y qué sigue sin observar, (d) próximos énfasis y una propuesta de ajuste. Si hay registros tardíos o periodo incompleto, marcar alcance, no interpretar ausencia como descanso. No rehacer planes pasados. La pregunta de revisión: «¿Qué conviene mantener, comprobar o cambiar ahora?». No obligar a modificar.

## 8. Requisitos y aceptación

| ID | Requisito propuesto | Fixture verificable | Dependencia |
|---|---|---|---|
| P25-01 | Separar agenda, ciclo y horizonte | A–D, C movida a otra semana, una identidad; sesión libre separada | D20-A, K05 |
| P25-02 | Preservar O/V/R y alcance temporal | B 75→45→38, editar sólo hoy, no rutina ni histórico | K06, V24-05 |
| P25-03 | Base/énfasis/retorno editables | RF habitual sigue en base; Colin candidato no sustituye Molina automáticamente | Q04/Q07; catálogo Codex |
| P25-04 | Presupuesto verificable | 265→235; 12+18+5+10=45; pausa se suma una vez | K04/K07, AI-03 |
| P25-05 | Adaptación no punitiva | Sin tiempo, omitir o mover; al volver disponibilidad no duplicar | B20, V24-04 |
| P25-06 | Distribución sin doble cómputo | 8 min primarios +4 de otro ejercicio=12, secundaria sólo contexto | #29 |
| P25-07 | Cierre y revisión no equivalen a logro | B parcial, C pendiente; cierre administrativo no certifica contenido | #76, AI-04 |
| P25-08 | Revisión flexible de fases | Una capacidad vuelve, otra aprende; ninguna cuota o aumento automático | Q04, bloque 26 |
| P25-09 | Simular antes de aplicar | Recorte editado por Juan vuelve a comprobar presupuesto; revisión obsoleta no aplica | #81, bloque 27 |

## 9. Decisiones y relevo

Aprobado como dirección: amplia base técnica, duración libre, prioridad RF y alcance de edición, descansos configurables, ChatGPT externo, privacidad. Pendiente: definición operativa de ciclo y resolución, roles visibles, forma de meta, contribución secundaria, uso de alcance fuera de resumen, política/parametrización de recortes y nuevas recomendaciones. Propuesta: probar P25-01–05 en una entrega vertical ficticia tras aprobación granular, no construir un planificador nuevo. #76 debe corregir 300 s de pausa que parecían completo; la app no certifica contenido por duración. #84 no usar procedencia agregada ausente si sí hay valores individuales. #79 y #62 guardan continuidad; no usar diario real ni migrar.

Fuentes de gobierno y diseño: AGENTS, CRITERIOS, ROADMAP, #21, #29, #33, 17–24 y auditoría #85; #81 prepara lectura. Sin nueva bibliografía ni afirmación causal. Los ejemplos no son recomendación personal aplicada; no se ejecutó código. Revisar la base antes de implementación. Reversión: descartar PR documental, sin efectos funcionales.
