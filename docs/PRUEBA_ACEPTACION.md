# Prueba de aceptación integral

Issue [#27](https://github.com/juancg147-arch/Aire/issues/27) (AIRE-009). Reúne **todas** las pruebas personales pendientes de Aire. Datos ficticios.

## Dónde
Aire Pruebas → **Demo**, en la franja superior. Allí siempre es **viernes 25 de diciembre**.

- «Reiniciar», pulsado dos veces, devuelve la semana a su estado inicial. Se puede repetir cualquier paso.
- Haz la lista entera en un dispositivo. En el otro bastan los pasos 4, 10 y 12.
- La franja muestra la versión. Anótala.

## Lista
**🎺 Tu criterio:** solo tú puedes responder. **📱 Dispositivo:** hace falta un iPhone o iPad real, no tu opinión como trompetista.

| Paso | Qué hacer | Qué debe pasar | Qué mirar |
| --- | --- | --- | --- |
| 1 | **Inicio** → «Completar la semana» → «Añadir 5 min» → «Deshacer» | Propone 5 minutos el sábado y nada el domingo | 📱 Se pulsa y se lee bien |
| 2 | Otra vez «Completar la semana». En la sesión omitida, elige «Pasarla a otro día» y pásala al sábado. «Deshacer» | Ofrece dejarla, pasarla o elegir un ejercicio. No habla de minutos que debas | 🎺 ¿Es lo que querrías tras saltarte un día? |
| 3 | **Inicio** → «Preparar» → «Adaptar la sesión de hoy» → 12 minutos. Compara las opciones, elige «Todos, más cortos» y prepara | Cada opción cabe en 12 minutos. El reloj no arranca. La sesión queda «Ajustada · solo hoy» | 🎺 ¿Elegirías alguna? ¿Quita lo que tú quitarías? |
| 4 | **Con la trompeta:** «Siguiente», pulsa «Foco», pon el reloj en marcha y toca un par de minutos | Ejercicio, tempo y reloj a la vista, sin desplazarte. La pantalla no se apaga | 🎺 ¿Se lee desde el atril? ¿Falta o sobra algo al tocar? 📱 Pantalla encendida; si llegas al final, el aviso sonoro |
| 5 | «Salir de Foco» → «Terminar ejercicio»: valora 4, «Se conserva», completa. Después, «Finalizar sesión» → «Finalizar como incompleta» | Se abre el registro. En **Evolución**, «Por comprobar» ya no muestra ese ejercicio | 🎺 ¿Las opciones describen lo que has tocado? |
| 6 | **Evolución** → Periodo «Todo» → «Tiempos y datos» → «Distribución» → agrupar por «Ejercicio» → «Tony Molina». Abre «Por intención y condición» y, dentro, «Comparar dos condiciones» y «Registro, por separado» | 96 BPM comprobado 4 días después; 104 BPM pendiente de comprobar | 🎺 ¿Lo contarías así? ¿Falta algo para decidir qué estudiar? |
| 7 | Más abajo, «Dificultades y estrategias». Después, «Filtros» → «Quitar filtros» y elige «Notas largas ficticias». Por último, **Métodos** → «Tony Molina» → el ejercicio de PDF 31 → «Qué se sabe de este material» | La dificultad que se repite. Una de tres notas llegó a su duración. En Métodos, qué trabaja el material, sin proponer cambiarlo | 🎺 ¿Es cierto y útil lo que dice del ejercicio? |
| 8 | **Plan** → «Planificar semana» → «Revisión semanal» → «Estado por ejercicio» | En exploración, en consolidación o comprobado, sin llamar deuda a lo no tocado | 🎺 ¿Esas palabras corresponden a tu forma de estudiar? |
| 9 | **Métodos** → busca «clark»; luego abre las fichas de Bai Lin, Colin y Stamp | Clarke sale primero. Las fichas nuevas dicen qué trabajan y qué falta por cotejar | 🎺 ¿Coinciden con tus copias y con tu uso? |
| 10 | **Métodos** → «Ejemplo» → «Mi edición y documento»: cambia la edición y guarda. **Ajustes** → «Descargar copia JSON» → «Reiniciar» → restaura la copia → recarga | «Páginas por revisar». Tras restaurar, sigue ahí | 📱 Descarga y selector de archivos de Safari; teclado |
| 11 | «Reiniciar». **Inicio** → «Ver sesión» → «Cambiar fecha» → «Cancelar sesión». Vuelve a «Completar la semana» | Sigue proponiendo solo 5 minutos: no pide los 17 cancelados. Ahora caben el viernes | 🎺 ¿Te parece bien que no vuelvan solos? |
| 12 | Gira el iPad y aumenta el tamaño del texto | Nada se corta | 📱 |

**Cuando se integre [#205](https://github.com/juancg147-arch/Aire/pull/205)**, en el paso 3 abre «Cambiar ejercicio a ejercicio» → «Tempo» y sube el tempo. 🎺 ¿Coincide con tu experiencia lo que dice de la dificultad y del esfuerzo?

### Aparte: la aplicación completa, con los dos dispositivos
En Aire Pruebas, **fuera de la Demo**. Aquí la fecha es la real. Todo es 📱.

| Paso | Qué hacer | Qué debe pasar |
| --- | --- | --- |
| 13 | Añade Aire Pruebas a la pantalla de inicio y ábrela desde el icono | Icono marrón y márgenes correctos. Puede pedir la clave una vez |
| 14 | Pon en marcha una sesión, bloquea el iPhone un minuto y vuelve | El reloj sigue siendo correcto. El aviso suena, también después de una llamada |
| 15 | Escribe una nota en el resultado | El teclado no tapa el campo ni los botones |
| 16 | Activa el modo avión, pausa, reanuda, registra y vuelve a conectar | No se pierde nada y termina en «Al día» |
| 17 | Abre Aire en el iPad | Aparece lo que registraste en el iPhone |

## Cómo responder
En [#27](https://github.com/juancg147-arch/Aire/issues/27), un comentario con el número del paso y lo que pasó. Por ejemplo: «iPad, versión X. 4: el reloj se ve pequeño. El resto, bien». Anota también lo que te hizo dudar, aunque funcione. No hace falta abrir un issue por cada cosa: lo hacen los agentes.

## Lo que ya está automatizado
No hace falta que lo repitas. Se ejecuta en cada PR que lo afecta, en Chromium y WebKit, con tamaños de iPhone y iPad.

| Qué | Comprobación |
| --- | --- |
| Que esta lista se puede hacer y muestra lo que promete (pasos 1 a 8, 10 y 11) | `browser-aire-009-lista.cjs` |
| Semana completa: plan y ejecución, tiempos, copia y restauración | `check-aire-009.mjs`, `browser-aire-009.cjs` |
| Los minutos acortados, omitidos o cancelados no vuelven | `check-aire-058`, `063` y `067` |
| Las opciones caben, no cortan series y no cambian el plan | `check-aire-057.mjs` |
| Qué responde a una comprobación y cuándo se propone subir o bajar | `check-aire-064` y `065` |
| Medidas en pantalla, zonas que se pulsan y texto cortado | `browser-aire-043`, `044`, `053` y `057` |

**No lo cubre nadie más que esta lista:** Safari en un dispositivo real, el sonido, la pantalla encendida mientras tocas y tu criterio musical.

## La semana ficticia
| Día | Caso |
| --- | --- |
| 10 y 14 de diciembre | El mismo ejercicio de Molina dos días: 96 BPM consolidado y comprobado, 104 explorado, facetas de registro y una dificultad repetida |
| 13 de diciembre | Notas largas anotadas nota a nota: una entera, una corta y una sin anotar |
| Lunes | Canto y digitación sin instrumento, y registro agudo |
| Martes | Sesión completa: notas largas con recorrido, una variante, tempo de partida 72 y real 76, sensaciones |
| Miércoles | Sesión omitida |
| Jueves | Sesión parcial: un ejercicio hecho y otro no |
| Viernes | Sesión por hacer, con una comprobación pendiente |
| Sábado | Libre |
| Domingo | Descanso |

Los resultados son inventados: no dicen nada del método real. El documento del método ficticio es un enlace que no carga.

En un ordenador, `npm run aceptacion` genera `outputs/aire-aceptacion.html` con esta misma semana.
