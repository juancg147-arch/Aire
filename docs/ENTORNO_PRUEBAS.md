# Entorno de pruebas

Issue #12 (AIRE-004). Hay dos entornos, ambos con datos ficticios: la **demostración**, un único archivo sin servidor, y el **entorno permanente**, la aplicación completa con su propia base de datos.

`npm run prueba` genera `outputs/aire-prueba.html`: la aplicación completa en un único archivo, con datos ficticios. La carpeta `outputs/` está excluida de Git.

- No contiene datos personales ni credenciales. No se conecta a ninguna cuenta: toda llamada de red de la aplicación se sustituye por un rechazo.
- Usa claves de memoria propias (`aire-prueba-1:…`), separadas de las de la aplicación publicada.
- La franja superior marrón la distingue e indica versión, fecha y commit. El signo `+` significa que había cambios sin confirmar.
- «Reiniciar» recupera los ejemplos.
- `--day=AAAA-MM-DD` fija la fecha para reproducir un caso.

## Cómo abrirla
| Dispositivo | Forma |
| --- | --- |
| Ordenador | Abrir el archivo en el navegador |
| iPhone y iPad | Necesita una dirección web: la vista previa de Archivos en iOS no es fiable para una aplicación con JavaScript |

## Opciones para iPhone y iPad
Consultadas en la documentación de cada servicio el 28/12/2026.

| Opción | Quién puede verla | Qué exige | Conclusión |
| --- | --- | --- | --- |
| Página privada de Claude | Solo su propietario, con su cuenta de Claude, mientras no la comparta | Nada nuevo. Autorización de Juan | **Propuesta** para revisar pantallas y recorridos |
| Segundo proyecto en ChatGPT Sites | Privado por defecto; puede limitarse a su propietario | Crearlo desde la cuenta de Juan, con base de datos propia y vacía | No se actualiza solo desde GitHub |
| Cloudflare con clave propia | Quien tenga la clave | Cuenta propia, sin tarjeta | **Elegida por Juan** el 28/12/2026 para el entorno permanente |
| Cloudflare con Access | Los correos autorizados | Además, una tarjeta registrada, sin cargo | Descartada por ahora. Revisar antes de alojar datos reales |
| GitHub Pages | Pública aunque el repositorio sea privado, salvo en Enterprise Cloud | — | Descartada |
| Enviar el archivo | Quien lo reciba | — | Solo ordenador: la vista previa de iOS no ejecuta la aplicación |

