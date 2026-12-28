# Aire — Investigación 22. Integración funcional de los métodos

**Fecha:** 28 de diciembre de 2026  
**Estado:** propuesta documental para revisión de Juan y del centro de mando; no autorización de implementación.  
**Base examinada:** main, `852d03d913b3197a78e747331282f208b04b44db` (integración PR #74, bloque 21).  
**Dependencias:** investigaciones 01–21, especialmente 04, 12, 13/13 bis, 14, 15, 17–21; issues #17, #21, #29, #33 y #64; documentación maestra y catálogo actual.  
**Destino:** coordinación entre la cuenta principal, Claude Code y Codex. Ningún código, regla, dato personal, permiso o publicación se modifica.

## 1. Resumen ejecutivo

La biblioteca de Aire no debería ser únicamente un listado de métodos, ni un buscador que devuelva cualquier ejercicio con la etiqueta «flexibilidad». Su función es ayudar a elegir **qué hacer, para qué, en qué condiciones, qué alternativa conserva el objetivo y cómo comprobar si está funcionando**. La matriz 17 proporciona el vocabulario y las referencias; 20 organiza el entrenamiento; 21 interpreta resultados. Este bloque traduce esas tres piezas a un único contrato funcional.

La unidad fundamental no es el libro, la página, el nombre de la técnica ni el BPM: es una **referencia identificable del ejercicio, ejecutada en una condición concreta con una intención definida**. El método aporta procedencia y posibilidades; la planificación decide el objetivo y el presupuesto; el diario conserva la realización real; el entrenador analiza la evidencia. No crear un segundo catálogo ni una segunda fuente de verdad.

Propuestas principales:

- Separar identidad, localización, condiciones, propósito, parentesco, afinidad y resultado. La coincidencia de método, página o etiqueta no certifica equivalencia.
- Buscar por la dificultad concreta que se pretende trabajar, además de por nombre y capacidad. Las facetas internas de 17 no necesitan aparecer como códigos en la pantalla.
- Priorizar siempre alternativas manejables y justificables, sin equiparar demandas, cambiar categorizaciones ni imponer dosis automáticamente.
- Conservar la referencia habitual para evaluar retención; probar otros métodos como transferencia o cambio de estrategia cuando aporte información.
- Mantener la biblioteca como orientación cuando la fuente solo está localizada a nivel de sección. Reservar la selección de una unidad exacta para referencias suficientemente determinadas.
- Mostrar la relación con otros métodos y la diferencia relevante, no una lista de equivalentes universales. No reproducir partituras.
- Introducir el refinamiento en una primera muestra pequeña y comprobable; no catalogar masivamente ni migrar datos antes de resolver #21/#29 y aprobar el diseño.

**Resultado adicional de la revisión:** la copia original privada de Cichowicz de 20 páginas contiene dos bloques encabezados VC I y VC II. Esto aclara una duda concreta del PR #72 de Claude, pero no identifica las filas legadas del catálogo sin comprobar sus referencias. La copia Friedrich de 3 páginas es distinta.

## 2. Estado real y coordinación

Se consultaron AGENTS.md, CLAUDE.md, los criterios de desarrollo, hoja de ruta, documentación de entrenador y ejercicios multidimensionales, issues #17/#21/#29/#33 y los PR correspondientes. La matriz 17 está integrada por #65; periodización y entrenador iniciales por #67; los bloques 19, 20 y 21 por #68, #71 y #74. Estar en main prueba incorporación documental, no aprobación automática de todas sus hipótesis.

| Trabajo relacionado | Alcance y consecuencia para 22 |
|---|---|
| #17 | Coordinación de tareas; respetar liderazgo de la cuenta principal y desarrollo de Claude. |
| #21 | Continúan pendientes las decisiones pedagógicas sobre comparación, intenciones, retención y rendimiento. No resolverlas unilateralmente mediante etiquetas nuevas. |
| #29 | Está aprobado mostrar/editar «También trabaja» en ficha, edición y Estudio, preservando rutinas. Quedan aparte separación ESC/ARP/INT, contribución a metas secundarias y vistas de planificación/evolución. No cambiar contadores. |
| #33 | Itinerario de investigación y documentación; este bloque depende de 17–21 y prepara 23. |
| #62, #69, #73 | Continuidad del diario en pruebas con datos ficticios. #73 comprueba caso de dispositivo dormido y poda de generaciones; detecta generaciones preparing abandonadas. No es tarea de catálogo ni autoriza migrar registros reales. |
| #70 | Auditoría previa de semántica y cobertura. Reutilizar sus hallazgos, sin repetir pruebas. |
| #72 (AIRE-027) | Claude prepara tratamiento de alias VC I/II, advertencia del viernes y README. El PR solicita confirmar los bloques de Cichowicz. Aportamos comprobación documental en §4; no tocar resolver, semillas ni pruebas del PR. |
| #64 / 21 | El canal del entrenador tiene contrato de cambios acotado. No añadir consultas o escrituras ni sustituir ejercicios por parche no admitido. |

### 2.1 Qué existe y qué se reutiliza

Lectura estática del código de la base citada; no ejecución de la aplicación ni certificación de comportamientos en dispositivo real.

| Componente | Base reutilizable | Límite que importa aquí |
|---|---|---|
| catalogue.mjs / CatalogContext | Catálogo unificado de referencias, guías, personalizados, planes, histórico; prioridad de personalización; ID y origen. | La procedencia personal no acredita exactitud bibliográfica. No toda referencia de guía es una unidad exacta. |
| identity.mjs / catálogo | exerciseId, clave legada, relaciones padre, identificadores de aparición y revisiones. | Conservar el ID; no usar nombre o página para fusionar. Separar unidad de ejercicio, aparición de plan e intento. |
| guides.js / datos de conocimiento | Libros, fuentes, localizadores y guías de navegación; sourceFor/unitFor. | Algunas resoluciones son aproximadas por método, título o categoría. Una coincidencia de guía es orientación, no cotejo del ejercicio. |
| Library.tsx / library-navigation.mjs | Ficha, búsqueda, favoritos, relaciones y alternativas; acceso a original. | relatedEntries mezcla familia explícita y mismo método; alternatives usa afinidad de etiquetas. Mantener el aviso de que las sugerencias no son equivalencias. |
| SourceAccess.tsx | Preferencias de edición y documento, página, enlace, verificación y firma del usuario. | Un enlace válido, una página heredada o una coincidencia de edición no son verificación del contenido. Una preferencia por método no identifica todas las posibles ediciones. |
| capacities.mjs | Categoría primaria c y secundarias also; etiquetas legibles. | Tiempo/carga van a la primaria; also no demuestra dominio ni suma objetivo. Mantener las decisiones #29. |
| demand.mjs | Valoración técnica y física personal de 1–3; 0 desconocido; familia y comparación conservadora. | No es escala fisiológica, ni dificultad universal por número de ejercicio o método. No heredar una valoración entre condiciones como hecho medido. |
| parameters.mjs / editor | Minutos, tempo y configuraciones de tarea; edición temporal y personal según flujo existente. | Un valor prefijado no es realización, dosis de autor ni nueva marca personal. |
| week-replacement.mjs | Sustituciones dentro de choices[c], comprobación de familia/valoraciones, propósito explícito cuando corresponde, previsualización, seguridad y reconfirmación. | No soporta por ello sustitución automática cruzando categorías. Debe conservarse la validación real, incluido aviso de fatiga y cobertura de objetivos. |
| learning, goal-quality, técnico y diario | Observaciones, propósito y comparaciones según cobertura real; contrato 21. | No contar repeticiones, resultados de otra modalidad o datos ausentes como intento satisfactorio. |
| Bandeja/entrenador externo | Explicación y propuestas de cambios admitidos sobre plan no iniciado. | Sustitución o configuración musical no admitida en v2: texto/manual. No crear canal paralelo o saltar la aprobación de Juan. |

Hallazgo documental: la descripción de Colin en la guía actual refleja disponibilidad de copia completa no revisada; 13 bis y 17 ya verificaron una copia aportada con tres volúmenes y varias unidades. Corregir metadatos será razonable cuando se apruebe trabajo de catálogo, pero no afirmar que toda su música fue comprobada ni alterar la guía en esta rama.

## 3. Fundamento y límites de las recomendaciones

Se utiliza la clasificación acordada en 17 y 19: **DT** evidencia científica directa en trompeta; **I** evidencia indirecta; **PA** fuente pedagógica de autor/edición; **HP** hipótesis o propuesta de Aire; **DU** decisión explícita de Juan; **EX** comportamiento existente observado en código. Son clases diferentes, no niveles de una misma puntuación.

| Fundamento | Aplicación funcional | Qué no justifica |
|---|---|---|
| PA: organización y consignas de métodos 04, 12–17 | Localizar unidades y distinguir sus tareas, modalidades, variaciones y relaciones declaradas. | Que una prescripción antigua sea una dosis óptima universal o una equivalencia probada. |
| DT limitada: estudio de intención musical en trompeta natural, 2023, DOI 10.1177/20592043231151416 | Favorecer una consigna observable en el resultado sonoro; distinguir la tarea de sus instrucciones. | Extrapolación directa a toda trompeta moderna con válvulas. Participaron siete estudiantes del docente investigador; no valida las familias ni un ranking de métodos. |
| I: Czyż, Wójcik y Solarská (2024), revisión y metaanálisis de interferencia contextual y transferencia, DOI 10.3389/fpsyg.2024.1377122 | Explorar transferencia y conservar pruebas de referencia; permitir variación deliberada. | Rotación aleatoria obligatoria. Efecto global SMD 0,55, laboratorio 0,75; aplicado 0,34 no significativo. No es un ensayo de práctica de trompeta ni fija frecuencia de rotación. |
| HP: coincidencia de propósito, condiciones y exposición | Generar candidatos explicables, reducir variables simultáneas y comprobar respuesta. | Inferencia de causalidad o de mejora en otro estudio sin probarlo. |
| DU: entrenamiento técnico personal, enfoque visual, tiempo adaptable, decisiones relevantes confirmadas | Priorizar ficha, referencia y acción clara; evitar pantallas técnicas obligatorias. | Imponer repertorio, duración fija o algoritmo que se autoaprueba. |

Fuentes científicas focales: [estudio de intención musical](https://doi.org/10.1177/20592043231151416), [revisión de transferencia](https://doi.org/10.3389/fpsyg.2024.1377122). Consulta focalizada de resultados indexados y fragmentos accesibles; acceso completo a algunas páginas bloqueado, no una nueva revisión sistemática. La evidencia de entrenamiento físico y práctica instrumental de 01–19 permanece como contexto; no se deriva de ella una equivalencia entre ejercicios concretos. Los diseños de selección de §5–12 son HP, aunque sus localizadores estén fundamentados en PA.

## 4. Procedencia: verificar antes de recombinar

### 4.1 Cinco dimensiones independientes

1. **Unidad y edición:** autor/compilador atribuido, colección/volumen, edición o copia identificable, ancla interna (sección/grupo/estudio/subvariante) y página PDF desde 1; página impresa solo si comprobada.
2. **Alcance de revisión:** V = unidad vista/documentada en fuentes anteriores; E = encabezado/sección verificada, no toda unidad; L = localización textual/OCR o relación declarada; N = pendiente, no disponible o desconocida. V solo en el alcance revisado, no por herencia a toda página o libro.
3. **Vinculación a copia personal:** coincide, no vinculada, pendiente o conflicto de edición; firma de confirmación de usuario existente. Un cotejo de investigación no activa ese estado.
4. **Relación pedagógica:** evidencia separada de cada vínculo; autor declara adaptación, observación de tarea, afinidad propuesta, ensayo personal observado, etc.
5. **Resultado:** únicamente evidencia de ejecución real con condición y propósito relevantes; desconocido si no consta.

No colapsar las cinco dimensiones en «verificado / no verificado», estrellas o porcentaje de confianza. Una referencia V puede no estar asociada al archivo personal; una relación HP puede unir dos referencias V; una referencia E puede servir para localizar un apartado sin afirmar qué estudio exacto contiene. Una página heredada solo orienta. Al cambiar edición, referencia, ancla, variante o documento, reexaminar la firma de verificación y conservar la referencia histórica; no proyectar el nuevo vínculo retrospectivamente. Evitar convertir el desplazamiento PDF/impresa de una edición en regla global.

### 4.2 Comprobación focal de Cichowicz y Friedrich (para #72)

Se reabrió **la copia privada aportada por Juan**, archivo CHICOVITZ.pdf dentro del ZIP de métodos Parte1; 20 páginas comprobadas con pdfinfo. Se cotejaron visualmente encabezados de páginas 1, 2, 6, 7, 11, 12, 13, 20. Matriz de 04/17: 

| Copia | Bloque | Anclas y localización |
|---|---|---|
| VC largo, 20 pp | VC I | A PDF1, B2, C3, D4, E5, F7, G8, H9, I10, J11. PDF6 sin contenido de ejercicio comprobado en matriz. |
| Misma copia | VC II | A PDF12, B13, C14, D15, E16, F17, G18, H19, I20. |
| CICHOWICZ FRIEDRICH.pdf, 3 pp | RF breve | Referencia separada, inicio PDF1 sin métrica fija; no pertenece a VC I A ni VC II A. |

Los encabezados de comienzo I/II y final J/I están efectivamente diferenciados en esa copia. Se confirma la localización, no el origen editorial de cada frase ni identidad de todo lo llamado «VC 1» en Aire. La copia no contiene un bloque identificado VC IV. Las filas legadas VC 1, VC I, VC II, VC IV y grupos deben contrastarse con el ancla real antes de relabelar o enlazar; «A» en I no es «A» en II. Solo proponer concordancias verificadas por fila. El resolver conservador de #72 es compatible con esta política: no deducir una procedencia desde un alias dudoso. No adjuntar PDF, imágenes ni música a GitHub.

### 4.3 Inventario y acceso

Las copias de ML (Toni Molina), BL (Bai Lin), NO (Nathan Ost I/II), CC (Colin tres volúmenes), ST (Stamp), SH (Schlossberg), BM (Benjamín Moreno), MS (Sachs), RF, VC, HC (Clarke), CG (Gekker), JA (Arban), AV (Vizzutti I) y hoja SW están documentadas en 17, con alcance desigual. Se recuperaron los ZIP/archivos privados previamente aportados y los informes. Se comprobó de nuevo únicamente el punto VC/RF de §4.2; el resto de localizadores se apoya en la matriz. Vizzutti II está inventariado, no auditado estudio por estudio. La atribución de SW a Jacobs no está certificada. Ost III no está disponible como original, según Juan: ninguna transcripción o versión completada anterior se tratará como original. No hace falta solicitarlo para diseñar o validar la primera fase. Si se necesitara una unidad concreta futura, solicitar la página/edición original pertinente, sin reconstruir huecos ni buscar copias protegidas en internet.

## 5. Modelo funcional: separar seis cosas que hoy pueden parecer una

No es un esquema de base de datos aprobado. Nombres conceptuales para que Claude reutilice estructuras o vistas existentes tras comprobarlas.

| Entidad conceptual | Identidad y contenido | Invariantes |
|---|---|---|
| Método/copia de fuente | Método canónico + edición/copia, evidencia de autoría y posición PDF/impresa. Alias explícitos y no ambiguos. | Dos archivos del mismo método no son idénticos por título. PDF personal se referencia, no se redistribuye. |
| Unidad original | ID estable de referencia, ancla interna, nivel de revisión, objetivo(s) potencial(es), rasgos, parámetros aplicables. | Libro/página no son unidad; un grupo puede contener varias unidades; se admiten fichas de sección sin fingir ficha exacta. |
| Variante de usuario | ID propio, parentExerciseId solo para derivación real de unidad/variante; cambios intencionales y referencia conservada. | Variar un parámetro de una aparición no crea obligatoriamente variante. Copiar no fusiona IDs. |
| Condición de tarea | Parámetros relevantes: fragmento, registro, tonalidad, pulso/unidad, subdivisión, duración, dinámica, articulación, repeticiones, pausas, modalidad, excursión de bending. | Planificado, indicado por fuente y realizado son distintos. Ausencia ≠ cero. Comparabilidad según objetivo, no hash ciego de todos los campos. |
| Aparición/resultado | ID de slot/revisión/registro/serie; categoría primaria, propósito y papel contextual P/D/C/T, referencias a condición real. | Historial no cambia por renombrar o reclasificar catálogo; contabilizar una vez. |
| Vínculo entre unidades | Tipo, alcance, dirección, diferencia, fuente/justificación, contexto y estado del vínculo. | No guardar equivalencia global ni asumir reciprocidad o transitividad. El vínculo no crea resultados. |

Ejemplo: se hace Bai Lin I en una condición habitual ligada; se realiza después una serie articulada. Si es edición puntual, la misma unidad con dos condiciones; si Juan desea reutilizar una configuración como variante, nueva ficha con padre y nombre distinguible, no borrado de la original. Si cambia a Colin I, otra identidad, enlace de afinidad, no un hijo ficticio de Bai Lin. Si guarda dos versiones personales con parámetros inicialmente iguales, mantenerlas separadas hasta una decisión expresa de organización; no unificar sus resultados.

Una ficha de catálogo puede registrar origen editorial, potenciales objetivos y perfiles; una aparición elige la intención de 21, el rol del ejercicio para esa sesión y la condición. La función P (preparar/calibrar), D (desarrollar), C (consolidar) o T (transferir) depende del uso y no del método. No generar cuatro clones ni convertir P en descanso: incluso una preparación puede ser físicamente exigente.

### 5.1 Parámetros aplicables, no campos obligatorios nuevos

Mostrar solo los que estén disponibles y afecten al ejercicio. Para notas largas, segundos, registro/dinámica y pausa; para flexibilidad, fragmento, registro, pulso, unidad y densidad; para digitación/articulación, tonalidad, tipo de ataque, subdivisión; para bending, excursión elegida y calidad de retorno; para flujo, frase y pausa (pulso opcional sin métrica fija). No ofrecer metrónomo obligado a RF, ni campo «BPM máximo» a práctica mental. Configuración de autor se puede describir como tal si consta; no precargar una dosis como regla personal.

La tarea estimada de 16 pulsos a 96 BPM dura 10 s; a 80 BPM 12 s. Es un 20 % más de tiempo, aunque el pulso baje ~16,7 %. Por ello no ordenar demandas exclusivamente por BPM. Cambiar simultáneamente registro, densidad y duración puede convertir una alternativa en otra dificultad. El reloj no mide cada segundo de emisión; las pausas de partitura, personales y del temporizador no se confunden.

## 6. Taxonomía operativa y compatibilidad con categorías actuales

La matriz 17 no es una lista de nuevas categorías de tiempo. Proponer filtros y facetas dentro de la biblioteca y consulta del entrenador, conservar c y also hasta decisión específica #29. Cruce orientativo; la intención real determina categoría primaria cuando el flujo existente lo permite.

| Categoría actual | Facetas de 17 más pertinentes | Qué discriminar para buscar | Riesgo de mala clasificación |
|---|---|---|---|
| 1 Notas largas | S, R1 | Ataque, estabilidad, final, matiz, duración | Marcar resistencia o registro alto como logro por sostener una nota. |
| 2 Bending | B, R2 | Desviación controlada, retorno, contexto cromático/diatónico | Buscar profundidad máxima, tratarlo como equivalente a salto entre parciales. |
| 3 Flujo | FL; F4/R6 posibles | Frase, continuidad, respiración con contexto, control final | Forzar metrónomo o calificar como P automáticamente. |
| 4 Flexibilidad | F1, F2, F3, F4, F5, F6 | Enlace básico; ida/vuelta; oscilación/densidad; encadenamiento; coordinación contextual; contraste de modalidad | Mezclar trino de labio, rapidez digital y velocidad de lengua. |
| 5 Digitación | DIG, CO contextual | Precisión de válvulas, tonalidad, pulso, sincronización | Asumir que digitación correcta prueba ataque. |
| 6 Articulación | A1, A2, A3; F6 contextual | Ataque, igualdad de lengua, doble/triple y acentos | Equiparar BPM de subdivisiones o de articulado/ligado. |
| 7 Escalas, arpegios, intervalos | ESC, ARP, INT | Recorrido escalar, armónico, salto y dirección | Dividir tiempo/categorías antes de decisión #29. |
| 8 Registro | R1, R4, R5, R6 | Respuesta alta, llegada/retorno, ataque y dinámica, función en patrón | Tratar un máximo aislado como dominio de todo el recorrido. |
| 9 Pedales | R3 | Grave/pedal, vuelta, continuidad | Atribuir automáticamente ganancia de registro agudo. |
| Transversal (no crear categoría) | RES, CO | Calidad mantenida, coordinación de variables | Duplicar minutos o inferir carga fisiológica. |
| Modalidad/intención (no crear categoría instrumental) | R7, MEN | Práctica mental, canto, gesto, boquilla, trompeta | Confundir actividad física de boquilla con pausa o minutos de trompeta; no mapear a un enum no soportado. |

Capacidades de alto nivel → facetas legibles → parámetros de dificultad. El usuario debería poder elegir «me cuesta volver después de un salto» sin conocer F2/R4/INT. Internamente se buscan todas las unidades con objetivo compatible; la categoría elegida para contabilizar sigue siendo una y se muestra claramente. No inferir F1–F6 desde el mero nombre del autor.

**Ejemplo de contabilidad:** 8 min asignados a flexibilidad con secundarias flujo y registro. Plan/cobertura primaria = 8 min flexibilidad. En el conjunto de tiempos, 8, no 24. Si el usuario observa una respuesta de registro en ese estudio, puede aparecer como observación contextual si existe soporte aprobado, pero no se acreditan automáticamente 8 min ni cumplimiento de una meta de registro. En una segunda prueba específica de registro de 4 min, total de ambas apariciones = 12 min, no 20. Si la primera no se completó y el alcance real es desconocido, no inferir que se tocaron los 8 min a partir del presupuesto. No cambiar las reglas actuales ni sus históricos.

## 7. Red de relaciones: qué significa «similar»

Se propone representar enlaces tipados, no un porcentaje de equivalencia. Una ficha puede contener varios enlaces de distinta clase. Alcance y justificación deben poder consultarse y su estado cambiar sin modificar la observación original.

| Tipo | Dirección y uso | Ejemplo | Restricción |
|---|---|---|---|
| Mismo referente documental | Correspondencia bidireccional solo tras cotejo de ancla y edición. | Páginas PDF/impresa de la misma unidad de Colin. | Alias o texto parecido no basta; no fusionar IDs personales. |
| Deriva de / variante personal | Hijo → padre; navegación inversa. | Variante habitual de BL I con configuración guardada. | Usar parentExerciseId solo para linaje real; distinto ID e historial. |
| Alternativa declarada de autor | Generalmente dirigida, con alcance de la declaración. | Stamp 3a/3b respecto a 3. | No asegura dificultad ni transferibilidad equivalentes. |
| Adaptación declarada | Adaptación → fuente. | Gekker hacia materiales Clarke/Arban; BM hacia Bai Lin. | No identificar notas ni series exactas si no se cotejaron; no usar parentExerciseId entre autores. |
| Afinidad de tarea | Puede consultarse en ambos sentidos, no asumir que la sustitución lo sea. | BL I y Colin I inicial por enlace; BL III y Colin I V por densidad. | La afinidad no es evidencia de sustitución adecuada en ambos contextos. |
| Candidato para mismo propósito | Original/objetivo → candidato en condición y disponibilidad definidas. | Colin I en fragmento conocido para trabajar precisión que falla en BL I. | Validar antes de proponer cambio; no es relación transitiva. |
| Complemento / contraste | Dirigido por el propósito de comprobación. | Bending de Sachs y nota estable posterior; práctica de lengua seguida del patrón coordinado. | No reemplaza el objetivo original ni hereda resultado. |
| Prueba de transferencia | Referencia entrenada → tarea distinta a probar. | Control de retorno en BL II → prueba específica de retorno en SH II. | Registrar resultado nuevo; no llamar retención ni actualizar récord del origen. |
| Observación personal vinculada | Dirección, fecha/condición, finalidad, procedencia del dato. | Juan conserva calidad al cambiar a otra unidad en ensayo ficticio. | Análisis descriptivo; no prueba causalidad ni aprobación de regla. |

El conjunto actual de relacionados (padres/hijos/hermanos y mismo método) seguirá siendo útil para navegar. Su bloque visual «Relacionados» no deberá significar «puedo sustituirlo sin revisar». Si solo hay etiquetas compartidas, presentar «También puede interesarte» o «Otra forma de trabajar este objetivo», con diferencia explícita. Una sugerencia no debe volverse vínculo permanente por clic, aceptación ni ejercicio favorito. Si A y B pertenecen a la misma familia, y B y C trabajan una faceta parecida, A y C no adquieren la misma condición o historia.

### 7.1 Caso real de referencias casi iguales

CG p4 declara una relación con Clarke II; CG p13 con primeros estudios de Arban 10 (JA p13); en CG p14 los localizadores rítmicos JA 19 p28 y 29 p32. JA 19 de primeros estudios, p14, no es la misma unidad que JA 19 de estudios rítmicos p28. CG p15 vincula unidades de Schlossberg, incluidas 25 PDF11(impresa 6) y 30/31 PDF13(impresa 8); el cotejo anterior solo abarca comienzo de 31. Los títulos/números repetidos y la adaptación de autor requieren anclas distintas. Ni cambiar la digitación ni respetar el número «19» demuestra identidad de tarea. Se pueden incluir relaciones declaradas con alcance específico sin copiar música.

## 8. Procedimiento de selección

### 8.1 Entradas de una consulta

- Contexto: navegación libre, selección para bloque planificado, sustitución de una aparición pendiente, ajuste manual durante estudio o petición al entrenador.
- Objetivo primario, faceta o resultado observable; rol P/D/C/T cuando proceda; objetivo secundario informativo.
- Referencia de partida, si existe; dificultad observada (qué falla y en qué condición, sin diagnosticar anatomía).
- Prioridades del microciclo, disponibilidad, presupuesto real de tiempo y pausas, restricciones expresadas, clase/ensayo, contexto de recuperación, condiciones elegidas.
- Fuentes y acceso privado, ejercicios/variantes existentes, favoritos, observaciones comparables y preferencias pertinentes de Juan.
- Datos desconocidos conservados como tales. Si solo dice «flexibilidad», ofrecer pocas familias explicadas y la opción de concretar; no elegir por número de página.

### 8.2 Generación y filtrado

1. Si existe una referencia personal conocida y basta ajustar condición, ofrecer conservarla antes de cambiar de método (no regla rígida: se justifica por comparabilidad y coste de cambio).
2. Buscar unidades exactas/localizadas, variantes personales explícitas, vínculos declarados, candidatos por faceta y complementos. No completar catálogos ausentes ni inferir notas, tesituras o niveles desconocidos.
3. Separar **seleccionable** (referencia identificada y configuración realizable), **candidato por revisar** (por ejemplo, sección E o edición no vinculada), **consulta** (afinidad general), **comprobación** (transferencia), y **no procedente** (restricción incompatible). Una referencia exacta no obliga a confirmar el PDF personal antes de practicar manualmente si Juan conoce la unidad; indicar la limitación.
4. Si hay aviso de fatiga o restricciones, aplicar los guardarraíles existentes y las preferencias pertinentes. No compensar con más exposición alta, duplicar dificultad ni prometer que el candidato es ligero sin evidencia. Si no consta valoración, no asumir 0 = fácil. Si no hay alternativa manejable conocida, ofrecer reducir alcance, posponer, pausar o terminar conforme al contexto; no forzar sustituto.
5. Para una sustitución dentro del plan, validar categoría, propósito, tiempo, pausa, continuidad de objetivos y alcance. No confundir la demanda de la tarea con el grado personal del ejercicio (condición puede haber cambiado). Si la opción pertenece a otra categoría, solo descubrimiento/replanificación explícita, no el reemplazo semanal existente.
6. Ordenar las candidatas válidas por: ajuste al resultado buscado; compatibilidad confirmada de condiciones y restricciones; referencia suficientemente concreta; familiaridad/evidencia personal pertinente; facilidad de acceso/preferencia. Una exploración T puede favorecer una nueva unidad pertinente. Son criterios legibles, no suma arbitraria de puntos. En caso de incertidumbre material o empate, mostrar diferencias y dejar elegir. No priorizar siempre lo más usado, ni recomendar novedad porque sí.
7. Justificar con una observación, una relación y una diferencia, indicando qué se comprobará. Si la observación es insuficiente, decirlo y ofrecer comprobar primero, sin presentar una conclusión personal ficticia.
8. Previsualizar impacto cuando el cambio afecte al plan: referencia anterior/nueva, parámetros que se conservan/cambian, sesiones/objetivos afectados, tiempo y descanso, comprobación posterior si se decide. Modificaciones de presupuesto y cambio de método son decisiones distintas. Aplicar solo con alcance y confirmación permitidos.

La opción favorita no gana a una restricción de fatiga; una relación de autor no gana a incompatible objetivo; una referencia con mejor acceso no convierte una prueba de transferencia en repetición comparable. No aumentar demanda automáticamente porque el histórico muestra éxito. No crear un ranking mundial de métodos.

### 8.3 Resultado de selección y aplicación

La salida contiene referencia y ancla, edición/estado, objetivo, tipo de relación, una razón observable, parámetros aplicables y diferencias, condición por verificar, alcance del cambio, código de incertidumbre legible y qué se comprueba después. Por defecto, no más de una recomendación principal y dos alternativas pertinentes; ampliar en Biblioteca. Esta es una preferencia de diseño HP, no restricción a consultas que pidan lista completa.

El flujo manual existente de edición/duplicación permite guardar variantes si Juan lo desea; una sustitución semanal ya tiene comprobaciones y previewReplacement. Reutilizar exerciseSelection (limpia configuraciones incompatibles), samePurpose cuando procede, y las revisiones del plan. No heredar automáticamente BPM, temporizador, ruta de notas o valores de boquilla de material distinto. No sobreescribir la ficha global si el usuario solo modifica la sesión. Si el entrenador v2 no admite selección de referencia, ofrecer instrucción manual con ancla; no construir un cambio v2 ilegítimo. Si la revisión cambia antes de aprobar, reevaluar.

## 9. De la matriz a selecciones concretas

La tabla no contiene prescripción de música ni ejercicios nuevos. Referencias y alcance provienen de 17 salvo verificación focal §4.2; ejemplos funcionales HP. Páginas PDF salvo que se indique. Los valores de tiempo del apartado siguiente son datos ficticios de validación, no recomendaciones de carga.

| Problema/objetivo | Referencia inicial posible | Otras unidades que buscar | Diferencia a comprobar |
|---|---|---|---|
| Entrada, estabilidad y final | Sachs notas largas p12 (impresa4), Schlossberg I p6–7 | Notas largas personales o Stamp 3 (p5–7 zona) | Ataque, final, sostén y matiz comparable; no sumar como dominio del agudo. |
| Desviación y retorno | Stamp bending p21 | Sachs p43 (imp37); BM B1 p19/B2 p20 | Tipo de recorrido, regreso al centro; cromático/diatónico es otra condición. No confundir con flexibilidad. |
| Continuidad | RF p1–3 | VC I grupo A p1 o II A p12, elegido por objetivo | Frase sin metro fijo frente a patrón de recorrido distinto; no comparar BPM libre. |
| Enlace breve | BL I p6–8 | CC I Étude I p3 (imp1); ML-I flex p12–15 | Verificar subunidad, llegada sin ataque extra, registro y sostén. |
| Amplitud y retorno | BL II p9–13 o V p24–29 | CC I Étude III p7 (imp5); SH II inicia p16 (imp11) | Conservar dirección, amplitud objetivo y calidad al volver; salto articulado no idéntico a ligado. |
| Oscilación/regularidad | CC I Étude V p16 (imp14) | BL III p14–18; NO I 8 p10 | Densidad y unidad de pulso; ritmo compuesto y cambio de posición pueden alterar dificultad. |
| Trino de labio | CC II trinos, fila G p25 (imp3) | Otra unidad de trino comprobada, BL III por afinidad de densidad | No sugerir trino de válvulas como equivalente; cabecera no establece todo el registro. |
| Cadena sostenida | CC I Étude IV p13 (imp11) | BL IV p19–23; NO II 1 p2 | Fragmento y final comparables; respiraciones y tiempo total independientes. |
| Flexibilidad en contexto | NO II 11 p12, 18 p19 | BL VI p30–38; CC III grupo 3, 7/8/9 p53/54/55 | Metros, recorrido y densidad; solo inicios E en CC, revisar variante exacta. |
| Contraste articulado/ligado | CC III apéndice p78 (imp32) | CG p4 o HC II p10–11 como contraste de coordinación diferente | Padre/documentación declarada, condición y finalidad; no mismo patrón por compartir contraste. |
| Digitación | HC IV p16–23; II p10–11 según objetivo | AV I p65–76; ST 6 p8–9 | Cambios de válvulas y pulso; el fragmento exacto decide. |
| Ataque y articulación | AV I p77–80 | CG p13–14 o unidad JA de primeros/rítmicos adecuada | T/K, carácter, exactitud de fuente; no velocidad igual de doble/triple. |
| Doble/triple | JA triple p155, doble p175 | AV I doble p81–94, triple p95–108 | Separar patrón, unidad, subdivisión, duración y estabilidad; no sumar las series. |
| Escalas/arpegios/intervalos | JA p58 escalas, p142 acordes, p125 intervalos | HC I p7–9 por cromatismo; CC II intervalos o SH II por salto | Facetas distintas dentro de la categoría actual 7; búsqueda, no cambio contable #29. |
| Llegada y regreso grave/pedal | ST 3/4a/4b/5 p5–7 zona; BM 9 p46 | MS p13 (imp5) para otro intervalo/retorno, según tarea | Distinguir grave/pedal, modalidad, llegada y regreso; no inferir mejora aguda. |
| Registro en frase y dinámica | SH II p16+ o CC II expansión, localizador según cabecera | VC II según grupo, ML registro p15 comienzo | Función específica y respuesta alta por ataque o dinámica; nunca rango continuo por una llegada. |
| Preparación con intención | BM p13–16 o ST 1–2 según modalidad; SW p1 con atribución pendiente | Representación mental o canto como modalidad distinta si disponible | Comprobar luego en trompeta; no llamar reposo a buzzing ni copiar datos de ejecución. |

No todas las zonas anteriores son fichas exactas disponibles en Aire. Mostrar el nivel E/V/L del localizador y seleccionar una unidad concreta antes de afirmar coincidencia. Para MS notas largas conservar corrección C08 de 19: p12 es la referencia comprobada en ese caso, no atribuir notas largas indiscriminadamente a p10–11. Para VC grupos I/II, conservar distinción §4.2. Para Colin II/III no ordenar por altura de los encabezados ni asignar la misma demanda a 24 números. Para BM Bai Lin pp130–146 distinguir adaptaciones; no asumir copia exacta. AV II, NO III y SW quedan en situación descrita en §4.3.

### 9.1 Ejemplos completos de decisión (ficticios)

**A. Flexibilidad y pérdida de calidad al final.** Una aparición BL IV, 8 min presupuestados y dos fragmentos comparados, es terminada con buena llegada al principio y peor control final declarado. No se conoce duración real de emisión. La primera alternativa es repetir un fragmento conocido con menor alcance, conservando el criterio de continuidad; no concluir debilidad de musculatura. Si Juan quiere usar Colin, CC I Étude IV p13 es candidato por continuidad, no «el mismo ejercicio». Mostrar registro/longitud por revisar e iniciar nueva observación. NO II 1 p2 queda como futura transferencia contextual, no sustitución automática para bajar fatiga. Tras una prueba satisfactoria en Colin, volver a la condición BL de referencia; solo ese retorno aporta evidencia de mantenimiento en BL. Si se conservan los 8 min de plan y no se cambia categoría, no sumar otras capacidades; registrar tiempo y resultado reales si constan.

**B. Digitación correcta, articulación irregular.** El usuario indica que Clarke II ligado es estable, pero al articular pierde regularidad en una condición comparable. El entrenador separa objetivo digital de ataque y sincronización; propone contraste en la misma referencia si el flujo lo permite, y considera Gekker p4 o Arban/AV Articulación para aislar carácter. Que Gekker adapte Clarke no implica igualdad del reto. Una prueba de articulación aislada no demuestra resolver la coordinación al volver a Clarke. Si se cambia categoría 5 → 6, no hacer sustitución semanal automática; mostrar redistribución, pedir confirmación mediante planificación o propuesta textual. Si hay 12 min disponibles en vez de 20, se decide qué objetivo priorizar, sin deuda de 8 min ni eliminar pausas para alcanzarlos.

**C. Registro alcanzado pero no funcional.** Una prueba aislada en zona alta tuvo éxito; no consta retorno ni ataque controlado en frase. Buscar CC II expansión, SH II/III o ML registro según el objetivo de retorno; si se elige grupo de CC, comprobar localizador exacto y exposición, no prescribir el encabezado siguiente. Comparar llegada/retorno en condición pertinente y después nueva frase de VC o NO como transferencia. Si el último intento fue de alta exigencia declarada, no sugerir grupo más alto como «progresión». El máximo alcanzado sigue siendo un dato contextual; la funcionalidad permanece pendiente de comprobación. Sin valoración disponible, dejarla desconocida.

**D. Miércoles ficticio con 35 min y necesidad de continuidad.** Plan previo de 45 min instrumental/pausas según configuración, usuario informa de 35 disponibles. Se conserva un objetivo prioritario y un ejercicio RF familiar; se acorta o retira material según revisión de presupuesto de 20. No se reduce toda sesión proporcionalmente ni se interpreta ausencia de BPM como fallo. Una opción VC I A requiere confirmar la copia y longitud; si no está accesible, ofrecer RF conocido. No añadir una tanda independiente de «flujo» por haber etiquetado continuidad como secundaria. Las 10 min de diferencia no se recuperan obligatoriamente más tarde.

**E. Bending en dos contextos.** Usuario practica BM B1 y pregunta por cambiar a B2 o Sachs. La intención retorno puede coincidir, pero el contexto cromático/diatónico cambia. Conservar referencia previa; condición nueva y observación separada; volver al mismo punto de partida para comprobar mantenimiento, no declarar récord de excursión. Si la ficha antigua de Sachs enlaza página equivocada, indicar p43(37) para la copia de investigación y revisar edición personal antes de guardar ancla. No tocar el histórico de B1 ni el de Sachs.

## 10. Presentación visual: la complejidad queda bajo la interfaz

El usuario pidió que destaque qué va a hacer: sección, estudio y referencia, con la técnica en segundo plano. Referencias al método, no partitura generada ni copia de páginas. No crear una pantalla nueva si la ficha actual basta.

| Superficie | Información esencial | Detalle opcional |
|---|---|---|
| Inicio | Resumen de sesión y botón comenzar existente; sin explicar taxonomía. | Ver por qué se eligió un énfasis cuando haya propuesta. |
| Planificación | Lista con nombres «Colin I · Étude IV» y objetivo claro; tiempo, bloque y condición. | Cambiar ejercicio → alternativas comparables / otros objetivos / consultar método. Mostrar impacto y confirmar. |
| Estudio | Tarjeta grande de sección/estudio, referencia, pasos compactos (prepara, realiza, observa), temporizador y próxima tarjeta pequeña. | Ajustes y acceso al original; cambio temporal vs guardar variante. No interrumpir cronómetro por abrir detalle. |
| Biblioteca | Buscar método/número o «regularidad de ligado», «retorno», «doble picado». Mostrar ficha y acceso a copia elegida, «También trabaja» y relaciones tipadas. | Ancla/edición, verificación, condición, fuente y explicación. Filtros avanzados solo al abrirlos. |
| Evolución/entrenador | Resumen del objetivo y observación de condición comparable; «comprobar en otro ejercicio» si hay propuesta. | Historial de unidad/variante/condición, evidencia de retención/transferencia separada. No acumular récords cruzados. |

Ejemplo de tarjeta (descripción, no diseño implementado):
- Flexibilidad (etiqueta pequeña)
- **Colin I · Étude IV**
- PDF 13 · edición de investigación; verifica tu copia
- Objetivo: continuidad hasta el final
- Realiza el fragmento elegido; comprueba el enlace y el regreso al terminar.
- Ajustes pertinentes y temporizador existentes; a continuación, la siguiente actividad.

Ejemplo de alternativa: **Bai Lin IV** — «También trabaja la continuidad. Cambia la longitud y el recorrido: elige un fragmento familiar y comprueba el final». No mostrar «equivalencia 92 %». Cuando la referencia solo sea E, decir «consulta esta sección»; cuando el original no esté vinculado, acceso manual sin fingir enlace. Separar favorito de preferencia pedagógica, y editar nombre de cambiar identidad. Móvil: acciones de estudio visibles sin desplazamientos innecesarios, listas en planificación, detalle plegable. En iPad/ordenador pueden coexistir ficha y lista, sin añadir obligaciones. No cambiar la estética eucalipto ni el flujo de estudio vigente en este PR.

## 11. Integración con periodización y entrenador: contrato de trabajo

| Bloque | Entrega a catálogo/selección | Recibe después |
|---|---|---|
| 20 | Prioridad, objetivo, profundidad/alcance del bloque, tiempo y pausas, condición a mantener, restricciones y contexto de recuperación, sesión/revisión vigente. | Candidatos con diferencia/impacto; no nuevas cargas automáticas. Simula presupuesto y conserva objetivos antes de confirmar. |
| 21 | Dificultad observable y condición; evidencia relevante, oportunidad de retorno/transferencia o ausencia de datos; límites de escritura. | Referencia y ancla, relación tipada y explicada, condición y finalidad propuesta, incertidumbre, criterio de observación; devuelve la propuesta a Juan o texto manual. |
| 22 | Metadatos de fuente/unidad, búsqueda y explicación; identidad persistente y candidato adecuado. | Resultado real mediante el registro existente, no escribe resultados desde la recomendación. |
| 23 | Escenarios sintéticos con relaciones y trazabilidad, comparables/no comparables, disponibilidad/fatiga, estados de aprobación. | Detecta desequilibrios/doble conteo, deuda, falsas equivalencias o recomendaciones no aplicables. |
| 24 | Decisiones pendientes, requisitos, pruebas y límites de cada bloque. | Prioridad única de implementación y revisión por Juan; no activar propuestas aquí. |

La capa de selección no necesita leer todo el histórico cada vez si ya existen proyecciones pertinentes bajo los permisos vigentes. Debe operar también sin entrenador, sin internet, sin copia vinculada y sin datos nuevos obligatorios. Un error de consulta o acceso no convierte ausencia en resultado negativo. Las propuestas caducan por cambio de contexto según contrato 21; un cambio de edición/ubicación afecta la justificación de fuente, un cambio de sesión afecta la autorización. No ampliar permisos, importar datos reales, crear almacenamiento de PDFs en Git ni exportarlos al conector.

### 11.1 Primera muestra de catalogación, sin modificar semillas

Reutilizar fichas ya existentes si la correspondencia inequívoca se verifica; la siguiente es lista de referencias objetivo, no registros a crear sin revisión. Elegir un conjunto pequeño antes de multiplicar miles de estudios. Revisar la unidad original y su relación con el ID actual, registrar ausencia de ficha sin inventarla. Enfatizar lo más usado por Juan, incluidas sus preferencias por Colin.

| Orden | Unidad candidata | Qué valida |
|---|---|---|
| 1 | VC I A PDF1 y VC II A PDF12 | Alias, grupos repetidos, edición, enlace; coordinar #72 primero. |
| 2 | RF p1–3 como guía distinta, luego fragmento elegido | Flujo sin pulso obligado; evitar mezcla con VC. |
| 3 | BL I inicio PDF6, CC I Étude I PDF3 (imp1) | Dos métodos, misma faceta propuesta, no equivalencia. |
| 4 | CC I Étude IV PDF13 (imp11), NO II 1 PDF2 | Continuidad/transferencia y fragmentación; alcance específico. |
| 5 | Stamp bending p21 y BM B1 p19/B2 p20 | Variantes y contexto de retorno; corrección de localizador. |
| 6 | HC II p10–11 y CG p4 | Adaptación declarada y contraste; seleccionar unidad exacta. |
| 7 | JA 19 de primeros estudios p14 vs rítmicos p28 | Homónimo, ancla y no fusión. |
| 8 | MS p12(4) | Corrección C08; notas largas, temporizador y conservación de ficha. |

Se evaluará si los datos actuales bastan para un vínculo o se necesita extensión mínima. Revisar luego CC II/III por grupos pertinentes, AV I articulación, ML y demás material según necesidad, sin fijar orden de dificultad por volumen. AV II, NO III o relaciones sin cotejo exacto quedan pendientes, no bloquean la primera muestra. La tarea piloto deberá registrar cambios en un listado editorial revisable con localizadores, sin sonidos, notas, digitaciones musicales reconstruidas, imágenes de método ni material protegido en el repo. No sustituir la verificación personal de edición por esta revisión. La aprobación de cada relación HP para uso operacional se separa de la incorporación de una referencia PA.

## 12. Requisitos funcionales candidatos

Los requisitos formalizan lo propuesto, no son órdenes de desarrollo ni criterios pedagógicos ya autorizados. EX = conservar existente; HP = pendiente. Numeración estable para las pruebas.

| ID | Requisito | Estado y reutilización |
|---|---|---|
| R22-01 | Mantener ID de ejercicio, variante y aparición; renombre no altera historial. | EX / catalogue, identity. |
| R22-02 | Diferenciar método, copia/edición, sección, grupo, estudio, variante y página. Búsqueda por alias solo inequívoco. | HP / guías, SourceAccess, #72. |
| R22-03 | Registrar alcance de cotejo separado de edición personal, validez del enlace, vínculo y resultado. | HP / firma y acceso actuales. |
| R22-04 | No inferir fuente exacta por fallback, página compartida o semejanza de nombre. Mantener navegación aproximada explícita. | EX+HP / sourceFor, unitFor. |
| R22-05 | Ficha personal y referencia original distinguibles; origen de variante y configuración de aparición preservados. | EX / savePersonalExercise. |
| R22-06 | Facilitar consulta por resultado/faceta además del texto/método/categoría; taxonomía sin nuevas categorías contables. | HP / findExercises, capacities. |
| R22-07 | Mostrar secundaria «También trabaja» según alcance aprobado, no imputar por duplicado ni declarar logro automático. | DU+EX / #29. |
| R22-08 | Identificar parámetros relevantes y desconocidos; separar fuente, plan y realización, respetar modalidades. | HP / parameters, diario. |
| R22-09 | Representar vínculos tipados con alcance/dirección, justificación y condiciones; no parentesco falso. | HP / navegación y parentesco existentes. |
| R22-10 | Distinguir afinidad, sustitución candidata, complemento y transferencia; no reciprocidad ni cierre transitivo automáticos. | HP / Library alternatives. |
| R22-11 | Priorizar compatibilidad objetivo/restricción antes de preferencias, y explicar recomendación sin puntuación no validada. | HP / catálogo y entrenador. |
| R22-12 | No inferir carga/dificultad por autor, volumen, encabezado, ritmo o tiempo aislados; respetar demanda personal desconocida y guardarraíles. | EX+HP / demand, fatigue. |
| R22-13 | Sustitución válida previsualiza alcance, propósito, presupuesto, pausas, impacto en objetivos y revisión del plan. | EX+HP / week-replacement, 20. |
| R22-14 | No reutilizar configuración incompatible ni variar ficha personal por edición temporal. | EX / exerciseSelection y editor. |
| R22-15 | No aplicar cambio entre categorías mediante reemplazo semanal ni cambio no admitido por entrenador v2. | EX+HP / planificador, bandeja. |
| R22-16 | Distinguir éxito en una condición, retorno comparable y transferencia; cada intento conserva denominador real. | HP / 21, learning. |
| R22-17 | Mostrar estado de referencia desconocida, ausencia, conflicto o fuente no accesible; ofrecer opción manual sin fabricar datos. | HP / biblioteca y acceso. |
| R22-18 | Diseño visual centrado en sección/ejercicio, pasos y referencia; filtros/datos técnicos opcionales. | DU+HP / pantallas actuales responsivas. |
| R22-19 | Validar muestra focal antes de revisión masiva; fuentes privadas y metadatos separados. | HP / listado editorial y pruebas. |
| R22-20 | No generar música ni subir originales, no introducir nuevas reglas, persistencias o permisos por aceptación de una sugerencia. | DU / coordinación. |
| R22-21 | Operación offline/manual continúa sin entrenador ni PDF; recuperación y caducidad de propuesta según revisión y recepción reales. | EX+HP / contratos 20–21. |
| R22-22 | Mantener decisiones de contribución secundaria, métricas/#21 y cambios relevantes pendientes de aprobación explícita. | DU / bloque 24. |

## 13. Criterios de aceptación verificables

Casos sintéticos para implementación futura en fixtures. No se han ejecutado. La prueba debe especificar condición, dato disponible y resultado esperado, sin depender de datos reales de Juan, recursos de producción o copias privadas en el repositorio. Validar junto a pruebas existentes de identidad, biblioteca, sustitución, demanda, aprendizaje y editor; no duplicar suite de Claude. El conjunto prueba principalmente el diseño lógico, no eficacia clínica o pedagógica de una rutina.

| Caso | Entrada/acción ficticia | Comportamiento esperado |
|---|---|---|
| B22-01 | Se corrige el nombre visible de un ejercicio con histórico. | ID, slots, observaciones y tiempos intactos; solo etiqueta personal cambia. |
| B22-02 | Dos fichas VC I A y VC II A, misma colección. | Identidades/anclas distintas PDF1/PDF12; no un único resultado. |
| B22-03 | Alias «VC 1» sin grupo o «VC IV» en legado. | No certificar como I/II ni RF; mantener referencia y pedir revisión si necesaria. |
| B22-04 | VC I F y PDF6 en copia investigada. | Localizador F7, no derivar por orden alfabético desde A1. |
| B22-05 | Guía RF con enlace pendiente, sin metro fijo. | Acceso orientativo, sin forzar BPM o marcar copia verificada. |
| B22-06 | JA 19 primeros estudios vs rítmicos. | Anclas distintas p14/p28, no fusionar por número. |
| B22-07 | Colin II encabezado G; usuario tiene edición parcial distinta. | PDF25 solo para trino de copia investigada; no aplicar offset a otra edición. |
| B22-08 | Colin III grupo 3 con comienzo corroborado pero subletra no revisada. | Mostrar E y comprobar subvariante antes de atribuir contenido. |
| B22-09 | Sachs p10 y p12 con texto antiguo «notas largas». | Referencia específica p12(4); no certificar p10 por coincidencia de sección. |
| B22-10 | PDF personal comparte título pero ancla no comprobada; enlace abre. | Acceso funcional ≠ verificación. |
| B22-11 | Variante hereda página del padre y luego cambia referencia/edición. | Página orientativa/heredada, reexaminar firma; histórico intacto. |
| B22-12 | Dos ejercicios personales con parámetros y nombre idénticos. | Dos IDs; solo relación real si existe; no fusionar resultados. |
| B22-13 | BL I misma unidad, pulso editado solo durante sesión. | La aparición cambia, ficha global no; condición real diferenciada. |
| B22-14 | Juan guarda nueva variante explícitamente. | ID hijo propio, parent real, base intacta y origen visible. |
| B22-15 | Se propone Colin como alternativa a BL. | Relación de afinidad, no falsificar parentExerciseId. |
| B22-16 | A afín a B, B adaptado de C. | No inferir que A y C son equivalentes o variantes. |
| B22-17 | Gekker p4 declara adaptación de Clarke II. | Mostrar referencia declarada y alcance; no copiar récord ni parámetros por ello. |
| B22-18 | Búsqueda «trino de labio». | Mostrar faceta de oscilación de flexibilidad; trino de válvulas diferenciado. |
| B22-19 | Se consulta escalas y arpegios dentro de categoría 7. | Filtros de faceta sin modificar categorías históricas ni distribución. |
| B22-20 | Flexibilidad 8 min + also flujo/registro; segunda prueba 4 min de registro. | Presupuesto 12 min una vez: 8/4 primarios; secundarias no suman objetivo ni prueban dominio. |
| B22-21 | Tempo 96→80, 16 pulsos, demás parámetros iguales. | 10→12 s estimados; no clasificar automáticamente demanda menor. |
| B22-22 | Estudio avanzado de Colin, demanda física personal 0. | Desconocida; no considerarlo ligero ni ordenarlo por número. |
| B22-23 | Fatiga alta declarada, alternativa probablemente más exigente o datos insuficientes. | Guardarraíl vigente; no recomendar cambio de riesgo como reducción de exposición. Ofrecer ajuste/pausa/cierre según contexto. |
| B22-24 | Alternativa misma categoría independiente, propósito no confirmado. | Mantener flujo samePurpose/preview; si guardarraíl no permite, no aplicar. |
| B22-25 | Alternativa mejor ajustada pero categoría distinta, plan semanal existente. | Mostrar opción para replantear; nunca aplicarla por reemplazo semanal actual. |
| B22-26 | Se elige otro método tras ajustar 8→6 min, presupuesto y pausa cambiados. | Previsualizar impacto de ambas modificaciones; si no cabe o degrada objetivo protegido, no confirmar sin resolución. |
| B22-27 | Opción nueva trae BPM y ruta de notas no compatibles. | Limpiar o configurar explícitamente; no heredar campos incompatibles. |
| B22-28 | Consulta genérica por flexibilidad sin dificultad ni historial. | Opciones de objetivos comprensibles; no diagnóstico ni ranking personal fabricado. |
| B22-29 | Mejor resultado en Colin tras BL; nunca se volvió a BL. | Observación de nueva tarea/transferencia vinculada si procede; retención de BL pendiente. |
| B22-30 | Se vuelve a BL con dinámica distinta del objetivo original de control dinámico. | No cerrar retorno comparable; indicar cambio de condición. |
| B22-31 | Resultado de ligado 4/5 y de articulado 3/5. | No 7/10 para ligado; series diferenciadas. |
| B22-32 | Boquilla, canto o práctica mental sin soporte específico de modalidad. | Explicar limitación; no registrar como reposo o trompeta por conveniencia. |
| B22-33 | Solicitar Ost III sin original o AV II sin unidad auditada. | Indicar estado y solicitar solo referencia necesaria si no hay alternativa; no completar contenido. |
| B22-34 | Usuario acepta por texto una alternativa y API v2 no admite selección. | Sin parche artificial ni modificación del plan; indicar operación manual legítima. |
| B22-35 | Propuesta de alternativa sobre revisión A; revisión B vigente. | No aplicar ciegamente; recalcular impacto y confirmar de nuevo. |
| B22-36 | Se aprueba un cambio pero se ejecuta otra variante. | Conservar aprobación y ejecución distinta si soporte autorizado; no atribuir resultado a propuesta no probada. |
| B22-37 | Sin internet o PDF no accesible; ejercicio conocido y sesión activa. | Estudio y reloj continúan; acceso manual, sin certificación ficticia ni dato inventado. |
| B22-38 | Se cambia verificación personal de un localizador. | No modificar autoría, relación, resultado pasado ni estado de aprobación de estrategia. |
| B22-39 | Usuario abre detalle en móvil/tablet, después vuelve al ejercicio. | Se conserva referencia, ajuste temporal, reloj, navegación y siguiente; sin campos nuevos obligatorios. |
| B22-40 | Se integra muestra inicial contra catálogo anterior. | Pruebas de ID, registros, categorías, migración y reglas vigentes sin regresiones; si incumple, detener y revisar antes de progresar. |

## 14. Decisiones y secuencia de autorización

### 14.1 Qué está acordado y qué no

DU: proyecto técnico personal, no comercial, decisiones relevantes de Juan; planificación, registro y entrenador coordinados; títulos y ejecución visuales, sencillez; preservar datos y publicación. #29 aprobado en el alcance señalado. La verificación de Cichowicz y los localizadores previamente cotejados son hallazgos de fuente, no decisiones de regla. EX describe la app observada, no necesariamente diseño futuro ideal. Todas las hipótesis de selección y los criterios futuros sometidos a revisión.

| Decisión pendiente | Recomendación para el centro de mando |
|---|---|
| D22-A Identidad y edición (#72) | Adoptar correspondencias por ancla comprobada; conservar alias ambiguos. Confirmar con Claude los casos legacy antes de editar. |
| D22-B Facetas y secundarias (#29) | Adoptar facetas de descubrimiento sin cambiar categorías/contabilidad. Resolver metas y separación ESC/ARP/INT por separado en 24. |
| D22-C Vínculos | Adoptar tipos mínimos con fuente/alcance y estado; evitar equivalencia global, linaje falso, relaciones almacenadas sin aprobación. |
| D22-D Selección | Preferir criterios explicables y guardarraíles sobre puntuación; definir qué se permite proponer con incertidumbre. No elegir dosis. |
| D22-E Sustitución y canal | Validar flujo existente primero; cruces de categoría y ampliaciones del contrato requieren análisis y aprobación específica. Texto/manual inicialmente. |
| D22-F Observaciones personales (#21) | Comparar condición e intención; no tratar afinidad como éxito; confirmar almacenamiento opcional y criterios de retorno. |
| D22-G Cobertura editorial | Aprobar muestra pequeña y referencias a originales, ampliar por necesidad, conservar fuentes privadas. |
| D22-H Interfaz | Aprobar exposiciones mínimas por pantalla y verificación con móvil/iPad; no introducir nueva pantalla obligatoria. |

### 14.2 Orden recomendado de continuación

1. **Cuenta principal**: comparar este documento con #21/#29, estado de #72 y decisiones recientes; elegir los requisitos que se conservan y resolver qué relaciones pueden utilizarse operativamente. Este texto no sustituye esos acuerdos.
2. **Claude**: mantener AIRE-027 y demás tareas en sus propias ramas. Recibe confirmación de VC I/II; no integrar cambios de otras tareas a través del documento. Tras asignación expresa, decidir mínima extensión del catálogo/presentación y preparar mapa de referencias; ejecutar muestra piloto con fixtures y pruebas de regresión. Mantener originales fuera de GitHub.
3. **Bloque 23**: usar escenarios longitudinales que incluyan las relaciones de §9 y pruebas B22-20, 23–31, 33–38. Especialmente una trayectoria en que se alternan BL/Colin pero baja rendimiento en BL; una de digitación↔articulación en la que no se mezclan logros; un cambio de disponibilidad con VC/RF; un regreso tras interrupción y ausencia de fuentes/observaciones. No evaluar aprendizaje por minutos contados ni aprobar nuevas dosis.
4. **Bloque 24**: consolidar un backlog único (reutilizar → ajustar semántica → pruebas → mejoras opcionales), detectar solapamientos, validar requisitos contra interfaz, datos, decisiones y evidencia. Si no aportan utilidad, no crear tipos o filtros. Reservar ampliación de permisos/contrato y migración para decisiones independientes.
5. **Eventual implementación**: comenzar por fuente y lectura orientativa, después relación/selección manual y vista previa, luego entrenador. Puede abandonarse cualquier hipótesis sin romper catálogo histórico. No desplegar automáticamente. Codex puede apoyar pruebas acotadas de identidad/contabilidad y simulación cuando se le asigne.

## 15. Fuentes y límites de esta entrega

- [Issue #17](https://github.com/juancg147-arch/Aire/issues/17), [#21](https://github.com/juancg147-arch/Aire/issues/21), [#29](https://github.com/juancg147-arch/Aire/issues/29), [#33](https://github.com/juancg147-arch/Aire/issues/33), [#64](https://github.com/juancg147-arch/Aire/issues/64); PR [#65](https://github.com/juancg147-arch/Aire/pull/65), [#67](https://github.com/juancg147-arch/Aire/pull/67), [#68](https://github.com/juancg147-arch/Aire/pull/68), [#71](https://github.com/juancg147-arch/Aire/pull/71), [#72](https://github.com/juancg147-arch/Aire/pull/72), [#73](https://github.com/juancg147-arch/Aire/pull/73), [#74](https://github.com/juancg147-arch/Aire/pull/74). Revisar estados en GitHub al asignar implementación; foto de estado §2.
- AGENTS.md, CLAUDE.md, CRITERIOS, ROADMAP, EJERCICIOS_MULTIDIMENSIONALES, documentación de entrenador/registros; lectura estática de módulos indicados en §2.
- Investigaciones 01–21, especialmente 17 (matriz y localizadores), 13 bis (Colin), 19 (correcciones C01–C15), 20/21 (contratos de planificación y análisis). No se repite auditoría bibliográfica ni se afirma revisión musical de todas las unidades.
- Originales de la colección privada aportada. Nueva revisión focal visual de VC/RF en §4.2; resto hereda alcance declarado de investigaciones anteriores. No se necesita un original nuevo para esta entrega.
- Bibliografía científica focal §3: no se observó evidencia que valide equivalencias pedagógicas entre todos los métodos; distinción de evidencia indirecta y estudios en trompeta natural. No se propone prescripción médica, entrenamiento al agotamiento ni algoritmo universal de fatiga.
- Validación documental: comprobar numeración R22/B22, cálculos, alcance, consistencia de localizadores, identidad del fichero remoto y local, y que el PR solo añade Markdown. No se ejecutan pruebas de aplicación ni se validan resultados reales de Juan. Revisión de código es estática; puede cambiar mientras Claude trabaja.

**Entregable:** un Markdown independiente en rama documental, propuesta sin merge, sin cambios de código, semillas, configuración, dependencias, reglas, datos personales ni app publicada. **Siguiente bloque: 23, simulación longitudinal ficticia**.
