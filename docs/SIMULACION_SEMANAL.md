# Simulación semanal

Issue #16 (AIRE-008). Prototipo aislado con datos ficticios: la aplicación no lo usa, no cambia el generador semanal y no guarda nada. `npm run simulacion` genera `outputs/aire-simulacion-semana.html`.

## Alcance
Solo entrenamiento técnico. La transferencia se hace entre ejercicios técnicos. Clase y ensayo aparecen como contexto de la agenda. La duración es variable: unos 90 minutos son habituales, pero no son objetivo, límite ni obligación.

## Propuesta C · Varios aspectos cada día
Notas largas, bending, Cichowicz/Friedrich, Clarke, flexibilidad, articulación, escalas, arpegios, intervalos y registro. Cada día reúne seis o más, y el énfasis cambia de una jornada a otra.

| Papel | Significado | Minutos |
| --- | --- | --- |
| Habitual | Ejercicio propio de mantenimiento | Suman |
| Énfasis | Ejercicio propio con más atención ese día | Suman |
| Opcional | Solo si hay tiempo y ganas | Aparte |
| Integrado | Otro ejercicio también lo trabaja | No suman; cuentan como ocasión |

Se pueden cambiar aspecto, papel, minutos y aspectos integrados, y añadir o quitar ejercicios. Los minutos y las relaciones de integración son ejemplos, no recomendaciones ni equivalencias acreditadas.

## Modelos de comparación
A reparte 7 + 7 minutos y da a cada objetivo dos días. B dedica 14 minutos a uno. Ambos suman 70 minutos de prioridades. C dura distinto cada día: sus minutos no son comparables con A y B.

## Reglas de cálculo
- Cada ejercicio suma una vez, en su aspecto principal.
- Los tiempos se separan como en Aire: con instrumento, sin instrumento, descansos y otros.
- Un día omitido no se compensa y el descanso está protegido.
- Tiempo disponible, omisión y clase en el tramo son ajustes reversibles: el plan se conserva debajo.
- Al faltar tiempo se recorta tiempo activo. Un ejercicio que no cabe sale entero, y se indica con su descanso y con lo que llevaba integrado.

## Defectos corregidos
Encontrados al revisar el código. El informe 08 de ChatGPT no estaba disponible, así que **falta confirmar que son los tres que señala**.

1. Al cambiar el objetivo de un ejercicio se arrastraban datos del anterior, como «sin BPM».
2. Acortar un día borraba ejercicios: al recuperar tiempo no volvían, y el orden de los ajustes cambiaba el resultado.
3. Un ejercicio con cero minutos activos contaba como día trabajado y como ocasión de comprobar.

Además, la página afirmaba «mismo tiempo» aunque se hubieran editado los minutos, y la función de omitir aceptaba el día de descanso.

## Decisiones abiertas
1. ¿Qué aspectos deben ser habituales y cuántos énfasis admite un día? C usa dos o tres solo como ejemplo.
2. Al faltar tiempo, ¿qué se conserva? C quita primero lo opcional, luego lo habitual y al final el énfasis. Es provisional.
3. ¿Lo integrado basta para mantener un aspecto o hace falta trabajo propio?
4. ¿Qué cuenta como comprobar y qué hacer con un ensayo exigente?
