# Investigación 14 · Registro, bending y eficiencia: Stamp, Schlossberg y Moreno

**Fecha:** 28/12/2026 · **Responsable:** ChatGPT (investigación científica, pedagógica y funcional)  
**Estado:** entrega documental 14; auditoría dirigida, propuestas pendientes de validación individual y aprobación.  
**Encargo:** [#33](https://github.com/juancg147-arch/Aire/issues/33), relevo [#17](https://github.com/juancg147-arch/Aire/issues/17), contexto [#4](https://github.com/juancg147-arch/Aire/issues/4). Decisiones reservadas [#21](https://github.com/juancg147-arch/Aire/issues/21).  
**Base comprobada para la entrega:** `main` en `ced631bbcab9d7f2a9e891a83ab47fe443ddb66d` (incluye la investigación 13). Rama exclusivamente documental `docs/investigacion-14-registro-bending-eficiencia`. Revisión pedagógica: Juan; coherencia técnica/documental: ChatGPT principal, Claude y/o Codex. Sin modificaciones de código, datos, configuración, merge propio ni despliegue.

## 1. Objetivo, preguntas y continuidad

La investigación 13 separó seis familias de flexibilidad y propuso distinguir método, referencia, capacidad, variante y condiciones. El siguiente problema es determinar **qué se está desarrollando realmente cuando se trabaja el registro**, qué papel tienen las desviaciones de altura (bending), la emisión fuera del instrumento y las relaciones entre sonido, facilidad y esfuerzo. No confundir ampliar la tesitura con hacerla utilizable.

Preguntas:
1. ¿Qué aporta cada uno de los originales consultados, y cuáles son sus diferencias de objetivo, forma de ejecución, preparación y transferencia?
2. ¿Cómo distinguir bending de una ligadura entre parciales, glissando de boquilla, cambio por digitación o ajuste de afinación en contexto?
3. ¿Qué evidencias permiten hablar de registro controlado, articulado, dinámico y funcional sin convertir una nota aislada en una capacidad consolidada?
4. ¿Cómo interpretar la eficiencia sin estimar presión, flujo, fuerza muscular, lesión o gasto energético a partir del diario?
5. ¿Cómo seleccionar alternativas y dosificar el estudio sin máximos, recetas duras ni duplicación de carga?

### 1.1 Trabajo previo recuperado

Se han recuperado los informes 01 a 12, incluidos 01–04 y 08 que faltaban en la entrega 13. Se han contrastado los apartados pertinentes de 01 (bending y estudio), 02 (criterios de progresión), 03 (práctica mental), 04 (métodos y calentamiento), 05–07 (progresión, organización, dosis), 08 (rutina amplia y revisión), 09–10 (frecuencia y compatibilidad), 11 (periodización) y 12 (inventario). No se repiten revisiones bibliográficas previas como si fueran nuevas. El volumen III de Ost no está disponible por confirmación del usuario: **no se requiere para continuar**, ni se reconstruye.

Hay un conflicto de alcance resuelto en CRITERIOS.md: los trabajos antiguos que usaban una frase de repertorio se interpretan hoy como transferencia entre ejercicios técnicos; no introducir obras en Aire. La duración de sesión y las pausas son flexibles. El modelo amplio con énfasis variable de 08 es dirección aprobada, no obligación de cubrir todas las categorías en cada día. No se retoma la comparación 25/5 frente a 22/8 del informe 01 como ensayo aprobado: 02 ya la aplazó y señaló su confusión entre tiempo y descanso.

### 1.2 Estado técnico comprobado, para no duplicar trabajo

Durante la investigación, main pasó de b18dc9169 a ced631bb. Se comprobaron los PR #25, #26, #30, #31, #32 y #34, todos ya fusionados en GitHub por otros participantes. La investigación [13](13-flexibilidad-molina-bai-lin-ost.md) está en main, así como el nuevo registro del aprendizaje, modalidad sin instrumento, primer paso de «También trabaja» y documentación de aceptación. Esto **no implica** publicación ni comprobación física en los dispositivos.

- Según [REGISTRO_APRENDIZAJE.md](../REGISTRO_APRENDIZAJE.md), ya existen `aim`, `practice`, propósito/resultado de series, `goodBpm`, `aimMet`, `difficulty`, `strategy`, `recheck`, `returned`, `dynamicReal`, `articulationReal`, `regReached`, `regControlled`, `regArticulated`, `regDynamic` y `regFunctional`, además de los datos previos. No proponer un segundo diario o duplicarlos.
- Según [EJERCICIOS_MULTIDIMENSIONALES.md](../EJERCICIOS_MULTIDIMENSIONALES.md), `also` es un campo opcional ya aprobado e implementado en ficha, edición y Estudio. Minutos y carga siguen imputados a la técnica principal; lo integrado no cubre automáticamente metas. La lectura multidimensional de Evolución/Planificación sigue pendiente de aprobación.
- Según [SIMULACION_SEMANAL.md](../SIMULACION_SEMANAL.md), #26 es un prototipo descriptivo aislado, no generador activo. Se ha aportado a #16 el relevo de 08–11: sus tres defectos históricos coinciden con los declarados corregidos por Claude. No se han vuelto a ejecutar pruebas ni declarado nuevos fallos. Las cuatro decisiones de C permanecen reservadas.
- #21 aún no tiene respuesta pedagógica aprobada. Las cinco descripciones de registro de este informe son propuestas semánticas y casos de comprobación, no definiciones implementadas ni resolución del número/denominador de intentos, ±4 BPM, +1 s, +2 s de descanso o ±1 repetición. La síntesis se hará en 18.

**Etiquetas de evidencia** (igual que 13):
- **D-T:** evidencia empírica directa en intérpretes de trompeta; especificar si es mecanística, observacional o intervención y su alcance.
- **I:** evidencia indirecta (otros metales, niveles, aprendizaje motor general, modelos acústicos, trabajos mixtos).
- **P:** fuente pedagógica, proposición del autor, selección editorial o testimonio profesional.
- **H:** propuesta/hipótesis propia a comprobar; no decisión.
- **A:** criterio aprobado en Aire (no equivale a evidencia científica).

El objetivo no es elegir una escuela anatómica vencedora. Los ejercicios y las mediciones son medios para obtener un resultado musical útil y sostenible según la respuesta del intérprete y el profesor.

## 2. Auditoría de originales: ediciones, páginas, trazabilidad

Se trabajó con las copias autorizadas aportadas. No se descargaron partituras de terceros, ni se incluyen partituras, secuencias de notas, imágenes, transcripciones, audios de acompañamiento o originales privados en GitHub. Todos los localizadores siguientes cuentan páginas PDF desde 1 salvo indicación expresa.

| Copia | Identificación | Extensión y auditoría |
|---|---|---|
| James Stamp, *Warm-Ups + Studies*, BIM TP 2 | 7.ª edición (1998), revisada por Jean-Christophe Wiener; copyrights 1978/1981/1998 en portada. Archivo Stamp.pdf, huella SHA-256 comienza f2aeae770b35. | 32 páginas; barrido de todas las páginas por OCR de encabezados y páginas preliminares, comprobación visual selectiva de portada, básicos, alternativas, ejercicios de potencia, flexibilidad, bending, octavas y muestras. En las páginas principales el número PDF coincide con el impreso. |
| Max Schlossberg, *Daily Drills and Technical Studies for Trumpet* | Archivo Schlossberg de Parte 1 (nombre extenso), huella comienza 2e2e38198bec. La copia identifica derechos de 1937, asignaciones posteriores y renovación 1965; M. Baron Company. | 67 páginas; OCR de encabezados y lectura preliminar; comienzos de las ocho secciones, muestras de variantes y final verificados visualmente. PDF 6 = impresa 1; PDF 63 = impresa 58. Las páginas 64–67 son muestras/publicidad y blanco, no parte del catálogo de estudios. |
| Benjamín Moreno, *El centro tonal. Rutina diaria de calentamiento y progreso técnico del trompetista* | PDF de la masterclass de Isla Verde, febrero de 2009, 233 páginas; huella comienza a43a749e747d. | Lectura de texto incrustado completo donde existe, localización de portadas y descriptores a lo largo del PDF, auditoría visual selectiva de secciones prioritarias, ampliación de vista para resolver recorte lateral. Material recopilatorio con aportaciones y adaptaciones acreditadas. |
| Michael Sachs, *Daily Fundamentals for the Trumpet* | Copia privada 74 páginas; lectura puntual de PDF 43 (impresa 37) y 45 (impresa 39) como contraste. | Fuente puente ya auditada en 01–04; no nueva auditoría global. |
| Tony Molina; Bai Lin | Copias privadas auditadas en 13; contraste puntual de Molina, PDF 10–15, y Bai Lin con las etiquetas declaradas en Moreno. | Relaciones de procedencia, no equivalencia musical certificada donde no se ha cotejado cada nota. |

**Cobertura:** los tres documentos centrales suman 332 páginas. Se efectuaron 137 trabajos locales de OCR (Stamp 32, Schlossberg 67, 38 comprobaciones de encabezados en Moreno; OCR inglés de material trilingüe/español, útil para localizar, no certifica el texto español ni digitaciones) y lectura nativa de 233 páginas de Moreno, sin presumir que todo el contenido musical esté en su texto. Las láminas de comprobación visual quedan solo en el espacio de trabajo privado. No se afirma auditoría nota por nota de todos los estudios.

**Hallazgo de calidad del PDF de Moreno.** La página A4 vertical de la copia recorta por la derecha parte de una presentación horizontal. Al ampliar la caja de visualización *en memoria* se recupera texto y notación que ya estaban presentes en el contenido PDF (por ejemplo, título completo, autores de p. 3, 5 y 22 y páginas 47–53). Se verificó visualmente en esa vista. No se ha modificado ni vuelto a guardar el PDF original, y no se ha inventado ni reconstruido material ausente. Si Aire abre un lector convencional, verá el recorte original; no dar por hecho que una referencia será legible allí. El usuario decide si posteriormente conviene corregir la presentación en una copia privada conservando páginas e identidad. **No es una corrección de código ni un PDF nuevo en esta entrega.**

### 2.1 Stamp: un sistema de preparación con alternativas y distintos niveles de demanda

| Localizador de la copia | Evidencia primaria (P) | Aplicación e incertidumbre (H) |
|---|---|---|
| PDF 1–2 | Índice explícito; distingue respiración, calentamiento, alternativas, potencia, ligados, trinos, bending, estudio suplementario, octavas y otras técnicas. Página 2 explica símbolos de desviación de altura frente a cambios digitados y una intención compensatoria de afinación en ascensos/descensos. | Registrar la tarea escrita y la intención de afinación. No transformar la metáfora de pensar en dirección contraria en una orden anatómica ni convertir el apartado respiratorio en un protocolo obligatorio de hiperventilación/retenciones. |
| PDF 3–4 | Preparación con labios solos, boquilla sola e instrumento; insiste en coordinar la preparación con el pulso. P. 4 especifica ejercicios con instrumento y variación tonal; existe un camino abreviado de boquilla hacia el final de p. 6. | Modalidades distintas y enlazables, no intercambiables como evidencia. La intención auditiva puede ser común. No sumar «sin trompeta» como descanso, ni obligar a extender duración/altura o seguir consignas de presión. |
| PDF 5–7 | Básico 3, ejercicios 4a/4b y 5. El n.º 3 remite a alternativas 3a/3b; p. 6 incluye bending en 4b y alternativa abreviada; p. 7 indica fin del calentamiento básico y extensión opcional. | Identidad por número/variante, no registrar todo como calentamiento Stamp único. Separar básico, extensión y alternativa; medir entrada, ida y vuelta al registro cómodo. No equiparar extensión con requisito. |
| PDF 8–9 | N.º 6; el inicio p. 8 pide precisión. P. 4 describe su trabajo en distintos modos/tonalidades y memorización. | Puente a coordinación/escala con registro y sonido; diferenciar familia y criterio de evaluación. No exigir todas las tonalidades el mismo día. |
| PDF 10–12 (inicio de cada alternativa) | 3a, *Alternative warm-up I*, comienza p. 10; 3b, *Alternative warm-up II*, p. 12. Ambas se identifican explícitamente como alternativas de 3. | Relación de adaptación/alternativa original verificada por el propio libro. La misma capacidad no convierte los recorridos/métricas en condiciones comparables para un récord. |
| PDF 18 | *Warm-up III – Power Exercise*. Contiene desplazamiento amplio entre grave/pedal y registro alto, dinámicas y extensiones. | Distinguir de una preparación corta; es una tarea potencialmente más demandante. El texto anima a explorar alturas; no adoptar una búsqueda máxima por calendario. Elegir solo si tiene sentido en sesión y si la respuesta es favorable. |
| PDF 19 | *Slur exercises*, agrupaciones ligadas con referencia a simular digitación en ejemplos. | Puente F1–F5 del bloque 13. No confundir todas las ligaduras con desviaciones de altura. Registrar si se reproduce con válvulas, entre parciales o por el mecanismo indicado. |
| PDF 21 | *Bending exercises*. Referencia a desviar la nota y compararla con la equivalente digitada, mantener pulso, comenzar con sonido centrado; aparecen otras variantes de recorrido y extensión. | Es una referencia especialmente valiosa: comparación con altura equivalente digitada, calidad y tiempo de retorno. Las anotaciones manuscritas en la copia no se atribuyen al autor. No perseguir excursiones mayores indiscriminadamente. |
| PDF 22 | *Supplementary study*, patrón continuo y cambios de grupos. | Posible transferencia a movilidad/precisión y continuidad, no un test exclusivo de registro. |
| PDF 23–24 | P. 23 *Octave studies*, material preparatorio y ampliación; p. 24 continúa material de gran recorrido con crédito Ed. Hoffmann. El índice menciona velocidad de escalas en p. 24; el encabezado explícito *Scale Velocity* se lee en PDF 25. | Guardar esta discrepancia de localizador; p. 23 útil para observar entrada/retorno en un intervalo conocido. No etiquetar p. 24 como escala basándose solo en el índice. |

La propuesta de Stamp parte de una lógica auditiva y de continuidad de emisión. La existencia de alternativas explícitas es una razón documental para modelar variantes y selección, no para imponer el itinerario entero. Cuando pide llegar lo más alto posible, la decisión de alcance de Aire y el criterio de respuesta prevalecen para la práctica personal: la calidad y el objetivo importan más que agotar el rango.

### 2.2 Schlossberg: elegir ejercicios según capacidad, no ejecutar una lista completa

La página PDF 4 describe ocho grupos de estudios, selección de unos pocos ejercicios adecuados a la capacidad de cada intérprete y una duración aproximada con descansos breves. La referencia de minutos del libro es **P**, no una dosis validada ni una sesión que Aire deba imponer. La introducción PDF 2 es un testimonio de Harry Freistadt (alumno y familiar), no una publicación experimental; PDF 3 subraya la adaptación al alumno. PDF 5 presenta posiciones de válvulas y consignas históricas de colocación y articulación. Sus proporciones de labios/boquilla, vocales y explicaciones del diafragma no se convierten en reglas globales ni se usan para diagnosticar al intérprete.

| Grupo del índice · numeración declarada | Inicio PDF / impresa verificado | Qué aporta para 14 |
|---|---|---|
| I *Long Note Drills* · 1–37 | 6 / 1 | Estabilidad, cambios de dinámica, retorno y continuidad en patrones variados, no solo una nota de duración fija. |
| II *Intervals* · 38–48 | 16 / 11 (tras 37) | Control de saltos, articulación, calidad antes y después del intervalo. |
| III *Octave Drills* · 49–58 | 19 / 14 | Comparar alturas y la respuesta a diferentes recorridos, direcciones y dinámicas. |
| IV *Lip Drills* · 59–69 | 23 / 18 (tras 58) | Flexibilidad y variación de densidad; útil para revisar continuidad, no solo máximo de registro. |
| V *Chord Studies* · 70–88 | 28 / 23 | Coordinación contextual, variedad de ligaduras y articulaciones, arpegios y registro funcional. |
| VI *Scales* · 89–115 | 33 / 28 | Transferencia a recorridos de escala y cambios de tono, control y coordinación digital. |
| VII *Chromatic Scales* · 116–128 | 49 / 44 | Igualdad de transiciones/digitación y respuesta por zonas. No confundir escala cromática digitada con bending cromático. |
| VIII *Etudes* · 129–156 según índice | 54 / 49 (tras material anterior) | Contexto técnico si se usa como estudio, no repertorio; no se auditaron todos los números. Último encabezado visible: 155 en PDF 63. |

**Discrepancia de inventario:** el índice declara hasta 156; la copia termina musicalmente en el 155 (PDF 63, impresa 58), seguida de muestras de otras obras en 64–65, hoja en blanco y publicidad. No se ha localizado el 156; podría ser diferencia editorial o falta del ejemplar. No inventar el estudio, remitir a otra edición por número ni catalogar los anuncios como parte de Schlossberg. No limita la investigación de registro. Verificar otro ejemplar autorizado solo si se necesita esa referencia.

Muestras visuales seleccionadas (las descripciones son analíticas, no reproducción):

| Referencia | Rasgo que interesa | Observación de seguimiento propuesta |
|---|---|---|
| I, 1–4 (PDF 6), 5–8 (PDF 7) | Contraste de dinámicas, notas mantenidas, variaciones de posición y transiciones. | Diferenciar entrada, estabilidad durante la emisión, dinámica y final. Las digitaciones escritas no bastan para etiquetar todo como bending; exigir corroboración de mecanismo. |
| I, 18–20 (PDF 10) | Variaciones de extensión de ligado y articulación dentro de una familia; contrastes dinámicos en ejemplos. | Evaluar el mismo ejercicio en otra condición sin mezclar el resultado de cada articulación. |
| I, 26–29 (PDF 12) | Frases y transiciones con cambios de dirección y extensión; más que aislamiento de nota. | Comprobar si una dificultad aparece en notas enlazadas, no solo en una altura suelta. |
| I, 36 A/B y variaciones (PDF 15) | Articulación y agrupación diversas, explícitas en la edición. | Mantener el número matriz y la variante. Una mejora de versión no acredita automáticamente todas las demás. |
| II, 38–43 (PDF 16) | Intervalos con contrastes dinámicos, articulaciones y llegada/retorno. | Observar si la misma amplitud sale con carácter y afinación previstos. |
| III, 49–51 (PDF 19), 52–53 (PDF 20) | Octavas y cambios de forma rítmica/dinámica, variaciones de tempo en 52. | Comparar salto ascendente, descendente, pulso y contexto; registro alcanzado en una versión no prueba el otro. |
| IV, 59–62 (PDF 23–24), 64 (PDF 25) | Lip drills con diferentes agrupaciones, duraciones y matices; algunos indican articulación alternativa. | Diferenciar densidad, longitud de frase y zona. Ligado de gran recorrido no es descanso aunque cambie la técnica principal. |
| V, 70–73 (PDF 28) | Notas del editor/autor distinguen agrupaciones de articulación en 70–72, contraste dinámico en 73. | Candidatos de transferencia del registro a arpegios/ligado/articulación, un único tiempo contabilizado. |
| VI, 89–91 (PDF 33) y VII, 116–118 (PDF 49) | Escalas y cromatismos con variaciones. | Candidatos de transferencia técnica de retorno y emisión al cambiar digitación/ritmo, no equivalencia exacta de bending. |

No hay en el índice una sección llamada bending y no se ha certificado un número concreto de Schlossberg como idéntico al de Moreno. El índice de Moreno sí declara influencia de Schlossberg. Esto es **procedencia declarada**, no coincidencia nota a nota. No etiquetar automáticamente 1–37 como bending.

### 2.3 Moreno: estructura, autoría, variantes y opciones de retorno a la base

La presentación no es un solo método homogéneo. La p. 3 separa soplo, calentamiento facial, colocación del centro, desarrollo del centro, articulación múltiple y cierre. Es un documento recopilatorio con material de Maurice André, James Stamp, Eric Aubier, James Thompson, Pierre Thibaud, Bai Lin, Max Sommerhalder, Clarke y otros. Aire solo necesita lo técnico, no las obras incluidas en la presentación.

| Localizadores PDF | Identificación comprobada | Aporte práctico (P → H) |
|---|---|---|
| 13–16 | Portada de vibración de labios (Stamp/Moreno), p. 14 referencia de labios y boquilla asociada a inspirómetro, p. 16 material de Moreno. | Distinguir labios solos, boquilla/dispositivo y trompeta. El dispositivo, si forma parte del hábito indicado por profesor, no es requisito de Aire. No comparar su rendimiento con el mismo ejercicio en trompeta como si las condiciones fueran iguales. |
| 17–21 | Portada *Bending* (Moreno/Aubier); p. 18 A, ejercicios 1, 2, 3; p. 19 B 1 cromático; p. 20 B 2 diatónico; p. 21 A–D bajo crédito Aubier/Moreno. | **Identidades diferentes**: A1–A3, B1 cromático, B2 diatónico y p. 21 A–D. No confundir las dos letras A o B cuando se vinculan registros. Para una variante concreta conservar página y sección. |
| 22–23 | Colocación del centro; apartado presentado como *The Buzzing Book* de James Thompson. | Registrar el contenedor Moreno y autor atribuido Thompson. El original independiente no se ha cotejado; página de masterclass no es página independiente del libro. |
| 24–35 | Introducción, accesorios, hábitos, atención, sonoridad, equilibrio aire/labios, centrado, cambios de dinámica, zona de transición, glissandi, grave y acompañamiento. | Útiles como intenciones de escucha, regularidad, regreso y hábitos. Las explicaciones fisiológicas son del material pedagógico; no garantizan una única forma de embocadura ni que mayor energía de armónicos siempre sea «mejor». |
| 36–40 | Base 1–4: instrucciones y ejercicios de ataque, cambios de intensidad y altura. El texto propone dedicar tiempo, interrumpir acompañamiento para aislar dificultades, y ofrece 2a como apoyo. | Seleccionar detalle que falla en vez de añadir toda la serie. Las 4–6 semanas mencionadas en p. 36 no son un requisito validado de Aire. Comprobar emisión posterior en instrumento. |
| 41–45 | Base 5–8: preparación y objetivos específicos en transiciones, no solo extensión de registro. | Identificar zona de dificultad propia; no convertir la numeración del autor en niveles de usuario. |
| 46 | N.º 9, pedales y trabajo de grave; el texto relaciona preparación y agudo. | Grave controlado y retorno a registro medio son objetivos propios. La hipótesis de que ampliar pedales mejora directamente el agudo no queda establecida por este texto. No forzar pedales ni añadir accesorios para perseguir un máximo. |
| 47–52 | Introducción a avanzados; pp. 49–51, 10, 10a, 11; p. 48 ofrece UB1–3 y trabajo complementario como alternativas si 10–11 resultan pesados. P. 47 recomienda limitar material en días exigentes y descansar si empeora sonido/emisión. | Alternativas de regresión **explícitas** en el material. Mejor selección con atención a respuesta, sin diagnosticar causa de fatiga ni convertir un patrón semanal de otra persona en prescripción. |
| 53–62 | Conclusivos 12–14 y variantes (p. 53 antecede a la parte y menciona hasta 14c; p. 54 n.º 12 boquilla, p. 55 n.º 12 instrumento, p. 56 12a, p. 57 12b, p. 58 13, p. 59 14/14a/14b en el texto). P. 62 mantenimiento. | El propio material diferencia modalidades y permite seleccionar/aplazar conclusivos según respuesta y descansar. El inventario de cada variante hasta 14c queda pendiente de verificación visual exhaustiva de pp. 59–61. No inventar número o duración; no imponer los intervalos mensuales del autor. |
| 63–67 | Suplementaria 2a (63), 5a y zona inferior (64), UB1 y estudios para transición superior (66). | Relación explícita de preparación para dificultad. Comprobar la ejecución de destino, no declarar resuelto el problema por completar la alternativa. |
| 68–75 | Estudios complementarios de coordinación aire/labios, instrumento; identificadores de variantes 3a y siguientes, extensiones y variaciones personales (p. 75). | Mantener el vínculo con el apartado y objetivo, no asumir que es un protocolo de carga. |
| 76–77 | Portada Thibaud y texto *Positivo–Negativo*, intención compensatoria de dirección, contraste de dinámica y escucha. | Metáfora pedagógica, no orden fisiológica. Evaluar movimiento sonoro y resultado, no exigir gestos ni máximos de intensidad. |
| 130–146 | *Lip Flexibilities*, Bai Lin/Moreno, siete sesiones. Véase relación con bloque 13 en §3. | Transferencia y variantes de flexibilidad con procedencia declarada, independiente de progresión de agudos. |
| 147–157 | Portada de variaciones de Stamp (Eric Aubier/Moreno); p. 148 primer bloque, p. 153 variante con escala final y continuación hasta 157. P. 158 cambia a Thibaud/Moreno (posición fija y flash). | Enlace de registro y articulación con contexto rítmico; la variante con escala final no se acredita como idéntica al ejercicio base. |
| 181–184 | Desarrollo del centro, escalas seleccionadas atribuidas a Max Sommerhalder; p. 184 propone un bending inicial dentro de tarea de escala y atención a continuidad entre registros. | Candidato de transferencia inmediata de bending al control de escala. No aplicar instrucciones de esa página de forma universal; no prescribir cambios de contacto/posición, ni exigir extremos dinámicos. |

La copia de Moreno presenta dos decisiones que Aire debe respetar como *opciones del material*: (1) una preparación de resultado reconocible antes de entrar en trabajo más exigente; (2) posibilidad de volver a un ejercicio específico más manejable cuando falla el resultado, en vez de repetir todo el método. No obliga a que todos los intérpretes sigan los mismos meses de preparación. La atribución Thompson procede del encabezado de la recopilación; no atribuirle textualmente una traducción o modificación específica como si se hubiera cotejado la edición independiente.

## 3. Relaciones entre métodos: aportación nueva respecto de 13

Conviene representar tres tipos de relación: **alternativa explícita de la misma edición**, **procedencia/variación declarada por una fuente** y **tarea con objetivo comparable propuesta por Aire**. No son equivalencias de condiciones ni de resultados.

| Relación | Evidencia y referencia | Catálogo / estado |
|---|---|---|
| Stamp 3 → 3a, 3b | Stamp p. 5 remite literalmente a ambas alternativas, pp. 10 y 12. | Alternativa de autor comprobada. Mantener localizadores diferentes. |
| Stamp 3/4b → forma corta de boquilla | Stamp p. 6 describe alternativa tras dominio de 3 y 4b. | Alternativa explícita y cambio de modalidad; resultado en boquilla no es ejecución de trompeta. |
| Stamp → Molina, rutina I | En la copia Molina p. 10 comienza **Rutina I** (calentamiento); p. 12 acredita ejercicios anteriores basados en Stamp con variación; pp. 12–15 contienen flexibilidad de esa rutina. | Aporta una identificación nueva al bloque 13: pp. 12–15 pertenecen a I, p. 15 cierra el bloque previo con atribución McChesney y comienza expansión de registro. No afirmar correspondencias exactas de cada ejercicio con páginas de Stamp/McChesney. |
| Schlossberg → tradición de Stamp | [Thomas Stevens, *Supplemental Studies*](https://thomas-stevens.com/compositions/james-stamp-supplemental-studies), descripción del compilador, confirma influencia pedagógica y uso por Stamp de materiales de la escuela de Schlossberg. | **P**, filiación declarada; no prueba de correspondencia entre esta copia de Daily Drills y cada warm-up. El suplemento no se ha leído ni se requiere. La paginación mencionada allí pertenece a su edición. |
| Stamp/Moreno y Stamp/Aubier/Moreno | Moreno pp. 13–16 y 147–157, títulos/créditos comprobados. | Variaciones declaradas por recopilación. Sin asignar un número Stamp individual sin cotejo. |
| Bai Lin → Moreno | Moreno p. 130 identifica ambos autores; páginas de sesiones siguientes rotulan «Original» y «Variación» con número. | Relación de adaptación declarada incluso a nivel de identificador. No equivale a que la realización o todos los compases sean iguales a la copia independiente. |
| Bending Stamp ↔ Sachs ↔ Moreno | Stamp p. 21, Sachs p. 43, Moreno pp. 17–21. | Objetivo comparable sugerido: precisión de desviación y recuperación de centro/sonido. No son sustitutos indistintos ni comparten una dosis universal. |
| Thompson recogido por Moreno, 10–11 → UB y coordinación | Moreno p. 48 indica la alternativa; pp. 66 y siguientes la desarrollan. | Relación preparatoria explícita en la recopilación. Original independiente no cotejado. |

### 3.1 Anexo de enlace con la familia de flexibilidad (13)

Al recuperar el documento íntegro de Moreno se localizaron referencias especialmente útiles para unir métodos y variantes sin crear duplicados:

| Sesión Moreno · PDF | Etiquetas declaradas en la copia | Estado |
|---|---|---|
| I, 131–132 | Originales 1–4; variaciones 1, 2, 3 | p. 131 verificada visualmente; resto localizador por texto. |
| II, 133–134 | Originales 5–10; variación 5 | Etiquetas nativas, verificar visualmente cada alta futura. |
| III, 135–136 | Originales 11–16; variantes 11a, 11b | p. 135 visual. |
| IV, 137–138 | Originales 17–22 | Etiquetas nativas. |
| V, 139–142 | Originales 23–30; variantes 23–27 | p. 139 visual; resto etiquetas nativas. |
| VI, 143–145 | Originales 31–38 | p. 145 visual. |
| VII, 146 | Original 39 | p. 146 visual; no afirmar cobertura íntegra de la edición Bai Lin sin comprobar el material completo. |

Esto valida la existencia de las etiquetas y variantes **de la recopilación**, no una transcripción ni igualdad nota a nota. Al consolidar la matriz 17, contrastar cada número con el Bai Lin independiente y marcar verificación de referencia, de relación declarada y de contenido como estados distintos. No se necesita volver a pedir Ost III.

### 3.2 Tres perspectivas, no tres protocolos rivales

- **Stamp:** coordinación de emisión, afinación y continuidad de registro dentro de una preparación y sus alternativas; compara desviación y referencia digitada, distingue octavas y potencia.
- **Schlossberg:** repertorio de tareas técnicas por familia, con instrucciones de seleccionar material adecuado. Permite observar calidad de entrada, intervalo, dinámica, retorno y aplicación en un patrón.
- **Moreno:** síntesis situada de escuelas y variaciones, incluye un itinerario de centro/registro (Thompson) y opciones ante dificultad. Proporciona un puente concreto de bending y transiciones a ejercicios de escala, flexibilidad o articulación.
- **Sachs**, contraste de PDF 43, pone énfasis en la calidad de regreso, regularidad del cambio y resonancia percibida; PDF 45 ofrece varias selecciones de calentamiento, una breve con bending. Útil como referencia alternativa; no demuestra que esa ubicación o duración sean óptimas.

## 4. Qué significa bending, centro y eficiencia en términos comprobables

### 4.1 Taxonomía de tareas (H)

| Tarea | Qué observar | No confundir con |
|---|---|---|
| Bending intencional en trompeta | Desviación controlada de altura respecto de la referencia, calidad durante el recorrido, recuperación de altura y timbre, pulso, sensación | Una nota desafinada no intencional, una escala con válvulas o un salto entre parciales. |
| Comparación con nota digitada | Si la altura deseada es la misma y el cambio conserva pulso y sonoridad pertinentes | Prueba de idéntica mecánica o de que la desviación siempre deba sonar exactamente como otra digitación. |
| Glissando de boquilla/labios | Continuidad del gesto sonoro, intención auditiva; posteriormente comprobar transferencia con trompeta | El acoplamiento labios-instrumento de un parcial de la trompeta; descanso. |
| Ligado de parciales / octava | Entrar, alcanzar, transitar, retornar y conservar timbre a través del cambio | Bending de semitono, glissando libre o ataque aislado del destino. |
| Variación de dinámica / nota sostenida | Estabilidad de altura, carácter, comienzo y final en el matiz elegido | Mayor volumen como prueba de menor esfuerzo o viceversa. |
| Escala/arpegio/patrón | Resultado de la capacidad dentro de otra tarea técnica con pulso/digitación/articulación | Generalización automática a todo contexto, repertorio o nuevas alturas. |

**Centro** tiene al menos tres significados que no son equivalentes: (a) altura que se pretende escuchar según la referencia de afinación/contexto, (b) sensación individual de respuesta/resonancia, (c) resonancia física del sistema instrumento-labios. Una lectura de afinador no mide presión, acoplamiento ni eficiencia fisiológica, y una sonoridad agradable no certifica ausencia de sobrecarga. No se requiere análisis espectral avanzado; comparar el sonido y la altura de regreso con el punto de partida y el objetivo auditivo puede bastar.

Una excursión intencional durante bending no es un error de afinación. Se distinguen:
- punto de partida y objetivo auditivo;
- desviación buscada (si se conoce y tiene sentido registrarla);
- recorrido y llegada, tiempo o unidad del pulso si procede;
- vuelta a la referencia de partida y siguiente emisión;
- resultado de transferencia a otro patrón técnico, si se hizo.

Si vuelve afinado pero el timbre se deteriora o la entrada posterior falla, hay una observación favorable y otra desfavorable, no una nota global. Si el regreso tiene buena sonoridad pero se desvía en altura, también registrar por separado. Una excursión más profunda, mayor velocidad o un recorrido más largo no es necesariamente progreso.

### 4.2 Eficiencia: tres magnitudes distintas, no una cifra

1. **Eficiencia acústica física:** relación entre potencia acústica producida y potencia mecánica aportada por el flujo de aire, que requeriría mediciones específicas de presión, caudal y salida sonora. No es lo que calcula Aire.
2. **Eficiencia fisiológica:** costo de obtener el resultado (actividad muscular, demanda respiratoria, recuperación, etc.). No la podemos deducir de un sonido, una cifra de BPM, una valoración de fatiga o la altura alcanzada. Presión de soplo, fuerza de contacto de boquilla y esfuerzo percibido son variables distintas.
3. **Facilidad/eficiencia observada en el estudio (H):** a igualdad razonable de tarea, mantener o mejorar el resultado con esfuerzo percibido semejante o menor, o mantener facilidad cuando se vuelve a la tarea. Es una tendencia individual, no diagnóstico ni estimación energética.

El estudio de presión y salida sonora revisado en 02 (Fletcher y Tarnopolsky 1999) ya mostró relaciones no lineales y dependencia de altura. El informe 07 revisó Bianco et al., Barbenel et al. y evidencia de entrenamiento respiratorio. Así, dos registros «más fácil» sin igualdad de altura, dinámica, longitud de frase, tempo/subdivisión, modalidad y descanso previo no justifican una mejora de eficiencia. Tampoco una dinámica más suave o un BPM menor garantizan menos carga.

**No medir ni mostrar** una razón inventada de BPM/fatiga, puntuación de eficiencia, presión estimada o «porcentaje de embocadura correcta». Si la tarea se cambia para poder ejecutarla con calidad, esa es una adaptación valiosa; no se vende como progreso cuantitativo de un test distinto.

## 5. Evidencia científica nueva o complementaria

Revisión dirigida a preguntas no cerradas por 01–13: efectos educativos de buzzing, dependencia del sistema acústico, variabilidad de la afinación y de mecanismos en profesionales, contraste entre guía de afinación y ejecución independiente, y registro extremo. Se consultaron registros bibliográficos, resúmenes y apartados pertinentes de textos públicos de investigación. No se realizó revisión sistemática/metaanálisis ni se consultaron partituras externas. Fecha de consulta 28/12/2026. La literatura de mecanismo y los estudios de principiantes no se tratan como ensayos de pedagogía avanzada.

| Fuente y clase | Qué permite concluir | Qué no permite concluir |
|---|---|---|
| Schumacher, M. et al. (2013). *Motor functions in trumpet playing – a real-time MRI analysis*. Neuroradiology 55, 1171–1181. [DOI 10.1007/s00234-013-1218-x](https://doi.org/10.1007/s00234-013-1218-x), [PubMed](https://pubmed.ncbi.nlm.nih.gov/23818231/). **D-T mecanística**, resumen y contraste metodológico | En doce trompetistas profesionales se observaron distribuciones de contacto de boquilla y movimientos diferentes; las áreas de cavidad oral/faríngea variaron al cambiar altura e intensidad. | No establece una proporción correcta, ni justifica imponer una misma cavidad/posición, ni prueba un método de bending. El montaje de RM no equivale por completo a tocar con trompeta habitual. |
| Iltis et al. (2015). *Real-time MRI comparisons of brass players: A methodological pilot study*. [PubMed 26026291](https://pubmed.ncbi.nlm.nih.gov/26026291/), [artículo](https://www.sciencedirect.com/science/article/pii/S0167945715000901). **I** (piloto, cuatro instrumentistas, uno por instrumento), análisis metodológico | El dispositivo de práctica y la resonancia dinámica permiten observar variación entre instrumentos y tareas; los autores advierten que las modalidades de buzzing y tubo ofrecen distinta retroalimentación y no fueron comparadas como intervención en el estudio de 2013. | Una muestra de un trompetista no representa a todos, ni permite equivalencia boquilla/instrumento, ni validar técnica o dosificación. |
| Chick, J.; Logie, S.; Kemp, J.; Campbell, M.; Smith, R. (2010). *An exploration of extreme high notes in brass playing*. ISMA 2010. [Registro universitario](https://research-portal.st-andrews.ac.uk/en/publications/an-exploration-of-extreme-high-notes-in-brass-playing/), [comunicación, pp. 1–5](https://www.acoustics.asn.au/conference_proceedings/ICA2010/cdrom-ISMA2010/papers/p45.pdf). **I/D-T acústica exploratoria**, texto/figura de impedancia | Explora cómo se debilitan los picos de impedancia en el extremo alto y la posibilidad de acoplamiento y efectos no lineales; las características de «slots» no son iguales en todo el rango ni instrumento. | El límite observado en un montaje no es techo personal, no prueba que exista un único mecanismo de sobreagudo ni prescribe cómo subirlo. No es ensayo de práctica ni de seguridad. |
| Bertsch, M. (1998). *Intonation on trumpets*, ISMA 98; recopilado en [Collected Papers, 2003, p. 22 del PDF de recopilación y siguientes](https://matthias-bertsch.at/Downloads/MB-PDF/2003e_MB_Collected-Papers-%28Habil2%29.pdf#page=22). **D-T observacional/acústica**, artículo y contexto de [tesis](https://matthias-bertsch.at/Downloads/MB-PDF/2002d_MB_Dissertation-Bertsch.pdf#page=88) | Contrastó afinación calculada por impedancia y afinación realizada por trompetistas, incluida comparación con instrumento de referencia; se encontró variabilidad entre intérpretes incluso allí; la media se acercó al temperamento igual y en registro medio la afinación instrumental calculada coincidió bien. La tesis describe 35 músicos; la comunicación cita 36 trompetas medidas, no confundir ambas unidades. | Una desviación no identifica por sí sola la causa (intérprete/instrumento/contexto). No existe justificación para fijar tolerancia universal de cents, ni el temperamento igual reemplaza toda intención musical. |
| Beghtol, J. W. (2017). *The Effect of a Researcher Composed Mouthpiece Buzzing Routine on the Intonation and Tone Quality of Beginning Band Brass Students*. Tesis doctoral. [University of Mississippi](https://egrove.olemiss.edu/etd/714/). **I**, intervención en principiantes de metal, resumen | 43 alumnos (27 rutina de boquilla, 16 control), diez semanas, diseño con evaluación posterior. No hubo diferencias estadísticamente significativas globales en afinación/calidad sonora; tendencias no concluyentes. | No demuestra que buzzing sea inútil, ni que mejore por sí solo un trompetista experto, ni prueba la rutina de Stamp o Thompson. Diseño, muestra desigual y población limitan inferencia. |
| Strickland, K. E. (2013). *The effect of real-time pitch tracking and correction on high school instrumentalists’ tuning accuracy*. Tesis doctoral, LSU. [DOI 10.31390/gradschool_dissertations.1894](https://doi.org/10.31390/gradschool_dissertations.1894), [resumen](https://repository.lsu.edu/gradschool_dissertations/1894/). **I**, intervención mixta con trompeta | 60 alumnos (30 clarinete, 30 trompeta) con experiencia previa; comparar ayuda auditiva, visual y control en nota aislada, melodía y conjunto. Los resultados dependieron del contexto; el efecto principal de grupo no fue concluyente. | No acredita superioridad general de realimentación automática ni traslado a agudo o bending avanzado. No justifica construir afinador/análisis acústico nuevo. |
| Flunker, J. K. (2010). *Trumpet intonation pedagogy in the United States at the beginning of the twenty-first century*. D.M.A., [University of Connecticut](https://digitalcommons.lib.uconn.edu/dissertations/AAI3428898/). **P**, revisión de pedagogía/entrevistas, resumen | Identifica importancia de la afinación y falta de metodología ampliamente aceptada, compara textos con entrevistas a profesores. | No prueba eficacia de una estrategia, ni consenso anatómico. Apoya registrar consigna de profesor y comparar resultado real, en vez de institucionalizar una escuela única. |
| Tejada, J.; Fernández-Villar, M. A. (2023). *Design and Validation of Software for the Training and Automatic Evaluation of Music Intonation on Non-Fixed Pitch Instruments for Novice Students*. Education Sciences 13, 860. [DOI 10.3390/educsci13090860](https://doi.org/10.3390/educsci13090860). **I**, diseño/usabilidad, artículo | Artefacto de entrenamiento de afinación para principiantes, evaluación centrada en percepción/aceptación y separación de ritmo y altura. | No es prueba de aprendizaje retenido ni de eficacia avanzada; aceptación de software no demuestra progreso. No añadir análisis acústico avanzado al alcance de Aire. |
| Ree Wekre, F. (2022). *Buzzing for Strength*, [International Horn Society](https://www.hornsociety.org/news-and-events/press-releases/1795-buzzing-for-strength). **P** indirecta (trompa/metales) | Testimonio docente de uso de labios/boquilla y observación de respuestas desfavorables cuando se excede la práctica en una modalidad. | No adoptar sus tiempos ni posiciones anatómicas; no demuestra fortalecimiento transferible cuantificado. |

### 5.1 Reconciliación con las fuentes ya revisadas

- **Chen, Smith y Wolfe (2012)**, [DOI 10.1121/1.3651241](https://doi.org/10.1121/1.3651241), siete trompetistas; no encontraron afinación sistemática de resonancias del tracto vocal en las condiciones medidas; el aparato limitaba las notas más altas. Ya en 01–04 y 13. No deducir que la lengua sea irrelevante: ajustar la geometría y que las resonancias se afinen exactamente a frecuencia objetivo son preguntas distintas.
- **Iltis et al. (2024)**, [PMID 39641566](https://pubmed.ncbi.nlm.nih.gov/39641566/), ligados amplios en tres instrumentos; observa estrechamiento/ensanchamiento anterior de canal de aire asociado a dirección en trompeta/trompa, sin identidad absoluta entre individuos o tareas. Ya en 09–10 y 13. No contradice necesariamente el resultado acústico de Chen: método, variable y contexto son diferentes.
- **Watson y Price (2020)**, [PMID 32135004](https://pubmed.ncbi.nlm.nih.gov/32135004/), variabilidad de actividad de musculatura de embocadura incluso en profesionales, ya revisado. La idea de continuidad de sonido de los métodos puede orientar escucha; no prueba una posición fija universal.
- **Fletcher y Tarnopolsky (1999)**, [PMID 9972572](https://pubmed.ncbi.nlm.nih.gov/9972572/), y **Bianco et al. (2012)**, [DOI 10.1080/09298215.2011.646278](https://doi.org/10.1080/09298215.2011.646278), ya en 02/07: presión de aire, fuerza de boquilla, activación y resultado no son intercambiables; dependen de tarea. La proposición pedagógica «más aire» no es una medición ni receta.
- **Türk-Espitalier, Bertsch y Cossette**, [PMID 38413827](https://pubmed.ncbi.nlm.nih.gov/38413827/), ya en 02/07: aumentar una medida de fuerza espiratoria en un protocolo de cinco semanas no significó mejoría constatada de los resultados instrumentales estudiados. No pautar fuerza respiratoria adicional por fatiga referida.
- **Benton (1998)**, [registro](https://ro.ecu.edu.au/theses/988/), bloque 13: intervención de lip-slurs en estudiantes de metales, indicios dependientes de rango de partida; no prueba transferencia directa de pedales o bending a sobreagudo avanzado. La base para 14 es una hipótesis de transferencia que merece observarse, no una promesa.

**Conclusión de la evidencia:** no se ha localizado un ensayo directo comparar Stamp, Schlossberg y Moreno en trompetistas avanzados, ni uno que establezca excursión, frecuencia o dosis universal de bending, ni una relación determinista entre trabajo de pedales y dominio del agudo. El material original es rico en opciones de práctica; los mecanismos estudiados apoyan la separación de tareas, modalidades y condiciones. Las prescripciones anatómicas históricas y las afirmaciones de resonancia/armónicos deben tratarse como consignas de escuela, no hechos clínicos. Se preserva el papel del profesor.

## 6. Modelo de registro útil para Aire: más que el techo

El informe 07 propuso cinco contextos de registro. Aire ya tiene campos opcionales correspondientes. **No se define todavía la regla evaluadora de #21**, sino que se describen ejemplos que deben permanecer distinguibles. No son una escalera de cinco niveles: cada contexto aporta evidencia distinta, puede ser desconocido y puede cambiar entre días. Un resultado favorable en un contexto no se copia automáticamente a otro.

| Contexto existente | Qué se pretende observar (H, para revisar en 18) | Qué no acredita |
|---|---|---|
| Alcanzado (`regReached`) | Altura efectivamente producida en un intento, con contexto de logro. | Repetibilidad, buena calidad, ataque, matices o aplicación. No convertirla en nueva tesitura diaria. |
| Controlado (`regControlled`) | Altura que puede mantenerse/repetirse de modo satisfactorio en la tarea y condiciones observadas. | Ataque aislado diferente, larga duración, rango continuo intermedio o control en cualquier dinámica. |
| Articulado (`regArticulated`) | Respuesta de entrada con articulación que se quiso realizar. | Control en ligado o en otra sílaba, dinámica, tempo o frase. |
| Dinámico (`regDynamic`) | Resultado de cambio de intensidad que se buscaba en esa altura, con calidad y afinación pertinentes. | Que se controlen todas las intensidades o todo el intervalo de registro. |
| Funcional (`regFunctional`) | Altura integrada en un patrón técnico definido con entrada, continuidad y regreso/salida satisfactorios. | Que cualquier otro patrón o repertorio quede resuelto. |

Un mismo intento puede informar varias dimensiones si realmente se observaron. No rellenar de oficio todas por el mayor número. No fijar aquí cuántos intentos deben ser limpios, cuántas sesiones establecen retención, ni qué intentos pertenecen al denominador. Se conservan las definiciones y reglas existentes hasta aprobación. El profesor y el músico seleccionan qué conviene verificar.

### 6.1 Condiciones que dan significado a la altura

- Identidad/variante, instrumento o modalidad, referencia de altura escrita frente a sonido real (instrumentos transpositores), octava y alteración sin ambigüedad. No cambiar nomenclatura del usuario ni convertir registros históricos sin acuerdo; si se requiere, almacenar/mostrar la convención vigente junto a la referencia.
- Articulación, dirección, apoyo de pulso/subdivisión, dinámica prevista y real, longitud del patrón, descanso/pausas pertinentes y momento de la sesión cuando ayude.
- Distinguir un resultado de nota aislada, nota de llegada, ataque o patrón completo. No comparar un agudo libre con un final de ligado como un récord homogéneo.
- **Extremos bajos y zona media también importan.** Se puede mejorar emisión grave y calidad al volver del agudo, aunque el límite superior no cambie. La app actual tiene campos de agudo; explorar cómo representar grave y retorno con las observaciones existentes, no crear ahora un segundo conjunto obligatorio.
- Sin medición o valoración, dejar desconocido. Una altura anotada como objetivo no es una altura ejecutada. Una prueba realizada con boquilla no acredita registro de trompeta.

### 6.2 Cuatro ejemplos sintéticos (sin datos reales)

| Ejecución observada | Lectura correcta | Siguiente pregunta, si interesa |
|---|---|---|
| Una altura alta aparece en un ligado, falla el ataque aislado correspondiente. | Existe logro en ligado; dato del ataque independiente desfavorable o pendiente; no «perdió el registro». | ¿Qué contexto de entrada se quiere trabajar? |
| El mismo recorrido sale al inicio, después la llegada continúa pero el retorno grave pierde respuesta. | Mantener evidencia de llegada; calidad funcional/retorno limitada en el segundo contexto. | ¿Qué ocurre si se descansa o acorta exposición y se vuelve a la referencia? |
| Bending devuelve la altura y el pulso previstos, pero la primera escala posterior empeora. | Resultado del bending favorable en unas dimensiones; transferencia inmediata no demostrada. | ¿Conviene acortar, sustituir u omitir bending en esa sesión comparable? |
| El límite alto no cambia, pero el mismo fragmento controlado se repite con menos esfuerzo referido y mejor final. | Posible mejora específica de facilidad y control a igualdad de condiciones. | Volver en otra ocasión o probar una transferencia técnica pertinente. |

### 6.3 Propuesta de jerarquía de observación, no protocolo

**Primera prioridad:** entender el objetivo. Si la intención es sonido en una zona conocida, no buscar la altura máxima. Si la intención es articulación en zona alta, no sustituir el resultado por un récord de ligadura. Si la intención es vuelta al centro, valorar ida, vuelta y siguiente emisión.

**Segunda:** escoger una tarea de referencia manejable; si se necesita explorar otra condición, registrar la variante. Las direcciones, amplitud, dinámica, duración o densidad son variables distintas; cambiar una a la vez cuando sea posible.

**Tercera:** volver al patrón original o a un patrón técnico relacionado. Diferenciar comprobar en la misma sesión, retener al volver en otro momento y transferir. No obligar a hacer tres pruebas en cada sesión. El resultado desconocido sigue abierto.

**Cuarta:** actuar según respuesta. Si aparece cansancio/sonido deteriorado, pausa o reducción de exposición, incluso cierre de parte instrumental. No imponer notas que deban alcanzarse ni recuperar volumen perdido. El agudo extremo no es un requisito para marcar una sesión correcta.

## 7. Selección de tareas, adaptación y compatibilidad

### 7.1 Familias funcionales para la futura matriz 17

Estas no sustituyen F1–F6 de flexibilidad, sino que aportan descriptores transversales de registro, centro y eficiencia. Algunos ejercicios tienen ambas descripciones. No crear categorías nuevas de minutos ni niveles.

| Familia candidata | Referencias verificadas | Variación útil posible | Criterio observable |
|---|---|---|---|
| R1 Centro/entrada/estabilidad | Schlossberg 1–4, p. 6; Thompson/Moreno base 1–4, pp. 36–40 | Duración o matiz adecuados, objetivo de entrada/final | Afinación y sonoridad deseada en inicio y final. |
| R2 Desviación y retorno | Stamp p. 21; Moreno A1–3, B1/B2, pp. 18–20; Sachs p. 43 | Excursión elegida, pulso, contexto de comparación digitada si procede | Recuperación de referencia y siguiente sonido. |
| R3 Grave/pedales y regreso | Stamp 3/4b, pp. 5–6; Moreno/Thompson n.º 9, p. 46 | Recorrido manejable y vuelta, no forzar extensión | Graves utilizables y regreso cómodo; no inferir incremento agudo. |
| R4 Amplitud / octavas / transiciones | Stamp p. 23; Schlossberg 38–48 y 49–58; Moreno/Thompson UB1 (p. 66) | Dirección, intervalo, zona o longitud | Llegada y retorno estables en condiciones elegidas. |
| R5 Respuesta alta por ataque o dinámica | Schlossberg II 38–43, p. 16; Thompson/Moreno 5–8 y avanzados, solo selección apropiada | Cambiar articulación o matiz sin imponer más altura | Ataque real y estabilidad ante cambio de intensidad, por separado. |
| R6 Registro funcional / transferencia | Schlossberg V 70–73, p. 28 y VI 89–91, p. 33; Stamp p. 22; Moreno escala p. 184 y variaciones p. 153 | Añadir contexto rítmico/digital dentro de zona dominable | Entrada, patrón y salida; diferencia de transferencia y retención. |
| R7 Preparación con modalidad distinta | Stamp pp. 3–4/6; Moreno pp. 13–16, 54–55; escucha/canto/imaginación de 03 | Labios solos, boquilla, instrumento, sin emisión según finalidad | Resultado por modalidad; comprobar retorno al instrumento, no confundirlo con práctica mental o descanso. |

### 7.2 Estrategias ante dificultades (H)

| Observación | Pregunta a explorar sin diagnóstico | Alternativa dentro de la biblioteca | Comprobación |
|---|---|---|---|
| El bending llega al destino, cuesta recuperar la altura de inicio | ¿Es el regreso, la velocidad de transición, la referencia auditiva o el contexto? | Variante más corta o menos amplia, comparar con altura digitada como en Stamp p. 21, o referencia familiar de Sachs/Moreno. | Volver a intención de partida; comprobar calidad además de altura. |
| Bending con buen regreso, pero deteriora la frase siguiente | ¿Se acumularon repeticiones, exposición o cambio de modalidad? | Acortar u omitir esa preparación en una ocasión comparable, sin añadir compensación. | Ejecutar la misma tarea de destino con criterios y preparación comparables. |
| Altura aislada sale, intervalo hacia ella no | ¿Falla entrada al salto, llegada o regreso? | Intervalo manejable de Schlossberg II/III o material preparatorio de Stamp p. 23; alternativa UB documentada si encaja. | Volver al intervalo elegido; no dar por dominado el patrón alto por éxito de nota aislada. |
| Altura en ligado sale, ataque falla | ¿Se necesita un ataque articulado concreto o respuesta inicial más controlada? | Variante articulada referenciada, separada del ligado; revisar contexto y pulso con profesor. | Comprobar ataque en la propia tarea, sin acreditar todas las articulaciones. |
| Se pierde sonido al descender después de una altura alta | ¿Importa el enlace de regreso más que el techo? | Volver a un recorrido más corto/zona cómoda; escuchar notas de salida en una referencia conocida. | Retorno, inicio siguiente y sonido; conservar logro de llegada separado. |
| El crescendo o diminuendo altera afinación y carácter | ¿El objetivo es mantener altura, cambiar intensidad, o ambas? | Baja exigencia de registro y trabajo de dinámica en referencia de sonido; comprobar en otra condición solo si tiene sentido. | Comparar dinámica real, estabilidad y carácter. No forzar volumen. |
| Grave o pedal resulta poco estable | ¿Se pierde control antes, durante o después? | Seleccionar zona grave ya accesible; retorno antes de intentar extenderla. | Calidad en el instrumento; no usar pedal alcanzado como prueba de agudo. |
| Boquilla mejora pero trompeta no | ¿La tarea cambió el tipo de resonancia/feedback? | Volver al instrumento y comparar un fragmento breve; si no ayuda, considerar práctica de intención sin emisión o prescindir. | Resultado instrumental comprobado, separado del de boquilla. |
| Esfuerzo crece aunque el resultado parece correcto | ¿Cambió contexto, exposición, dinámica, zona o pausa? | Pausa, reducir exposición, posponer variante intensa, técnica accesible si es apropiada o cierre. | Respuesta y sensación comparable al volver; no estimar lesión o fuerza. Consultar profesor. |

En caso de dolor o síntomas que preocupen, interrumpir el trabajo y recurrir a profesional sanitario cualificado si persisten. No proponer tocar con dolor, pruebas a agotamiento, retenciones respiratorias, hiperventilación o presiones de boquilla para «superar» el límite. Orientación de seguridad general; Aire no diagnostica ni prescribe rehabilitación.

### 7.3 Exposición compartida y orden de la sesión

La observación del informe 09–10 se concreta aquí: trabajo de flexibilidad, arpegios, octavas, articulación, escalas y registro pueden compartir exposición alta, aunque sus técnicas principales sean diferentes. También pueden compartir duración de emisión y cambios dinámicos. **El efecto de esa combinación no se calcula sumando porcentajes o multiplicadores por familia.** Distinguir tiempo real y ocasiones integradas, como ya hace conceptualmente «También trabaja».

- Si hoy se quiere observar respuesta de una altura en contexto técnico, una referencia de agudo tras preparación suficiente puede informar mejor que repetir búsquedas máximas al final de todas las familias. No imponer un orden universal.
- Si se pretende continuidad/esfuerzo, conservar una referencia manejable y observar inicio/final cuando suceda naturalmente. La baja respuesta al final no prueba una pérdida permanente.
- Si una tanda intensa deja respuesta desfavorable, reducir exposición de otras tareas que comparten exigencia, cambiar recorrido o finalizar según criterio. Mantener cobertura amplia como posibilidad, no como deuda.
- Reservar una variante fácil de reconocer para observar el día. Otra variante puede perseguir el problema concreto. No hacer innecesariamente todos los bloques Stamp, Moreno y Schlossberg por pertenecer a métodos distintos.
- Un día de énfasis en registro puede cubrir sonido, flexibilidad y coordinación mediante material integrado, sin aumentar automáticamente minutos, altura, BPM o repetición. El trabajo integrado es una ocasión, no se adjudica a metas ni modifica progreso sin decisión.

### 7.4 Modalidades de preparación: una cuestión importante para investigación 16

El término «sin instrumento» de la aplicación actual separa minutos de ejecución, carga de técnica y propuestas de tempo (decisión vigente). **Hay que evitar confundir semánticamente** labios solos y buzzing de boquilla, que son actividad física y sonora, con análisis/canto/imaginación/digitación silenciosa o con una pausa real. El canto también implica emisión vocal, no carga labial instrumental equivalente. No existen datos para asignar coeficiente físico a cada modalidad.

Propuesta conceptual a evaluar en 16: distinguir (a) ejecución en trompeta, (b) preparación física/sonora sin trompeta completa, con variante de labios o boquilla cuando proceda, (c) trabajo no instrumental de intención/lectura/gesto, (d) descanso. La etiqueta puede quedar en notas/variantes si lo existente basta. **No cambiar ahora el esquema, minutos históricos, cálculo de carga, modalidades aprobadas ni el significado de `practice`.** No contabilizar un minuto dos veces, ni tratar toda actividad no instrumental como recuperación completa. Cuando se combinen modalidades, conservar segmentos/ejercicios vinculados como indica REGISTRO_APRENDIZAJE. Para 16 se contrastará si realmente hace falta más información y de qué manera sin complejidad visual.

## 8. Cómo comprobar si una estrategia de bending o registro realmente ayuda

La necesidad no es un ensayo clínico casero ni una prueba de máximos. Es reducir conclusiones erróneas usando observaciones naturales del estudio. Los informes 01–03 y 11 ya proponían comparaciones prudentes. Aquí se concreta un diseño de *comparación individual voluntaria* (H) sin añadir sesiones ni obligar a completar pruebas.

1. Elegir una pregunta limitada, p. ej., «¿el bending familiar facilita el retorno y la escala técnica siguiente, comparado con hacer la preparación habitual sin ese elemento?».
2. Elegir una **referencia breve conocida** de destino, zona que ya se puede abordar y criterio de calidad. Registrar variante, orden, modalidad y condiciones pertinentes antes de comparar.
3. Comparar solo si surge una ocasión apropiada y la preparación puede ser suficiente en ambas opciones. A = referencia habitual; B = alternativa seleccionada, versión breve, o no hacer ese elemento si el profesor/músico lo acepta. No cambiar a la vez excursión, duración y pausa. Si la opción ocupa distinto tiempo/exposición, registrarlo y describir la comparación como efecto del conjunto, no causalidad de la modalidad.
4. Escuchar primero la vuelta al centro y la respuesta en la tarea de destino; después, si conviene, volver otro día con la misma referencia y condiciones comparables. Cuando sea cómodo, alternar orden de opciones entre ocasiones naturales, no fijar frecuencia ni obligar a ensayar con fatiga.
5. Conservar también los resultados desfavorables o desconocidos. Si la tarea de destino mejora pero el esfuerzo aumenta, no declarar automáticamente ganadora una opción. Si cambió calentamiento, instrumento, actividad previa, dinámica o registro, reconocerlo.
6. Si la respuesta empeora, no continuar por completar la comparación. Una observación exploratoria puede orientar la elección del profesor; no prueba efecto duradero.

### 8.1 Ejemplo de registro sintético de la comparación

| Ocasión | Referencia y condición | Retorno de altura / timbre | Tarea de destino | Esfuerzo/contexto | Interpretación |
|---|---|---|---|---|---|
| A, habitual | Una variante conocida con instrumento | Acorde al objetivo / irregular | Satisfactoria tras pausa | Sensación habitual | Resultado mixto; no se infiere que bending sea necesario. |
| B, variante breve | Misma tarea de destino, preparación suficiente | Acorde / acorde | Satisfactoria | Menor esfuerzo referido, distinta exposición | Candidato útil; no atribuir causalidad a un único componente. |
| A, vuelta | Cambio de dinámica respecto a A inicial | Acorde / acorde | Satisfactoria | Contexto diferente | No comparable para inferir «mejora»; conservar dato. |
| B, sin nueva valoración | Tarea de destino omitida | Desconocido | No comprobada | Se terminó temprano | No penalizar ni acreditar transferencia. |

No son registros de Juan ni una recomendación de frecuencia. Reducir incertidumbre es un objetivo, no sumar tareas. El criterio decisivo es si la preparación permite resolver el objetivo técnico con calidad y una experiencia razonable. La decisión de continuar, modificar, retirar o reintroducir la tarea es humana.

## 9. Diseño funcional: usar lo existente y mantener interfaz visual

Ya existe parte de la infraestructura necesaria y no se pretende añadir pantallas, una puntuación o campos obligatorios. Mantener criterio aprobado de una identidad común, edición de condiciones prevista/real, pantalla de Estudio centrada en qué se hace, contexto de método y detalle opcional. Las siguientes son especificaciones conceptuales a evaluar cuando corresponda.

| Pantalla / capa | Propuesta (H salvo A explícito) | Criterio de aceptación para implementación autorizada |
|---|---|---|
| Biblioteca | Localizador estable de edición/página/sección/ejercicio, modalidad y variante; fuente de adaptación distinta de original. Estado de referencia, de relación declarada y contenido verificado. | Moreno p. 18 A1 no se confunde con p. 21 A. Stamp 3a y 3b no se sobrescriben. El índice de Schlossberg no crea 156 inexistente en esta copia. No reproducir archivos privados. |
| Biblioteca / «También trabaja» | Reutilizar `also` aprobado. Un arpegio con registro puede declarar capacidad secundaria, sin repartir tiempo. | No suma minutos/carga al registro por etiqueta. No otorga dominio de una capacidad por un resultado global. No convertir automáticamente etiquetas de ficha en cambios del plan. |
| Planificación | Referencia y intención opcional (p. ej. «vuelta al centro», «entrada controlada», «retorno tras el salto»). Parámetros aplicables, modalidad y condiciones conservadas; énfasis flexible. | Se conserva la referencia de origen y su historia al crear una variante. No fuerza BPM, excursión, duración o número de intentos cuando no proceden. |
| Estudio | Priorizar método y ejercicio, qué observar y acción. Mostrar controles ya pertinentes, detalle avanzado bajo demanda. | Para bending, la nota de regreso es objetivo importante, no botón de aumentar alcance. Para registro, altura de llegada no reemplaza observación de entrada/salida. No añadir cuestionario obligatorio. |
| Registro | Usar `aim`, `aimMet`, `difficulty`, `strategy`, `dynamicReal`, `articulationReal`, campos de registro existentes y notas. Conservar desconocido/omitido distinto de desfavorable. | Una ejecución sin dato no equivale a cero o mala calidad; un resultado satisfactorio con boquilla no actualiza la altura instrumental de oficio. No resolver el denominador de #21. |
| Evolución | Si se autoriza el siguiente paso de «También trabaja» y entrenador, mostrar hechos separados: alturas observadas por contexto, referencia, retorno de calidad y respuesta al volver. | El mismo registro alto puede constar alcanzado y no articulado, y no hay barra de dominio agregada. Si cambió zona/dinámica/modalidad, no generar progreso automático. Abrir origen del hecho. |
| Revisión y propuestas externas | Comparación de condiciones, opción de cambiar una dimensión o reducir exigencia, y verificación posterior voluntaria. | Explicar fundamento y qué falta saber, sin escribir en diario o cambiar plan por regla no aprobada. No sugerir aumento fijo de altura, tempo, dinámica, volumen o pausa. |
| Presentación del método | Abrir solo documento autorizado/localizador existente; si lector recorta contenido, informar de que la referencia necesita una copia legible. | La sesión mantiene su estado al salir/volver; edición nueva no sustituye localización histórica por parecido de nombre. No corregir automáticamente el PDF. |

### 9.1 Ejemplo de tarjeta visual (texto de diseño, no maqueta a implementar)

**Centro tonal · Bending B1**  
Moreno / Aubier · PDF 19 · Cromático  
Objetivo opcional: «Recuperar el sonido de partida».  
Durante → consultar referencia, ejecutar variante con pulso elegido, escuchar la vuelta.  
Al terminar → resultado opcional de control/sonido y esfuerzo percibido; si se quiere, anotar estrategia.  
Detalle avanzado → modalidad, condiciones previstas/realizadas y localizador.  
Siguiente → el ejercicio real del plan, no una prueba automática de agudo.

Una tarjeta de Stamp o Schlossberg conserva el mismo orden de información, variando únicamente la intención y los controles pertinentes. No añadir el texto de este ejemplo literalmente a todos los ejercicios ni convertir los pasos en una pantalla obligatoria.

### 9.2 Casos de aceptación y contraejemplos

1. Dos variantes de bending comparten método e intención, pero su sección/página y condiciones diferentes no se mezclan en la evolución de una sola referencia.
2. B1 cromático y B2 diatónico se localizan en páginas distintas y se guardan como referencias distintas. No se desmarca una al marcar otra.
3. Una altura alcanzada en un ligado no genera automáticamente registro articulado, dinámico ni funcional. Una altura inferior ejecutada posteriormente no reduce el techo de por vida.
4. Una variante de boquilla y otra con trompeta siguen vinculadas; no se acredita ejecución instrumental en la primera. Su tiempo no se cuenta como descanso.
5. Un ejercicio de octavas con etiqueta registro figura una vez en tiempo real; si se omite o solo se hace una pausa, no cuenta como ejecución o retención.
6. Una sesión más rápida con mayor intensidad, diferente zona o distinta duración no se etiqueta «más eficiente» sin condiciones comparables.
7. Si el afinador externo indica regreso correcto pero se anota mala calidad de sonido, se conservan ambos hechos; ningún promedio oculta la discrepancia.
8. Una comprobación posterior sin registro o con otra variante queda abierta; transferencia y retención pueden coexistir pero no son lo mismo.
9. Si el usuario abrevió por cansancio, el plan conserva lo recortado sin reponerlo automáticamente; no se genera deuda.
10. Una referencia de Moreno en PDF recortado no se sustituye por otro método, se conserva en Biblioteca/Estudio y el usuario puede resolver el acceso. No se pierde el progreso.
11. Un cambio de referencia o de ficha no reescribe sesiones anteriores; origen, versión y condiciones permanecen.
12. Las reglas anteriores de #21 permanecen sin cambio. No se crea una nueva evaluación global, sensor de presión, algoritmo de afinación o modalidad obligatoria.

## 10. Incertidumbres, decisiones y siguientes pasos

### Entregado
- Auditoría de familias y localizadores de Stamp, Schlossberg y Moreno con contraste de Sachs, Molina y Bai Lin. Se certifican los comienzos de las ocho secciones Schlossberg, alternativas Stamp, secciones y variantes declaradas Moreno. Advertencia sobre PDF recortado y el aparente estudio 156 no localizado.
- Relación nueva de procedencia/variantes Bai Lin–Moreno y Molina I–Stamp para la matriz 17; no se modificó ni se reetiquetó el documento 13.
- Evidencia adicional sobre variabilidad mecánica y acústica, afinación, buzzing y feedback, con límites de población, diseño y fuente. Ninguna regla de dosificación universal.
- Taxonomía preliminar de registro/centro y modalidad de práctica, diferencias de altura/entrada/dinámica/función, estrategias ante estancamiento, comparación individual sin máximos y criterios funcionales.
- Relevo de 08–11 al issue #16, confirmación documental de los casos históricos señalados por Claude y ausencia de autorización de nuevo código.

### Falta aún
- Cotejo individual completo de variantes de Schlossberg, Moreno, Stamp y Molina si se necesitan altas masivas. El índice de Schlossberg dice 156, pero no se localizó en la copia. No buscar ni reconstruir por cuenta propia material protegido.
- Si se quiere verificar la procedencia exacta de traducciones/variaciones de Thompson, Thibaud, Sommerhalder o el suplemento de Stamp, pedir sus originales autorizados solo entonces. No son imprescindibles para empezar el bloque 15. Ost III queda descartado por no disponible.
- La utilidad/dosis individual de una excursión de bending o modalidad de buzzing, generalización de pedales al agudo y frecuencia/orden ideales siguen abiertas; las observaciones propuestas no las resuelven sin práctica y juicio del profesor.
- No se ha comprobado el comportamiento del nuevo código ni del lector PDF físico. No atribuir una mejora del producto publicada a este Markdown. La visualización ampliada del original fue en memoria, no una nueva edición privada entregada.

### Decisiones reservadas
- Aprobar taxonomías de propósito y registro, relación entre categorías integradas y metas, significado de modalidades con exposición física, denominador de intentos y paso de progresión. Tratar en 16–18 y #21; no desarrollar mientras falte aprobación.
- Criterio de uso individual de bending, grave, agudo, dinámicas y variantes bajo supervisión del profesor. No sustituir su juicio por afirmaciones físicas de un método.
- Modificaciones de catálogo/experiencia, migraciones y publicación independientes de investigación.

### Siguiente: bloque 15
Articulación y coordinación digital: Gekker, Clarke, Arban y Vizzutti I (y II si pertinente). Usar originales privados; profundizar en el segundo estudio de Clarke y variantes de Gekker/Moreno, unidades de pulso y articulación, repetibilidad y transferencia, calidad de ataque y coordinación, no perseguir máximos. Ya revisados los informes 01–12: no repetir bibliografía general ni aceptar un incremento de 4 BPM por pasar de método. Continuar 16 (preparación, resistencia, recuperación y modalidades), 17 (matriz consolidada) y 18 (periodización y propuesta específica a #21).

**Validación de esta entrega:** lectura local, OCR de localización, ampliación de MediaBox en memoria (PyMuPDF; sin escritura de PDF), verificación visual de muestras, contraste de bibliografía y estado GitHub. Los documentos originales y las imágenes de trabajo no forman parte del PR; no se ejecutaron scripts de aplicación ni pruebas de dispositivo, dado que no hay cambios de comportamiento. Comprobar que el diff remoto sea un único Markdown y su lectura idéntica a la preparada. Si se rechaza, cerrar el PR sin fusionar y conservar acceso a la rama; si se aprueba, integración por revisor distinto del autor siguiendo AGENTS.md. Toda modificación pedagógica importante requiere aprobación de Juan.
