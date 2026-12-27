# Aire — instrucciones permanentes para agentes

## Objetivo y fuentes
Aire es la herramienta personal de Juan para estudiar trompeta, planificar, registrar y progresar. Mantener el rumbo definido en docs/CRITERIOS.md. Para el trabajo actual consultar docs/ROADMAP.md, docs/ESTADO_INICIAL.md y el issue asignado. El código y las pruebas describen el funcionamiento existente. Las decisiones aprobadas por Juan prevalecen sobre propuestas de agentes e informes antiguos; si chocan, registrar el conflicto y escalar únicamente la decisión afectada.

## Autonomía
- Trabajar sobre una rama por tarea, con una base identificada y datos sintéticos. Proteger estable y producción; no hacer push directo a la rama estable ni auto-publicar.
- Se permite proponer, implementar y probar correcciones y funcionalidades previamente aprobadas dentro de su alcance. Conservar la conducta existente salvo mejora justificada e incluida en la tarea.
- Juan decide cambios importantes de producto, filosofía pedagógica, gastos, acceso a información personal, migraciones de datos/infraestructura y cada publicación. No tratar una propuesta como aprobación.
- No subir diarios reales, grabaciones, credenciales, archivos de autenticación ni métodos protegidos a GitHub. Revisar también fixtures, documentación, logs y archivos generados. No consultar, modificar o enviar datos reales durante desarrollo.
- Las propuestas de ChatGPT a Aire requieren revisión/aprobación explícita de Juan; sin IA interna de momento.

## Calidad transversal
- Una identidad común de ejercicio, parámetros compartidos, instantánea histórica y origen del registro. Toda modificación relevante debe contemplar Biblioteca, Planificación, Inicio, Estudio, Evolución, rutinas y persistencia/API si aplican.
- Diseño claro, modo claro, verde eucalipto, iPhone/iPad prioritarios, detalles desplegables. No añadir pantallas o pasos sin necesidad.
- Mantener criterios técnicos y físicos separados. No asumir que bajar BPM reduce esfuerzo (por ejemplo, puede aumentar la duración o exigir sostener notas). No atribuir ejercicios o consejos a un método sin verificación. Mostrar incertidumbre y conservar alternativas.
- Validar el caso habitual, casos límite y las dependencias afectadas. Ejecutar compilación y conjunto crítico en integración; revisión independiente para cálculo pedagógico, datos, sincronización, seguridad y arquitectura. Evitar repetir auditorías extensas en cada microcambio.
- Actualizar los documentos existentes solo donde cambie la verdad del proyecto. Cada PR incluye objetivo, archivos, decisiones, comandos y resultados reales, pruebas pendientes, riesgos y cómo revertir. No dar por verificado Safari físico, sincronización real o comportamiento pedagógico si solo se simuló.
