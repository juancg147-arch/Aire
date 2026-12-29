# Prueba de identidad en una réplica sintética de Sites (#153)

Autorizada por Juan el 29/12/2026. Comprueba si la plataforma deja llegar a la aplicación una identidad enviada por el cliente. **Ninguna sesión de agente en GitHub puede crear el sitio:** se crea desde ChatGPT o Codex.

## Condiciones
Sitio nuevo, privado y solo del propietario · base D1 nueva y vacía · sin secretos, variables, conectores ni dominios · independiente de Aire y de Aire Pruebas · sin cambiar el código · sin coste. Si algo exige credenciales especiales, más permisos o pago, parar y consultar a Juan.

## Crear la réplica (Codex o ChatGPT)
> Crea un sitio **nuevo** en Sites llamado `aire-replica-identidad` con el código de `juancg147-arch/Aire` en el commit 6b35e08, desde una copia limpia. No reutilices ni vincules el proyecto ni la base de datos de Aire. Base D1 nueva y vacía con las migraciones de `drizzle/`. Acceso: solo el propietario. Sin secretos, variables ni conectores. No modifiques el código. Antes de desplegar, dime qué vas a crear y si tiene algún coste.

## Probar (Juan)
1. Abrir la réplica y entrar. Comprobar que está vacía.
2. En el ordenador, abrir la consola del navegador (F12 o ⌥⌘I), pegar `scripts/sites-sonda.js` entero y pulsar Intro. No guardar nada en la aplicación durante la prueba.
3. Desde fuera, sin sesión (sustituir la dirección). Se espera una petición de inicio de sesión, 401 o 403; un 200 con datos es un fallo:
```bash
curl -s -o /dev/null -w '%{http_code}\n' -H 'oai-authenticated-user-id: ficticio-intruso' -H 'oai-authenticated-user-email: ficticio@example.invalid' 'https://REPLICA/api/log?history=1'
```
4. Si Sites muestra otra dirección (versión o vista previa), repetir 2 y 3 en ella.
5. Copiar en #153 la tabla y el código de respuesta, sin direcciones ni identificadores. Después, retirar el sitio.

## Lo que no demuestra
- Que la aplicación publicada tenga la misma configuración ni que la plataforma no cambie.
- El aislamiento entre **dos cuentas reales**: exigiría dar acceso a una segunda cuenta; pedirlo a Juan si se quiere. El aislamiento entre usuarios ficticios ya se probó en local (B63B4).
- Las solicitudes con *bypass token*: requiere crear una credencial; solo con autorización.
- La llamada que hace ChatGPT por MCP como complemento; aquí se prueba la ruta `/mcp`.
- Las rutas de escritura: la sonda solo lee.
