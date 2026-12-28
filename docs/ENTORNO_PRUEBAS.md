# Entorno de pruebas

Issue #12 (AIRE-004).

`npm run prueba` genera `outputs/aire-prueba.html`: la aplicación completa en un único archivo, con datos ficticios. La carpeta `outputs/` está excluida de Git.

- No contiene datos personales ni credenciales. No se conecta a ninguna cuenta: `fetch` está anulado.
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
| Opción | Coste | Observación |
| --- | --- | --- |
| Página privada de Claude (**propuesta**) | Sin servicio adicional | Privada para su propietario, misma dirección en cada versión. Requiere autorización de Juan antes de publicar |
| Segundo proyecto en el alojamiento actual | Por confirmar | Probaría también sincronización y sesión; exige otra base de datos y configuración |
| GitHub Pages | Depende del plan | No adecuada sin comprobar antes quién podría ver el sitio |

## Límites
No prueba inicio de sesión, sincronización, service worker, uso sin conexión ni MCP. Si un visor bloquea los cuadros de confirmación, la versión de prueba los acepta y lo avisa; la aplicación real no cambia. Las capturas de desarrollo se hacen con Chromium en tamaños de iPhone y iPad, no con Safari ni con dispositivos reales.
