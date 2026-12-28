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
| Service worker y uso sin conexión | No | Disponible, sin recorrido automático |
| Consultas MCP | No | Sí, contra la base ficticia; sin conectar ChatGPT |
| Inicio de sesión de ChatGPT Sites | No | No: lo sustituye Cloudflare Access |

## Entorno permanente
`npm run build && npm run entorno:preparar` reúne en `outputs/entorno` la misma compilación de Aire con una entrada propia (`scripts/entorno/servidor.mjs`). `node scripts/entorno/recorrido.cjs` lo prueba en local con dos dispositivos.

- Proyecto y base de datos se llaman `aire-pruebas`. No comparte nada con la aplicación publicada ni modifica su autenticación.
- Una sola persona ficticia. Se descarta cualquier identidad que llegue en la petición.
- Sin acceso configurado responde 503. Configurado, exige la credencial firmada de Cloudflare Access y la verifica en cada petición, también para la demostración.
- «Reiniciar» recupera los ejemplos para todos los dispositivos. Uno que tuviera el reloj en marcha conserva su borrador y avisa.
- Se actualiza cuando `main` cambia y sus comprobaciones pasan (`.github/workflows/entorno-pruebas.yml`). Los datos ficticios se mantienen entre versiones.
- **Apagado** hasta que Juan lo autorice: fusionar no despliega nada.

### Puesta en marcha, por Juan
1. Crear una cuenta en [dash.cloudflare.com](https://dash.cloudflare.com/sign-up). Elegir el plan gratuito.
2. Abrir *Workers & Pages* una vez y elegir el nombre del subdominio `workers.dev`. Copiar el *Account ID*.
3. Abrir *Zero Trust*, elegir un nombre de equipo y el plan *Free*. Pide una tarjeta, aunque [indica que no se cobra](https://developers.cloudflare.com/cloudflare-one/setup).
4. En *Mi perfil → Tokens de API → Crear token → personalizado*: permisos de cuenta *Workers Scripts: Editar*, *D1: Editar* y *Account Settings: Leer*, solo para esa cuenta.
5. En GitHub, *Settings → Secrets and variables → Actions* del repositorio:
   - secreto `CLOUDFLARE_API_TOKEN`: el token. No enviarlo por chat ni escribirlo en un issue.
   - variable `CLOUDFLARE_ACCOUNT_ID`: el identificador de la cuenta.
   - variable `AIRE_PRUEBAS_ACTIVO`: `si`.
6. *Actions → Entorno de pruebas → Run workflow*. El entorno queda creado y cerrado.
7. En Cloudflare, *Workers & Pages → aire-pruebas → Settings → Domains & Routes*: en `workers.dev`, [*Enable Cloudflare Access*](https://developers.cloudflare.com/changelog/post/2025-10-03-one-click-access-for-workers/). En *Manage Cloudflare Access*, dejar solo el correo propio.
8. Guardar en GitHub las variables `ACCESS_AUD` (el valor *AUD* que muestra Cloudflare) y `ACCESS_TEAM` (`nombre.cloudflareaccess.com`, sin `https://`). Repetir el paso 6.

Para apagarlo: `AIRE_PRUEBAS_ACTIVO` a `no`. Para retirarlo: borrar el proyecto y la base `aire-pruebas` en Cloudflare y revocar el token.

### Sin comprobar todavía
El despliegue real, el consumo de CPU por petición en el plan gratuito (10 ms) y los permisos mínimos del token solo pueden confirmarse con la cuenta creada.

## Límites
No se ha probado en Safari ni en dispositivos reales. GitHub usa WebKit, el motor de Safari, en tamaños de iPhone y iPad.
