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
| Cloudflare con Access | Los correos autorizados | Cuenta propia, tarjeta registrada sin cargo y autorización de Juan | **Propuesta** para el entorno permanente |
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
| Inicio de sesión de ChatGPT Sites | No | No: lo sustituye Cloudflare Access |

## Entorno permanente
`npm run build && npm run entorno:preparar` reúne en `outputs/entorno` la misma compilación de Aire con una entrada propia (`scripts/entorno/servidor.mjs`). `node scripts/entorno/recorrido.cjs` lo prueba en local con dos dispositivos.

- Proyecto y base de datos se llaman `aire-pruebas`. No comparte nada con la aplicación publicada ni modifica su autenticación.
- Una sola persona ficticia. Se descarta cualquier identidad que llegue en la petición.
- «Reiniciar» recupera los ejemplos para todos los dispositivos. Uno que tuviera el reloj en marcha conserva su borrador y avisa.
- Se actualiza cuando `main` cambia y sus comprobaciones pasan (`.github/workflows/entorno-pruebas.yml`). Los datos ficticios se mantienen entre versiones.
- **Apagado** hasta que Juan ponga `AIRE_PRUEBAS_ACTIVO` a `si`: esa es su confirmación.

### Acceso
- Cloudflare Access protege toda la dirección y admite un solo correo. El guion crea esa regla y la verifica **antes** de subir nada; si encuentra otra regla o más personas, se detiene.
- Aire comprueba por su cuenta, en cada petición, la firma de Access y la huella del correo. Si Access se abriera por error, seguiría cerrado.
- Tras cada actualización se piden diez direcciones desde fuera, sin identificarse. Si alguna se ve o no se puede confirmar, el entorno se cierra solo.
- Las direcciones de vista previa están desactivadas. Una sola persona ficticia; se descarta cualquier identidad que llegue en la petición.
- La credencial solo la recibe el último paso, en `main`, nunca un PR.

### Puesta en marcha, por Juan
Todo es gratuito. No elegir *Workers Paid* ni ningún otro plan de pago.

**A. En Cloudflare, una sola visita**
1. Crear la cuenta en [dash.cloudflare.com](https://dash.cloudflare.com/sign-up), confirmar el correo y activar la verificación en dos pasos.
2. Abrir *Workers & Pages* y elegir el nombre `workers.dev`. Formará parte del enlace: conviene que no incluya nombre ni apellidos.
3. Abrir *Zero Trust*, elegir un nombre de equipo y el plan *Free*. Pide una tarjeta, aunque [indica que no se cobra](https://developers.cloudflare.com/cloudflare-one/setup).
4. Crear el token: *Mi perfil → Tokens de API → Crear token → Crear token personalizado*. Nombre `aire-pruebas`, limitado a esa cuenta, con estos permisos **de cuenta**:

| Permiso | Nivel | Para qué |
| --- | --- | --- |
| Workers Scripts | Editar | Subir y cerrar el entorno |
| D1 | Editar | Base de datos ficticia |
| Access: Apps and Policies | Editar | Crear la puerta |
| Access: Organizations, Identity Providers, and Groups | Leer | Conocer el nombre del equipo |

**B. En GitHub, una sola visita**

*Settings → Secrets and variables → Actions*, pestaña *Secrets*:

| Secreto | Valor |
| --- | --- |
| `CLOUDFLARE_API_TOKEN` | El token |
| `CLOUDFLARE_ACCOUNT_ID` | El *Account ID* que muestra *Workers & Pages* |
| `ACCESS_EMAIL` | El correo de la cuenta de Cloudflare |

No escribirlos en chats, issues ni archivos.

**C. Confirmar**

En la pestaña *Variables*, crear `AIRE_PRUEBAS_ACTIVO` con el valor `si`. Después, *Actions → Entorno de pruebas → Run workflow*. El resumen muestra el enlace, que ya no cambia. Se entra con la cuenta de Cloudflare y la sesión dura un mes en cada dispositivo.

### Cerrar, volver atrás y recuperar
- **Cerrar enseguida**, también desde el móvil: *Actions → Entorno de pruebas → Run workflow → cerrar*. Poner además `AIRE_PRUEBAS_ACTIVO` a `no` para que no se reabra.
- **Una versión falla:** revertir su PR; el entorno se actualiza solo. Si falla la propia actualización, sigue la versión anterior.
- **Datos estropeados:** «Reiniciar». Son ficticios.
- **Credencial dudosa:** revocarla en Cloudflare y crear otra. Nada más depende de ella.
- **La sesión de acceso caduca:** Aire indica que no hay conexión y conserva los borradores. Recargar lleva a la entrada.
- **Retirarlo:** borrar en Cloudflare `aire-pruebas`, su base de datos y su aplicación de Access, y revocar el token.

### Consumo
El plan gratuito se detiene al alcanzar sus topes, no cobra.

| Límite gratuito | Uso previsto |
| --- | --- |
| [100.000 peticiones al día](https://developers.cloudflare.com/workers/platform/limits/) | Cientos |
| [100.000 filas escritas y 5 millones leídas al día](https://developers.cloudflare.com/workers/platform/pricing/) | Cientos |
| 10 ms de proceso por petición | **Ajustado.** Medido aparte con el diario ficticio de 183 KB: unos 3 ms al leer y 7 al guardar, en caliente |

Si un guardado supera el límite, falla y Aire conserva el borrador. Un diario grande no cabría: habría que contar con ello al valorar Cloudflare como alojamiento definitivo.

### Sin comprobar todavía
El guion se ha ensayado completo con Cloudflare simulado. Solo la primera ejecución real confirmará los permisos exactos del token y el consumo de proceso.

## Límites
No se ha probado en Safari ni en dispositivos reales. GitHub usa WebKit, el motor de Safari, en tamaños de iPhone y iPad.
