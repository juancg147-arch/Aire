# Aire — hoja de ruta para el desarrollo compartido
27 de diciembre de 2026 · Base B7.45 · Propuesta para Juan

## Dirección
Conservar Aire como aplicación privada de trompeta y seguir las decisiones de los diez cuestionarios. Primero trasladar el contexto y el proceso de desarrollo a un repositorio privado; mantener separados el alojamiento actual, los datos de estudio y los permisos de ChatGPT. El objetivo es que Juan pueda expresar una idea y recibir una mejora completa y probada, sin supervisar cada cambio técnico.

## Organización
ChatGPT dirige y coordina. Codex y Claude Code comparten el desarrollo en igualdad de condiciones y se revisan mutuamente según [AGENTS.md](../AGENTS.md#coordinación-en-github). GitHub centraliza tareas, código, revisiones y decisiones. La comparación de resultados del piloto se mantiene. GitHub Actions y Playwright siguen previstos para automatizar las comprobaciones y los recorridos de interfaz. Los cambios pedagógicos o de arquitectura requieren decisión explícita.

## Situación de la fase 1
AIRE-001 organiza la raíz del repositorio y valida B7.45 en local. Tras la revisión cruzada y la integración, actualizar Codex según el [README](../README.md#validación-local). Claude Code investiga las dependencias en paralelo en AIRE-002 y aplicará las correcciones de seguridad sobre la nueva raíz después de integrar AIRE-001. Quedan pendientes el piloto de automatización y la revisión de lint en tareas separadas.

## Fases y criterios de salida

| Fase | Entrega | Criterio de salida | Ventana orientativa |
|---|---|---|---|
| 0. Transferencia y memoria | Exportación revisada, inventario, criterios, mapa de arquitectura y de las decisiones, instrucciones de agentes | Código sin secretos ni datos reales; requisitos y pruebas accesibles; base identificada y copia recuperable | 1–3 sesiones de trabajo |
| 1. GitHub y piloto | Repositorio privado, primera versión etiquetada, Codex conectado, configuración de pruebas reproducible | Instalación/build desde checkout limpio; pruebas críticas; una tarea pequeña completa y vuelta atrás verificada | 2–5 sesiones |
| 2. Periodización | Plan semanal multidimensional, recuperación, variantes, objetivos y revisión de cumplimiento según registros | Una semana ficticia completa que demuestra que carga, BPM, dificultad, descansos y calidad se conservan y comparan entre plan/estudio/historial | 1–3 semanas |
| 3. Biblioteca y entrenador externo | Auditoría priorizada de métodos con originales disponibles, referencias fiables y selección de ejercicios según objetivos, propuestas de ChatGPT | Trazabilidad de métodos/ejercicios, propuestas editables y confirmables, sin atribuciones falsas. Validación con datos ficticios | 2–4 semanas inicialmente; catálogo progresivo |
| 4. Experiencia de uso y fiabilidad | Simplificar Estudio/Planificación/Evolución, pruebas de iPhone/iPad, sincronización, recuperación y copia | Recorridos diarios completos y prueba real entre dispositivos/entorno seguro; comprobar restauración y conflictos | 1–3 semanas |
| 5. Versión privada | Versión candidata, notas de cambio, copia y plan reversible | Juan prueba y autoriza publicación; verificación de la conexión de Aire con ChatGPT tras despliegue | Según resultado |
| 6. Herramientas futuras | Metrónomo, afinador, bordón, generadores, audio opcional | Integración coherente con ejercicios, permisos y uso en dispositivos | Por prioridad |

Los plazos son orientativos, dependen del acceso al repositorio, volumen de trabajo, disponibilidad de los métodos, tiempo real de los agentes y pruebas. Los pasos de seguridad y portabilidad pueden hacerse antes o en paralelo a la mejora pedagógica una vez definido el entorno. El análisis acústico, vídeo, conciertos y pruebas musicales específicas de rendimiento quedan aplazados.

## Autonomía y decisiones
El desarrollo rutinario de tareas previamente acordadas y sus pruebas puede avanzar con un agente sin solicitar cada vez qué modelo utilizar si Juan acepta este marco. Cambios importantes de rumbo, criterios de estudio, datos reales, permisos, compras, infraestructura y publicación requieren aprobación. Revisar los costes y elegir el modelo según dificultad: razonamiento medio en documentación, cambios acotados y UI; alto para reglas de progresión, arquitectura y errores de persistencia. Reservar niveles superiores para bloqueos justificados. Mantener velocidad estándar.

## Presupuesto
Referencias consultadas el 27/12/2026. ChatGPT Plus cuesta 20 USD/mes en la web. Claude Pro cuesta 20 USD/mes con facturación mensual e incluye Claude Code. La cuota de Plus puede ser compartida entre ChatGPT y Codex; comprobar Configuración > Uso. ChatGPT Pro 100/200/500 tienen precios mensuales de 100/200/500 USD y cuota semanal compartida. Claude Max cuesta 100 USD/mes en su documentación actual. GitHub Free permite repositorios privados, con limitaciones en protección de ramas y cuotas de CI; para exigir revisiones y protecciones de ramas privadas valorar GitHub Pro. Verificar los importes finales regionales en euros e impuestos antes de contratar.

Propuesta inicial: 45–60 €/mes como presupuesto orientativo (Plus existente, Claude Pro si el piloto lo justifica y una pequeña reserva para GitHub/CI). Para una fase intensiva, 120–160 €/mes como techo provisional, subiendo el plan de uno de los proveedores en función del cuello de botella. No contratar ambos superiores sin medir beneficio. API y consumos de CI pueden facturarse aparte, poner límites y evitar ejecuciones IA por cada commit.

Durante el piloto, registrar tareas aceptadas sin reprogramar, tiempo desde petición hasta PR válido, incidencias de regresión, intervenciones manuales de Juan y consumo. Tras dos o tres tareas comparables, decidir si ampliar. No prometer porcentajes de ahorro aún.

Fuentes:
- https://help.openai.com/en/articles/6950777-what-is-chatgpt-plus
- https://help.openai.com/en/articles/20001625-understanding-chatgpt-and-codex-shared-usage-limits
- https://help.openai.com/en/articles/9793128-about-chatgpt-pro-tiers
- https://claude.com/pricing
- https://support.claude.com/en/articles/11049741-what-is-the-max-plan
- https://docs.github.com/en/get-started/learning-about-github/githubs-plans
- https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches
- https://help.openai.com/es-es/articles/11145903-connecting-github-to-chatgpt
- https://code.claude.com/docs/en/claude-code-on-the-web

## Plan inicial de arranque (referencia histórica)
Juan solo necesita una cuenta propia de GitHub con autenticación en dos pasos. Crear repositorio personal privado vacío llamado Aire (sin README generado si importaremos el código). Confirmar URL del repositorio y conectar GitHub a ChatGPT con acceso exclusivo a Aire. No subir todavía el ZIP de código hasta completar la revisión de exportación. La conexión de lectura en ChatGPT y la autorización de escritura de Codex/Claude deben verificarse por separado. Tras la copia revisada, ejecutar las tareas AIRE-001 a AIRE-003. Mantener la app publicada intacta.
