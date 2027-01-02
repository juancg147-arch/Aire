# Investigación 60 · Conciliación de la biblioteca habitual y primera cola de altas

2/01/2027 · #211 / #265 · ChatGPT · Investigación. Base de trabajo observada: `90f334cc46e827ea3122ad6fb7f1a11c2a948106`. Complementa informe 57 (#260), los desgloses #262 y #264 y los inventarios fuente. No cambia la biblioteca activa.

## 1. Objetivo de este relevo

Convertir la investigación disponible en propuestas de trabajo concretas que no generen duplicación de fichas ni confundan una referencia de método con una configuración histórica de estudio. Juan pide métodos completos y datos de progreso útiles, pero no una agenda que obligue a estudiar todos los ejercicios. En especial la base personal ya definida (notas largas → bending → Friedrich → pedales/similar → flexibilidad → Clarke), Arban y Colin como referencias habituales, primeras cinco rutinas/secciones de Molina y Bai Lin como prioridad. Plog libro 1 I.5a es la referencia de pedales identificada por Juan. No se asigna dominio, carga ni una rutina nueva. Reutilización y altas son propuestas pendientes de revisión y autorización de implementación del lote; no imponer un método cada día.

**Comprobado en código de la base:** `app/guides.js`, `app/model.js`, `app/catalogue.mjs`, `app/identity.mjs`, `app/main-reference.mjs`, `app/knowledge/library-profiles.mjs`, `app/knowledge/library-research.mjs`. Se leyó el contenido de GitHub, no se consultaron diarios y no se ejecutó código. El modelo distingue:
- Clave de guía `unitKey([book, title, pages])` (tres campos exactos, JSON), que aquí se cita con separadores únicamente para lectura. No normalizar los localizadores para sobrescribir la clave; algunas fichas incluyen preliminares, `PDF` u otros descriptores.
- Identidad de ejercicio: `exerciseId` ya asignado, si no la firma histórica de método, nombre, referencia y variante normalizada por `legacyKey`. Un ID de navegación de la investigación **no es** un ID de ejercicio. Incluso una configuración aparentemente equivalente puede tener otra identidad histórica.
- Una guía puede ser exacta respecto a la ficha pero describir una selección bibliográfica. Los perfiles se enlazan por la clave de guía y verifican origen; una coincidencia por página no basta. Mantener `scope`, `locatorStatus`, edición, procedencia de material, confirmación personal y estado de progreso como planos distintos.

## 2. Conciliación de anclas prioritarias

Las claves citadas a continuación existen en archivos estáticos de la base, no se afirma que el usuario las haya tocado. R = reutilizar referencia; D = detalle de selección existente; C = configuración existente que requiere conciliación de clave, no duplicar; N = candidato a referencia nueva, pendiente de ejecutar comprobación de catálogo; P = decidir/confirmar fuente cuando corresponda.

