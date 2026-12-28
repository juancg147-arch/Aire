# Perfiles técnicos de la Biblioteca

`libraryProfiles(diary)` en `app/knowledge/library-profiles.mjs` devuelve una proyección de lectura para el catálogo existente. Cada ficha conserva el `exerciseId`, la categoría principal y los valores de «También trabaja». Los perfiles describen material que el futuro entrenador podrá consultar. Su consumo por el entrenador o la interfaz se hará en otro cambio.

| Campo | Qué representa |
| --- | --- |
| `origin`, `source.guide`, `source.personalVerification` | Procedencia actual de la ficha, coincidencia de guía y firma de verificación del usuario. La orientación de una guía y la confirmación de copia siguen siendo estados distintos. |
| `source.research` | Material de método o adaptación documentada, referencia al bloque de investigación y alcance del cotejo: ejercicio, sección, selección o documento. El ancla concreta el fragmento descrito cuando la guía abarca otras páginas. |
| `primaryObjective`, `secondaryFacets`, `also` | Objetivo potencial y facetas según la matriz de investigación. `also` conserva las capacidades elegidas en Aire para esa ficha. La categoría se usa como hasta ahora en la contabilidad. |
| `technicalDemand`, `physicalDemand` | Factores técnicos o de exposición descritos por la investigación y dos valoraciones personales independientes, cuando existen. Un valor desconocido se devuelve como `null`. |
| `conditions.configured`, `conditions.documented` | Parámetros de la ficha y descripción documental de registro, articulación, dinámica, densidad y pulso. La densidad configurada queda desconocida cuando el modelo carece de ese dato. Los tiempos de una ruta de notas largas describen la ficha, sin afirmar cuánto se tocó. |
| `mainReference`, `complement`, `relations` | Preferencias de Friedrich y Cichowicz tomadas de `main-reference.mjs`. Cada vínculo indica su dirección y tipo. Los vínculos de investigación aportan razón, evidencia y condición por comprobar. El linaje personal usa `parentExerciseId`. |

El campo `source.research.kind` identifica solo el material original o la adaptación descrita por los informes. `locatorStatus` conserva la calificación del informe 17 (V visual o documentado, E estructura verificada con variantes pendientes, L texto u otra relación declarada sin cotejo visual individual, incluidas combinaciones como E/V). La guía existente se identifica por `source.guide.origin`. Las llegadas sostenidas de Bai Lin V y la agrupación binaria de Arban doble proceden de esas guías y se omiten en las condiciones del método.

Según 17 §2.3, `aire-hypothesis` marca las propuestas de Aire en `primaryObjective.origin`, `facetOrigin` (principal y secundarias), `factorOrigin` de cada demanda y afinidades o complementos. En VC I, `facetScope` conserva el conjunto A–J aunque el ancla sea A.

Los perfiles iniciales cubren once fichas de guía. Friedrich breve también aporta contexto de documento a las configuraciones habituales del catálogo. La comprobación de identidad y localizador es conservadora: cambiar nombre, variante o referencia devuelve la ficha y sus valoraciones, pero deja pendiente la coincidencia del perfil documentado. Las fichas personales conservan su propio ID y configuración. Una variante personal puede navegar a su padre y recibe las valoraciones de su propia ficha.

Ejemplos: la adaptación de Gekker PDF 4 se dirige a Clarke II. La afinidad de bending Sachs → Stamp pide comprobar excursión, sostén y calidad de retorno. El vínculo de Friedrich breve hacia VC describe otro recorrido y mantiene su papel complementario. La búsqueda futura puede filtrar `primaryObjective.facet` o `secondaryFacets` y presentar estas razones para revisión humana. Los vínculos no se encadenan para producir equivalencias. `libraryProfiles` no genera ni aplica una sustitución.

El vocabulario de facetas procede de la [matriz del bloque 17](investigacion/17-matriz-multidimensional-metodos.md). El contrato de procedencia, condiciones y relaciones sigue los apartados 4–7 del [bloque 22](investigacion/22-integracion-funcional-metodos.md). El piloto usa estos informes y sus referencias a los bloques 13, 14 y 15. Puede ampliarse a medida que se concreten nuevas anclas. El acceso desde `app/trainer.mjs` queda aplazado hasta resolver #21 y obtener autorización en #98.

Validación específica con `node scripts/check-aire-biblioteca-perfiles.mjs` y `node scripts/check-aire-030.mjs`. Usan datos ficticios. El primer script comprueba cobertura de los perfiles, coincidencia conservadora, vínculos dirigidos, configuración y valoraciones, y que la consulta conserva identidades e historial.
