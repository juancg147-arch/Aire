# Simulación semanal

Issue #16 (AIRE-008). Prototipo aislado con datos ficticios: la aplicación no lo usa, no cambia el generador semanal y no guarda nada. `npm run simulacion` genera `outputs/aire-simulacion-semana.html`.

| | A · Dos objetivos por día | B · Un objetivo por día |
| --- | --- | --- |
| Tramo diario | 7 + 7 min | 14 min |
| Por objetivo | 14 min en dos días | 14 min en un día |
| Prioridades en la semana | 70 min | 70 min |
| Motivo para probarla | Segunda ocasión para comprobar | Más tiempo seguido para un problema |
| Incertidumbre | El tramo puede quedarse corto | No hay comprobación esa semana |

La preparación, el ejercicio de transferencia técnica, la clase y el ensayo son idénticos en ambas. Los minutos son datos de prueba, no una recomendación.

## Alcance
Solo entrenamiento técnico. Las obras y el repertorio se trabajan con el profesor. La transferencia se hace entre ejercicios técnicos: por ejemplo, llevar un ligado a una escala. La clase y el ensayo aparecen solo como contexto de la agenda.

La duración es variable. Unos 90 minutos son habituales, pero no son objetivo, límite ni obligación. Cada día admite su propio tiempo disponible; lo que sobra queda libre.

## Reglas de cálculo
- Cada ejercicio tiene un objetivo principal. Los secundarios se muestran, pero no suman.
- Los tiempos se separan como en Aire: con instrumento, sin instrumento, descansos y otros.
- Al acortar un día se reduce primero el tiempo activo desde el final. Un ejercicio que no cabe sale entero, y se indica con su descanso.
- Un día omitido no se compensa. El sexto es opcional y el descanso queda vacío.
- Una clase o un ensayo ocupa el tramo sin inventar minutos tocando. Si ya consta en la agenda, no se duplica.

## Relación con el código actual
`weekEvidence` ya reúne agenda, sesiones y actividades por día; la simulación puede leerlo sin escribir. `proposeWeek` reparte por técnicas y minutos, sin distinguir objetivo principal, secundario ni ocasión de comprobar. Esa sería la diferencia que integrar si se aprueba.

## Decisiones abiertas
1. ¿Interesa que Aire ofrezca A, B o ambas, o solo la comparación?
2. ¿Qué cuenta como comprobar: tocar de nuevo el pasaje o responder a la pregunta de AIRE-006?
3. ¿Qué hacer con un ensayo exigente: solo mostrarlo o proponer aligerar ese día?
4. Al acortar, ¿qué se conserva primero: la preparación, la prioridad o la transferencia? La simulación recorta desde el final por sencillez.