| Trabajo / referencia de investigación | Guía exacta o configuración estática encontrada | Acción propuesta en futuro lote |
|---|---|---|
| Notas largas propias | Configuraciones de sonido con método Propio y rutas de notas largas en model.js; guía de práctica propia, no fuente editorial | R/C: preservar las configuraciones y resultados. No atribuir a Sachs o Stamp; conservar condiciones personales y descanso como tales. |
| Moreno/Aubier B1 cromático y B2 diatónico (#218, PDF 19/20) | `[bm, Bending · B1 cromático, 19]`, `[bm, Bending · B2 diatónico, 20]`; perfil de ambos. Configuración de bending genérica en model.js bajo «Libro de bending» | R dos referencias. C la configuración personal: no convertir su identidad o configuración en B1/B2, ni afirmar que todas sus sesiones corresponden a ellos. Permitir selección explícita de ambas unidades. |
| Moreno preparación A1–A3 y A–D (#218, PDF 18/21) | `[bm, Bending · A1–A3, 18]`, `[bm, Bending · A–D (PDF 21), 21]` | D: conservar los dos padres diferentes, añadir localizadores de letras/números como detalle cuando contrato lo permita; no dividir retroactivamente sesiones. No sustituir automáticamente B1/B2. |
| Friedrich breve (#224, PDF 1–3, RF-01–18) | `[fr, Frases de flujo, 1–3]`; `model.item(3,3)` «Long Tone Studies · versión corta», ref PDF 1 · CICHOWICZ FRIEDRICH; el modelo reconoce preferencias de referencia principal | R la versión breve y D sus 18 frases. No hacer 18 nuevas fichas idénticas ni modificar automáticamente configuración personal. RF-01–07 PDF 1, 08–14 PDF 2, 15–18 PDF 3. |
| Cichowicz largo (#224, VC I–II) | `[vc, VC 1 · grupo A, 1]`; `model.item(3,4)` «VC 1 · grupo A», ref PDF 1 · CHICOVITZ; método de configuración distinto | R/D grupo A de VC I. Otros grupos candidatos con bloque/edición, no equivalencia de RF por nombre ni sustitución automática. |
| Plog libro 1 I.5a (#252) | No se encontró Plog en `books` de guides.js ni en configuraciones estáticas de model.js de la base. Sí existe `[pe, Do pedal con trompeta, 1–2]`, y la configuración `model.item(9,0)` de Exercicis rutinaris | N una ancla del método Plog L1 I.5a, PDF 17–19 (ISBN del libro 082585068-1). Cuatro sublocalizadores: 5a1 p17, 5a2 p18, 5a3 p18–19, 5a4 p19. No crear cuatro copias de la selección ni reaprovechar la identidad de la hoja de pedales; si hay coincidencia real, preservar ambas claves hasta decidir. Relajar como propósito del uso indicado, sin prometer efectos fisiológicos. |
| Bai Lin (#212) | Guías y configuraciones de números 1,2,17,23, selección por familias, más adaptación en Moreno | Ver tabla individual §3. La adaptación de PDF 131 de Moreno conserva autoría y clave distinta. |
| Molina I–V (#215, revisión corregida pendiente) | `[mo, Flexibilidad · rutina I, 12–15]`, configuración `model.item(4,7)` «Flexibilidad, ejercicio 1», ref PDF 12 · nº 1 | R/D padre de rutina I y F1–10. C la configuración F1; mantener su ID. II, IV, V candidatos de detalle ver §4. |
| Molina III (#215) | `[mo, Flexibilidad · ejercicios 1–2 (PDF 31), 31]`, `[mo, Flexibilidad · ejercicios 3–4 (PDF 32–33), 32–33]` | D F1–2, F3–5; F5 en PDF 33 ya está dentro del alcance de página del segundo grupo aunque su nombre histórico no lo menciona: añadir precisión documental, no mutar clave ni duplicar. |
| Molina VIII F1 (#216, depende de #215) | `[mo, Flexibilidad · ejercicio 1 (PDF 76), 76]` | R ancla exacta y precisar rutina VIII tras revisión; distinto de I F1 y III F1. No reemplazar identidad ni renombrar clave histórica. |
| Colin I (#250) | `[col, I · Étude I, PDF 3 · impresa 1]`, `[col, I · Étude IV, PDF 13 · impresa 11]`; perfil de los dos. Guía «Selección de flexibilidad» con edición pendiente y una configuración general | R números 3 y 14 del volumen I (estudios I y IV dentro de la numeración). C/D las referencias agrupadas: no atribuir un número a la selección genérica. Restantes números ver §4. |
| Clarke II (#228, n.º 27–45 PDF 10–11) | `[cl, II · ligado y articulación, 10]`; `model.item(5,0)` «Estudio II · misma línea ligada y picada», ref PDF 10 · II, nº 27 | R padre II; C n.º 27 como configuración existente; añadir detalle de 28–45 tras cotejo. Articulación ligada y picada como condiciones comparables separadas; no inferir que se domina todo II por el 27. |
| Arban fundamentos / escalas / arpegios / articulación (#230–236) | Guías `[ar, Escalas mayores, 58–59 · nº 1]`, `[ar, Arpegios mayores, 123, 142 y 144 · nº 48 y 50]`, `[ar, Arpegios menores, 123, 143 y 145 · nº 49 y 51]`, `[ar, Intervalos, 123, 125 · nº 1 y 2]`, `[ar, Doble picado, 153–154, 175 · nº 77–78]`, `[ar, Triple picado, 153–155 · nº 1]`; configuraciones con páginas de algunos números | R padres/selecciones; C las configuraciones y conservar guía, sin crear otra por la página. El #209 ya incluye R-19 PDF28; no replicarlo en un nuevo lote. F-19 PDF14–15 y L-19 PDF42–43 son otras series. Ver §4. |

La propuesta Plog no sustituye la ficha personal, ni quiere decir que se pueda escoger por nombre sin verificar el libro. No se declara que una nueva guía esté lista para registro, ni se cambian datos del código.

## 3. Bai Lin: mapa exacto de los 39 números y primera cola de referencia

Fuente: investigación 31 (#212, edición BQ-038 de 1996, 40 páginas). PDF e impresa coinciden en esta copia. Las denominaciones y localizadores individuales están cotejados en ese informe; el cuadro solo propone el destino de cada uno. No se copian partituras ni contenido musical.

Cuatro guías en la base:
- G1 `[bai, I · nº 1, 6]`; G17 `[bai, IV · nº 17, 5 y 19]`; G23 `[bai, V · nº 23, 5 y 24]`. Conservan su clave, que puede incluir prefacio; los tres perfiles ya existen.
- Grupo S `[bai, I–III y VI · selección, 6, 9, 14 y 30]` (el tercer campo literal tiene comas). La selección nombra cuatro secciones, no acredita todos los números; el enlace de detalle no reinterpreta el historial de la selección.
- C2: `model.item(4,8)` «Parte I · ejercicio 2», ref «PDF 7 · I, nº 2». También hay configuraciones estáticas del 1, 17 y 23, no asumir que coinciden sus ID con los G. Comparar por ejercicio y clave antes de cualquier nuevo alta del 2.

En la tabla R significa guía directa existente; C configuración localizable; D candidato a detalle/concreción bajo la sección que una guía de selección ya nombra (no prueba de cobertura musical de esa guía); N candidato a referencia exacta no cubierta por esos cuatro títulos. D y N no son altas automáticas. Orden propuesto: I–V primero (30 números), VI–VII después (9).

| Sección | Nº | PDF / posición | Destino de conciliación |
|---|---:|---|---|
| I | 1 | 6 | R G1; C configuración histórica |
| I | 2 | 7 superior | C2 |
| I | 3 | 7 inferior–8 superior | D S |
| I | 4 | 8 inferior | D S |
| II | 5 | 9–10 superior | D S |
| II | 6 | 10 centro | D S |
| II | 7 | 10 inferior | D S |
| II | 8 | 11 | D S |
| II | 9 | 12 | D S |
| II | 10 | 13 | D S |
| III | 11 | 14 | D S |
| III | 12 | 15 | D S |
| III | 13 | 16 superior | D S |
| III | 14 | 16 inferior–17 superior | D S |
| III | 15 | 17 inferior–18 superior | D S |
| III | 16 | 18 inferior | D S |
| IV | 17 | 19 | R G17; C configuración histórica |
| IV | 18 | 20 | N |
| IV | 19 | 21 superior | N |
| IV | 20 | 21 inferior–22 superior | N |
| IV | 21 | 22 inferior–23 superior | N |
| IV | 22 | 23 inferior | N |
| V | 23 | 24 superior | R G23; C configuración histórica |
| V | 24 | 24 inferior | N |
| V | 25 | 25 superior | N |
| V | 26 | 25 inferior–26 superior | N |
| V | 27 | 26 inferior | N |
| V | 28 | 27 | N |
| V | 29 | 28 | N |
| V | 30 | 29 | N |
| VI | 31 | 30–31 | D S |
| VI | 32 | 32 | D S |
| VI | 33 | 33–34 superior | D S |
| VI | 34 | 34 inferior–35 superior | D S |
| VI | 35 | 35 inferior–36 superior | D S |
| VI | 36 | 36 inferior | D S |
| VI | 37 | 37 | D S |
| VI | 38 | 38 | D S |
| VII | 39 | 39–40 | N |

**Control de recuento:** 39 filas, 3 R + 1 C + 22 D + 13 N; I–V 30 filas, 3 R + 1 C + 14 D + 12 N; VI–VII 9 filas, 8 D + 1 N. Las categorías cuentan filas principales; no suman las configuraciones adicionales. No son 35 altas ni 39 cambios de ID. No separar las variantes a–g en nuevas obras; como condiciones/localizadores, cuando el usuario las seleccione. El n.º 23 conserva su identificación y el perfil revisado en los informes previos; no generalizar inversión de criterio para toda la familia V. La adaptación de Moreno `[bm, Flexibilidad Bai Lin · sesión I, 131]` no es otra edición de la ficha original n.º 1 ni certifica que las variantes sean idénticas.

**Propuesta de fases ejecutables (no activadas):**
1. Contrastar las 4 filas R/C y preparar los 30 localizadores I–V en la navegación aprobada, con detalle subsecuente. Las altas de fichas N/D que hagan falta se definen en un PR acotado y no reorganizan configuraciones históricas.
2. Ampliar a las secciones VI–VII y variantes solo después de comprobar el flujo de búsqueda, ficha y selección de las anteriores. Mantener numeración editorial y estado documental.
3. Perfiles de avance por capacidad y unidad, según informe 31: continuidad, precisión de llegada y retorno, zona elegida, estabilidad y facilidad. Velocidad secundaria para flexibilidad según criterio de Juan; sin fijar una dosis o rango por defecto. No convertir la finalización de página en dominio de otro ejercicio.

## 4. Siguiente orden de lotes, con fuentes concretas

Son tramos manejables de un método, no requisitos de estudiar todos diariamente. Se preparan después de #213 y del orden de zonas que defina Coordinación, contra main actualizado. Todavía no autorizan implementación. Cada ficha/propuesta hereda del informe correspondiente objetivos y factores, sin inferir BPM, duración, extensión o demanda personal ausentes. Los rangos completos enumerados sirven para preparar el encargo y comprobar cobertura, no para calcular un objetivo de carga.

| Lote candidato | Contenido identificable y conciliación previa | Fuente y límites |
|---|---|---|
| L7a · base de sonido y pedales | Conservar notas largas propias, B1/B2, Friedrich breve. Una propuesta nueva Plog L1 I.5a (4 detalles), sin duplicar la hoja sin autor. No necesidad de documentar otra rutina de calentamiento. | #218, #224, #226 y #252. Confirmar el alcance de incorporación personal; no tocar reglas. |
| L7b · Bai Lin I–V y después VI–VII | Tabla §3. Primera fase 30 números; segunda 9. G1/G17/G23 y C2 antes de tratar D/N. | #212, #213. |
| L8 · Molina flexibilidad I–V | I F1–10 PDF 12–15 (dentro de padre existente); II F1–2 PDF 22–23; III F1–5 PDF 31–33 (dos padres históricos); IV F1–6 PDF 40–42; V F1–6 PDF 48–50. **29 rótulos F**. Después VI–XII disponibles y otros bloques, conservando el límite de copia XII. | #215, #216. No duplicar F1 PDF76. No convertir el número de rutina en nivel mensual obligado. |
| L9 · Colin I y siguientes | I números 1–21, incluidos seis estudios (3 y 14 ya guías individuales); 19 restantes candidatos a detalle o referencia, según prueba de catálogo. II 32 grupos, 219 subgrupos completos + uno parcial según #264; III 24 números, 161 subreferencias de letras, conservar anomalía de rótulo. | #250, #264; no atribuir ordinales II al autor ni completar fragmento final. |
| L10 · Clarke | Estudio I 1–26, II 27–45, III 46–65, IV 66–86, V 87–117, VI 118–132, VII 133–170, VIII 171–177, IX 178–186, X 187–190. Priorizar II y luego las demás familias conforme a objetivos/experiencia, sin dividir las 190 de golpe. Vincular I–X a guías actuales, algunos nombres son selecciones. | #228; las 8 Études están dentro de 190. Gekker/Sachs/Moreno son adaptaciones, no copia de identidad. |
| L11 · Arban | Primero estudios iniciales F1–50, ritmo R1–38, ligado L1–69; luego escalas mayores y menores E1–78, cromáticas C1–9, grupos de adornos del informe 43; intervalos/acordes I1–62 y articulación T1–145, 14 estudios característicos si se decide como técnica. Reutilizar las configuraciones y guías de §2. | #230, #232, #234, #236; el encargo #209 R-19 y tres de Vizzutti queda aparte. No transferir BPM de doble a triple ni fundir número 19. |
| L12+ · otros bloques habituales y complementos | Resto de Molina, Moreno (autor por sección), Plog siete libros; después Stamp, Sachs, Schlossberg, Ost, Gekker, Vizzutti. Desgloses #262/#264 complementan los inventarios 48/52 del mapa 57. | #260, #262, #264 y sus fuentes. No tomar trabajos bloqueados ni reconstruir fuentes ausentes. |

L7a y L7b son propuestas de orden y divisibilidad, no numeración oficial de lotes anteriores; no crear todos los issues de implementación de golpe. Antes de decidir el primer lote, confirmar revisión de los informes y presupuesto/zonas del trabajo. El desarrollo de la V3 corresponde a sus agentes; #210 debe preceder #213, y #209 tiene zonas cruzadas que deben acordarse antes de altas. La V3 no abre la aplicación real.

## 5. Contrato de aceptación para el futuro PR de datos

A. **Identidad, edición y localizadores (diario ficticio vacío y uno sintético preexistente).** Exportar las claves de guía y IDs antes/después; comprobar igualdad de las claves antiguas, cantidad exacta de referencias nuevas autorizadas y no colisión de número/sección/edición. Mostrar diferencias de ámbito documentado sin reescribir firma histórica. El modelo actual puede requerir un diseño autorizado para ampliar un índice sin crear ejercicio: si no admite localizador subordinado, no fingir que lo admite ni migrar datos. Separar ficha y agrupación de navegación. Prueba específica con G17, G23 y C2, y R-19 frente a F-19.

B. **Conservación.** Las configuraciones, variantes personales, favoritos, grupos guardados, historial e instantáneas de cada registro permanecen idénticos. Añadir referencia Plog no altera la hoja de pedales ni las notas largas. RF sigue principal y VC complementario. La búsqueda por exactitud debe llegar a la referencia según alcance; #213 comprueba números y PDF con grupos y 688 fichas. Sin cambiar V3 estética ni introducir pantallas adicionales por esta propuesta.

C. **Registro y progresión.** Permitir registrar la unidad de estudio concreta cuando esté disponible, diferenciar variante/condición comprobada vs valoración general. Conservación de propuestas semanales de referencia en diario vacío y sintético; alta documental no modifica planes por defecto ni acredita logro. Criterios de dificultad técnica y exposición física independientes, parámetros desconocidos sin valor inventado. No conectar aún motor de periodización ni cambiar #207. No activar carga, dominio o recomendaciones por esta entrega. Cualquier cálculo nuevo necesita decisión y revisión.

D. **Revisión:** PR acotado a la zona autorizada; comprobar las guías con `unitKey`, perfiles, `catalogueEntries` y las pruebas focales vigentes de identidad/biblioteca y propuestas semanales. CI obligatoria y revisor independiente en punta exacta. Después de cada integración, comprobar main y Aire Pruebas según política. La publicación real exige decisión manual.

## 6. Validación documental

- Se compararon texto de guías/configuraciones y perfiles de base, inventarios 31, 32, 33, 34, 39, 41, 42–44, 52 y 53 por sus SHA del informe 57; se consultaron #262 y #264. No se reabrieron las copias privadas, ni se inferían contenidos musicales. Se contrastó que V3 y #210 tenían cruces de catálogo/navegación y guías, respectivamente.
- Aritmética de tabla Bai Lin: 39 filas, numeración continua y perfiles/guías exactas cotejadas; Molina I–V 10+2+5+6+6=29. Verificación estática, no prueba de ejecución en el catálogo, ni conformidad independiente; hay que volver a contrastar contra main real después de V3/#210/#213.
- Cualquier identificación personal que exceda lo ya decidido, diferencias de edición o ambigüedad de identidad se dejan abiertas sin modificar un registro. La tabla documenta propuestas, no decisiones de diseño/implementación. No se prueban app ni rendimiento físico por no haber modificado código. Reversión: retirar solo este documento.
