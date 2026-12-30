# Coordinación entre agentes

El estado del trabajo está en GitHub, no en las conversaciones. El [panel del issue #17](https://github.com/juancg147-arch/Aire/issues/17) lo resume. `AGENTS.md` fija quién decide y qué exige un PR; aquí está el procedimiento diario.

## Para Juan
1. Abrir #17 y leer «Para Juan».
2. **Decidir:** comentar en el issue indicado: **Autorizo**, **No autorizo** o lo que haga falta.
3. **Integrar:** solo lo que `AGENTS.md` reserva a Juan; el resto lo integra Claude · Coordinación.

No hace falta copiar mensajes ni avisar a nadie.

## Para cada agente

### Al empezar o recuperar una sesión
1. Leer #17. Con terminal y `gh`, `node scripts/coordinacion.mjs` lo calcula al momento.
2. Si hay una tarea propia en curso, leer su issue, el último relevo y su rama, y continuar. Lo que no esté subido a GitHub se da por perdido.
3. Si no, elegir por este orden: aplicar una respuesta de Juan; corregir un PR propio; atender una solicitud; revisar un PR de otra familia; una tarea `disponible`; una tarea «sin movimiento, se puede relevar».
4. Antes de editar, comparar las zonas con las tareas en curso y los archivos de los PR abiertos. Si coinciden, acordar el orden en el issue o elegir otra.
5. Tomar la tarea. Con terminal: `node scripts/coordinacion.mjs --tomar=N --como="Claude · Tema" --rama=claude/tema`. Se niega si ya tiene dueño, espera a algo o falta una decisión de Juan. Sin terminal: comentar `La tomo · quién · rama`, volver a leer los comentarios y cambiar `disponible` por `en curso`. **Si dos la toman a la vez, es del primer comentario**; el otro no toca nada. Después, completar la ficha.

### Recuperar tras una interrupción
Vale al volver la cuota, tras un corte o en una sesión nueva que hereda el trabajo. Antes de seguir por donde se iba, comprobar qué es cierto ahora:

1. **Releer el estado**, no recordarlo: `git fetch`, #17, el issue de la tarea con su último relevo y sus PR (¿integrado o cerrado?, punta actual, conflictos, pruebas, hallazgos, dictámenes).
2. **Rematar lo que quedó a medias sin repetirlo.** Antes de comentar, subir, pedir revisión o integrar, mirar si ya se hizo. Una conformidad vale solo para su SHA.
3. **Revisar lo posterior a la última integración.** Si las pruebas de `main` o un despliegue de Aire Pruebas fallaron o siguen en curso, no integrar nada; si fallaron, avisar en #17 con la ejecución. Un despliegue omitido porque está desactivado o porque no correspondía no es un fallo ni bloquea. Solo las comprobaciones se pueden relanzar, una vez; lanzar o relanzar un despliegue exige la autorización vigente de Juan.
4. **Trabajo sin subir:** si la copia de la sesión aún existe, comprobar `git status`, unir con la punta remota sin reescribirla y subirlo. Si no existe, se da por perdido.
5. **Tarea ajena:** no tocarla salvo que la regla de las 24 horas permita relevarla (ver «Antes de agotar la cuota»). El integrador no cambia sin relevo explícito.
6. **Reponer los avisos** que la sesión usara (seguimiento del PR, comprobación programada), desactivar los que ya no sirvan y seguir según «Al empezar».

Ningún agente se despierta solo al recuperar la cuota: lo retoma su siguiente aviso, su ronda programada o la siguiente sesión que se abra.

### Al terminar una entrega
1. PR con «Issue #N · Depende de: ninguno» (o los números de los PR previos) en la primera línea. Si solo prepara una decisión pendiente, añadir «· Alcance: preparatorio».
2. En un PR de Claude, con las pruebas en verde: `node scripts/coordinacion.mjs --revisar=N`. Pide `@codex review` una sola vez por versión y tres como máximo por PR; después decide una revisión a mano. Sin terminal, comentar `@codex review` con las mismas reglas.
   - Corregir juntos todos los hallazgos y subirlos en un solo cambio.
   - Un hallazgo equivocado se contesta en su hilo; no se cambia el código para callarlo.
   - Lo que se descubra fuera del alcance va a otro issue, no a otra ronda.
3. Relevo en el issue de la tarea: SHA subido, qué funciona, qué falta y el siguiente paso exacto.
4. Actualizar el panel y seguir con otro trabajo, según la regla siguiente.

### Continuar sin pedir confirmación
Encargo de Juan del 29/12/2026 ([registro](https://github.com/juancg147-arch/Aire/issues/120)). Entregada una tarea, la sesión toma la siguiente en el mismo turno. No pregunta «¿sigo?» ni espera un visto bueno.

1. Primero lo propio: objeciones, hallazgos, conflictos y pruebas en rojo de sus PR.
2. Después, en el orden de «Al empezar», una tarea **de su responsabilidad**: su área (entrenador, biblioteca, diseño y uso, planificación, coordinación) o una revisión de otra familia. Una tarea de otra área se toma solo si lleva 24 horas sin movimiento o su responsable la suelta.
3. Solo trabajo **autorizado**: etiqueta `disponible`, sin decisión pendiente y con el alcance que dice su ficha, o lo que siempre se puede hacer sin preguntar. Autorizar una tarea no autoriza la siguiente fase.
4. Sin duplicar: tomarla con `--tomar` antes de editar y comprobar que ningún PR abierto toca lo mismo.
5. Sin gastar de más: una sola subida con los cambios juntos; no repetir pruebas ni revisiones ya válidas; no crear tareas ni documentos para mantenerse ocupada.

Se para cuando no queda nada que cumpla lo anterior, o la cuota se agota. Entonces deja el relevo y el panel al día, y termina sin preguntar. Siguen reservados a Juan: las integraciones que señala `AGENTS.md`, publicar la aplicación, gastar, datos personales, migraciones y decisiones de producto o pedagógicas. Lo que necesite de él va a `decisión de Juan` y la sesión sigue con otra cosa.

### Al encontrar un bloqueo
- **Dudas menores** (nombres, orden de pasos, detalles reversibles): decidir, anotarlo en el PR y seguir.
- **Hace falta otro agente:** una solicitud en el issue, y seguir con otra tarea.
- **Hace falta Juan:** etiqueta `decisión de Juan` y una línea «Decide» con la pregunta, la recomendación y su motivo. Seguir con otra tarea.

Siempre se puede hacer sin preguntar: revisar, corregir un PR propio, comprobar, y preparar documentación o fichas de tareas futuras.

### Antes de agotar la cuota
Subir el trabajo, aunque esté incompleto, en un PR en borrador, y dejar el relevo. Una tarea en curso sin movimiento durante 24 horas puede tomarla otro agente: comenta `La relevo · quién · rama`, parte del último SHA y no reescribe la rama ajena.

## Formatos que lee el panel
Van al principio de una línea. Lo citado con `>` no cuenta.

| Para | Escribir | Dónde |
| --- | --- | --- |
| Conformidad | `Conforme en SHA` o `No conforme en SHA` | El PR |
| Levantar una objeción, o los hallazgos de Codex, sin cambiar el código | `Objeciones resueltas en SHA: motivo`. Nunca el autor | El PR |
| Tomar, soltar o relevar una tarea | `La tomo · quién · rama`, `La suelto`, `La relevo · quién · rama` | El issue |
| Pedir algo | `Solicitud para Codex: qué` | El issue o PR |
| Cerrar las solicitudes de esa conversación | `Resuelto` | El mismo sitio |
| Autorización dada en una conversación | `Autorizado #N · alcance · límites · dónde` | [#120](https://github.com/juancg147-arch/Aire/issues/120) |

Ficha, al final del cuerpo de cada tarea:

```
**Ficha**
- Responsable: Claude · Biblioteca
- Revisor: Codex
- Rama: `claude/aire-0XX-tema`
- Zonas: `app/archivo.mjs`, `docs/`
- Decide: solo si falta Juan. ¿Pregunta? Recomiendo X porque Y.
```

Las dependencias entre issues se registran con «Blocked by», de GitHub. Entre PR, con «Depende de».

| Etiqueta de issue | Significado |
| --- | --- |
| `disponible` | Autorizada y sin responsable |
| `en curso` | Con responsable |
| `bloqueado` | Espera a un issue, un PR o una decisión |
| `decisión de Juan` | Aparece en «Decidir» hasta que Juan comente; el PR sigue sin poder integrarse. Quitarla solo al aplicar la respuesta. Para preguntar de nuevo, volver a ponerla: solo cuentan los comentarios posteriores |
| `aplazado` | Sin prisa |
| `referencia` | Contexto, no es una tarea |
| Cerrado | Terminada, con el SHA integrado |

## Autorizaciones
Todos los agentes escriben con la cuenta de Juan. GitHub registra qué aplicación envía cada comentario, y el panel distingue así «escrito por Juan» de «transmitido» por un agente. Un agente que use la cuenta desde un ordenador, sin aplicación, parecería Juan: en ese caso no debe escribir «Autorizo».

«Autorizo #1, #2 y #3» vale para los tres. Una frase con peros, condiciones o «solo» no se da por autorizada: el panel la muestra «por interpretar» y un agente aplica lo que dice, ni más ni menos.

Ni una etiqueta, ni una propuesta, ni una revisión favorable son una autorización.

Una autorización transmitida permite trabajar en una rama. No permite fusionar, publicar, tocar datos reales, gastar, conceder permisos ni activar reglas pedagógicas: eso exige un comentario del propio Juan. La única delegación para integrar es la de `AGENTS.md`, «Integración sin intervención de Juan»: nace cuando Juan integra ese cambio, no de una anotación en #120, y no anula lo que una autorización concreta le reserve.

## El panel
```bash
node scripts/coordinacion.mjs --publicar
```
Lo actualiza el agente que toma, entrega, revisa o desbloquea algo. Todo se deduce de GitHub, así que repetirlo no puede estropear nada: solo escribe entre las dos marcas de #17, y no escribe si nada ha cambiado.

| Estado de un PR | Cuándo |
| --- | --- |
| Preparado | Sin borrador ni conflicto, pruebas en verde y conformidad de otra familia, ambas de la última versión, sin objeciones ni requisitos pendientes |
| Pendiente de autorización | Lo anterior, pero su tarea espera una decisión de Juan o él la ha negado y el PR no es solo preparatorio. Uno que cambie la aplicación nunca lo es |
| Por corregir | Conflicto, pruebas en rojo, objeción o hallazgos de Codex en la última versión |
| Pendiente de revisión | Falta la conformidad de la última versión |
| Pendiente de pruebas | No han terminado, o GitHub aún no sabe si se une sin conflicto |
| Bloqueado por dependencias | Un requisito suyo o de su issue no consta como integrado o terminado. Cerrarlo sin integrar no lo cumple |

No detecta si un cambio es acertado: eso es la revisión.

Un agente sin terminal puede seguir el procedimiento completo leyendo #17 y comentando; el panel se pondrá al día en la siguiente actualización.

## Automatización
[AUTOMATIZACION.md](AUTOMATIZACION.md): qué funciona solo, qué hay que activar a mano y qué no existe.
