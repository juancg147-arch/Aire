# Aire · Punto de partida para GitHub (B7.45)

La copia conserva el código funcional de la versión B7.45 y los informes existentes. Los nuevos documentos de transición están en AGENTS.md, CLAUDE.md y docs/. El README.md técnico original se conserva.

## Por dónde empezar
- AGENTS.md — instrucciones comunes de los agentes.
- docs/CRITERIOS.md — requisitos de los diez cuestionarios.
- docs/ROADMAP.md — orden de desarrollo.
- docs/ESTADO_INICIAL.md — inventario y referencias técnicas.
- docs/TAREAS_INICIALES.md — primera tarea de portabilidad y piloto.

La primera importación a GitHub (`3ed8e0d`) representa la versión disponible B7.45; no recrea el historial Git anterior. Mantener el repositorio privado, sin despliegue automático. El alojamiento, la autenticación, los datos de estudio y los permisos de la app actual se conservan.

Se realizó una revisión inicial de archivos para detectar patrones habituales de claves, tokens y credenciales, correos e identificadores personales, y nombres de bases de datos, PDFs y archivos de configuración privada. El único URL con usuario y clave detectado es un caso de prueba de un dominio ficticio example.test. Esta revisión reduce el riesgo de importación, pero no sustituye una auditoría exhaustiva. No incluir archivos del diario personal, originales, grabaciones ni credenciales de servicios en el repositorio.

Antes de publicar una nueva versión, verificar instalación limpia y dependencias, autenticación e integración de ChatGPT, D1, sincronización y migraciones en un entorno de prueba. Para preparar Codex y comprobar la copia local, seguir el [README](README.md#validación-local).

## Comprobaciones históricas previas a AIRE-001
- 27/12/2026: revisión inicial de 690 entradas del archivo original.
- Seis comprobaciones de B7.44 y B7.45 superadas; npm run build terminó con código 0 utilizando las dependencias ya disponibles en el entorno original. Falta validar instalación limpia en un entorno externo y probar Safari físico.
- Únicos cambios en los archivos previos: reglas de exclusión adicionales en .gitignore. next-env.d.ts es generado por el framework y se omite del repositorio. Los demás archivos del código fuente e informes se conservan.
