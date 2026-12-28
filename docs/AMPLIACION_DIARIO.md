# Ampliación del diario · ensayo
AIRE-025 y AIRE-026, issue [#62](https://github.com/juancg147-arch/Aire/issues/62). Solo datos ficticios y entorno de pruebas. La aplicación publicada y el diario real no cambian: ninguna ruta de Aire inicia esta migración. `/api/v2/restore` solo funciona en una cuenta ya ampliada.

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

## Completado en AIRE-026
Comprobado en local con datos ficticios.

1. **Versiones intermedias.** Se conservan las últimas 256 revisiones y la última de cada día; las demás se limpian al guardar. La versión vigente de cada registro no se borra nunca. 600 envíos en 30 días dejan 274 versiones.
2. **Abrir Aire en este formato.** Aire reconoce cómo está guardada la cuenta y abre sin pantallas nuevas, también sin conexión si ese dispositivo tenía permiso. Una versión anterior con un estudio sin enviar lo incorpora sola si continúa exactamente el diario ampliado; si no, lo ofrece en *Ajustes* para descargarlo. También funciona si el diario está casi lleno y el borrador no cabe en el almacén de Safari: pasa desde la pantalla abierta.
3. **Cierre brusco y sesión continuada en otro dispositivo.** Abrir Aire ya no detiene un reloj que corre en otro dispositivo. Si lo que quedó sin enviar es solo reloj, 2 minutos como máximo, vale la cuenta y lo otro queda archivado. Si había algo anotado o más tiempo, pide revisión. El formato actual también la pide cuando otro dispositivo guardó después.
4. **Restaurar una copia** desde *Ajustes*: un diario de Aire o la copia completa de la cuenta. Antes descarga el diario actual, y la cuenta conserva la revisión anterior. No se puede con un estudio abierto o cambios por enviar.
5. **Medida en Cloudflare:** *medir* incluye ahora ampliar, abrir, guardar y restaurar. [Cómo lanzarla](ENTORNO_PRUEBAS.md).

## Qué falta antes de usarlo con el diario real
- Lanzar *medir* en Cloudflare con esta versión y leer el resultado.
- Probar el ensayo en el iPhone y el iPad de Juan.
- Autorización expresa de Juan y una copia completa descargada.

## Archivos
`app/entities/migration-steps.mjs` (pasos y vuelta atrás), `scripts/entorno/ensayo.jsx` (pantalla del ensayo), `scripts/check-aire-025.mjs`, `scripts/browser-aire-025.cjs` y `scripts/medir-piezas.mjs` (recuento de consultas).

De AIRE-026: `app/entities/enlarged.mjs` (abrir la cuenta ampliada), `app/entities/retention.mjs` (limpieza), `app/api/v2/restore/route.ts`, `scripts/check-aire-026.mjs`, `scripts/check-aire-026-continuidad.mjs` y `scripts/browser-aire-026.cjs`.
