# Primeras tareas para arrancar Aire

La asignación vigente figura en [la hoja de ruta](ROADMAP.md#situación-de-la-fase-1) y GitHub Issues. Se conservan abajo los objetivos originales del piloto. La numeración inicial de automatización quedó sustituida al asignar AIRE-002 a seguridad.

## AIRE-001 · Organización y consolidación del repositorio

El [issue 1](https://github.com/juancg147-arch/Aire/issues/1) incluye el traslado a la raíz y la coordinación del equipo. Los siguientes criterios proceden del plan original de exportación y auditoría de portabilidad.

Objetivo: crear una base de desarrollo reproducible sobre B7.45 sin modificar la aplicación publicada.
1. Inventariar código, versiones, configuraciones, informes, scripts, esquema y dependencias externas. Separar información personal, grabaciones, originales protegidos y potenciales secretos. Revisar contenido, incluidos datos de demostración y logs, sin imprimir valores sensibles.
2. Determinar qué fuentes y decisiones aún faltan por incorporar (diez cuestionarios, investigaciones, documentos maestros y métodos). Recuperar el historial Git auténtico si existe y preservarlo; si no, iniciar Git con una base etiquetada y mantener los informes históricos.
3. Probar instalación limpia con las dependencias fijadas y los comandos del proyecto (README y package.json). Compilar y comprobar el conjunto de pruebas más importante. Documentar fallos de red/entorno.
4. Identificar qué dependerá del alojamiento Sites, D1, autenticación e integración de ChatGPT. Mantener la arquitectura hasta comprobar compatibilidad. Proponer un entorno aislado con datos sintéticos.
Aceptación: exportación segura, compilación/pruebas reproducibles o bloqueos concretos documentados. Sin datos reales, despliegue o migración. No enviar código a servicios externos sin autorización para esa conexión.

## Automatización y prueba piloto (propuesta original AIRE-002, pendiente de reasignación)
Depende de AIRE-001 y del acceso autorizado al repositorio. Crear reglas de contribución, flujo de GitHub Actions sin despliegue, permisos mínimos y comprobaciones en PR. Seleccionar pruebas rápidas al cambiar módulos y regresión de integración. Probar Playwright en WebKit y Chromium cuando sea viable, sin afirmar equivalencia a dispositivo real. Probar rollback del código. Introducir una mejora real acotada que preserve todas las pantallas y verificar el circuito issue → rama → PR → pruebas → revisión → integración de desarrollo. Comparar la revisión de Codex y Claude si ambos están conectados, documentar consumo y errores.

## AIRE-003 · Periodización integrada
Depende de una base reproducible. Revisar funcionamiento ya existente antes de cambiarlo. Construir un escenario semanal ficticio de referencia conforme a CRITERIOS.md. Identificar discrepancias entre recomendación, agenda, ejecución y Evolución. Resolverlas en un conjunto de cambios relacionado con criterios explicables y preservación histórica. Cualquier nuevo criterio musical deberá documentar fundamento, alcance y casos límite. Juan aprueba las recomendaciones antes de aplicar cambios a su planificación real.

## Formato de las tareas posteriores
- Qué mejora para Juan y qué debe seguir igual.
- Comportamiento esperado y pantallas/contratos implicados.
- Criterios de aceptación verificables y casos límite.
- Base Git, asignación, archivos previsibles y dependencias.
- Resultado de pruebas, decisiones nuevas y cuestiones abiertas.
- Reversión y aprobación necesaria (solo si afectan decisiones reservadas).
