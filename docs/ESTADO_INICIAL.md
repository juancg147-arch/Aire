# Estado inicial · 27/12/2026

Base conservada en los archivos de Juan: Aire_B745_Desarrollo.zip y Aire_B745_Prueba.html. ZIP íntegro según CRC, 690 entradas, 120 scripts check-* en scripts/. SHA-256 del archivo de desarrollo: 0293a382f1f74e0b488670f892a32eedf4a6fb66b51ab6b4546a4377de72c96b.

En B7.45 se compartió la selección de la siguiente sesión, con inicio directo/reanudación desde calendario y acceso a la siguiente sesión desde el registro. Su informe registra compilación correcta y 31 resultados OK. Las pruebas fueron específicas y simuladas donde correspondía. No implican que los 120 scripts ni el dispositivo físico se hayan validado en esta revisión de transición.

## Localización del conocimiento
- README.md del código: entorno técnico, Node y scripts. El proyecto utiliza React/TypeScript, Vinext y Wrangler/Cloudflare; verificar configuración y dependencias concretas para ejecución externa.
- Aire_B63b_Arquitectura.md: modelo de entidades, D1, persistencia offline, migración, recuperación y sincronización.
- B63B4_5.md: copia de cuenta y restauración protegida; revisar alcance real y límites antes de activar.
- B743.md, B744.md y B745.md: semana personalizada, tandas comunes y flujo calendario-estudio-registro.
- B*.md y archivos de validación históricos: conservar para consultar decisiones y pruebas de cada bloque.
- app/WeekPlanner.tsx, app/week*.mjs, app/PersonalReview.tsx y app/personal-review.mjs: planificación y revisión de semanas.
- app/AgendaViews.tsx, app/Home.tsx, app/Study.tsx, app/SessionReview.tsx, app/Evolution.tsx: recorrido diario.
- app/Library.tsx, app/catalogue.mjs, app/ExerciseIdentity.tsx y app/parameters.mjs: catálogo, identidad, parámetros.
- app/entities/: modelo, repositorio, sincronización, propuestas y copias.
- .openai/hosting.json, worker/index.ts, drizzle/: infraestructura y persistencia. Revisar cómo separar configuración pública y datos/secretos.
- scripts/check-*.mjs y otros scripts de prueba: revisar requisitos de ejecución y seleccionar pruebas representativas. Los scripts de demostración pueden sobrescribir archivos generados si se ejecutan sin precaución.

## Pendientes registrados antes de la importación (histórico)
No se recuperó un historial Git completo en el ZIP. No inventar commits antiguos; conservar informes y archivos originales. Revisar contenido para detectar secretos, datos reales, PDFs, identificadores privados y artefactos generados. Comprobar portabilidad con instalación limpia, build y pruebas existentes fuera del entorno original. Registrar cualquier dependencia de Sites o del conector de Aire y evitar cambios en producción. La conexión de GitHub no está verificada en esta sesión. El paquete documental actual no contiene el código ni información personal de estudio.

## AIRE-001 · Comprobación local de la nueva raíz

La importación privada `3ed8e0d` contiene 696 archivos versionados. Las 690 entradas del ZIP corresponden a otra etapa. El árbol de `b97d9d7` coincide con el subárbol original `Aire_B745_Importacion_GitHub` (mismo identificador Git, contenidos y modos). Se conservan 237 archivos en la raíz y 459 en directorios, incluidos los 224 de scripts, los 136 de app y los 62 de components. También se mantienen `.gitignore`, `.npmrc`, `.openai/hosting.json`, el bloqueo de npm y todos los informes. Los artefactos generados quedan fuera de Git.

Las rutas internas se mantienen al mover el árbol completo. Se comprobaron los puntos de entrada de npm y 841 referencias relativas estáticas de los módulos mjs de scripts. Los fragmentos que esbuild compila desde el directorio de trabajo requieren ejecutar las pruebas desde la raíz.

Con Node 24.22.3 y npm 11.19.1, la caché predeterminada no pudo crearse. Con la [caché local y los comandos del README](../README.md#validación-local), instalación limpia de 683 paquetes, compilación y nueve scripts con salida 0. Las 31 líneas OK coinciden con el informe B7.45. Hubo avisos de npm sobre paquetes obsoletos y scripts de instalación, y de Vinext sobre tamaño de paquetes y clasificación de rutas. No se ejecutó la colección completa de 120 comprobaciones ni se validaron Safari físico, autenticación de Sites, D1 real, sincronización entre dispositivos o el conector de ChatGPT. Se conservan los contratos de alojamiento y datos.

Para deshacer antes de integrar, cerrar el PR y mantener la base anterior. Después de integrar, abrir una rama desde main y revertir el commit de integración (`git revert -m 1 SHA` si es un merge con main como primer padre, `git revert SHA` si es squash). Si se conservaron los commits lineales, revertir primero la documentación y luego el traslado. Revisar cambios posteriores, restaurar la subcarpeta en la configuración de Codex, repetir las comprobaciones desde ella y tramitar otro PR.
