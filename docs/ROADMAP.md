# Aire — hoja de ruta para el desarrollo compartido
Actualizada el 28 de diciembre de 2026

## Dirección
Conservar Aire como aplicación privada de trompeta y seguir las decisiones de los diez cuestionarios. Primero trasladar el contexto y el proceso de desarrollo a un repositorio privado; mantener separados el alojamiento actual, los datos de estudio y los permisos de ChatGPT. El objetivo es que Juan pueda expresar una idea y recibir una mejora completa y probada, sin supervisar cada cambio técnico.

## Organización
Juan decide. ChatGPT dirige y coordina; una segunda cuenta investiga ([#33](https://github.com/juancg147-arch/Aire/issues/33)). Claude Code es el desarrollador principal y Codex el complementario. El reparto y el método están en [AGENTS.md](../AGENTS.md#coordinación-en-github); la cola y el relevo, en [#17](https://github.com/juancg147-arch/Aire/issues/17).

## Situación actual
La versión publicada sigue siendo B7.45 (`3ed8e0d`). `main` va por delante y no se ha publicado.

| Bloque | Estado | Depende de |
| --- | --- | --- |
| Base, dependencias y comparación semanal | Integrado | — |
| Semana adaptable, práctica sin instrumento, aprendizaje, Biblioteca y «También trabaja» | Integrado | — |
| Prueba en el móvil, página privada con datos ficticios | Integrado | — |
| Textos y fechas | Integrado | — |
| Comprobación automática en cada PR | Integrado | — |
| Copia sin conexión actual y recarga durante el estudio | Integrado | Prueba en iPhone y iPad |
| Entorno permanente de pruebas en Cloudflare | Activo desde el 28/12/2026. [Guía](ENTORNO_PRUEBAS.md#entorno-permanente) | Prueba de Juan en iPhone y iPad |
| Prueba de aceptación de la semana | Issue [#27](https://github.com/juancg147-arch/Aire/issues/27) | Juan, en iPhone y iPad |
| Reglas del entrenador | Issue [#21](https://github.com/juancg147-arch/Aire/issues/21) | Investigación y aprobación de Juan |

### Investigación
- 08–11: relevo en [#16](https://github.com/juancg147-arch/Aire/issues/16). Los defectos que señalaba están corregidos; no autoriza código nuevo.
- 13: [informe de flexibilidad](investigacion/13-flexibilidad-molina-bai-lin-ost.md), integrado.
- 13 bis, 14, 15 y 16: informes integrados en `docs/investigacion/`, como fuentes.
- 17 y 18: en curso, [#33](https://github.com/juancg147-arch/Aire/issues/33).

Un informe integrado es una fuente, no una regla activa.

### Limitaciones conocidas
- No se ha probado en Safari ni en dispositivos reales.
- La versión publicada rechaza una copia creada con `main` si alguna ficha usa «También trabaja». Al revés no hay problema: conservar una copia antes de publicar.
- El código anterior arrastra errores de lint. No bloquean, pero no pueden aumentar.
- El diario admite 1,5 MB: con datos ficticios, unas 180 sesiones de 6 ejercicios. Ampliación ensayada con datos ficticios; [resultado y lo que falta](AMPLIACION_DIARIO.md), en [#62](https://github.com/juancg147-arch/Aire/issues/62). La migración real no está autorizada.
- `main` no está protegida en GitHub: la disciplina de PR depende de los agentes.

### A largo plazo
Cloudflare como alojamiento definitivo es una posibilidad por valorar, si conserva todas las funciones y la conexión con ChatGPT. No está decidido.

### Bloques en curso, sin decisiones pendientes
Pedidos por Juan el 28/12/2026, mientras terminan las investigaciones 17 y 18.
1. AIRE-020: consumo en Cloudflare y vuelta atrás.
2. AIRE-021: Aire como aplicación en iPhone y iPad.
3. AIRE-022: continuar en otro dispositivo, borradores y copias.
4. AIRE-023: revisión transversal de uso.
5. AIRE-024: qué se puede reutilizar para el entrenador, sin reglas pedagógicas. [Arquitectura](ARQUITECTURA_ENTRENADOR.md).
6. AIRE-025: ensayo de la ampliación del diario. [Resultado](AMPLIACION_DIARIO.md).
7. AIRE-026: lo que faltaba de la ampliación, con datos ficticios. [Resultado](AMPLIACION_DIARIO.md).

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
