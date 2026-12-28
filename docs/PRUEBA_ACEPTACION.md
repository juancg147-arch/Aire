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

## Lista para iPhone y iPad
Con la versión de prueba abierta:

1. **Inicio:** pulsa «Completar la semana». Debe proponer 9 minutos el sábado y nada el domingo. Añádelos, pulsa «Deshacer» y repite.
2. **Estudio:** empieza la sesión de hoy y pasa al segundo ejercicio. Abre el documento, vuelve y comprueba que sigues en el mismo punto. (El enlace es ficticio: la página no cargará.)
3. **Resultado:** valora, marca «Se conserva» y finaliza como incompleta. Debe abrirse el registro de hoy.
4. **Evolución:** el tiempo tocando y sin instrumento aparecen separados.
5. **Biblioteca:** en el método «Ejemplo», cambia la edición. Las páginas deben quedar por revisar.
6. **Ajustes:** descarga la copia, pulsa «Reiniciar», restáurala y recarga. Todo debe seguir ahí.
7. Gira el iPad y aumenta el tamaño del texto: nada debe cortarse.

Anota qué te hizo dudar o pulsar de más, aunque funcione.

## Lo que no cubre
- Safari, iPhone y iPad reales, lector PDF y teclado en pantalla.
- Cuenta, sincronización, uso sin conexión y MCP.
- La marca de varias capacidades todavía no se ve en la aplicación: es una propuesta (AIRE-010).
- Las reglas de progresión, pendientes en #21.

## Dependencias
La rama reúne, sin fusionar sus PR, #22, #23, #24, #25 y AIRE-010. Integrar después de ellos. Si AIRE-010 no se aprueba, basta con retirar `also` del caso y el punto 6 de la comprobación.
