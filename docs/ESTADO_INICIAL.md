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

## Pendiente antes de subir código
No se recuperó un historial Git completo en el ZIP. No inventar commits antiguos; conservar informes y archivos originales. Revisar contenido para detectar secretos, datos reales, PDFs, identificadores privados y artefactos generados. Comprobar portabilidad con instalación limpia, build y pruebas existentes fuera del entorno original. Registrar cualquier dependencia de Sites o del conector de Aire y evitar cambios en producción. La conexión de GitHub no está verificada en esta sesión. El paquete documental actual no contiene el código ni información personal de estudio.