Fuentes: [Claude](https://support.claude.com/en/articles/9547008), [ChatGPT Sites](https://help.openai.com/en/articles/20001339-creating-and-managing-chatgpt-sites), [Cloudflare Access](https://developers.cloudflare.com/workers/configuration/cloudflare-access/), [GitHub Pages](https://docs.github.com/en/enterprise-cloud@latest/pages/getting-started-with-github-pages/changing-the-visibility-of-your-github-pages-site).

## La página privada
- Se publica `outputs/aire-aceptacion.html` y se actualiza siempre en la misma dirección. Permiso necesario: descargas.
- Estos marcos bloquean los avisos y las descargas del navegador. `scripts/preview-viewer.js` los sustituye solo en la prueba: muestra la pregunta en la página y, al aceptar, repite la acción. La aplicación no cambia.
- Lo que se registre queda en el navegador de cada dispositivo. No se sincroniza entre iPhone, iPad y ordenador, ni llega al diario real.
- `node scripts/browser-aire-011.cjs` reproduce ese marco en cinco tamaños y comprueba cancelar, aceptar, copia, restauración, estudio, recarga y ausencia de conexiones.

## Qué se puede probar en cada sitio
| Función | Demostración | Entorno permanente |
| --- | --- | --- |
| Inicio, Plan, Estudio, Biblioteca, Evolución | Sí | Sí |
| Copia y restauración | Sí | Sí |
| Mismo diario en iPhone, iPad y ordenador | No | Sí |
| Guardado en servidor, borradores y conflictos | No | Sí |
| Uso sin conexión y envío al volver | No | Sí |
| Consultas MCP | No | Sí, contra la base ficticia; sin conectar ChatGPT |
| Inicio de sesión de ChatGPT Sites | No | No: lo sustituye la clave del entorno |

## Comprobar una versión concreta
En local, con datos ficticios, sin desplegar ni usar credenciales:

```bash
git fetch origin
node scripts/entorno/comprobar-version.mjs --version=SHA --anterior=SHA
```

Sin `--anterior`, compara con la versión de la que parte. Prepara cada commit en una copia aparte y, sobre la misma base ficticia:
1. **Identificación:** cada versión dice ser el commit pedido. La anterior carga los ejemplos y guarda una nota.
2. **Actualización:** la nueva lee el mismo diario, sin diferencias.
3. **Dos dispositivos:** el que tiene datos antiguos recibe un conflicto, no pisa al otro y puede continuar.
4. **Vuelta atrás:** la anterior lee y guarda lo registrado con la nueva, y se puede volver a la nueva.
5. **Recorrido en pantalla:** iPhone e iPad simulados, sin conexión y recuperación de borradores. `--sin-pantalla` lo omite y el informe queda «Incompleta».

El informe queda en `outputs/versiones/` y dice «Apta en local», «No apta» o «Incompleta». Avisa si la versión cambia la base de datos. Tarda alrededor de un minuto y medio. Las copias se reutilizan; para borrar una: `git worktree remove --force outputs/versiones/COMMIT`.

«Apta en local» no sustituye la [prueba de aceptación](PRUEBA_ACEPTACION.md) en el iPhone y el iPad ni autoriza a publicar.

## Entorno permanente
`npm run build && npm run entorno:preparar` reúne en `outputs/entorno` la misma compilación de Aire con una entrada propia (`scripts/entorno/servidor.mjs`). `node scripts/entorno/recorrido.cjs` lo prueba en local con dos dispositivos.

- Proyecto y base de datos se llaman `aire-pruebas`. No comparte nada con la aplicación publicada ni modifica su autenticación.
- Una sola persona ficticia. Se descarta cualquier identidad que llegue en la petición.
- «Reiniciar» recupera los ejemplos para todos los dispositivos. Uno que tuviera el reloj en marcha conserva su borrador y avisa.
- Se actualiza cuando `main` cambia y sus comprobaciones pasan (`.github/workflows/entorno-pruebas.yml`). Los datos ficticios se mantienen entre versiones.
- **Activo** desde el 28/12/2026, confirmado por Juan. Se apaga con `AIRE_PRUEBAS_ACTIVO` a `no`.

### Acceso
- Una clave larga abre el entorno y se recuerda 30 días en cada dispositivo. Se renueva sola al abrir Aire con menos de 15 días por delante.
- La clave vive en el gestor de contraseñas de Juan y en los secretos de GitHub. Cloudflare solo guarda, como secreto, un valor derivado de ella.
- La comprobación va antes que cualquier archivo, página o consulta. Sin cerradura configurada, todo responde 503; sin entrar, 401.
- La sesión está firmada, caduca, solo viaja cifrada y no es accesible para los guiones de la página.
- La cerradura sube en la misma operación que el contenido: no existe una versión sin ella.
- Tras cada actualización se hacen 23 intentos desde fuera, incluidas una sesión inventada y una clave equivocada. Si algo se ve o no se puede confirmar, el entorno se cierra solo. Después entra con la clave y comprueba la versión y el diario ficticio.
- Las direcciones de vista previa están desactivadas. Una sola persona ficticia; se descarta cualquier identidad que llegue en la petición.
- Las credenciales solo las recibe el último paso, en `main`, nunca un PR.

Límite de esta opción: cualquiera que conozca la dirección ve la pantalla de la clave y podría gastar las peticiones gratuitas del día. No accedería a nada ni causaría gasto. Con datos ficticios es suficiente; con datos reales habría que volver a valorar Access.

### Puesta en marcha, por Juan
Todo es gratuito y sin tarjeta. No elegir *Workers Paid* ni activar *Zero Trust*.

**A. En Cloudflare, una sola visita**
1. Crear la cuenta en [dash.cloudflare.com](https://dash.cloudflare.com/sign-up), confirmar el correo y activar la verificación en dos pasos.
2. Abrir *Workers & Pages* y elegir el nombre `workers.dev`. Formará parte del enlace: conviene que no incluya nombre ni apellidos. Copiar también el *Account ID*.
3. Crear el token: *Mi perfil → Tokens de API → Crear token → Crear token personalizado*. Nombre `aire-pruebas`, limitado a esa cuenta, con dos permisos **de cuenta**: *Workers Scripts: Editar* y *D1: Editar*.

**B. La clave**

Generar una contraseña nueva en el gestor de contraseñas, de al menos 20 caracteres. En la app Contraseñas del iPhone: sitio web `aire-pruebas.NOMBRE.workers.dev`, usuario `aire`. Así la rellenará en todos los dispositivos.

**C. En GitHub, una sola visita**

*Settings → Environments → aire-pruebas*. Política decidida por Juan el 29/12/2026: actualización automática, sin aprobación manual, con el entorno limitado a la rama `main` (*Deployment branches: Selected → main*). Antes de guardar los secretos, `main` debe tener una regla que exija PR y comprobaciones y bloquee forzados y borrado: con esa política, lo que entra en `main` puede usar las credenciales. Después, *Environment secrets*:

| Secreto | Valor |
| --- | --- |
| `CLOUDFLARE_API_TOKEN` | El token |
| `CLOUDFLARE_ACCOUNT_ID` | El *Account ID* |
| `AIRE_CLAVE` | La clave |

No escribirlos en chats, issues ni archivos.

**D. Confirmar**

En la pestaña *Variables*, crear `AIRE_PRUEBAS_ACTIVO` con el valor `si`. Después, *Actions → Entorno de pruebas → Run workflow*. El resumen muestra el enlace, que ya no cambia.

### Cerrar, volver atrás y recuperar
- **Cerrar enseguida**, también desde el móvil: *Actions → Entorno de pruebas → Run workflow → cerrar*. Poner además `AIRE_PRUEBAS_ACTIVO` a `no` para que no se reabra.
- **Una versión no funciona:** tras cada actualización, el guion entra con la clave y lee el diario. Si falla, vuelve solo a la versión anterior y la ejecución queda en rojo. Si tampoco la anterior responde, o usa otra clave, el entorno se cierra.
- **Una versión funciona, pero no convence:** revertir su PR; el entorno se actualiza solo.
- **Datos estropeados:** «Reiniciar». Son ficticios.
- **Token dudoso:** revocarlo en Cloudflare y crear otro. Nada más depende de él.
- **Clave dudosa o dispositivo perdido:** cambiar `AIRE_CLAVE` y ejecutar *Run workflow*. Todas las sesiones dejan de valer.
- **La entrada caduca:** recargar lleva a la pantalla de la clave. Lo pendiente se conserva en el dispositivo; Aire puede pedir recuperarlo en Ajustes y volver a activar el uso sin conexión.
- **Retirarlo:** borrar en Cloudflare `aire-pruebas` y su base de datos, y revocar el token.

### Consumo
El plan gratuito se detiene al alcanzar sus topes, no cobra.

| Límite gratuito | Uso previsto |
| --- | --- |
| [100.000 peticiones al día](https://developers.cloudflare.com/workers/platform/limits/) | Cientos |
| [100.000 filas escritas y 5 millones leídas al día](https://developers.cloudflare.com/workers/platform/pricing/) | Cientos |
| 3 MB comprimidos por versión | 1,8 MB |
| 500 MB por base de datos | 12 revisiones recientes y 14 diarias: unos 5 MB con el diario ficticio, 40 MB con el máximo de 1,5 MB |
| 10 ms de proceso por petición | El límite más ajustado. Ver abajo |

**Proceso.** Con una sola persona, Cloudflare arranca el entorno en frío a menudo. Medido en local, con el simulador incluido, en la primera petición de cada tipo:

| Primera petición | Antes | Ahora | Motivo |
| --- | --- | --- | --- |
| Abrir Aire | 171 ms | 9 ms | La página de inicio se prepara al desplegar y no se generan ejemplos en el servidor |
| Leer el diario | 150 ms | 32 ms | Si el diario coincide con la huella de su último guardado, no se vuelve a interpretar |

Sirven para comparar; no son el consumo de Cloudflare. Para medirlo allí: *Actions → Entorno de pruebas → Run workflow → medir*. Guarda y lee diarios ficticios de 183 KB a 1,4 MB con un usuario aparte, indica si alguno falla y los borra. Hace lo mismo con el diario por piezas: ampliar, abrir, guardar y restaurar. Los milisegundos exactos están en *Workers & Pages → aire-pruebas → Metrics*; con el permiso opcional *Account Analytics: leer* en el token aparecen también en el resumen.

Si un guardado supera el límite, falla y Aire conserva el borrador.

### En el iPhone y el iPad
Safari → Compartir → *Añadir a pantalla de inicio*. Se instala como **Aire Pruebas**, con icono marrón. Un acceso directo creado antes del 28/12/2026 hay que quitarlo y volver a añadirlo.

- La aplicación instalada puede pedir la clave una vez, aunque Safari ya esté dentro. Después se renueva con el uso.
- Una versión nueva se abre sola al volver a Aire si no hay nada a medias. Si lo hay, aparece *Actualizar Aire*.
- El nombre y los iconos (`/manifest.webmanifest`, `/icono-180.png`, `/icono-192.png`, `/icono-512.png`) se ven sin la clave, porque el iPhone los pide sin la sesión. No contienen datos. Es lo único abierto.

### Ensayo de la ampliación del diario
*Ensayo*, en la franja superior. Usa otra persona ficticia y se borra desde la misma pantalla. [Qué comprueba](AMPLIACION_DIARIO.md).

### Sin comprobar todavía
La instalación, el teclado, la pantalla encendida y el sonido tras una llamada, en un iPhone y un iPad reales.

La vuelta automática a la versión anterior se ha ensayado con Cloudflare simulado.

## Límites
No se ha probado en Safari ni en dispositivos reales. GitHub usa WebKit, el motor de Safari, en tamaños de iPhone y iPad.
