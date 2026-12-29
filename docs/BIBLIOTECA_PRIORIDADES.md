# Biblioteca · primer lote listo para aplicar y prioridades de ampliación

**Estado:** preparación documental sobre `main` `4a46a88`. No cambia guías, perfiles, catálogo ni cálculos. La implementación espera la confirmación de Juan del [relevo preparado por Codex](https://github.com/juancg147-arch/Aire/issues/17#issuecomment-8178983671).

Continúa [Molina y Moreno · siguiente lote](BIBLIOTECA_SIGUIENTE_LOTE.md), [Perfiles](PERFILES_BIBLIOTECA.md) y [Cobertura](BIBLIOTECA_COBERTURA.md). Todas las referencias proceden de los informes [13](investigacion/13-flexibilidad-molina-bai-lin-ost.md), [13 bis](investigacion/13bis-flexibilidad-charles-colin.md), [14](investigacion/14-registro-bending-eficiencia-stamp-schlossberg-moreno.md), [15](investigacion/15-articulacion-digitacion-gekker-clarke-arban-vizzutti.md) y [17](investigacion/17-matriz-multidimensional-metodos.md). **No se ha abierto ningún original para escribirlo.**

**Cómo leer las tablas**
- Páginas PDF; la impresa va entre paréntesis si consta.
- Estado del localizador: V, visual o documentado. E, estructura comprobada. E/V o V/E, combinación. N, pendiente. La confirmación personal de la copia es otra cosa y sigue pendiente en todas.
- Capacidades: códigos del [informe 17 §2.1](investigacion/17-matriz-multidimensional-metodos.md). Función: **P** preparar, **D** desarrollar, **C** consolidar, **T** transferir. Depende del uso, no del ejercicio.
- Capacidad, función, demanda y relaciones son **hipótesis de Aire**. Solo la columna «Autor» recoge indicaciones del material.
- «Fís» nombra qué puede exigir la tarea, no cuánto. Bajar el tempo puede alargar la frase o el sostén: ninguna variante se da por más suave solo por ser más lenta.

## 1. Primer lote (#104)

Cuatro fichas nuevas. Los identificadores se calcularon con el código actual y no coinciden con ninguno existente.

| Ficha propuesta | Localizador | Estado | Alcance | Categoría |
| --- | --- | --- | --- | --- |
| Molina · «Flexibilidad · ejercicios 1–2 (PDF 31)» | `31` | V, rutina N | selección | Flexibilidad |
| Molina · «Flexibilidad · ejercicios 3–4 (PDF 32–33)» | `32–33` | V, rutina N | selección, con su continuación | Flexibilidad |
| Moreno · «Centro · base 1–4» | `36–40` | E/V | selección | Sonido |
| Moreno · «Centro · suplemento 2a» | `63` | V/E | ejercicio | Sonido |

| | Molina 1–2 | Molina 3–4 | Moreno base 1–4 | Moreno 2a |
| --- | --- | --- | --- | --- |
| **Capacidad** | F2 → F3, F4 | F3 → F4 | R1 → S, R7 | **Sin asignar** |
| **Objetivo** | Llegar y volver con control al cambiar de posición | Mantener regular la alternancia al cambiar la agrupación | Entrada centrada y estable al cambiar intensidad y altura | Resolver la dificultad que aparece en el 2 |
| **Función** | D, C | D, C | P, D o C | P o D; se comprueba en el 2 |
| **Parámetros** | Tramo y posición, tempo, longitud, pausas | Tempo y subdivisión, tramo, longitud, pausas | Modalidad, altura, dinámica, sostén, pausas | Tramo, sostén, modalidad, pausas |
| **Téc** | Enlace y retorno | Pulso y claridad de la alternancia | Ataque y centro durante el cambio | Transición concreta que falla |
| **Fís** | Amplitud, longitud sostenida | Densidad, continuidad | Modalidad, intensidad, sostén | Zona y duración |
| **Autor** | Indicación moderada | PDF 32: subir 4 BPM al día | Permite parar el acompañamiento para aislar una dificultad. Ofrece 2a como apoyo. PDF 36 menciona 4–6 semanas | Apoyo del 2 |
| **Aire** | Aislar una transición y devolverla al grupo | Cambiar una sola condición cada vez. Los 4 BPM se citan, no se aplican | Elegir el detalle que falla, no la serie entera. Las semanas no son un requisito | Volver al 2 después: completar el apoyo no resuelve el 2 |
| **Contraste** | Molina PDF 76, enlace más breve | Colin I, Étude IV, u Ost II, nº 1, si se busca continuidad | Notas largas habituales; Schlossberg I | — |

**Tres criterios que conviene no perder**
- **Molina.** El informe 17 describe los ejercicios 1–4 en una sola fila (F2 → F3, F4). El 13 los separa: PDF 31 en F2 y PDF 32–33 en F3. Se sigue el 13, como pidió la revisión de #106, y `facetScope` indica que las secundarias vienen de la fila conjunta.
- **Suplemento 2a.** El 17 lo agrupa con 5a y UB1 en R4 → S, CO, mientras que la base es R1. Son tres suplementos distintos, así que la capacidad queda en `null` y el dato de la fila va en `limits`.
- **Crédito.** Autor del libro, Benjamín Moreno. La base se atribuye a James Thompson **según la recopilación**; el original independiente no está cotejado. Moreno/Aubier sigue siendo solo del bending. Ninguno de los dos entra en el identificador.

### Qué falta, sin inventarlo

| Dato | Situación | ¿Bloquea? |
| --- | --- | --- |
| Rutina de Molina PDF 31–33 | N. La guía actual sitúa en PDF 21 el comienzo de la segunda rutina; falta ver si hay otro encabezado antes de la 31 | No. Se escribe «rutina pendiente» |
| Principio y fin de cada ejercicio, 1 a 4, en PDF 31–33 | Solo constan los grupos 1–2 y 3–4 | No, con alcance de selección |
| Página de cada ejercicio de la base, 1 a 4 | Solo consta el rango PDF 36–40 | No, con alcance de selección |
| Vínculo 2a → 2 | Declarado en la recopilación, pero el 2 no tiene página propia | El vínculo queda escrito en la ficha; no se crea como relación navegable |
| Dinámica, tesitura, densidad y BPM exactos | No constan | No. Se dejan en `null` |

### Ensayo en una copia desechable

Se aplicaron las cuatro fichas, con textos provisionales, fuera del repositorio.

- 143 de 145 comprobaciones `check-*.mjs` correctas.
- Las fichas y los perfiles anteriores son idénticos, el diario no se modifica y la semana propuesta es la misma, con diario ficticio y vacío.
- Las dos que fallan lo hacen por una razón prevista y habrá que ampliarlas **sin relajarlas**:
  - `check-b5`: exige 132 identidades anteriores. Añadir las cuatro altas a su lista explícita.
  - `check-aire-biblioteca-perfiles`: deduce E/V o V según el método. Moreno tendrá ambos, así que el estado esperado debe fijarse por ficha.

**Además, al implementar**
- `books.bm` y `dossiers.bm` describen solo el bending (PDF 17–21). Hay que ampliar su alcance o la ficha de base mostraría fundamentos ajenos. `dossiers.mo` tampoco llega a PDF 31.
- Las fichas nuevas van **detrás** de las existentes de su método: `unitFor` toma la primera coincidencia como guía orientativa.

## 2. Consulta de perfiles · propuesta para Claude 1

Para la entrega 4 de #110, aún sin autorizar. **No pide cambios en `progress.mjs` ni en ningún cálculo.** Se lee `libraryProfiles(diario)` y se busca por `id`; la función no modifica el diario.

| Lo que se lee | Qué significa | Qué no permite concluir |
| --- | --- | --- |
| `source.research === null` | Ese ejercicio no tiene perfil documentado | Que no trabaje nada |
| `primaryObjective.facet === null` | Hay ficha, capacidad pendiente (caso nuevo, 2a) | Que sea 0 u «otra» |
| `source.research.scope: 'selection'` | Describe un grupo | Qué ejercicio del grupo se tocó. Eso lo dice el registro |
| `locatorStatus`, `source.personalVerification` | Fiabilidad de la referencia y confirmación de Juan, por separado | Que una implique la otra |
| `secondaryFacets`, `also` | Oportunidad de trabajo | Minutos, logro ni transferencia |
| `relations` | Contraste dirigido, con su condición por comprobar | Equivalencia, sustitución o vínculo en sentido contrario |
| `conditions.documented` con `null` | No consta | Que la condición coincida |

**Límite entre ambas zonas.** Los ejes de comparación siguen saliendo de la categoría del ejercicio ([Progresión técnica §4](PROGRESION_TECNICA.md)), nunca de la faceta. El perfil explica el material; los hechos registrados son la evidencia.

**Por confirmar con Claude 1.** Moreno base 1–4 y 2a quedarían en la categoría Sonido, cuyos ejes decisivos son hoy los de notas largas: recorrido, duración, descanso y dinámica. El ataque no figura entre ellos. No se propone cambiarlo, solo saber si le vale esa lectura.

**Dos campos opcionales que se proponen.** Ausentes en los perfiles actuales, no rompen a quien ya lee:

| Campo | Contenido | Motivo |
| --- | --- | --- |
| `authorNotes` | `[{text, scope, evidence}]` | Hoy la indicación del autor solo está en el texto de la guía. Así queda separada de `adjustments`, que es de Aire |
| `roles` | `[{role, when}]`, con origen `aire-hypothesis` | La función depende del contexto y hoy no consta |

**Un ajuste pendiente para más adelante.** `library-profiles.mjs` marca como hipótesis de Aire toda relación que no sea `documented-adaptation`. Un apoyo declarado por la fuente, como 2a → 2, saldría mal atribuido. Hay que corregirlo antes de crear la primera relación de ese tipo; el primer lote no la necesita.

## 3. Prioridades por método

Orden según cuatro preguntas: si sirve para el estudio diario, si la referencia está comprobada, si cubre algo que Aire no tiene y cuánto cotejo exige. El número de ejercicios no cuenta. No es una clasificación de calidad entre métodos.

| Método | Fichas · con perfil | Qué aportaría | Anclas disponibles | Lote |
| --- | --- | --- | --- | --- |
| **Friedrich** | 1 · 1 | Nada urgente: es la referencia diaria de Juan y ya está cubierta | PDF 1–3, V | Se mantiene |
| **Moreno** | 2 · 2 | Centro, transición y otros recorridos de bending | Varias V y E/V | 1 y 2 |
| **Molina** | 5 · 1 | Flexibilidad diaria y organización por áreas | PDF 31–33 V; rutina I, E | 1 y 2; el resto necesita cotejo |
| **Clarke** | 10 · 1 | Capacidad y demanda de fichas que ya se usan | I, III y IV | 3 |
| **Arban** | 8 · 2 | Separar escalas, arpegios e intervalos; añadir ritmo | PDF 58, 125 y 142; rítmico nº 19, PDF 28 | 3 y 6 |
| **Ost I y II** | 2 · 0 | Flexibilidad dentro de una frase | I nº 1, PDF 3; II nº 1, PDF 2, V | 3 |
| **Bai Lin** | 3 · 2 | Enlace breve con final sostenido | I nº 1, PDF 6, E/V | 4 |
| **Colin** | 1 · 0 | Enlace lento y cadena, con referencia real | I, Études I y IV | 4 |
| **Stamp** | 4 · 1 | Ligaduras y octavas separadas, hoy en una ficha mixta | PDF 19 y 23, V | 4 y 5 |
| **Schlossberg** | 1 · 0 | Sonido, intervalos y octavas por separado | I, II y III | 5 |
| **Vizzutti I** | 2 · 0 | K aislada, doble y dedos por separado | PDF 65, 77 y 81, E/V | 6 |

**En espera:** Vizzutti II (sin analizar en detalle), Schlossberg nº 156 (no aparece en la copia), Ost III (no disponible) y las celdas N de Colin II.

## 4. Molina y Moreno · organización para el estudio diario

### Molina
Cada rutina reúne cinco áreas: preparación, flexibilidad, registro, digitación y articulación. La rutina es el contenedor; cada ejercicio conserva su identidad.

| Material | PDF | Estado | Siguiente paso |
| --- | --- | --- | --- |
| Rutina I · preparación, con variantes de Stamp | 10–12 | E/V | Ya hay ficha de PDF 11–12 |
| Rutina I · flexibilidad, con crédito a McChesney | 12–15 | E | Perfil, lote 2 |
| Rutina I · registro | desde 15 | E | Perfil, lote 2 |
| Rutina I · digitación y picado, con Clarke y Arban | 17–20 | Según la guía actual | Vincular al original solo con el número exacto |
| Flexibilidad, ejercicios 1–4 | 31–33 | V, rutina N | Lote 1 |
| Flexibilidad, ejercicio 1 | 76 | V, rutina N | Hecho en #102 |
| Posibles encabezados | 48, 56, 58, 66, 68, 85, 95, 105, 115 | Sin verificar | No dar de alta sin ver la página |

### Moreno
Es una recopilación: cada sección conserva su autor.

| Para qué | Material y crédito | PDF | Estado | Lote |
| --- | --- | --- | --- | --- |
| Preparar | Labios y boquilla, Stamp/Moreno | 13–16 | V | Después. Es actividad física, no descanso |
| Desviación y retorno | Bending A1–A3 | 18 | V | 2 |
| | B1 y B2 | 19, 20 | V | Hecho |
| | A–D, Aubier/Moreno | 21 | V | 2 |
| Centro | Base 1–4, atribuida a Thompson | 36–40 | E/V | 1 |
| Transición y grave | Base 5–8; nº 9, pedales | 41–45; 46 | E/V | 2; el 9, después |
| Ampliar registro | 10, 10a y 11, con la alternativa UB | 49–51; 48 y 66 | V/E | Después, siempre con su alternativa |
| Apoyos | 2a, 5a, UB1 | 63, 64, 66 | V/E | 2a en el 1; el resto, junto a su destino |
| Flexibilidad | Bai Lin/Moreno, siete sesiones | 130–146 | V en 131, 135, 139, 145 y 146 | Sesión I, lote 4 |
| Transferir | Stamp/Aubier, final con escala; Sommerhalder | 153; 181–184 | V/E | Después |
| Pendiente | Conclusivos 14–14c | 59–61 | L | Requiere cotejo |

La copia recorta el margen derecho de algunas páginas en un lector normal. Conviene tenerlo en cuenta al confirmar una referencia.

## 5. Lotes propuestos

Un PR por lote, con revisión de Codex. Los lotes 2 y 3 están autorizados (29/12, #120 y #123). El lote 4 está autorizado; los lotes 5 y 6 **no**.

| Lote | Contenido | Fichas nuevas | Perfiles sobre fichas existentes | Depende de |
| --- | --- | ---: | ---: | --- |
| **1** | Molina 31–33, Moreno base 1–4 y 2a | 4 | — | Relevo |
| **2 · Molina y Moreno** | Bending A1–A3 y A–D, base 5–8; rutina I de Molina | 3 | 2 | 1 |
| **3 · Lo que ya se usa** | Clarke I, III y IV; Arban escalas, arpegios e intervalos; Ost I y II | 0 | 8 | 1 |
| **4 · Flexibilidad** | Bai Lin I nº 1, Bai Lin/Moreno sesión I, Colin I (Études I y IV), Stamp ligaduras | 5 | — | 1 |
| **5 · Registro y sonido** | Schlossberg I, II y III; Stamp octavas | 4 | — | 1 |
| **6 · Ataque y dedos** | Vizzutti (dedos, K y doble), Arban rítmico nº 19 | 4 | — | 3 |

**Recomendación:** autorizar juntos el 2 y el 3. Completan los dos métodos prioritarios y dan contexto a ejercicios que ya están en Aire, con solo tres identidades nuevas y sin pedir originales.

### Lote 2 · Molina y Moreno

| Unidad | Capacidad | Objetivo · función | Parámetros | Téc / Fís | Relaciones por comprobar | Autor | Estado |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Moreno, bending A1–A3, PDF 18 | B → R2, S | Desviar y recuperar el centro · P, D, C | Recorrido, altura, sostén, pausas | Excursión y regreso / sostén | B1 y B2: otro recorrido, historial aparte | Crédito Moreno/Aubier | V |
| Moreno, bending A–D, PDF 21 | B → R2, S | Igual, en otra unidad · P, D, C | Los mismos | Excursión y regreso / sostén | **No confundir con A1–A3**: la página va en el nombre | Crédito Aubier/Moreno | V |
| Moreno, base 5–8, PDF 41–45 | R4 → R3, R6 | Ida y vuelta en la transición · D, C | Modalidad, altura, sostén, dinámica, pausas | Transición / zona y sostén | Stamp 3 y 4b, si el objetivo coincide | Numeración del autor, no niveles de Juan | E/V |
| Molina, «Flexibilidad · rutina I», PDF 12–15 | F1 → F2, FL | Enlace y retorno · P, D | Tramo, posición, tempo, longitud | Transición / amplitud y exposición | Bai Lin I | 72 a 84, +4 al día. Crédito a McChesney | E |
| Molina, «Extensión · rutina I», PDF 15–16 | R4 → INT, F2 | Subir y volver · D, C | Altura, longitud, dinámica, pausas | Precisión / exposición alta posible | Schlossberg II o III, con un tramo adecuado | Desde 72, +4 al día | E, solo el comienzo (PDF 15) |

Los dos últimos solo añaden perfil a su ficha. La prueba actual fija que «Flexibilidad · rutina I» no lo tiene: habrá que cambiar esa expectativa a la vista.

### Lote 3 · Fichas que ya existen, sin identidades nuevas

| Ficha · ancla | Capacidad | Objetivo · función | Parámetros | Téc / Fís | Relaciones por comprobar | Autor | Estado |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Clarke I, PDF 7 (5) | ESC → DIG, FL | Cromatismo suave y continuo · P, D, C | Tramo, tempo, dinámica, longitud | Enlace digital / densidad y longitud | Schlossberg VII | Dinámica limitada, muchas repeticiones | E/V |
| Clarke III, PDF 12–15 (10–13) | CO → ARP, DIG y articulación, sin precisar cuál | Digitación segura antes de encadenar · D, C, T | Grupo, tempo, articulación, longitud | Patrón armónico / intervalos y longitud | Arban acordes | Primero digitación, sin repeticiones; ligado, simple y doble | V/E |
| Clarke IV, PDF 16 (14) | DIG → CO | Trino digital de tono igualado · D, C | Combinación de pistones, tempo, longitud | Sincronía / densidad | Vizzutti, dedos. **No es un trino labial** | Estudiar despacio y con cuidado | E/V |
| Arban, escalas mayores, PDF 58 | ESC → DIG, CO | Recorrido igual en cada tonalidad · D, T | Tonalidad, tempo, articulación | Digitación / densidad y registro | Clarke VI | Negra 64–124 según la guía actual | V/E |
| Arban, arpegios mayores, PDF 142 | ARP → DIG, R6 | Acorde claro en todo el recorrido · D, T | Tonalidad, tempo, articulación | Coordinación / amplitud y densidad | Clarke III o VII | Insistir despacio en lo difícil, según la guía actual | V/E |
| Arban, intervalos, PDF 125 | INT → R4, CO | Salida, llegada y retorno · D, C | Amplitud, dirección, articulación, tempo | Llegada / rango | Schlossberg II, si el salto es el mismo | Remite a PDF 123 | V/E |
| Ost I, nº 1, PDF 3 | F5 → F3, FL | Enlace dentro de frase y pulso · D, T | Tempo y subdivisión, longitud | Contexto métrico / densidad | Bai Lin III | Tratarlo como música; complementa lo tradicional | V |
| Ost II, nº 1, PDF 2 | F4 → F5, RES | Sostener una línea larga · D, T | Fragmento, tempo, pausas | Continuidad / duración | Colin I, Étude IV | Cambio expresivo de velocidad | V |

El ancla puede ser más estrecha que la ficha: Arban «Arpegios mayores» cita también PDF 144, que los informes no cotejan.

### Lote 4 · Flexibilidad

| Unidad | Capacidad | Objetivo · función | Parámetros | Téc / Fís | Relaciones por comprobar | Autor | Estado |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Bai Lin I, nº 1, PDF 6 | F1 → S, FL | Enlace breve y final centrado · P, C | Posición, sostén, dinámica, pausas | Llegada / sostén | Molina PDF 76, Colin I, Étude I | Elegir según la respuesta del día | E/V |
| Bai Lin/Moreno, sesión I, PDF 131 | Flexibilidad, familia por precisar → FL, R4 | Comparar original y variación · D, C | Los de Bai Lin I | Llegada / sostén | **Variación declarada** de Bai Lin 1–4, sin igualdad nota a nota | Rotula «Original» y «Variación» | V |
| Colin I, Étude I, PDF 3 (1) | F1 → S, FL | Enlace lento con digitación estable · P, C | Tramo, tempo, longitud, pausas | Llegada / sostén | Bai Lin I | Mantener la digitación; una respiración | V/E |
| Colin I, Étude IV, PDF 13 (11) | F4 → F2, RES | Conservar la calidad hasta el final · D, T | Longitud, pausas, dinámica | Calidad al final / duración | Bai Lin IV, Ost II nº 1 | Una respiración. Acortar es adaptación de Aire | E |
| Stamp, ligaduras, PDF 19 | F1 → F2, FL | Calidad del enlace · D, C | Tramo, digitación, tempo, longitud | Enlace / amplitud | Colin I, Bai Lin I | Simular la digitación en algunos ejemplos | V |

Colin no lleva «PDF» automático en la referencia (`guideItem`): hay que escribirlo en el localizador. Su ficha actual, «Edición pendiente», se conserva.

### Lote 5 · Registro y sonido

| Unidad | Capacidad | Objetivo · función | Parámetros | Téc / Fís | Relaciones por comprobar | Autor | Estado |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Schlossberg I, nº 1–8, PDF 6–7 (1–2) | S → R1, R5, FL | Entrada, estabilidad y final con dinámica · P, D, C | Altura, sostén, dinámica, pausas | Final y dinámica / duración | Notas largas habituales. No es una sección de bending | Elegir pocos ejercicios, con descansos breves | E/V |
| Schlossberg II, nº 38–43, PDF 16 (11) | INT → R4, R5 | Misma calidad antes y después del salto · D, C | Amplitud, articulación, dinámica, pausas | Precisión / rango y dinámica | Arban intervalos | Igual | E/V |
| Schlossberg III, nº 49–53, PDF 19–20 (14–15) | R4 → INT, FL | Octava con entrada y retorno · D, C | Dirección, dinámica, tempo, pausas | Entrada y retorno / amplitud | Stamp octavas | Igual | E/V |
| Stamp, octavas, PDF 23 | R4 → INT, R6, CO | Llegar y volver en un intervalo conocido · D, T | Tramo, tempo, dinámica, pausas | Llegada y retorno / amplitud y zona | Schlossberg III | PDF 24 tiene otro crédito (Hoffmann) y queda fuera | V |

### Lote 6 · Ataque y dedos

| Unidad | Capacidad | Objetivo · función | Parámetros | Téc / Fís | Relaciones por comprobar | Autor | Estado |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Vizzutti I, dedos nº 1, PDF 65 (66) | DIG → CO | Enlace digital regular · D, C | Tramo, tempo, subdivisión, longitud | Cambio de pistones / densidad | Clarke IV | — | E/V |
| Vizzutti I, simple y K, PDF 77 (78) | A2 → A1 | Igualar T y K · D, C | Tipo de ataque, tempo, dinámica, pausas | Regularidad / ataques repetidos | Gekker, K en Clarke II | Metrónomo, K aislada; 5–10 min son orientación suya | E/V |
| Vizzutti I, doble nº 8, PDF 81 (82) | A3 → A2, CO | Alternancia igual al cambiar de nota · D, C, T | Tempo, subdivisión, tramo | Agrupación y altura / densidad | Arban doble | Empezar despacio | E/V |
| Arban, rítmico nº 19, PDF 28 | CO → A1 | Entrada y pulso en 2/4 · D, T | Tempo, subdivisión, articulación, pausas | Agrupación y silencio / exposición | **Gekker PDF 14 lo cita**. No es el nº 19 de PDF 14 | 2/4, Moderato | V |

## 6. Páginas que haría falta mirar

Ninguna bloquea los lotes propuestos. Bastan las respuestas de Juan mirando su copia; no hay que subir partituras a GitHub.

1. **Moreno, PDF 36–40:** en qué página empieza cada ejercicio, del 1 al 4. Permitiría separarlos y vincular 2a con el 2.
2. **Molina, PDF 21–33:** qué rutina figura en el último encabezado antes de la 31.

Más adelante, si se quiere ampliar Molina: las páginas de «posibles encabezados», de una en una y según lo que Juan use.

## 7. Comprobaciones de cada lote

- **Identidad:** cada alta, una sola identidad exacta. Las anteriores, idénticas en ID, orden, guía y perfil.
- **Historial:** diario, planes y registros sin cambios; una variante conserva su vínculo y su propia valoración.
- **Referencias:** localizador, crédito y estado fijados por ficha. Los homónimos se resuelven por página: A1–A3 y A–D de Moreno, los dos nº 19 de Arban.
- **Parámetros:** lo que no consta es `null`. Ningún BPM, dosis ni incremento del autor pasa a la configuración.
- **No regresión:** semana propuesta idéntica con diario ficticio y vacío, minutos contados una vez, Friedrich corto como referencia principal y `trainer.mjs` sin importar perfiles.
- **Contenido:** ninguna partitura, imagen, secuencia de notas ni digitación de los métodos.
