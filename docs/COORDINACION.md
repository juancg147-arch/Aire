# Coordinación entre agentes

El estado del trabajo está en GitHub, no en las conversaciones. El [panel del issue #17](https://github.com/juancg147-arch/Aire/issues/17) lo resume. `AGENTS.md` fija quién decide y qué exige un PR; aquí está el procedimiento diario.

## Para Juan
1. Abrir #17 y leer «Para Juan».
2. **Decidir:** comentar en el issue indicado: **Autorizo**, **No autorizo** o lo que haga falta.
3. **Integrar:** fusionar los PR de la lista, en su orden.

No hace falta copiar mensajes ni avisar a nadie.

## Para cada agente

### Al empezar o recuperar una sesión
1. Leer #17. Con terminal y `gh`, `node scripts/coordinacion.mjs` lo calcula al momento.
2. Si hay una tarea propia en curso, leer su issue, el último relevo y su rama, y continuar. Lo que no esté subido a GitHub se da por perdido.
3. Si no, elegir por este orden: aplicar una respuesta de Juan; corregir un PR propio; atender una solicitud; revisar un PR de otra familia; una tarea `disponible`; una tarea «sin movimiento, se puede relevar».
4. Antes de editar, comparar las zonas con las tareas en curso y los archivos de los PR abiertos. Si coinciden, acordar el orden en el issue o elegir otra.
5. Para tomar la tarea: cambiar `disponible` por `en curso`, completar la ficha y comentar «La tomo» con la rama. Volver a leer los comentarios: si dos la toman a la vez, se la queda el primero.

### Al terminar una entrega
1. PR con «Issue #N · Depende de: ninguno» (o los números de los PR previos) en la primera línea.
2. En un PR de Claude, comentar `@codex review`: Codex lo revisa en unos minutos. Resolver lo que encuentre antes de pedir la conformidad, y no repetirlo en cada cambio pequeño: tiene un límite de uso.
3. Relevo en el issue de la tarea: SHA subido, qué funciona, qué falta y el siguiente paso exacto.
4. Actualizar el panel y elegir otro trabajo.

### Al encontrar un bloqueo
- **Dudas menores** (nombres, orden de pasos, detalles reversibles): decidir, anotarlo en el PR y seguir.
- **Hace falta otro agente:** una solicitud en el issue, y seguir con otra tarea.
- **Hace falta Juan:** etiqueta `decisión de Juan` y una línea «Decide» con la pregunta, la recomendación y su motivo. Seguir con otra tarea.

Siempre se puede hacer sin preguntar: revisar, corregir un PR propio, comprobar, y preparar documentación o fichas de tareas futuras.

### Antes de agotar la cuota
Subir el trabajo, aunque esté incompleto, en un PR en borrador, y dejar el relevo. Una tarea en curso sin movimiento durante 24 horas puede tomarla otro agente: comenta que la releva, parte del último SHA y no reescribe la rama ajena.

## Formatos que lee el panel
Van al principio de una línea. Lo citado con `>` no cuenta.

| Para | Escribir | Dónde |
| --- | --- | --- |
| Conformidad | `Conforme en SHA` o `No conforme en SHA` | El PR |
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
| `decisión de Juan` | Aparece en «Decidir» hasta que Juan comente. Quitarla al aplicar la respuesta. Para preguntar de nuevo, volver a ponerla: solo cuentan los comentarios posteriores |
| `aplazado` | Sin prisa |
| `referencia` | Contexto, no es una tarea |
| Cerrado | Terminada, con el SHA integrado |

## Autorizaciones
Todos los agentes escriben con la cuenta de Juan. GitHub registra qué aplicación envía cada comentario, y el panel distingue así «escrito por Juan» de «transmitido» por un agente. Un agente que use la cuenta desde un ordenador, sin aplicación, parecería Juan: en ese caso no debe escribir «Autorizo».

Una autorización transmitida permite trabajar en una rama. No permite fusionar, publicar, tocar datos reales, gastar, conceder permisos ni activar reglas pedagógicas: eso exige un comentario del propio Juan.

## El panel
```bash
node scripts/coordinacion.mjs --publicar
```
Lo actualiza cualquier agente al terminar. Todo se deduce de GitHub, así que repetirlo no puede estropear nada. Solo escribe entre las dos marcas de #17. «Integrar» exige: sin borrador ni conflicto, pruebas en verde y conformidad de otra familia, ambas de la última versión, y ningún requisito abierto, ni suyo ni de su issue. Si la tarea tiene una decisión pendiente, lo avisa junto al PR. No detecta si un cambio es acertado: eso es la revisión.

Un agente sin terminal puede seguir el procedimiento completo leyendo #17 y comentando; el panel se pondrá al día en la siguiente actualización.

## Qué se puede automatizar
Consultado el 29/12/2026.

| Mecanismo | Qué hace solo | Qué necesita de Juan | Límites |
| --- | --- | --- | --- |
| [Tareas programadas de Claude Code](https://code.claude.com/docs/en/routines) | Una sesión se reanuda o empieza a una hora, como mucho cada hora | Nada, si la crea una sesión | Gasta la cuota del plan |
| Las mismas, por eventos de GitHub | Empezar una sesión nueva al cambiar un PR o un issue, también por una etiqueta | Crearla en la web | No figura entre los eventos el comentario en un issue |
| [Corrección automática de PR](https://code.claude.com/docs/en/claude-code-on-the-web) de Claude Code | La sesión recibe revisiones y fallos de pruebas, y corrige | Nada, o activarla en la sesión | No avisa si `main` avanza |
| [Revisión de Codex](https://learn.chatgpt.com/docs/third-party/github) | Revisar un PR al comentar `@codex review`, también si lo escribe un agente. **Comprobado en #125** | Nada. Para que revise todos los PR al abrirse, activarlo en los ajustes de Codex | Tiene su propio límite de uso. No sustituye el «Conforme en SHA» |
| [Tareas programadas de ChatGPT y Codex](https://learn.chatgpt.com/docs/automations) | Volver a una conversación a una hora; por actividad de un PR, en web y móvil | Crearlas en cada cuenta | Con proyecto local, el ordenador debe estar encendido |
| [Dependencias de issues](https://docs.github.com/en/rest/issues/issue-dependencies) | Mostrar qué bloquea a qué | Nada | Solo entre issues |
| GitHub Actions | Podría refrescar el panel | — | Descartado: gasta los minutos que necesitan las pruebas |
| Acción `@claude` en GitHub | Responder a menciones | Guardar una credencial en el repositorio | Descartado |

**Sigue siendo manual:** las decisiones, las fusiones, la publicación, la prueba en iPhone y iPad, y volver a abrir una sesión de ChatGPT o Codex que no tenga tarea programada. No consta que ninguna sesión se reanude sola al recuperar la cuota: hace falta una tarea programada posterior o abrirla.
