# Cobertura de la Biblioteca de Aire

Inventario del catálogo de base en `main` `4be1f86cf5565cb9cc309fd42945a88109465aa4`, con un diario vacío. El alcance son los métodos, localizadores, fichas y configuraciones que ofrece el código. Los informes de investigación aportan los cotejos editoriales citados. El inventario no requiere abrir copias privadas, partituras ni el historial de Juan. Reutiliza el análisis de los bloques [17](investigacion/17-matriz-multidimensional-metodos.md), [22](investigacion/22-integracion-funcional-metodos.md) y [24](investigacion/24-validacion-pedagogica-integrada.md).

El recuento conserva la fotografía de base. La ampliación posterior de Molina y Moreno añade quince fichas y un método (#102, #104, #123 y el lote 4); los localizadores y próximos lotes se detallan en [Perfiles de Biblioteca](PERFILES_BIBLIOTECA.md).

## Cobertura comprobada

Hay **24 entradas de `books`, 56 fichas de guía y 132 identidades de ejercicio**. Biblioteca las agrupa bajo 25 métodos visibles, incluido el grupo de Cichowicz cuya versión queda por determinar. Entre las 132, 56 coinciden exactamente con una ficha de guía, 68 reciben una guía orientativa y 8 carecen de guía. Una coincidencia exacta indica identidad de ficha de Aire. Puede corresponder a una selección, un intervalo de páginas, material propio o una referencia sin edición verificada. El origen de catálogo es otra dimensión: hay 53 `reference`, 61 `configuration` y 18 `personal` en esta base. Las variantes guardadas por el usuario solo aparecen al consultar su propio diario.

| Método o grupo | Fichas | Guía exacta | Guía orientativa | Sin guía |
| --- | ---: | ---: | ---: | ---: |
| Friedrich breve | 4 | 1 | 3 | 0 |
| Cichowicz VC 1 | 2 | 1 | 1 | 0 |
| Cichowicz sin edición concretada | 3 | 0 | 0 | 3 |
| Bai Lin | 9 | 3 | 6 | 0 |
| Charles Colin | 2 | 1 | 1 | 0 |
| Toni Molina (rotulado «Tony» en Aire) | 11 | 4 | 5 | 2 |
| Nathan Ost I y II | 4 | 2 | 2 | 0 |
| Stamp | 6 | 4 | 2 | 0 |
| Sachs | 6 | 4 | 2 | 0 |
| Schlossberg | 3 | 1 | 2 | 0 |
| Gekker | 4 | 3 | 1 | 0 |
| Clarke | 19 | 10 | 9 | 0 |
| Arban | 26 | 8 | 18 | 0 |
| Vizzutti I y II | 4 | 3 | 1 | 0 |
| Ejercicios propios o de rutina personal | 18 | 3 | 12 | 3 |
| Exercicis rutinaris y Levi Farrar | 5 | 2 | 3 | 0 |
| Vera, Song and Wind, Concone, Chavanne, André y Orchester Probespiel | 6 | 6 | 0 | 0 |
| **Total** | **132** | **56** | **68** | **8** |

## Colisiones aparentes y referencias a resolver

Hay 19 grupos con más de una identidad bajo el mismo método y nombre normalizado. El título repetido sirve para revisar casos, porque la clave legada incorpora referencia y variante y el historial también puede tener un ID explícito.

| Caso | Qué muestra Aire | Criterio para el siguiente bloque |
| --- | --- | --- |
| Friedrich breve y Cichowicz largo | Tres configuraciones Friedrich con el mismo título y una ficha documental aparte. Dos identidades «VC 1 · grupo A» usan localizadores distintos. Hay tres configuraciones de flujo sin edición concretada. | Mantener el Friedrich corto como referencia habitual. La copia larga distingue VC I A en PDF 1 y VC II A en PDF 12. La copia actual cotejada carece de VC IV. Para cada fila legada hacen falta bloque y ancla antes de asociarla a una ficha. Vera ofrece una referencia cruzada a la hoja breve, con su propia identidad. [Investigación 22, §4.2](investigacion/22-integracion-funcional-metodos.md#42-comprobación-focal-de-cichowicz-y-friedrich-para-72) |
| Bai Lin IV nº 17, V nº 23 | Cada nombre reúne una ficha de guía, una fila sin localizador y otra con localizador y variante. «I–III y VI · selección» reúne varias familias. | Asociar objetivos al fragmento elegido. El informe 13 §2.2 describe cadenas en IV y saltos y retornos en V. La guía de Aire (app/guides.js, V nº 23) añade las llegadas sostenidas. Aire propone observar la amplitud y la precisión del retorno. Mantener el linaje explícito cuando se guarde una variante. [Investigación 13, §2.2](investigacion/13-flexibilidad-molina-bai-lin-ost.md) |
| Clarke III y Arban 77/1 | Hay fichas que comparten título y localizador con variantes diferentes. En Arban, «19» también identifica estudios de familias distintas en la investigación. | Usar familia, ancla y página en conjunto. Para Arban, nº 19 de primeros estudios en PDF 14 y nº 19 de estudios rítmicos en PDF 28 deben seguir identificándose por separado. [Investigación 22, §7.1](investigacion/22-integracion-funcional-metodos.md) |
| Gekker, Clarke, Arban, Sachs y Molina | Algunas guías describen material adaptado o selecciones que remiten a varias fuentes. En Gekker, «Respuesta con Arban» abarca PDF 13–14. | Registrar el vínculo a la fuente con el alcance citado. Por ejemplo, Gekker PDF 4 → Clarke II y Gekker PDF 13 → Arban primeros estudios nº 10. El segundo vínculo requiere una identidad de destino con ancla específica. [Investigación 15, §4](investigacion/15-articulacion-digitacion-gekker-clarke-arban-vizzutti.md) |
| Bending habitual y otras configuraciones propias | La ficha de bending conserva un libro sin identificar. Hay notas largas cromáticas y diatónicas con nombres repetidos y configuraciones distintas. | Mantenerlas como referencias personales. El parecido técnico con Stamp o Sachs permite contrastar excursión, sostén y vuelta al centro, dejando pendiente cualquier atribución editorial. [Investigación 14](investigacion/14-registro-bending-eficiencia-stamp-schlossberg-moreno.md) |

## Carencias priorizadas

| Área | Primer localizador o comprobación pendiente | Qué aporta |
| --- | --- | --- |
| Flexibilidad | Colin sigue agrupado en una ficha «Edición pendiente de verificar». El 13 bis documenta la copia de tres volúmenes. Empezar por volumen I, Étude I (PDF 3, impresa 1) y IV (PDF 13, impresa 11). Contrastar con Bai Lin I y IV. | Distingue enlace breve de cadena sostenida. Mantiene separado el cotejo del informe de la confirmación de edición del usuario. [13 bis](investigacion/13bis-flexibilidad-charles-colin.md) · [17, §4](investigacion/17-matriz-multidimensional-metodos.md) |
| Emisión y bending | La guía de Sachs «Preparación y vuelta a la calma» orienta también la fila genérica «Notas largas». El material documentado de notas largas en PDF 12, impresa 4, merece ancla propia. En Benjamin Moreno, las referencias B1/B2 de bending se documentan en PDF 19/20. | Diferencia ataque, centro y final de desviación y retorno. Mantener las condiciones cromática y diatónica separadas y revisar la atribución personal. [14](investigacion/14-registro-bending-eficiencia-stamp-schlossberg-moreno.md) · [16](investigacion/16-preparacion-resistencia-recuperacion.md) · [22, §9](investigacion/22-integracion-funcional-metodos.md) |
| Articulación y digitación | Vizzutti I reúne K, doble y triple en una ficha. Clarke IV agrupa trinos de tono y exige distinguir la alternancia digital de un trino labial. | Permite buscar por ataque, subdivisión, tipo de alternancia y coordinación. Las pruebas deben detectar diferencias de agrupación aunque coincida el BPM. [15](investigacion/15-articulacion-digitacion-gekker-clarke-arban-vizzutti.md) · [17, §6](investigacion/17-matriz-multidimensional-metodos.md) |
| Registro, dinámica y densidad | La selección diaria de Schlossberg, la extensión de Molina y las cabeceras de Colin reúnen varias unidades. | Anotar objetivo de llegada, retorno o continuidad y describir el fragmento antes de valorar su demanda. Una altura en la cabecera no establece la tesitura de toda la unidad. [14](investigacion/14-registro-bending-eficiencia-stamp-schlossberg-moreno.md) · [17, §4–5](investigacion/17-matriz-multidimensional-metodos.md) |
| Profundidad desigual | Ost I y II tienen una guía por volumen. Vizzutti II tiene una ficha introductoria. Song and Wind conserva atribución pendiente, y las obras quedan disponibles para consulta. | Priorizar los fragmentos de uso diario. Ampliar cada referencia al comprobar la unidad concreta. [13, §2.3](investigacion/13-flexibilidad-molina-bai-lin-ost.md) · [22, §4.3](investigacion/22-integracion-funcional-metodos.md) |

El catálogo y sus preferencias ya conservan `exerciseId`, `parentExerciseId`, categoría `c`, `also`, valoración personal y firma de verificación. Una ficha de investigación puede documentar faceta, objetivo, modalidad, demanda y un vínculo dirigido con diferencias que comprobar. La configuración de un ejercicio, la copia del original, la preferencia del usuario y la ejecución histórica conservan sus propios contratos. La relación técnica aporta contexto para una decisión revisable, como en [18](investigacion/18-periodizacion-y-entrenador.md), §4.

El orden de implementación empieza por una consulta de perfiles sobre las identidades existentes. La comprobación de archivos y la incorporación de nuevas anclas son tareas posteriores. La conexión con `app/trainer.mjs` depende de #21 y de la autorización específica de #98. Cobertura (#76) y procedencia (#84) ya están en main.

## Reproducir el recuento

```sh
node --input-type=module <<'JS'
import { catalogueEntries, methodsFor, normalize } from './app/catalogue.mjs'
import { books, units } from './app/guides.js'
const diary = { custom: [], cycles: [], sessions: [] }
const entries = catalogueEntries(diary)
const summarize = rows => [rows.length,
  rows.filter(e => e.source?.exact).length,
  rows.filter(e => e.source && !e.source.exact).length,
  rows.filter(e => !e.source).length]
const names = Object.groupBy(entries, e => JSON.stringify([e.method, normalize(e.b.name)]))
console.log(Object.keys(books).length, units.length, summarize(entries))
console.log(Object.values(names).filter(group => group.length > 1).length)
console.table(methodsFor(diary, entries).map(m => [m.id, ...summarize(m.entries)]))
JS
```
