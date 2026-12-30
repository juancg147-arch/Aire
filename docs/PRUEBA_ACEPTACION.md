# Prueba de aceptación integral

Issue #27 (AIRE-009). Una semana ficticia, mirada en viernes, recorre juntas las novedades. Todo el contenido es inventado.

| Día | Caso |
| --- | --- |
| Lunes | Canto y digitación sin instrumento, y registro agudo |
| Martes | Sesión completa: notas largas con recorrido, una variante, tempo de partida 72 y real 76, sensaciones |
| Miércoles | Sesión omitida |
| Jueves | Sesión parcial: un ejercicio hecho y otro no |
| Viernes | Sesión por hacer, con una comprobación pendiente |
| Sábado | Libre: admite lo que falta |
| Domingo | Descanso |

Varios ejercicios trabajan más de una capacidad (AIRE-010). El documento del método ficticio cambia de edición durante la prueba.

## Cómo repetirla
| Comando | Qué comprueba |
| --- | --- |
| `node scripts/check-aire-009.mjs` | Plan y ejecución, tiempos, adaptación, estudio, Biblioteca, varias capacidades, copia y restauración |
| `npm run aceptacion` | Genera `outputs/aire-aceptacion.html`, la aplicación con esta semana |
| `node scripts/browser-aire-009.cjs` | El recorrido en pantalla en tamaños de iPhone, iPad y ordenador. Necesita Playwright |

## Prueba de Juan en iPhone y iPad
En **Aire Pruebas** (franja marrón «Prueba · datos ficticios»), nunca en la aplicación real. Anotar el commit de la franja. Mientras dura la prueba no se integra nada y nadie usa «Reiniciar».

**Preparar.** `node scripts/escenario-prueba.mjs AAAA-MM-DD`, con la fecha del día de la prueba, genera la copia ficticia. Ajustes → Restaurar una copia de Aire. Reemplaza solo el diario ficticio; «Reiniciar» recupera los ejemplos.

1. **Inicio:** hoy figura «Hoy ficticio», 50 min y 3 ejercicios.
2. **Adaptar:** Preparar → Adaptar la sesión de hoy → 35 minutos. Ofrece mantener (sobran 15), menos ejercicios (30 min) o todos más cortos (35). Elegir «Todos, más cortos» y preparar.
3. **Estudio:** iniciar el reloj, dejarlo un minuto, bloquear la pantalla y volver. Registrar resultado → 4 de 5 → Completar ejercicio. Cerrar como incompleta.
4. **Semana:** Inicio → Completar la semana. La sesión sin hacer del martes (si la prueba es miércoles o después) se ofrece aparte, para dejarla o pasarla a otro día; sus minutos no se suman. Para Agudo propone 8 min, los acordados hoy y no hechos: los 7 acortados no vuelven. Añadir y «Deshacer».
5. **Revisión:** Plan → Planificar semana → Revisión semanal → Semana anterior · Estado por ejercicio. «Flexibilidad ficticia»: 96 comprobado y 116 en exploración. Cerrar con ✕.
6. **Evolución:** Distribución → agrupar por ejercicio → Flexibilidad ficticia → Por intención y condición. Probar «Comparar dos condiciones» y «A lo largo del tiempo».
7. **Biblioteca:** en «Ejemplo», cambiar la edición y guardar. Debe decir «Páginas por revisar», también tras recargar.
8. **Copia:** Ajustes → Descargar copia JSON → Reiniciar → restaurar la copia descargada. Todo debe seguir ahí.

### Solo se puede comprobar en los aparatos
- Aplicación instalada: icono, márgenes, giro del iPad y texto grande sin cortes.
- El teclado no tapa campos ni botones.
- Descargar y restaurar con Archivos y el menú Compartir.
- Pantalla encendida con el reloj; reloj correcto tras bloquear; sonido tras una llamada.
- Modo avión: registrar, volver a conectar y ver «Al día».
- Lo registrado en el iPhone aparece en el iPad.

Anotar qué hizo dudar o pulsar de más, aunque funcione.

## Lo que no cubre
- La aplicación publicada, su cuenta de ChatGPT y los datos reales.
- Abrir un PDF real: el documento ficticio no existe.
- Cambios sin integrar.
