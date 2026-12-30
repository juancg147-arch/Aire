# Planificación y periodización avanzada

AIRE-050 · Issue [#113](https://github.com/juancg147-arch/Aire/issues/113). **Especificación. No cambia la aplicación, no activa reglas y no autoriza campos nuevos.**

Desarrolla las decisiones P2.1 a P2.8, P3.1 a P3.8 y P4.1 a P4.10 ([decisiones](DECISIONES_PEDAGOGICAS.md)), los informes [18](investigacion/18-periodizacion-y-entrenador.md) y [25](investigacion/25-periodizacion-multidimensional.md) a [28](investigacion/28-experiencia-diaria.md), y las tareas T30-06, T30-07 y T30-10 del informe 30 ([PR #97](https://github.com/juancg147-arch/Aire/pull/97), aún abierto).

## En resumen
- **Casi todo existe ya.** Aire reparte varias técnicas por día, guarda el plan original y lo acordado, compara con lo estudiado y simula antes de aplicar.
- **Lo que falla es el significado del tiempo que falta.** Si Juan acorta una sesión a propósito, Aire le propone después «Completar la semana» con esos mismos minutos. Contradice P2.4.
- **«Adaptar la sesión de hoy» también fallaba.** Con 40 minutos disponibles preparaba una sesión de 50, podía cortar una serie y aplicaba reducciones fijas según la fatiga. **Corregido en AIRE-057.**
- **Primera entrega (T30-06), autorizada por Juan el 29/12/2026:** una vista previa con alternativas sustituye ese cálculo, en el mismo sitio y sin guardar nada nuevo.

## 1. Qué existe y qué problema resuelve

| Pieza | Resuelve | Se mantiene | Le falta |
| --- | --- | --- | --- |
| `week.mjs` `proposeWeek` | Repartir los objetivos de la semana en los días libres, con series enteras y pausas | Sí, es la base | Tener en cuenta lo que Juan acordó no hacer |
| `week-adapt`, `home-adapt` | Qué hacer si queda semana y algo no se hizo; aplazar una sesión con aviso de fatiga | El aplazamiento | Trata lo que falta como minutos por recuperar (§2) |
| `session-adjust.mjs` | Ajustar hoy la sesión, en Estudio, viendo antes el efecto. Sustituye a `practice.mjs` `adapt` (AIRE-057) | Sí | Variar tempo, repeticiones y descansos |
| `blocks.mjs` `resize` | Cambiar la duración de un plan en Planificación | Sí | Avisar si una serie ya no cabe |
| `week-balance` | Proponer más prioridad o un tope, según la semana anterior | Sí | «Quedó por debajo del objetivo» es otra lectura de déficit |
| `week-spacing` | Separar en días una técnica elegida | Sí | — |
| `week-technical`, `series-axis` | Cambiar tempo, repeticiones, duración o pausas solo esa semana | Sí | Registro, articulación y dinámica solo como texto |
| `week-series` | Preparar hasta cinco semanas variando **una** técnica | Sí | Varias capacidades a la vez (§9) |
| `week-progression` | Mostrar las últimas semanas por técnica | Sí | Estado por ejercicio: vendrá de la evaluación individual |
| `week-replacement`, `demand` | Cambiar un ejercicio por otro vinculado o valorado, con diferencias | Sí | Decir qué capacidades se pierden |
| `week-comparison`, `weekFacts` | Previsto y realizado, con motivo | Sí, única fuente | Mostrar también lo acordado |
| `personal-goal` | Por técnica: dar prioridad, consolidar o progresar, con un paso propio | Sí | Es la base de los ciclos simultáneos (§9) |
| `begin` (`engine.mjs`) | Guardar `prescription` (original) y `adaptation` (acordado) al empezar | Sí | Nada: ya sirve |

Quedan fuera `trainer.mjs`, `progress.mjs` y la evaluación individual ([#100](https://github.com/juancg147-arch/Aire/issues/100)): esta especificación solo consume lo que devuelvan.

## 2. Comportamiento actual que conviene decidir
Reproducido con datos ficticios. `check-aire-050` lo fija para que nadie lo cambie sin decidirlo. **Las filas «no realizada» y «cancelada» describen lo anterior a AIRE-067:** ahora sus minutos no se piden, y tras una no realizada Aire ofrece dejarla, pasarla a otro día o elegir un ejercicio.

| Caso | Aire hace hoy | Choca con |
| --- | --- | --- |
| Sesión de 40 min acortada a 20 y hecha entera | Hasta AIRE-058, «Menos tiempo» y «Completar la semana» con 20 min. Ahora, ninguna propuesta; desde AIRE-063 tampoco la pide el reparto semanal | Resuelto |
| La misma sesión, no realizada | «Completar la semana» con 40 min | P2.4 |
| La misma sesión, cancelada | Sin propuesta, pero al abrir la semana el reparto vuelve a pedir 40 min | P2.4 |
| 60 min previstos y 40 disponibles (hasta AIRE-057) | 40 de estudio y 10 de pausas: ocupa 50 | P2.4 |
| Una serie que necesita 10 min | Se quedaba en 7, sin aviso (hasta AIRE-057). Con «Cambiar duración» puede quedar en 5 | P2.7 |
| Fatiga inicial de 4 o más, o ensayo cerca (hasta AIRE-057) | Sugería reducir al 65 %, quitar Registro y cambiar las notas largas por otro recorrido | P2.6, P3.5 |
| Fatiga inicial de 7 o más (hasta AIRE-057) | Sugería 15 minutos de recuperación | P2.6 |

**De dónde sale la propuesta.** `observations`, en `week-adapt.mjs`, suma la diferencia entre lo acordado y lo medido en sesiones hechas a medias. Resta la práctica posterior y lo que ya está en la agenda, y propone el resto en los días libres. Lo acortado a propósito (AIRE-058), lo omitido y lo cancelado (AIRE-067) no cuentan. En el reparto, `weekEvidence` los descuenta con `agreed`.

## 3. Distribución semanal
**Principal y secundarias.** Cada minuto pertenece a la técnica principal. «También trabaja» son ocasiones, sin minutos y sin dar nada por cumplido. `periodFacts` ya lo hace así; la planificación usará lo mismo para lo previsto.

> **Flexibilidad** 32 min · 3 días
> **Registro** 5 min · 1 día · también en 4 ejercicios

**Varias capacidades por día.** El reparto actual ya lo permite y no se limita a una o dos. No se añade ningún máximo ni mínimo.

**Énfasis.** Se expresa con lo que ya existe: la prioridad de la técnica en la semana y la de cada ejercicio en la sesión. Un énfasis cambia la atención, no obliga a quitar el resto. No hace falta un campo nuevo.

**Límite conocido.** Una semana preparada admite un ejercicio por técnica. Escalas, arpegios e intervalos comparten técnica y por tanto comparten hueco. En las sesiones editadas a mano no hay límite. Cambiarlo exige modificar lo que se guarda: no se propone ahora.

## 4. Plan y estudio
Tres cantidades, sin restarlas para obtener una deuda:

| | De dónde sale | Ejemplo |
| --- | --- | --- |
| **Previsto** | `prescription` | 60 min |
| **Acordado** | `adaptation`; si no hay, igual que lo previsto | 40 min |
| **Realizado** | `sessionTimes` | 35 min, 8 de ellos de pausas |

- La diferencia entre previsto y acordado es una decisión. Se muestra como tal.
- La diferencia entre acordado y realizado es un hecho. No indica cuánto contenido se hizo: eso lo dice la cobertura.
- Sin porcentaje de cumplimiento.
- Lo añadido, sustituido o hecho otro día se toma de `weekFacts`, con su motivo.

## 5. Más o menos tiempo
El tiempo disponible es de principio a fin, con las pausas entre tandas. Sin dato, no se supone ninguno.

**Menos tiempo.** Aire calcula alternativas y Juan elige o edita:

| Alternativa | Qué hace | Qué no hace |
| --- | --- | --- |
| **Mantener** | Deja la sesión y dice cuántos minutos sobran | — |
| **Menos ejercicios, completos** | Quita enteros los menos prioritarios. La referencia habitual sale la última | No toca tempo, series ni pausas |
| **Todos, más cortos** | Acorta en proporción | No corta ninguna serie con reloj. Si no caben, lo dice |

Ejemplo ficticio de 60 min (50 de estudio y 10 de pausas) con 40 disponibles: la primera deja 30 + 5 y 5 libres; la segunda, 30 + 10.

- La prioridad es la que Juan haya puesto en cada ejercicio. Si no la ha puesto, Aire usa la que deduce por técnica **y lo avisa**.
- Si se vacía una tanda, desaparece con su pausa. Las demás pausas se conservan enteras.

**Más tiempo.** Se muestran los minutos libres. No se añade trabajo ni se recupera nada de otro día.

**Alcance.** Solo hoy. El plan, la rutina y las demás sesiones no cambian.

## 6. Qué se puede variar, y qué pide cada cambio
Dificultad técnica y esfuerzo físico se leen por separado y eje a eje. No se suman ni se compensan.

| Cambio | Dificultad técnica | Esfuerzo físico |
| --- | --- | --- |
| Más tempo | Más | No se sabe. Se dice cuántos pulsos entran en cada repetición |
| Más duración | No se sabe | Más |
| Más repeticiones | Igual | Más |
| Más descanso | Igual | Menos |
| Registro, articulación o dinámica | Solo si Juan lo indica | Solo si Juan lo indica |

- **Aprobada por Juan el 30/12/2026 como orientación contextual** ([#167](https://github.com/juancg147-arch/Aire/issues/167)). No es una medida objetiva ni una regla automática: no calcula, no propone y no cambia ningún plan. El esfuerzo real se conoce después, si Juan lo anota.
- **La fatiga acumulada también puede aumentar la dificultad de ejecución**, incluso donde la tabla dice «Igual». Aire lo recuerda junto a cada cambio, sin deducir cuánto.
- **Dónde se ve:** en «Adaptar la sesión de hoy», al cambiar tempo, duración, repeticiones o descanso de un ejercicio. Los minutos y las notas largas quedan fuera de la tabla.
- **Bajar el tempo no es descargar.** Puede alargar cada nota.
- **Más tempo y menos registro** se muestra como dos cambios. Si van en sentidos opuestos: «mixta».
- **Densidad:** minutos tocando y descansando de la serie prevista. No es una cuenta de ataques.
- **El tamaño del cambio lo escribe Juan.** Aire no propone cifras.
- **Conjunto de la sesión:** se listan los ejercicios que Juan valoró con esfuerzo alto y dónde caen. Sin nota de carga. Lo que no está valorado se dice.

**Menor recuperación.** Se muestra lo que Juan ha indicado y su propio aviso de fatiga, si lo tiene. Opciones del mismo rango: mantener, dejar lo valorado con esfuerzo alto, más descanso, otro día o descansar. Un número alto no reduce nada por su cuenta.

**Descanso más largo de lo previsto.** Se muestra el previsto y el medido, qué queda por hacer y qué cabe todavía. No indica más esfuerzo ni un fallo, y no acorta las pausas siguientes.

## 7. Referencias habituales y sustituciones
- Friedrich corto sigue siendo la referencia. Ninguna alternativa lo cambia sola.
- Para sustituir un ejercicio se muestra: relación que consta, si conserva la técnica principal, capacidades que se pierden y se ganan, diferencias de parámetros y valoración de Juan.
- **Tres relaciones:** variante vinculada; relacionados, sin equivalencia acreditada; sin relación registrada. Ninguna afirma que sean equivalentes.
- Cambiar la referencia habitual, o elegir algo no vinculado, pide un motivo.
- No se copia el tempo ni el recorrido. El historial de cada uno sigue aparte.
- Las relaciones documentadas de la biblioteca se mostrarán como contexto, con su estado de verificación.

## 8. Vista previa
Todo ajuste devuelve lo mismo, sin aplicarlo:

```
preview(sesión, cambios, {available}) → {
  basis, available, before, after: {work, pauses, total}, free, fits,
  items: [{name, action, from, to, needs, complete, changes, demand, main, declared}],
  techniques: [{c, from, to}], secondary: [{capacity, from, to, minutes: null}],
  notes, draft}
```

- **Se ve:** qué permanece, qué cambia, qué no cabe, cuánto ocupa y qué ocasiones se pierden.
- **Editable:** cambiar cualquier valor recalcula todo.
- **Caduca:** si la sesión ha cambiado, no vale.
- **Efecto previsto no es resultado.** Nunca dice que algo vaya a mejorar.
- `draft` es lo que `begin` ya acepta hoy. Al empezar, el original y lo acordado quedan guardados sin ningún campo nuevo.

## 9. Ciclos flexibles (T30-10)
Un ciclo es un periodo con varias preguntas a la vez, no una fase única para todo.

| Capacidad | Objetivo de Juan | Lectura | En la revisión |
| --- | --- | --- | --- |
| Articulación | Progresar | 96 consolidado, 112 explorado | Mantener, variar un eje o comprobar |
| Flexibilidad | Consolidar | Sin volver a comprobar | Comprobar, si cabe |
| Sonido | Consolidar | Comprobado hace 6 días | Mantener |

**Se construye con lo que hay:** ciclos con duración, semanas asociadas y objetivos por técnica con tres modos y paso propio. La columna «Lectura» vendrá de la evaluación individual, por condición y sin estado global.

- **Duración orientativa.** Se puede cerrar antes, alargar o revisar una sola capacidad.
- **Sin fases obligatorias ni descarga por calendario.** Una descarga es una propuesta con motivo.
- **Un cierre no es un logro.** Se cierra decidiendo qué hacer con cada pregunta.
- **Una capacidad no arrastra a otra.** Que una esté lista no cambia el resto.

**Necesitaría datos nuevos, por decidir aparte:** mover una sesión de semana sin salir del ciclo, guardar por qué se cerró una pregunta y recordar propuestas rechazadas (P4.3).

## 10. Puente con el entrenador (T30-07)
ChatGPT lee hechos y propone. Aire calcula el efecto con la misma vista previa. Juan decide.

| Cambio propuesto | Con el contrato actual (v2) |
| --- | --- |
| Minutos (1–120) y tempo (20–300) de un ejercicio sin empezar | Se puede aplicar, tras confirmar |
| Fecha y hora | Se puede aplicar, tras confirmar |
| Quitar, sustituir, repeticiones, descansos, registro, articulación o dinámica | Texto, para hacerlo a mano |

**Diferencia importante.** v2 modifica **el plan**, no solo la sesión de hoy: lo cambiado pasa a ser el original. Por eso un ajuste de «solo hoy» no debe ir por v2, sino por la preparación de Estudio.

**Cada propuesta lleva:** registros citados, motivo breve, mantener como alternativa, vista previa, qué falta por saber y cómo comprobarla. Las indicaciones del profesor van primero y con su nombre.

**No hará:** aplicar solo, repetir una propuesta caducada, convertir una sesión omitida en trabajo pendiente ni deducir una preferencia de un rechazo.

## 11. Transición de los minutos pendientes
Nada de esto cambia sin aprobación. Orden propuesto, un paso por PR y cada uno reversible:

| Paso | Cambio | Riesgo |
| --- | --- | --- |
| **0. Ver** | Comparar la lectura actual y la nueva, con datos ficticios | Ninguno |
| **1. Acuerdos** | Lo acortado a propósito deja de contar como «Menos tiempo» | Bajo: solo desaparece esa propuesta |
| **2. Omitidas** · hecho en AIRE-067 | «Completar la semana» pasa a «Sesión no realizada»: dejarla, pasarla a otro día o elegir un ejercicio. Sin minutos sumados. Inicio lo ofrece solo el día en que se marca; después, en «Adaptar lo que queda de semana» | Medio: cambia Inicio y Planificación |
| **3. Textos** | Retirar «min pendientes», «minutos por recuperar» y similares | Bajo |
| **4. Reparto** · hecho en AIRE-063 y AIRE-067 | La semana no vuelve a llenarse hasta el objetivo con lo acortado a propósito, omitido o cancelado, salvo que Juan suba el objetivo o añada minutos | Medio. `load-trend` sigue comparando con el objetivo completo |

Se conservan el aplazamiento por fatiga, los objetivos guardados y poder añadir minutos a mano.

## 12. Entregas

| N.º | Entrega | Depende de | Necesita de Juan |
| --- | --- | --- | --- |
| **6A** | Vista previa en «Adaptar la sesión de hoy»: tiempo disponible y minutos por ejercicio, sin umbrales fijos ni orientación de esfuerzo | — | Autorizada el 29/12 · AIRE-057 |
| 6B | Paso 1 de la transición: los acuerdos no son deuda | — | Autorizada el 29/12 · AIRE-058 |
| 6C | Descanso prolongado y tiempo que queda, dentro de Estudio | 6A, diseño | Aprobar |
| 6D | Pasos 2 a 4 de la transición | 6B | Aprobar cada uno |
| 6E | Previsto, acordado y realizado en la comparación semanal | 6B | — |
| 7A | Calcular el efecto de una propuesta externa antes de decidir | 6A y evaluación 1A | Alcance de T30-07 |
| 10A | Resumen de ciclo con varias capacidades, solo lectura | Evaluación individual, entrega 5 | Alcance de T30-10 |
| 10B | Datos nuevos del ciclo y de las decisiones | 10A y [#62](https://github.com/juancg147-arch/Aire/issues/62) | Cambio de datos |

**Archivos de 6A:** `app/session-adjust.mjs` (nuevo, desde el prototipo) y el bloque `Adapt` de `practice.tsx`. `adapt` y `recommend` ya no se usan en la aplicación; quedan solo para las pruebas anteriores.

**Vuelta atrás de 6A:** revertir el PR. No hay datos nuevos: las sesiones ya empezadas usan `adaptation`, que Aire guarda hoy.

## 13. Casos de aceptación

| Caso | Se exige | Estado |
| --- | --- | --- |
| 60 → 40 y 35 | Cabe con sus pausas; ninguna serie cortada; original intacto | Probado en el prototipo |
| 60 → 90 | 30 min libres, nada añadido | Probado |
| Menor recuperación | Opciones, sin reducción automática; más descanso ocupa más tiempo y se ve | Probado |
| Más tempo y menos registro | Dos ejes; «mixta» si Juan indica el sentido; físico sin determinar | Probado |
| Descanso 5 → 12 min | 420 s de más, a la vista; lo empezado no se toca | Probado |
| Secundaria sin evidencia | Terminar con un 5 no acredita nada; sin minutos | Probado |
| Sustitución funcional | «Sin equivalencia acreditada»; pérdidas a la vista; tempo no heredado | Probado |
| Sesión omitida | Cero minutos añadidos; tres opciones | Probado; en la aplicación, AIRE-067 |
| Recorte acordado, hecho entero | 60 / 40 / 40, sin propuesta posterior | Probado; en la aplicación, 6B |
| **T30-07** · propuesta de quitar un ejercicio | Texto y vista previa; no se aplica por v2 | Por escribir |
| T30-07 · la sesión cambió tras proponer | Caducada; no se aplica ni se repite | Por escribir |
| T30-07 · solo exploración a 116 | No se propone subir desde 96 | Con 1A |
| T30-07 · indicación del profesor contraria | Se muestran ambas; la suya, primero | Por escribir |
| **T30-10** · tres capacidades en estados distintos | Sin fase común; cada una con su pregunta | Con la entrega 5 |
| T30-10 · semana con menos tiempo | El ciclo sigue; ninguna capacidad «fallida» | Por escribir |
| T30-10 · ciclo cerrado con una pregunta sin comprobar | Se conserva como no comprobada, no como pérdida | Por escribir |
| T30-10 · dos semanas de descanso | Sin retroceso deducido ni trabajo doble al volver | Por escribir |

## 14. Decisiones para Juan
1. **6A. Autorizada el 29/12/2026.** Cambiar el cálculo de «Adaptar la sesión de hoy» por la vista previa, y retirar de ahí los umbrales de 4 y 7, el 65 % y los 15 minutos.
2. **6B. Autorizada el 29/12/2026.** Lo que acortas a propósito deja de proponerse después.
3. **Orientación de §6.** ¿Es correcta la tabla de dificultad y esfuerzo? **Aprobada el 30/12/2026**, como contexto.
4. **Al faltar tiempo,** ¿basta con ofrecer las dos alternativas, o quieres que una aparezca primero?

Recomendación: aprobar 1 y 2 juntas. Sin la segunda, cada ajuste aceptado seguiría generando una propuesta de recuperarlo.

## 15. Sin comprobar
- iPhone e iPad reales, y el diario de Juan.
- Que la orientación de §6 coincida con cada ejercicio concreto: Juan la ha aprobado como contexto, no como medida.
- La mayoría de ejercicios no tiene esfuerzo valorado. La opción de menor recuperación será útil a medida que los valore.
