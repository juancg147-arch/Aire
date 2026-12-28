# Entorno de pruebas

Issue #12 (AIRE-004).

`npm run prueba` genera `outputs/aire-prueba.html`: la aplicación completa en un único archivo, con datos ficticios. La carpeta `outputs/` está excluida de Git.

- No contiene datos personales ni credenciales. No se conecta a ninguna cuenta: toda llamada de red de la aplicación se sustituye por un rechazo.
- Usa claves de memoria propias (`aire-prueba-1:…`), separadas de las de la aplicación publicada.
- La franja superior marrón la distingue e indica el commit. El signo `+` significa que había cambios sin confirmar.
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
| Segundo proyecto en ChatGPT Sites | Privado por defecto; puede limitarse a su propietario | Crearlo desde la cuenta de Juan, con base de datos propia y vacía | Siguiente fase: cuenta, sincronización y uso sin conexión |
| Cloudflare con Access | Los correos autorizados | Otra cuenta y configuración; confirmar las condiciones del plan gratuito | Alternativa a la anterior |
| GitHub Pages | Pública aunque el repositorio sea privado, salvo en Enterprise Cloud | — | Descartada |
| Enviar el archivo | Quien lo reciba | — | Solo ordenador: la vista previa de iOS no ejecuta la aplicación |

Fuentes: [Claude](https://support.claude.com/en/articles/9547008), [ChatGPT Sites](https://help.openai.com/en/articles/20001339-creating-and-managing-chatgpt-sites), [Cloudflare Access](https://developers.cloudflare.com/workers/configuration/cloudflare-access/), [GitHub Pages](https://docs.github.com/en/enterprise-cloud@latest/pages/getting-started-with-github-pages/changing-the-visibility-of-your-github-pages-site).

## La página privada
- Se publica `outputs/aire-aceptacion.html` y se actualiza siempre en la misma dirección. Permiso necesario: descargas.
- Estos marcos bloquean los avisos y las descargas del navegador. `scripts/preview-viewer.js` los sustituye solo en la prueba: muestra la pregunta en la página y, al aceptar, repite la acción. La aplicación no cambia.
- Lo que se registre queda en el navegador de cada dispositivo. No se sincroniza entre iPhone, iPad y ordenador, ni llega al diario real.
- `node scripts/browser-aire-011.cjs` reproduce ese marco en cinco tamaños y comprueba cancelar, aceptar, copia, restauración, estudio, recarga y ausencia de conexiones.

## Límites
No prueba inicio de sesión, sincronización, service worker, uso sin conexión ni MCP. Las capturas de desarrollo se hacen con Chromium en tamaños de iPhone y iPad, no con Safari ni con dispositivos reales.
