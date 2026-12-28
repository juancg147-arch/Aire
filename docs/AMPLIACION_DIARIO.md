# Ampliación del diario · ensayo
AIRE-025, issue [#62](https://github.com/juancg147-arch/Aire/issues/62). Solo datos ficticios y entorno de pruebas. La aplicación publicada y el diario real no cambian: ninguna ruta de Aire inicia esta migración.

## Qué se ensaya
Hoy el diario es un único documento de 1,5 MB como máximo. En el formato por piezas (`app/entities/`), cada sesión, plan o cita se guarda por separado.

En el entorno de pruebas, *Ensayo* en la franja superior: crear un diario ficticio casi lleno, ampliarlo, usar Aire desde varios dispositivos y volver al formato anterior. Usa una persona ficticia aparte; la prueba habitual no se toca.

## Resultado en local
Diario ficticio de 1,4 MB y 655 sesiones. Consultas contadas con SQLite; el plan gratuito de Cloudflare admite unas 50 por petición.

| | Antes | Ahora |
| --- | --- | --- |
| Consultas al guardar una sesión | 53 | 31 |
| Consultas al descargar una página | 42 | 3 |
| Consultas de ChatGPT: agenda de 31 días | 135 | 12 |
| Consultas al migrar | Unas 6.800 en una petición | 31 como máximo por paso |
| Preparar un guardado en el dispositivo | 231 ms | 17 ms |
| Guardados sin conexión | Se bloqueaba a los 64 | Los seguidos viajan juntos |
| Sincronizar | Con un botón | Sola: al empezar, al pausar y cada minuto como máximo |
| Cambios en dos dispositivos | Casi siempre revisión manual | Se unen si no tocan lo mismo |

- **Migrar:** el dispositivo separa el diario, comprueba que se reconstruye igual y lo envía por pasos. Si se corta, continúa. El diario anterior se conserva.
- **Volver atrás:** recupera el formato anterior con todo lo registrado después. Se niega si queda algo por enviar o si ya no cabe en 1,5 MB.

## Qué falta antes de usarlo con el diario real
1. **Limpiar versiones intermedias.** Se guardan todas: una sesión con 120 envíos ocupa 1,1 MB. Con cinco por semana, unos 280 MB al año; el máximo gratuito es 500 MB.
2. **Abrir Aire directamente en el formato nuevo**, también sin conexión y desde una versión instalada antigua.
3. **Cierre brusco con la misma sesión continuada en otro dispositivo:** aquí pide revisión; el formato actual lo resuelve solo.
4. **Restaurar una copia** desde Ajustes: aún no está disponible en este formato.
5. **Medir el proceso real en Cloudflare** y comprobarlo en el iPhone y el iPad.

Después, la migración real necesita autorización expresa de Juan y una copia completa descargada.

## Archivos
`app/entities/migration-steps.mjs` (pasos y vuelta atrás), `scripts/entorno/ensayo.jsx` (pantalla del ensayo), `scripts/check-aire-025.mjs`, `scripts/browser-aire-025.cjs` y `scripts/medir-piezas.mjs` (recuento de consultas).
